import sys, wave
import numpy as np

# Sound effects for the Japan edit, synthesised from scratch: a plane fly-by,
# a taiko hit, a wind chime, a music-box twinkle, the chirp of a Tokyo
# crosswalk, a cartoon boing, a party popper, a ship's horn, a neon glitch,
# a ticket gate, a station chime and a magic-wand sweep. Deterministic (seeded).
#
#   python3 -I tools/synth_japan_sfx.py video/src/japan/audio
SR = 48000
out = sys.argv[1]
rng = np.random.default_rng(1122)


def t(dur):
    return np.arange(int(dur * SR)) / SR


def env(n, attack, tau):
    tt = np.arange(n) / SR
    a = np.clip(tt / max(attack, 1e-4), 0, 1)
    return a * np.exp(-np.maximum(tt - attack, 0) / tau)


def lp(x, fc):
    # one-pole low-pass; fc may be a number or an array (a moving cutoff)
    fc = np.broadcast_to(np.asarray(fc, dtype=float), x.shape)
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a[i]) * x[i] + a[i] * acc
        y[i] = acc
    return y


def hp(x, fc):
    return x - lp(x, fc)


def bell(f, partials, dur, tau, amp=1.0):
    # inharmonic partials: (ratio, gain, decay factor)
    tt = t(dur)
    x = np.zeros_like(tt)
    for ratio, gain, k in partials:
        x += gain * np.sin(2 * np.pi * f * ratio * tt + rng.uniform(0, 6.28)) * np.exp(-tt / (tau * k))
    return amp * x * np.clip(tt / 0.002, 0, 1)


def place(buf, x, at, gain=1.0):
    i = int(at * SR)
    n = min(len(x), len(buf) - i)
    buf[i:i + n] += gain * x[:n]


def save(name, x, peak_db=-3.0, stereo_pan=None):
    x = x / (np.abs(x).max() + 1e-9) * 10 ** (peak_db / 20)
    n = int(0.01 * SR)
    x[-n:] *= np.linspace(1, 0, n)
    if stereo_pan is None:
        data = (np.clip(x, -1, 1) * 32767).astype(np.int16)
        ch = 1
    else:
        # equal-power pan, stereo_pan is an array from -1 (left) to 1 (right)
        ang = (stereo_pan + 1) * np.pi / 4
        st = np.stack([x * np.cos(ang), x * np.sin(ang)], axis=1) * np.sqrt(2)
        st = st / (np.abs(st).max() + 1e-9) * 10 ** (peak_db / 20)
        data = (np.clip(st, -1, 1) * 32767).astype(np.int16).reshape(-1)
        ch = 2
    with wave.open(f'{out}/{name}.wav', 'w') as w:
        w.setnchannels(ch); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(data.tobytes())
    print(name, f'{len(x) / SR:.2f}s')


# Plane fly-by: jet roar (filtered noise) and a turbine whine that drops in
# pitch as it passes (Doppler), swelling in the middle and panning left to right.
dur = 1.8
tt = t(dur)
pos = (tt - 0.9) / 0.9
near = 1 / (1 + 6 * pos ** 2)
roar = lp(hp(rng.standard_normal(len(tt)), 120), 900 + 2600 * near)
whine_f = 1900 - 700 * np.tanh(3 * pos)
whine = np.sin(2 * np.pi * np.cumsum(whine_f) / SR) * 0.08
x = (roar + whine) * near * np.clip(tt / 0.25, 0, 1)
save('plane', x, -3.0, stereo_pan=np.tanh(2.2 * pos) * 0.9)

# Taiko: a deep drum head (pitch falls 120 -> 62 Hz) with a slap of skin noise,
# saturated so it still reads on a phone speaker.
dur = 0.9
tt = t(dur)
n = len(tt)
f = 62 + 58 * np.exp(-tt / 0.03)
body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.22)
slap = lp(rng.standard_normal(n), 1400) * env(n, 0.0005, 0.018) * 0.9
x = np.tanh(2.4 * (body + slap))
save('taiko', x, -1.5)

# Furin (glass wind chime): two light strikes of a small glass bell.
partials = [(1, 1.0, 1.0), (2.76, 0.5, 0.6), (5.40, 0.28, 0.4), (8.93, 0.14, 0.25)]
x = np.zeros(int(2.2 * SR))
place(x, bell(2350, partials, 2.0, 0.55), 0.0)
place(x, bell(2350 * 1.122, partials, 1.9, 0.5), 0.23, 0.7)
place(x, hp(rng.standard_normal(int(0.01 * SR)), 3000) * 0.4, 0.0)
save('furin', x, -4.0)

# Music box: a quick rising pentatonic twinkle of tiny comb plucks.
partials = [(1, 1.0, 1.0), (3.0, 0.25, 0.4), (5.95, 0.12, 0.25)]
notes = [1047, 1175, 1319, 1568, 1760, 2093, 2349, 2637]
x = np.zeros(int(1.6 * SR))
for i, nf in enumerate(notes):
    place(x, bell(nf, partials, 1.0, 0.35), i * 0.065, 0.9 - i * 0.05)
save('music-box', x, -4.0)

# Crosswalk chirp: the "piyo piyo" bird call of a Tokyo pedestrian signal.
def chirp(f0, f1, dur):
    tt = t(dur)
    f = f0 + (f1 - f0) * (tt / dur)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / dur) ** 0.6

x = np.zeros(int(1.3 * SR))
for k in range(4):
    place(x, chirp(3400, 2500, 0.08), k * 0.3)
    place(x, chirp(3200, 2300, 0.08), k * 0.3 + 0.11, 0.85)
save('crosswalk', x, -7.0)

# Boing: a sprung cartoon wobble that rises and settles.
dur = 0.65
tt = t(dur)
f = 180 + 260 * (1 - np.exp(-tt / 0.06)) + 40 * np.sin(2 * np.pi * 16 * tt) * np.exp(-tt / 0.25)
x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.004, 0.22)
x = x + 0.3 * np.sin(2 * 2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.004, 0.12)
save('boing', x, -4.0)

# Party popper: a sharp crack, then paper confetti rustling down.
x = np.zeros(int(1.4 * SR))
n = int(0.08 * SR)
place(x, hp(rng.standard_normal(n), 500) * env(n, 0.0003, 0.012), 0.0)
place(x, lp(rng.standard_normal(n), 300) * env(n, 0.0005, 0.03) * 1.2, 0.0)
m = int(1.2 * SR)
rust = hp(rng.standard_normal(m), 2500) * (rng.random(m) < 0.03) * 3
rust = lp(rust, 7000) * env(m, 0.05, 0.45)
place(x, rust * 0.35, 0.05)
save('popper', x, -2.5)

# Ship horn: the Hakone sightseeing ship, two low reedy tones a fifth apart.
dur = 1.7
tt = t(dur)
def saw(f):
    ph = (f * tt) % 1.0
    return 2 * ph - 1
vib = 1 + 0.004 * np.sin(2 * np.pi * 5 * tt)
x = saw(98 * vib) + 0.7 * saw(147 * vib)
x = lp(lp(x, 900), 900)
shape = np.clip(tt / 0.12, 0, 1) * np.clip((dur - tt) / 0.35, 0, 1)
save('ship-horn', np.tanh(1.5 * x) * shape, -4.0)

# Neon glitch: a stuttering digital buzz, like a sign flickering on.
dur = 0.45
tt = t(dur)
buzz = np.sign(np.sin(2 * np.pi * 120 * tt)) * 0.4 + hp(rng.standard_normal(len(tt)), 3000) * 0.3
gate = (np.floor(tt / 0.03) % 3 != 1) * np.clip((dur - tt) / 0.1, 0, 1)
crush = np.round(buzz * 6) / 6
save('glitch', lp(crush * gate, 6000), -9.0)

# Ticket gate: the IC pass taps the reader (a bright "pi!" beep), then the
# gate's flaps snap open.
x = np.zeros(int(0.9 * SR))
tt = t(0.16)
beep = (np.sin(2 * np.pi * 2650 * tt) + 0.25 * np.sin(2 * np.pi * 5300 * tt)) * np.clip(tt / 0.004, 0, 1) * np.clip((0.16 - tt) / 0.01, 0, 1)
place(x, beep, 0.0)
n = int(0.12 * SR)
place(x, lp(hp(rng.standard_normal(n), 300), 2500) * env(n, 0.002, 0.03) * 0.8, 0.42)
place(x, lp(rng.standard_normal(n), 220) * env(n, 0.001, 0.04) * 1.2, 0.42)
save('gate', x, -3.0)

# Station chime: a soft two-note "ding-dong" as a station sign pulls in.
partials = [(1, 1.0, 1.0), (2.0, 0.3, 0.5), (3.01, 0.12, 0.35)]
x = np.zeros(int(1.4 * SR))
place(x, bell(1318.5, partials, 1.2, 0.45), 0.0)
place(x, bell(1046.5, partials, 1.2, 0.5), 0.2, 0.9)
save('chime', x, -6.0)

# Wand sweep: a shimmering glissando of tiny bells rising up the scale.
x = np.zeros(int(1.4 * SR))
partials = [(1, 1.0, 1.0), (2.76, 0.35, 0.5), (5.4, 0.15, 0.3)]
for i in range(18):
    f = 1400 * 2 ** (i / 9)
    place(x, bell(f, partials, 0.6, 0.18), i * 0.032 + rng.uniform(0, 0.008), 0.5 + 0.5 * np.sin(np.pi * i / 18))
air = hp(rng.standard_normal(len(x)), 6000) * env(len(x), 0.35, 0.3) * 0.08
save('wand', x + air, -5.0)
