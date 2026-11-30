import { Video } from "@remotion/media";
import { stagger } from "animejs";
import React from "react";
import { AbsoluteFill, Img, interpolate, Sequence, useCurrentFrame } from "remotion";
import { all, one, useAnimeTimeline } from "../../lib/anime";
import { Chapter, Cut, useAt, useLocal } from "../kit/Cut";
import { Leaves } from "../kit/Decor";
import { Bokeh, LightLeak } from "../kit/Finish";
import { Shots, bump, useBeats } from "../kit/Fx";
import { Flash, shake } from "../kit/Photo";
import { PlaceTitle } from "../kit/Title";
import { CLIPS, photo } from "../media";
import { CHAPTERS, ms } from "../timeline";
import { INK, MINCHO, SANS, SERIF } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- Kimono at Senso-ji: film beats 88-104, the chorus at full tilt ----------

// clips/kimono.mp4 is Dhale's vidfrae.mov from 9.0 s to 17.0 s, graded.
const CLIP_START = 9.0;
const sourceFrame = (seconds: number) => Math.round((seconds - CLIP_START) * 30);

// Dhale's video: the spin (source 13.3-16.1 s at 1.4x) lands its two
// arms-open moments on beats 88 and 92. The clip is landscape, so it plays
// in a clean card over a soft, enlarged copy of itself.
const SPIN_FROM = sourceFrame(13.3);
const KIMONO_RED = "#B3121F";

const Spin: React.FC = () => {
  const f = useCurrentFrame();
  const beats = useBeats();
  const z = bump(f, beats(88, 92, 88), 0.03, 8);
  const root = useAnimeTimeline((tl, el) => {
    tl.add(
      one(el, ".card"),
      { scale: [0.82, 1], opacity: [0, 1], filter: ["blur(14px)", "blur(0px)"], duration: 460, ease: "outExpo" },
      0,
    );
  });
  return (
    <AbsoluteFill ref={root} style={{ backgroundColor: "#CFE6F7" }}>
      <AbsoluteFill style={{ filter: "blur(36px) brightness(0.8) saturate(1.2)", transform: "scale(1.3)" }}>
        <Video src={CLIPS.kimono} muted trimBefore={SPIN_FROM} playbackRate={1.4} objectFit="cover" style={{ width: "100%", height: "100%" }} />
      </AbsoluteFill>
      <Bokeh seed="spin" count={14} opacity={0.45} colors={["255 200 225", "255 240 210", "190 225 255"]} />
      <Leaves count={20} seed="spin" speed={0.8} colors={["#FF9EC7", "#FFC1DA", "#E8442E", "#F6B13D"]} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${z})` }}>
        <div className="card" style={{ position: "absolute", left: 40, top: 560, width: 1000, height: 750, opacity: 0, transform: "scale(0.82)", filter: "blur(14px)" }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 30,
              overflow: "hidden",
              boxShadow: "0 40px 90px rgb(20 10 40 / 0.45), 0 0 0 2px rgb(255 255 255 / 0.7)",
            }}
          >
            <Video src={CLIPS.kimono} muted trimBefore={SPIN_FROM} playbackRate={1.4} objectFit="cover" style={{ width: "100%", height: "100%" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(150deg, rgb(255 255 255 / 0.16) 0%, transparent 34%)" }} />
          </div>
        </div>
      </div>
      <Flash at={0} length={9} strength={0.8} />
    </AbsoluteFill>
  );
};

// Dhale's video again: she waves from under the maples (source 9.4 s on).
const Wave: React.FC = () => (
  <AbsoluteFill>
    <Video src={CLIPS.kimono} muted trimBefore={sourceFrame(9.4)} objectFit="cover" style={{ width: "100%", height: "100%", objectPosition: "38% 50%" }} />
    <Leaves count={14} seed="wave" speed={0.7} />
    <LightLeak at={3} length={20} hue="gold" from="right" />
  </AbsoluteFill>
);

// An omikuji slip unrolls over the fortune drawers: 大吉, great blessing,
// and love is close by. The temple seal is pressed on last.
const Omikuji: React.FC = () => {
  const f = useCurrentFrame();
  const local = useLocal();
  const root = useAnimeTimeline((tl, el) => {
    tl.add(
      one(el, ".slip"),
      { clipPath: ["inset(0% 0% 100% 0%)", "inset(0% 0% 0% 0%)"], y: [-40, 0], duration: 440, ease: "outQuart" },
      0,
    );
    tl.add(
      all(el, ".kichi"),
      { scale: [2.2, 1], opacity: [0, 1], filter: ["blur(14px)", "blur(0px)"], duration: 260, ease: "outQuad", delay: stagger(110) },
      ms(local(100.5)),
    );
    tl.add(all(el, ".line"), { y: [24, 0], opacity: [0, 1], duration: 320, ease: "outQuad", delay: stagger(80) }, ms(local(100.9)));
    tl.add(
      one(el, ".seal"),
      { scale: [2.4, 1], rotate: [-30, -8], opacity: [0, 0.95], duration: 150, ease: "inQuad" },
      ms(local(101.25)) - 150,
    );
  });
  const push = interpolate(f, [0, local(102)], [1, 1.06], clamp);
  return (
    <AbsoluteFill ref={root} style={{ transform: shake(f, local(101.25), 12, 8) }}>
      <Img src={photo(381)} style={{ position: "absolute", inset: -60, width: 1200, height: 2040, objectFit: "cover", filter: "blur(22px) brightness(0.5) saturate(1.1)" }} />
      <Bokeh seed="kuji" count={12} opacity={0.45} colors={["255 214 150", "255 180 200"]} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push}) rotate(-2.5deg)` }}>
        <div
          className="slip"
          style={{
            position: "absolute",
            left: 255,
            top: 290,
            width: 570,
            height: 1260,
            clipPath: "inset(0% 0% 100% 0%)",
            backgroundColor: "#FBF4E6",
            backgroundImage:
              "repeating-linear-gradient(87deg, rgb(140 100 60 / 0.035) 0 1px, transparent 1px 7px), repeating-linear-gradient(3deg, rgb(140 100 60 / 0.03) 0 1px, transparent 1px 11px), radial-gradient(ellipse at 50% 40%, transparent 55%, rgb(150 110 60 / 0.16) 100%)",
            boxShadow: "0 40px 80px rgb(0 0 0 / 0.55)",
            color: INK,
            textAlign: "center",
          }}
        >
          <div style={{ height: 118, backgroundColor: KIMONO_RED, color: "#FFF6EA", fontFamily: MINCHO, fontWeight: 800, fontSize: 60, lineHeight: "118px", letterSpacing: "0.3em", paddingLeft: "0.3em" }}>
            おみくじ
          </div>
          <div style={{ height: 3, margin: "10px 40px 0", backgroundColor: "#C9A24A" }} />
          <div style={{ marginTop: 44, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: MINCHO, fontWeight: 800, fontSize: 230, lineHeight: 1.02, color: KIMONO_RED }}>
            {Array.from("大吉").map((c) => (
              <span key={c} className="kichi" style={{ display: "block", opacity: 0, transform: "scale(2.2)", filter: "blur(14px)" }}>
                {c}
              </span>
            ))}
          </div>
          <div className="line" style={{ marginTop: 26, fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: "0.5em", paddingLeft: "0.5em", opacity: 0 }}>
            DAI-KICHI
          </div>
          <div className="line" style={{ marginTop: 6, fontFamily: SERIF, fontStyle: "italic", fontSize: 50, opacity: 0 }}>
            great blessing
          </div>
          <div className="line" style={{ margin: "30px 70px 0", paddingTop: 26, borderTop: `2px solid ${KIMONO_RED}`, opacity: 0 }}>
            <div style={{ fontFamily: MINCHO, fontWeight: 500, fontSize: 30, letterSpacing: "0.4em", color: KIMONO_RED }}>恋愛</div>
            <div style={{ fontFamily: MINCHO, fontWeight: 800, fontSize: 56, marginTop: 6 }}>すぐそばに</div>
          </div>
          <div className="seal" style={{ position: "absolute", right: 40, bottom: 60, width: 124, height: 124, opacity: 0, transform: "scale(2.4) rotate(-30deg)", mixBlendMode: "multiply" }}>
            <svg width={124} height={124} viewBox="0 0 124 124">
              <defs>
                <filter id="seal-ink" x="-5%" y="-5%" width="110%" height="110%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="4" result="warp" />
                  <feDisplacementMap in="SourceGraphic" in2="warp" scale="4" xChannelSelector="R" yChannelSelector="G" result="rough" />
                  <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="9" result="grain" />
                  <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -6 0 0 0 3.96" result="holes" />
                  <feComposite in="rough" in2="holes" operator="in" />
                </filter>
              </defs>
              <g filter="url(#seal-ink)">
                <rect x={6} y={6} width={112} height={112} rx={10} fill="#C8202C" />
                <text x={62} y={90} textAnchor="middle" fontFamily={MINCHO} fontWeight={800} fontSize={74} fill="#FBF4E6">
                  吉
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const KimonoShots: React.FC = () => {
  const at = useAt();
  return (
    <>
      <Cut from={88} to={92} name="The spin">
        <Spin />
      </Cut>
      <Shots
        shots={[
          [92, 93, 345, "whipL", "center 45%"],
          [93, 94, 341, "punch", "center 35%"],
          [94, 95, 300, "whipR", "center 50%"],
          [95, 96, 369, "punch", "center 40%"],
        ]}
      />
      <Cut from={96} to={99} name="The wave">
        <Wave />
      </Cut>
      <Shots shots={[[99, 100, 381, "zoomIn", "center 40%"]]} />
      <Cut from={100} to={102} name="Omikuji">
        <Omikuji />
      </Cut>
      <Shots
        shots={[
          [102, 102.5, 385, "punch", "center 40%", [1.12, 1.18]],
          [102.5, 103, 421, "cut", "center 45%", [1.18, 1.12]],
          [103, 103.5, 431, "cut", "center 35%", [1.12, 1.18]],
          [103.5, 104, 433, "cut", "center 40%", [1.18, 1.12]],
        ]}
      />
      <Sequence from={at(88.4)} durationInFrames={at(91) - at(88.4) + 12} name="Title: Senso-ji">
        <PlaceTitle index={7} hold={at(91) - at(88.4)} />
      </Sequence>
    </>
  );
};

export const KimonoChapter: React.FC = () => (
  <Chapter name="Kimono at Senso-ji" from={CHAPTERS.kimono[0]} to={CHAPTERS.kimono[1]}>
    <KimonoShots />
  </Chapter>
);
