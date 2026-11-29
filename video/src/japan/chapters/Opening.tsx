import { stagger } from "animejs";
import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from "remotion";
import { all, one, useAnimeTimeline } from "../../lib/anime";
import { Chapter, Cut, useAt, useLocal } from "../kit/Cut";
import { Bokeh, Flare } from "../kit/Finish";
import { GlitterTrail } from "../kit/Fx";
import { Photo, shake } from "../kit/Photo";
import { PlaceTitle } from "../kit/Title";
import { CabinWindow, GLASS_CENTER } from "../kit/Window";
import { CHAPTERS, beat, ms } from "../timeline";
import { MINCHO, PINK, PINK_RGB, SANS, SERIF } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- Hook: film beats 0-4, the song's soft intro ----------
// A streak of light draws a hairline in the dark and her name resolves above
// it. Her travel pass flies in, taps the gate reader on beat 3 and the gate
// doors part on the half beat before the groove, onto the plane window.

const TAP = beat(3);
const GATE_OPEN = beat(3.75);
const MINT = "120 255 200";

const Backdrop: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 42%, #2B1642 0%, #130A24 52%, #06030D 100%)" }}>
      <AbsoluteFill style={{ opacity: interpolate(f, [0, 20], [0, 1], clamp) }}>
        <Bokeh seed="hook" count={18} opacity={0.5} colors={["255 150 200", "255 210 160", "150 190 255"]} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Waves: React.FC<{ readonly size: number; readonly color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round">
    <path d="M6 8.6a4.8 4.8 0 0 1 0 6.8" />
    <path d="M9.4 6.1a8.6 8.6 0 0 1 0 11.8" />
    <path d="M12.8 3.6a12.4 12.4 0 0 1 0 16.8" />
  </svg>
);

const Pass: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: "relative",
        width: 440,
        height: 278,
        borderRadius: 26,
        overflow: "hidden",
        background: "linear-gradient(135deg, #34103C 0%, #66205E 44%, #C4307F 100%)",
        boxShadow: "0 40px 80px rgb(0 0 0 / 0.55), inset 0 0 0 1.5px rgb(255 255 255 / 0.22)",
      }}
    >
      <svg width={440} height={278} style={{ position: "absolute", opacity: 0.13 }}>
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} d={`M-20 ${40 + i * 18} C120 ${10 + i * 18} 300 ${80 + i * 18} 460 ${30 + i * 18}`} fill="none" stroke="white" strokeWidth={1} />
        ))}
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(115deg, transparent 28%, rgb(255 190 230 / 0.5) 40%, rgb(170 220 255 / 0.5) 48%, rgb(255 240 190 / 0.45) 56%, transparent 68%)",
          backgroundSize: "300% 100%",
          backgroundPosition: `${110 - ((f * 3) % 140)}% 0`,
          mixBlendMode: "screen",
        }}
      />
      <div style={{ position: "absolute", left: 30, top: 22, fontFamily: SERIF, fontStyle: "italic", fontSize: 68, lineHeight: 1, color: "white" }}>Fraela</div>
      <div style={{ position: "absolute", left: 33, top: 100, fontFamily: SANS, fontWeight: 600, fontSize: 16, letterSpacing: "0.42em", color: "rgb(255 230 242 / 0.85)" }}>
        日本 · JAPAN
      </div>
      <div
        style={{
          position: "absolute",
          left: 33,
          top: 166,
          width: 66,
          height: 50,
          borderRadius: 9,
          background: "linear-gradient(135deg, #FFF0B8 0%, #E3B54A 50%, #B98A2C 100%)",
          boxShadow: "inset 0 0 0 1px rgb(120 80 10 / 0.4)",
        }}
      >
        <div style={{ position: "absolute", left: 0, right: 0, top: 24, height: 1.5, backgroundColor: "rgb(120 80 10 / 0.45)" }} />
        <div style={{ position: "absolute", top: 0, bottom: 0, left: 32, width: 1.5, backgroundColor: "rgb(120 80 10 / 0.45)" }} />
      </div>
      <div style={{ position: "absolute", right: 26, top: 22 }}>
        <Waves size={54} color="rgb(255 255 255 / 0.8)" />
      </div>
      <div style={{ position: "absolute", right: 30, bottom: 20, fontFamily: MINCHO, fontWeight: 800, fontSize: 46, color: "rgb(255 255 255 / 0.92)" }}>旅</div>
    </div>
  );
};

const Reader: React.FC = () => {
  const f = useCurrentFrame();
  const tapped = f >= TAP;
  const k = tapped ? interpolate(f - TAP, [0, 14], [1, 0.55], clamp) : 0;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 700,
          top: 1330,
          width: 300,
          height: 200,
          borderRadius: 34,
          background: "linear-gradient(160deg, #2A2633 0%, #121019 100%)",
          boxShadow: "0 30px 60px rgb(0 0 0 / 0.5), inset 0 1.5px 0 rgb(255 255 255 / 0.12)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 60,
            right: 60,
            top: 20,
            height: 6,
            borderRadius: 3,
            backgroundColor: tapped ? `rgb(${MINT})` : "#3A3546",
            boxShadow: tapped ? `0 0 ${18 * k}px ${4 * k}px rgb(${MINT} / 0.8)` : "none",
          }}
        />
        <Waves size={96} color={tapped ? `rgb(${MINT} / 0.95)` : "rgb(255 255 255 / 0.45)"} />
      </div>
      {[0, 5].map((d) => {
        const t = f - TAP - d;
        if (t < 0 || t > 18) {
          return null;
        }
        const r = 70 + t * 22;
        return (
          <div
            key={d}
            style={{
              position: "absolute",
              left: 850 - r,
              top: 1430 - r,
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              border: `${4 - t * 0.15}px solid rgb(${MINT} / ${1 - t / 18})`,
              boxShadow: `0 0 20px rgb(${MINT} / ${0.6 * (1 - t / 18)})`,
              boxSizing: "border-box",
            }}
          />
        );
      })}
    </>
  );
};

const EdgeLight: React.FC<{ readonly side: "left" | "right" }> = ({ side }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [GATE_OPEN - 4, GATE_OPEN], [0, 1], clamp);
  return o > 0 ? (
    <div
      style={{
        position: "absolute",
        top: 0,
        bottom: 0,
        [side]: 0,
        width: 5,
        backgroundColor: "white",
        boxShadow: `0 0 18px 4px rgb(${MINT} / 0.9), 0 0 60px 10px rgb(${PINK_RGB} / 0.5)`,
        opacity: o,
      }}
    />
  ) : null;
};

const NAME = Array.from("Fraela");

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const root = useAnimeTimeline((tl, el) => {
    tl.add(one(el, ".hair"), { scaleX: [0, 1], duration: ms(beat(1) - 3), ease: "linear" }, ms(3));
    tl.add(
      all(el, ".jp"),
      { opacity: [0, 1], filter: ["blur(12px)", "blur(0px)"], duration: 600, ease: "outQuad", delay: stagger(120) },
      ms(beat(0.7)),
    );
    tl.add(
      all(el, ".lt"),
      { opacity: [0, 1], y: [50, 0], filter: ["blur(18px)", "blur(0px)"], duration: 640, ease: "outExpo", delay: stagger(60) },
      ms(beat(1)),
    );
    tl.add(
      one(el, ".en"),
      { clipPath: ["inset(0% 50% 0% 50%)", "inset(0% 0% 0% 0%)"], opacity: [0, 1], duration: 620, ease: "inOutQuart" },
      ms(beat(1.6)),
    );
    // The pass flies up, then slides across to the reader and lands on beat 3.
    tl.add(
      one(el, ".pass"),
      { y: [900, 0], rotate: [16, -6], rotateX: [50, 0], duration: 360, ease: "outBack(1.2)" },
      ms(beat(2)),
    );
    tl.add(
      one(el, ".pass"),
      { x: [0, 300], y: [0, 170], rotate: [-6, 2], scale: [1, 0.72], duration: 200, ease: "inQuad" },
      ms(TAP) - 200,
    );
    tl.add(one(el, ".left"), { x: [0, -620], duration: 380, ease: "inOutQuart" }, ms(GATE_OPEN));
    tl.add([one(el, ".right"), one(el, ".pass-wrap")], { x: [0, 620], duration: 380, ease: "inOutQuart" }, ms(GATE_OPEN));
    tl.add(
      one(el, ".title"),
      { scale: [1, 1.9], opacity: [1, 0], filter: ["blur(0px)", "blur(14px)"], duration: 260, ease: "inQuad" },
      ms(GATE_OPEN),
    );
  });
  const streakX = interpolate(f, [3, beat(1)], [280, 800], clamp);
  const streak = interpolate(f, [0, 3, beat(1), beat(1) + 6], [0, 0.9, 0.9, 0], clamp);
  const shine = interpolate(f, [beat(1.9), beat(2.7)], [-30, 130], clamp);
  return (
    <AbsoluteFill ref={root}>
      <div className="left" style={{ position: "absolute", left: 0, top: 0, width: 540, height: 1920, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}>
          <Backdrop />
        </div>
        <EdgeLight side="right" />
      </div>
      <div className="right" style={{ position: "absolute", left: 540, top: 0, width: 540, height: 1920, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: -540, top: 0, width: 1080, height: 1920 }}>
          <Backdrop />
          <Reader />
        </div>
        <EdgeLight side="left" />
      </div>
      <div className="title" style={{ position: "absolute", inset: 0, transformOrigin: "540px 860px" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 600, textAlign: "center", fontFamily: MINCHO, fontWeight: 500, fontSize: 50, letterSpacing: "0.6em", paddingLeft: "0.6em", color: "rgb(255 214 232)" }}>
          {Array.from("日本").map((c) => (
            <span key={c} className="jp" style={{ display: "inline-block", opacity: 0, filter: "blur(12px)" }}>
              {c}
            </span>
          ))}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 690, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 250, lineHeight: 1.05, color: "#FFF6FA", textShadow: `0 10px 60px rgb(${PINK_RGB} / 0.4)` }}>
          {NAME.map((c, i) => (
            <span key={i} className="lt" style={{ display: "inline-block", opacity: 0, transform: "translateY(50px)", filter: "blur(18px)" }}>
              {c}
            </span>
          ))}
          <div aria-hidden style={{ position: "absolute", inset: 0, textShadow: "none", opacity: f > beat(1.85) && f < beat(2.75) ? 0.95 : 0 }}>
            {NAME.map((c, i) => (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  color: "transparent",
                  backgroundImage: `linear-gradient(105deg, transparent ${shine - 16}%, rgb(255 255 255) ${shine}%, transparent ${shine + 16}%)`,
                  backgroundSize: `${NAME.length * 100}% 100%`,
                  backgroundPosition: `${(i / (NAME.length - 1)) * 100}% 0`,
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                }}
              >
                {c}
              </span>
            ))}
          </div>
        </div>
        <div
          className="hair"
          style={{
            position: "absolute",
            left: 280,
            top: 990,
            width: 520,
            height: 3,
            borderRadius: 2,
            background: `linear-gradient(90deg, transparent, ${PINK} 18%, ${PINK} 82%, transparent)`,
            boxShadow: `0 0 14px rgb(${PINK_RGB}), 0 0 30px rgb(${PINK_RGB} / 0.6)`,
            transformOrigin: "0% 50%",
            transform: "scaleX(0)",
          }}
        />
        <div
          className="en"
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1022,
            textAlign: "center",
            fontFamily: SANS,
            fontWeight: 600,
            fontSize: 28,
            letterSpacing: "0.62em",
            paddingLeft: "0.62em",
            color: "rgb(255 236 246 / 0.9)",
            opacity: 0,
            clipPath: "inset(0% 50% 0% 50%)",
          }}
        >
          IN JAPAN
        </div>
        <Flare x={streakX} y={991} power={streak} rgb="255 170 210" />
      </div>
      <div className="pass-wrap" style={{ position: "absolute", inset: 0, perspective: 1400, perspectiveOrigin: "540px 1300px" }}>
        <div className="pass" style={{ position: "absolute", left: 320, top: 1170, transform: "translateY(900px) rotate(16deg)" }}>
          <Pass />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const HookChapter: React.FC = () => (
  <Chapter name="Hook · her pass" from={CHAPTERS.hook[0]} to={CHAPTERS.hook[1]} tail={14}>
    <Hook />
  </Chapter>
);

// ---------- Narita: film beats 4-16, the groove comes in ----------

// From the gate straight to her window seat: the shade lifts on the groove,
// her selfie floats in the glass like a reflection, and we push out through
// the window into the clouds.
const WindowSeat: React.FC = () => {
  const f = useCurrentFrame();
  const local = useLocal();
  const open = interpolate(f, [local(4), local(5.2)], [0.1, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const reflection = Math.min(
    interpolate(f, [local(5), local(6)], [0, 0.32], clamp),
    interpolate(f, [local(7), local(7.6)], [0.32, 0], clamp),
  );
  const drift = interpolate(f, [0, local(7)], [1, 1.05], clamp);
  const push = interpolate(f, [local(7), local(8)], [1, 6], { ...clamp, easing: Easing.in(Easing.cubic) });
  const white = interpolate(f, [local(7.55), local(8)], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${drift * push})`, transformOrigin: `${GLASS_CENTER.x}px ${GLASS_CENTER.y}px` }}>
        <CabinWindow palette="day" open={open} reflection={{ page: 2, opacity: reflection, pos: "center 30%" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: "white", opacity: white }} />
    </AbsoluteFill>
  );
};

// An immigration stamp in red ink: rough edges and specks where the ink
// didn't take, multiplied onto the photo.
const InkStamp: React.FC<{ readonly className?: string; readonly style?: React.CSSProperties }> = ({ className, style }) => (
  <div className={className} style={{ position: "absolute", width: 500, height: 330, mixBlendMode: "multiply", ...style }}>
    <svg width={500} height={330} viewBox="0 0 500 330" style={{ overflow: "visible" }}>
      <defs>
        <filter id="ink" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="7" result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="5" xChannelSelector="R" yChannelSelector="G" result="rough" />
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="1" seed="3" result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -6 0 0 0 3.96" result="holes" />
          <feComposite in="rough" in2="holes" operator="in" />
        </filter>
      </defs>
      <g filter="url(#ink)" fill="#C8202C" stroke="#C8202C">
        <rect x={10} y={10} width={480} height={310} rx={30} fill="none" strokeWidth={9} />
        <rect x={25} y={25} width={450} height={280} rx={20} fill="none" strokeWidth={3} />
        <text x={250} y={74} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={28} letterSpacing={8} stroke="none">
          JAPAN · 日本国
        </text>
        <line x1={52} y1={96} x2={448} y2={96} strokeWidth={3} />
        <text x={250} y={198} textAnchor="middle" fontFamily={MINCHO} fontWeight={800} fontSize={104} stroke="none">
          入国
        </text>
        <line x1={52} y1={222} x2={448} y2={222} strokeWidth={3} />
        <text x={250} y={274} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={34} letterSpacing={9} stroke="none">
          ARRIVED · NARITA
        </text>
      </g>
    </svg>
  </div>
);

const Welcome: React.FC = () => {
  const f = useCurrentFrame();
  const local = useLocal();
  const root = useAnimeTimeline((tl, el) => {
    tl.add(
      all(el, ".yo"),
      { opacity: [0, 1], y: [40, 0], filter: ["blur(16px)", "blur(0px)"], duration: 560, ease: "outExpo", delay: stagger(80) },
      ms(local(8.5)),
    );
    tl.add(
      one(el, ".wel"),
      { clipPath: ["inset(0% 0% 100% 0%)", "inset(0% 0% 0% 0%)"], opacity: [0, 1], duration: 600, ease: "inOutQuart" },
      ms(local(9)),
    );
    tl.add(one(el, ".stamp"), { scale: [2, 0.82], rotate: [-28, -9], opacity: [0, 0.92], duration: 170, ease: "inQuad" }, ms(local(10)) - 170);
  });
  return (
    <AbsoluteFill ref={root} style={{ transform: shake(f, local(10), 20, 9) }}>
      <Photo page={6} enter="zoomIn" pos="center 40%" zoom={[1.02, 1.1]} />
      <AbsoluteFill style={{ background: "linear-gradient(270deg, rgb(10 4 20 / 0.55) 0%, rgb(10 4 20 / 0.2) 22%, transparent 38%)" }} />
      <div
        style={{
          position: "absolute",
          right: 50,
          top: 500,
          writingMode: "vertical-rl",
          fontFamily: MINCHO,
          fontWeight: 800,
          fontSize: 136,
          lineHeight: 1,
          letterSpacing: "0.1em",
          color: "#FFF9F2",
          textShadow: "0 8px 40px rgb(0 0 0 / 0.55)",
        }}
      >
        {Array.from("ようこそ").map((c, i) => (
          <span key={i} className="yo" style={{ display: "inline-block", opacity: 0, transform: "translateY(40px)", filter: "blur(16px)" }}>
            {c}
          </span>
        ))}
      </div>
      <div
        className="wel"
        style={{
          position: "absolute",
          right: 206,
          top: 516,
          writingMode: "vertical-rl",
          fontFamily: SANS,
          fontWeight: 600,
          fontSize: 24,
          letterSpacing: "0.55em",
          color: "rgb(255 245 235 / 0.95)",
          textShadow: "0 2px 12px rgb(0 0 0 / 0.6)",
          opacity: 0,
          clipPath: "inset(0% 0% 100% 0%)",
        }}
      >
        WELCOME TO JAPAN
      </div>
      <InkStamp className="stamp" style={{ left: 560, top: 1560, opacity: 0, transform: "scale(2) rotate(-28deg)" }} />
    </AbsoluteFill>
  );
};

// Arms out in the arrivals hall; on the last beats a comet of glitter loops
// around her and bursts into light, the way into DisneySea.
const TRAIL = [
  { x: -80, y: 1640 },
  { x: 280, y: 1360 },
  { x: 760, y: 1220 },
  { x: 930, y: 900 },
  { x: 700, y: 620 },
  { x: 420, y: 700 },
  { x: 540, y: 900 },
];

const ArmsOut: React.FC = () => {
  const f = useCurrentFrame();
  const local = useLocal();
  const from = local(14.5);
  const length = local(15.85) - from;
  const bloom = interpolate(f, [local(15.45), local(16)], [0, 2.8], { ...clamp, easing: Easing.in(Easing.quad) });
  const white = interpolate(f, [local(15.7), local(16)], [0, 0.92], clamp);
  return (
    <AbsoluteFill>
      <Photo page={4} enter="whipR" pos="center 55%" zoom={[1.06, 1.16]} />
      <GlitterTrail stops={TRAIL} from={from} length={length} seed="arrive" rate={14} />
      <Flare x={540} y={900} power={bloom} rgb="255 214 230" />
      <AbsoluteFill style={{ backgroundColor: "#FFF8F4", opacity: white }} />
    </AbsoluteFill>
  );
};

const NaritaShots: React.FC = () => {
  const at = useAt();
  return (
    <>
      <Cut from={3} to={8} name="Window seat">
        <WindowSeat />
      </Cut>
      <Cut from={8} to={12} name="Welcome to Japan">
        <Welcome />
      </Cut>
      <Cut from={12} to={16} name="Arms out">
        <ArmsOut />
      </Cut>
      <Sequence from={at(4.4)} durationInFrames={at(7) - at(4.4) + 12} name="Title: Narita">
        <PlaceTitle index={0} hold={at(7) - at(4.4)} />
      </Sequence>
    </>
  );
};

export const NaritaChapter: React.FC = () => {
  const [from, to] = CHAPTERS.narita;
  return (
    <Chapter name="Narita" from={from} to={to} pre={beat(4) - beat(3)}>
      <NaritaShots />
    </Chapter>
  );
};
