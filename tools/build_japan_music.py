import subprocess, sys, wave
import numpy as np

# The music for the Japan edit: a 60-second cut of "Electric Love" (BØRNS).
# The song is a steady 119.88 BPM with its first beat 0.19 s in, so bar b
# starts at 0.19 + b * 2.002 s. The cut plays bars 2-9 (soft intro, groove,
# first verse), jumps on the bar line to bar 22 (the build) through the whole
# first chorus to bar 41, then jumps to bar 107 so the song's own ending
# closes the film. Bars 10/22 and 42/107 sound almost the same, and each
# jump is a 30 ms equal-power crossfade that ends just after the bar line.
#
#   python3 -I tools/build_japan_music.py "BØRNS - Electric Love.mp3" video/src/japan/audio/electric-love-edit.mp3
SR = 48000
BPM = 119.88
FIRST_BEAT = 0.19
BAR = 4 * 60 / BPM
bar = lambda b: FIRST_BEAT + b * BAR
PARTS = [(2, 10), (22, 42), (107, None)]
END = 218.5  # the song has faded to silence by here
src, out = sys.argv[1], sys.argv[2]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                     check=True, capture_output=True).stdout
song = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
idx = lambda s: int(round(s * SR))
XF = idx(0.030)
LEAD = idx(0.025)  # the fade is centred 10 ms before the bar line, ending 5 ms after
pieces = []
for a, b in PARTS:
    start = bar(a)
    stop = bar(b) if b is not None else END
    # Each piece carries LEAD samples before its bar line and XF - LEAD after
    # its end, so neighbours overlap by XF around the cut.
    pieces.append(song[idx(start) - LEAD: idx(stop) + XF - LEAD])
film = pieces[0]
for p in pieces[1:]:
    t = np.linspace(0, np.pi / 2, XF)[:, None]
    head, tail = film[:-XF], film[-XF:]
    film = np.concatenate([head, tail * np.cos(t) + p[:XF] * np.sin(t), p[XF:]])
# Drop the lead-in so film time 0 is bar 2's downbeat.
film = film[LEAD:]
pcm = (np.clip(film, -1, 1) * 32767).astype(np.int16)
tmp = out + '.wav'
with wave.open(tmp, 'w') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(pcm.tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-c:a', 'libmp3lame', '-b:a', '256k', out], check=True)
import os; os.remove(tmp)
lengths = [(bar(b) if b is not None else END) - bar(a) for a, b in PARTS]
print('film length', round(len(film) / SR, 3), 's; jumps at', [round(sum(lengths[:i]), 4) for i in (1, 2)])
