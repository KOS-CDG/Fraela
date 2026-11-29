import { stagger, svg } from "animejs";
import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from "remotion";
import { all, one, useAnimeTimeline } from "../../lib/anime";
import { heartCurve, toPath } from "../../lib/track";
import { ArrivalStamp, Clouds, NeonText, Polaroid, Shape, STAR4, Twinkles } from "../kit/Decor";
import { Chapter, Cut, useAt } from "../kit/Cut";
import { StationSign } from "../kit/Line";
import { Photo, shake } from "../kit/Photo";
import { CHAPTERS, beat, ms } from "../timeline";
import { NIGHT, PINK, PINK_RGB, ROUND, neon } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- Hook: film beats 0-4, the song's soft intro ----------
// A neon line buzzes on in the dark, eight stations light along it, her
// Fraela Line pass taps the ticket gate (pi!) and the gate opens on the drop.

const GATE_OPEN = beat(3.75);

const Pass: React.FC = () => (
  <div
    style={{
      width: 430,
      height: 272,
      borderRadius: 28,
      background: "linear-gradient(135deg, #FF8CC6 0%, #FF3E9E 55%, #C82A86 100%)",
      boxShadow: "0 30px 60px rgb(0 0 0 / 0.5), inset 0 0 0 4px rgb(255 255 255 / 0.35)",
      fontFamily: ROUND,
      color: "white",
      padding: "26px 30px",
      boxSizing: "border-box",
      position: "relative",
    }}
  >
    <div style={{ fontSize: 46, fontWeight: 800, letterSpacing: 3 }}>FRAELA PASS</div>
    <div style={{ fontSize: 26, fontWeight: 800, opacity: 0.9 }}>フラエラ線 · FR01 → FR08</div>
    <div
      style={{
        position: "absolute",
        left: 30,
        bottom: 30,
        width: 70,
        height: 52,
        borderRadius: 10,
        background: "linear-gradient(135deg, #FFE9A8, #E7B640)",
      }}
    />
    <Shape d={STAR4} size={70} color="white" style={{ right: 34, bottom: 30 }} />
  </div>
);

const Reader: React.FC = () => (
  <div
    className="reader"
    style={{
      position: "absolute",
      left: 700,
      top: 1340,
      width: 300,
      height: 190,
      borderRadius: 30,
      backgroundColor: "#1B1530",
      border: "6px solid #3A2F5C",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: ROUND,
      fontWeight: 800,
      fontSize: 54,
      color: "rgb(255 255 255 / 0.85)",
    }}
  >
    IC ))))
  </div>
);

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const LINE = "M110 860 L970 860";
  const root = useAnimeTimeline((tl, el) => {
    tl.add(
      svg.createDrawable(all(el, ".line-path")),
      { draw: ["0 0", "0 1"], duration: ms(beat(1)), ease: "inOutQuad" },
      0,
    );
    tl.add(
      all(el, ".stop"),
      { scale: [0, 1], duration: 300, ease: "outBack(3)", delay: stagger(ms(beat(0.12))) },
      ms(beat(0.9)),
    );
    // The pass flies up, then swipes across to the reader and lands on beat 3.
    tl.add(
      one(el, ".pass"),
      { y: [900, 0], rotate: [18, -8], duration: 300, ease: "outBack(1.2)" },
      ms(beat(2)),
    );
    tl.add(
      one(el, ".pass"),
      { x: [0, 310], y: [0, 240], rotate: [-8, 4], scale: [1, 0.7], duration: 200, ease: "inQuad" },
      ms(beat(3)) - 200,
    );
    tl.add(
      one(el, ".pi"),
      { scale: [0, 1.15, 1], opacity: [0, 1], duration: 260, ease: "outBack(3)" },
      ms(beat(3)),
    );
    tl.add(
      one(el, ".left"),
      { x: [0, -620], duration: 380, ease: "inOutQuart" },
      ms(GATE_OPEN),
    );
    tl.add(
      [one(el, ".right"), one(el, ".pass-wrap")],
      { x: [0, 620], duration: 380, ease: "inOutQuart" },
      ms(GATE_OPEN),
    );
    tl.add(
      one(el, ".title"),
      { scale: [1, 2.6], opacity: [1, 0], duration: 380, ease: "inQuad" },
      ms(GATE_OPEN),
    );
  });
  const tapped = frame >= beat(3);
  const glow = tapped ? interpolate(frame - beat(3), [0, 12], [1, 0.5], clamp) : 0;
  const buzz = frame < beat(1) ? (Math.sin(frame * 1.9) > 0 ? 1 : 0.6) : 1;
  return (
    <AbsoluteFill ref={root}>
      <div className="left" style={{ position: "absolute", left: 0, top: 0, width: 540, height: 1920, backgroundColor: NIGHT }}>
        <div style={{ position: "absolute", right: 0, top: 1160, width: 8, height: 760, backgroundColor: PINK, boxShadow: neon(PINK_RGB, 0.6) }} />
      </div>
      <div className="right" style={{ position: "absolute", left: 540, top: 0, width: 540, height: 1920, backgroundColor: NIGHT }}>
        <div style={{ position: "absolute", left: 0, top: 1160, width: 8, height: 760, backgroundColor: PINK, boxShadow: neon(PINK_RGB, 0.6) }} />
        <div style={{ position: "absolute", inset: 0, transform: "translateX(-540px)" }}>
          <Reader />
          <div
            style={{
              position: "absolute",
              left: 700,
              top: 1340,
              width: 300,
              height: 190,
              borderRadius: 30,
              boxShadow: tapped ? neon("120 255 190", 1.4 * glow) : "none",
              border: tapped ? "6px solid #7CFFB8" : "none",
              boxSizing: "border-box",
            }}
          />
        </div>
      </div>
      <div className="title" style={{ position: "absolute", inset: 0 }}>
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: buzz }}>
          <path className="line-path" d={LINE} stroke={PINK} strokeWidth={12} strokeLinecap="round" fill="none" style={{ filter: `drop-shadow(0 0 12px rgb(${PINK_RGB}))` }} />
        </svg>
        {Array.from({ length: 8 }, (_, i) => (
          <div
            key={i}
            className="stop"
            style={{
              position: "absolute",
              left: 110 + i * (860 / 7) - 18,
              top: 842,
              width: 36,
              height: 36,
              borderRadius: "50%",
              backgroundColor: "white",
              border: `7px solid ${PINK}`,
              boxSizing: "border-box",
              transform: "scale(0)",
            }}
          />
        ))}
        <NeonText text="FRAELA LINE" rgb={PINK_RGB} on={beat(1.5)} size={116} style={{ left: 0, right: 0, top: 560, textAlign: "center", letterSpacing: 6 }} />
        <NeonText text="フラエラ線 · JAPAN 2026" rgb="140 220 255" on={beat(1.9)} size={44} style={{ left: 0, right: 0, top: 960, textAlign: "center", letterSpacing: 4 }} />
      </div>
      <div className="pass-wrap" style={{ position: "absolute", inset: 0 }}>
        <div className="pass" style={{ position: "absolute", left: 325, top: 1060, transform: "translateY(900px) rotate(18deg)" }}>
          <Pass />
        </div>
        <div
          className="pi"
          style={{
            position: "absolute",
            left: 610,
            top: 1150,
            fontFamily: ROUND,
            fontWeight: 800,
            fontSize: 110,
            color: "white",
            textShadow: neon("120 255 190", 1.2),
            opacity: 0,
            transform: "scale(0)",
          }}
        >
          pi!
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const HookChapter: React.FC = () => (
  <Chapter name="Hook · the Fraela Line pass" from={CHAPTERS.hook[0]} to={CHAPTERS.hook[1]} tail={14}>
    <Hook />
  </Chapter>
);

// ---------- FR01 Narita: film beats 4-16, the groove comes in ----------

const PlaneWindow: React.FC = () => {
  const frame = useCurrentFrame();
  const at = useAt();
  const push = interpolate(frame, [at(7), at(8)], [1, 6], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const white = interpolate(frame, [at(7.5), at(8)], [0, 1], clamp);
  const root = useAnimeTimeline((tl, el) => {
    tl.add(
      one(el, ".snap"),
      { scale: [0, 1], rotate: [-30, -7], duration: 520, ease: "outBack(1.8)" },
      ms(at(4.5)),
    );
    [5.5, 6.5].forEach((b) =>
      tl.add(
        one(el, ".snap"),
        { scale: [{ to: 1.06, duration: 80 }, { to: 1, duration: 260 }], ease: "outQuad" },
        ms(at(b)),
      ),
    );
  });
  return (
    <AbsoluteFill ref={root} style={{ backgroundColor: "#EDE3D6" }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 42%" }}>
        <div
          style={{
            position: "absolute",
            left: 190,
            top: 300,
            width: 700,
            height: 1000,
            borderRadius: 330,
            overflow: "hidden",
            background: "linear-gradient(180deg, #5DB6FF 0%, #A8DBFF 60%, #EAF6FF 100%)",
            boxShadow: "0 0 0 34px #F7F1E8, 0 0 0 46px #D9CCBC, inset 0 0 60px rgb(0 40 90 / 0.4)",
          }}
        >
          <Clouds seed="window" speed={1.3} />
        </div>
        <div
          style={{
            position: "absolute",
            left: 330,
            top: 250,
            width: 420,
            height: 70,
            borderRadius: 35,
            backgroundColor: "#E6DCCD",
            boxShadow: "inset 0 -6px 0 rgb(0 0 0 / 0.08)",
          }}
        />
      </AbsoluteFill>
      <Polaroid
        className="snap"
        page={2}
        width={400}
        caption="on my way ♡"
        pos="center 30%"
        style={{ left: 610, top: 800, transform: "scale(0)" }}
      />
      <div style={{ position: "absolute", inset: 0, backgroundColor: "white", opacity: white }} />
    </AbsoluteFill>
  );
};

const Welcome: React.FC = () => {
  const frame = useCurrentFrame();
  const at = useAt();
  const local = (b: number) => at(b) - at(8);
  const root = useAnimeTimeline((tl, el) => {
    tl.add(
      all(el, ".yo"),
      { y: [-260, 0], scale: [0.3, 1], opacity: [0, 1], duration: 420, ease: "outBack(2.4)", delay: stagger(70) },
      ms(local(8.5)),
    );
    tl.add(
      one(el, ".stamp"),
      { scale: [2.6, 1], rotate: [-34, -12], opacity: [0, 0.94], duration: 200, ease: "inQuad" },
      ms(local(10)) - 200,
    );
  });
  return (
    <AbsoluteFill ref={root} style={{ transform: shake(frame, local(10), 26, 10) }}>
      <Photo page={6} enter="zoomIn" pos="center 40%" zoom={[1.02, 1.12]} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center" }}>
        {Array.from("ようこそ").map((c, i) => (
          <span
            key={i}
            className="yo"
            style={{
              display: "inline-block",
              fontFamily: ROUND,
              fontWeight: 800,
              fontSize: 150,
              color: "white",
              WebkitTextStroke: `10px ${PINK}`,
              paintOrder: "stroke",
              textShadow: "0 10px 0 rgb(120 0 60 / 0.35)",
              opacity: 0,
              transform: "translateY(-260px) scale(0.3)",
            }}
          >
            {c}
          </span>
        ))}
      </div>
      <ArrivalStamp className="stamp" style={{ left: 500, top: 1520, opacity: 0, transform: "scale(2.6) rotate(-34deg)" }} />
    </AbsoluteFill>
  );
};

// A sparkling wand stroke that draws a heart, the way into DisneySea.
export const WandHeart: React.FC<{ readonly at: number; readonly length: number }> = ({ at, length }) => {
  const d = toPath(heartCurve(540, 880, 15));
  const root = useAnimeTimeline((tl, el) => {
    tl.add(
      svg.createDrawable(one(el, ".wand")),
      { draw: ["0 0", "0 1"], duration: ms(length), ease: "inOutSine" },
      ms(at),
    );
  });
  return (
    <AbsoluteFill ref={root}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <path className="wand" d={d} fill="none" stroke="white" strokeWidth={16} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px rgb(${PINK_RGB})) drop-shadow(0 0 26px rgb(${PINK_RGB}))` }} />
      </svg>
      <Twinkles seed="wand" count={18} color="#FFF3B0" area={[260, 560, 560, 640]} />
    </AbsoluteFill>
  );
};

export const NaritaChapter: React.FC = () => {
  const [from, to] = CHAPTERS.narita;
  return (
    <Chapter name="FR01 Narita" from={from} to={to} pre={beat(4) - beat(3)}>
      <NaritaShots />
    </Chapter>
  );
};

const NaritaShots: React.FC = () => {
  const at = useAt();
  return (
    <>
      <Cut from={3} to={8} name="Plane window">
        <PlaneWindow />
      </Cut>
      <Cut from={8} to={12} name="Welcome to Japan">
        <Welcome />
      </Cut>
      <Cut from={12} to={16} name="Arms out">
        <Photo page={4} enter="whipR" pos="center 55%" zoom={[1.08, 1.2]}>
          <Twinkles seed="arrive" count={16} color="#FFE48A" />
        </Photo>
      </Cut>
      <Sequence from={at(14.5)} durationInFrames={at(16) - at(14.5)} name="Wand heart">
        <WandHeart at={0} length={at(16) - at(14.5) - 2} />
      </Sequence>
      <Sequence from={at(4.4)} durationInFrames={at(7) - at(4.4) + 12} name="Station FR01">
        <StationSign index={0} hold={at(7) - at(4.4)} />
      </Sequence>
    </>
  );
};

