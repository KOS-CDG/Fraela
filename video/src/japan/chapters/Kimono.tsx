import { Video } from "@remotion/media";
import { stagger } from "animejs";
import React from "react";
import { AbsoluteFill, Img, Sequence, useCurrentFrame } from "remotion";
import { all, one, useAnimeTimeline } from "../../lib/anime";
import { Chapter, Cut, useAt, useLocal } from "../kit/Cut";
import { Leaves, Shape, STAR4, Twinkles, WordSticker } from "../kit/Decor";
import { NeonFrame, Shots, bump, useBeats } from "../kit/Fx";
import { Flash } from "../kit/Photo";
import { CLIPS, photo } from "../media";
import { CHAPTERS, ms } from "../timeline";
import { CREAM, HAND, INK, PINK, PINK_RGB, RED, ROUND } from "../theme";

// ---------- FR08 Kimono at Senso-ji: film beats 88-112, the chorus at full tilt ----------

// clips/kimono.mp4 is Dhale's vidfrae.mov from 9.0 s to 17.0 s, graded.
const CLIP_START = 9.0;
const sourceFrame = (seconds: number) => Math.round((seconds - CLIP_START) * 30);

// Dhale's video: the spin (source 13.3-16.1 s at 1.4x) lands its two
// arms-open moments on beats 88 and 92. The clip is landscape, so it plays
// in a glowing card over a blurred copy of itself.
const SPIN_FROM = sourceFrame(13.3);

const Spin: React.FC = () => {
  const f = useCurrentFrame();
  const beats = useBeats();
  const hits = beats(88, 92, 88);
  const z = bump(f, hits, 0.035, 8);
  const root = useAnimeTimeline((tl, el) => {
    tl.add(one(el, ".card"), { scale: [0.4, 1], rotate: [-12, -2], duration: 420, ease: "outBack(1.6)" }, 0);
    tl.add(one(el, ".kuru"), { scale: [0, 1], rotate: [-60, -8], duration: 360, ease: "outBack(3)" }, ms(hits[1]));
  });
  return (
    <AbsoluteFill ref={root} style={{ backgroundColor: "#CFE6F7" }}>
      <AbsoluteFill style={{ filter: "blur(34px) brightness(0.85) saturate(1.2)", transform: "scale(1.25)" }}>
        <Video src={CLIPS.kimono} muted trimBefore={SPIN_FROM} playbackRate={1.4} objectFit="cover" style={{ width: "100%", height: "100%" }} />
      </AbsoluteFill>
      <Leaves count={22} seed="spin" speed={0.8} colors={["#FF9EC7", "#FFC1DA", "#E8442E", "#F6B13D"]} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${z})` }}>
        <div className="card" style={{ position: "absolute", left: 30, top: 560, width: 1020, height: 765, transform: "scale(0.4) rotate(-12deg)" }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 40, overflow: "hidden", border: "12px solid white", boxSizing: "border-box", boxShadow: "0 30px 70px rgb(30 0 40 / 0.4)" }}>
            <Video src={CLIPS.kimono} muted trimBefore={SPIN_FROM} playbackRate={1.4} objectFit="cover" style={{ width: "100%", height: "100%" }} />
          </div>
          <NeonFrame rgb={PINK_RGB} hits={hits} style={{ inset: -22, borderRadius: 56 }} />
        </div>
      </div>
      <WordSticker className="kuru" text="くるくる" size={86} style={{ left: 610, top: 440, transform: "scale(0)" }} />
      <Twinkles seed="spin-tw" count={14} color="white" />
      <Flash at={0} length={8} strength={0.9} />
    </AbsoluteFill>
  );
};

// Dhale's video again: she waves from under the maples (source 9.4 s on).
const Wave: React.FC = () => {
  const local = useLocal();
  const root = useAnimeTimeline((tl, el) => {
    tl.add(one(el, ".hi"), { scale: [0, 1], rotate: [40, 6], duration: 360, ease: "outBack(3)" }, ms(local(96.5)));
  });
  return (
    <AbsoluteFill ref={root}>
      <Video src={CLIPS.kimono} muted trimBefore={sourceFrame(9.4)} objectFit="cover" style={{ width: "100%", height: "100%", objectPosition: "38% 50%" }} />
      <Leaves count={16} seed="wave" speed={0.7} />
      <WordSticker className="hi" text="やっほー" size={92} color="#46B8F0" style={{ left: 600, top: 1580, transform: "scale(0)" }} />
    </AbsoluteFill>
  );
};

// An omikuji slip unrolls over the fortune drawers: 大吉, great blessing.
const Omikuji: React.FC = () => {
  const local = useLocal();
  const root = useAnimeTimeline((tl, el) => {
    tl.add(one(el, ".slip"), { scaleY: [0, 1], rotate: [-8, -3], duration: 380, ease: "outBack(1.3)" }, 0);
    tl.add(all(el, ".kichi"), { scale: [3, 1], opacity: [0, 1], duration: 170, ease: "inQuad", delay: stagger(120) }, ms(local(101.5)));
    tl.add(one(el, ".seal"), { scale: [2.6, 1], rotate: [-40, -12], opacity: [0, 1], duration: 160, ease: "inQuad" }, ms(local(102.25)));
    tl.add(all(el, ".line"), { y: [30, 0], opacity: [0, 1], duration: 260, ease: "outQuad", delay: stagger(90) }, ms(local(102.4)));
  });
  return (
    <AbsoluteFill ref={root}>
      <Img src={photo(381)} style={{ position: "absolute", inset: -50, width: 1180, height: 2020, objectFit: "cover", filter: "blur(18px) brightness(0.6)" }} />
      <Twinkles seed="kuji" count={16} color="#FFF0A8" />
      <div
        className="slip"
        style={{
          position: "absolute",
          left: 250,
          top: 280,
          width: 580,
          height: 1300,
          transformOrigin: "50% 0%",
          transform: "scaleY(0) rotate(-8deg)",
          backgroundColor: CREAM,
          backgroundImage: "repeating-linear-gradient(90deg, rgb(120 80 40 / 0.04) 0 2px, transparent 2px 9px)",
          boxShadow: "0 30px 70px rgb(0 0 0 / 0.5)",
          fontFamily: ROUND,
          color: INK,
          textAlign: "center",
        }}
      >
        <div style={{ height: 130, backgroundColor: RED, color: "white", fontWeight: 800, fontSize: 66, lineHeight: "130px", letterSpacing: 10 }}>
          おみくじ
        </div>
        <div style={{ marginTop: 50, display: "flex", flexDirection: "column", alignItems: "center", fontWeight: 800, fontSize: 250, lineHeight: 1.02, color: RED }}>
          {Array.from("大吉").map((c) => (
            <span key={c} className="kichi" style={{ display: "block", opacity: 0, transform: "scale(3)" }}>
              {c}
            </span>
          ))}
        </div>
        <div className="line" style={{ marginTop: 30, fontWeight: 800, fontSize: 40, letterSpacing: 8, opacity: 0 }}>
          DAI-KICHI
        </div>
        <div className="line" style={{ fontFamily: HAND, fontSize: 40, marginTop: 14, opacity: 0 }}>
          great blessing
        </div>
        <div className="line" style={{ margin: "34px 60px 0", paddingTop: 26, borderTop: `4px solid ${RED}`, fontWeight: 800, fontSize: 50, opacity: 0 }}>
          恋愛 <span style={{ color: PINK }}>♡</span> すぐそばに
        </div>
        <div
          className="seal"
          style={{
            position: "absolute",
            right: 34,
            top: 620,
            width: 120,
            height: 120,
            borderRadius: 18,
            border: `8px solid ${RED}`,
            color: RED,
            fontWeight: 800,
            fontSize: 74,
            lineHeight: "104px",
            opacity: 0,
            transform: "scale(2.6) rotate(-40deg)",
          }}
        >
          吉
        </div>
      </div>
      <Shape d={STAR4} size={90} color="#FFF3B0" style={{ left: 820, top: 300, filter: "drop-shadow(0 0 12px #FFE070)" }} />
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
      <Cut from={96} to={100} name="The wave">
        <Wave />
      </Cut>
      <Shots shots={[[100, 101, 381, "zoomIn", "center 40%"]]} />
      <Cut from={101} to={103} name="Omikuji">
        <Omikuji />
      </Cut>
      <Shots
        shots={[
          [103, 104, 385, "punch", "center 40%"],
          [104, 105, 421, "zoomIn", "center 45%"],
          [105, 106, 422, "whipL", "center 45%"],
          [106, 107, 394, "flip", "center 50%"],
          [107, 108, 431, "punch", "center 35%"],
          [108, 108.5, 433, "cut", "center 40%", [1.12, 1.18]],
          [108.5, 109, 442, "cut", "center 40%", [1.18, 1.12]],
          [109, 109.5, 418, "cut", "center 45%", [1.12, 1.18]],
          [109.5, 110, 316, "cut", "center 45%", [1.18, 1.12]],
          [110, 110.5, 333, "cut", "center 45%", [1.12, 1.18]],
          [110.5, 111, 386, "cut", "center 40%", [1.18, 1.12]],
          [111, 111.5, 397, "cut", "center 45%", [1.12, 1.18]],
          [111.5, 112, 404, "punch", "center 45%", [1.12, 1.2]],
        ]}
      />
      <Sequence from={at(111.5)} durationInFrames={at(112) - at(111.5) + 4} name="Flash">
        <Flash at={0} length={8} strength={0.7} />
      </Sequence>
    </>
  );
};

export const KimonoChapter: React.FC = () => (
  <Chapter name="FR08 Kimono at Senso-ji" from={CHAPTERS.kimono[0]} to={CHAPTERS.kimono[1]}>
    <KimonoShots />
  </Chapter>
);
