import { svg } from "animejs";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, useCurrentFrame } from "remotion";
import { all, useAnimeTimeline } from "../../lib/anime";
import { Chapter, Cut, useAt, useLocal } from "../kit/Cut";
import { Shots } from "../kit/Fx";
import { Photo, RgbSplit, glitchAmount } from "../kit/Photo";
import { PlaceTitle } from "../kit/Title";
import { photo } from "../media";
import { CHAPTERS, ms } from "../timeline";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- Hakone: film beats 44-56, the build into the chorus ----------

// Night falls on the torii on Lake Ashi and a light painter traces it beam
// by beam; then day comes back and we fly through the gate to her.
// The strokes follow the real torii in photo p100 shown at cover size.
type Stroke = { readonly d: string; readonly a: readonly [number, number]; readonly b: readonly [number, number]; readonly c?: readonly [number, number] };
const TORII: readonly Stroke[] = [
  { d: "M-20 360 Q540 396 1100 360", a: [-20, 360], c: [540, 396], b: [1100, 360] },
  { d: "M0 426 L1080 426", a: [0, 426], b: [1080, 426] },
  { d: "M70 560 L1080 560", a: [70, 560], b: [1080, 560] },
  { d: "M570 430 L570 560", a: [570, 430], b: [570, 560] },
  { d: "M238 432 L238 1240", a: [238, 432], b: [238, 1240] },
  { d: "M900 432 L900 1250", a: [900, 432], b: [900, 1250] },
  { d: "M140 820 L140 1300", a: [140, 820], b: [140, 1300] },
  { d: "M996 800 L996 1330", a: [996, 800], b: [996, 1330] },
];
const DRAW_FROM = 44.15;
const STROKE_MS = 340;
const GAP_MS = 70;
const GATE = { x: 568, y: 760 };

const tip = (s: Stroke, p: number) => {
  if (s.c) {
    const u = 1 - p;
    return [u * u * s.a[0] + 2 * u * p * s.c[0] + p * p * s.b[0], u * u * s.a[1] + 2 * u * p * s.c[1] + p * p * s.b[1]];
  }
  return [s.a[0] + (s.b[0] - s.a[0]) * p, s.a[1] + (s.b[1] - s.a[1]) * p];
};

const LightPainting: React.FC = () => {
  const f = useCurrentFrame();
  const local = useLocal();
  const start = ms(local(DRAW_FROM));
  const root = useAnimeTimeline((tl, el) => {
    TORII.forEach((_, i) => {
      tl.add(
        svg.createDrawable(all(el, `.beam-${i}`)),
        { draw: ["0 0", "0 1"], duration: STROKE_MS, ease: "inOutQuad" },
        start + i * GAP_MS,
      );
    });
  });
  const now = (f / 30) * 1000;
  const ease = Easing.inOut(Easing.quad);
  const day = interpolate(f, [local(45.85), local(46.35)], [0, 1], clamp);
  const fly = interpolate(f, [local(46.4), local(47)], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const scale = interpolate(f, [0, local(46.4)], [1, 1.04], clamp) * (1 + fly * 3.2);
  const flicker = 0.9 + 0.1 * Math.sin(f * 1.7);
  return (
    <AbsoluteFill ref={root} style={{ backgroundColor: "#05060F", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: `${GATE.x}px ${GATE.y}px`, filter: fly > 0 ? `blur(${fly * 10}px)` : "none" }}>
        <Img
          src={photo(100)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "50% 50%",
            filter: `brightness(${0.5 + 0.5 * day}) saturate(${0.45 + 0.55 * day}) contrast(${1.12 - 0.12 * day})`,
          }}
        />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #0A1446 0%, #1A1440 55%, #0B0A1E 100%)", mixBlendMode: "multiply", opacity: 0.82 * (1 - day) }} />
        <AbsoluteFill style={{ background: "radial-gradient(circle at 78% 12%, rgb(200 220 255 / 0.35) 0%, transparent 30%)", opacity: 1 - day }} />
        <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible", opacity: (1 - 0.75 * day) * flicker, mixBlendMode: "screen" }}>
          {TORII.map((s, i) => (
            <g key={i}>
              <path className={`beam-${i}`} d={s.d} fill="none" stroke="rgb(255 60 90 / 0.4)" strokeWidth={40} strokeLinecap="round" style={{ filter: "blur(12px)" }} />
              <path className={`beam-${i}`} d={s.d} fill="none" stroke="#FF5B72" strokeWidth={15} strokeLinecap="round" style={{ filter: "blur(2px)" }} />
              <path className={`beam-${i}`} d={s.d} fill="none" stroke="#FFF5F2" strokeWidth={5} strokeLinecap="round" />
            </g>
          ))}
        </svg>
        {TORII.map((s, i) => {
          const t = (now - (start + i * GAP_MS)) / STROKE_MS;
          if (t <= 0 || t >= 1) {
            return null;
          }
          const [x, y] = tip(s, ease(t));
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x - 60,
                top: y - 60,
                width: 120,
                height: 120,
                borderRadius: "50%",
                background: "radial-gradient(circle, white 0%, rgb(255 220 225 / 0.9) 12%, rgb(255 90 120 / 0.45) 34%, transparent 70%)",
                mixBlendMode: "screen",
              }}
            />
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: "white", opacity: fly * 0.7 }} />
    </AbsoluteFill>
  );
};

const Glitchy: React.FC<{ readonly page: number; readonly pos: string }> = ({ page, pos }) => {
  const f = useCurrentFrame();
  const amount = glitchAmount(f, [0, 3, 8], 36);
  return (
    <RgbSplit id={`hk-${page}`} amount={amount}>
      <AbsoluteFill style={{ transform: `translateX(${amount * (f % 2 ? -0.8 : 0.8)}px)` }}>
        <Photo page={page} pos={pos} zoom={[1.1, 1.16]} />
      </AbsoluteFill>
    </RgbSplit>
  );
};

const WhiteOut: React.FC<{ readonly length: number }> = ({ length }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, length], [0, 0.9], { ...clamp, easing: Easing.in(Easing.quad) });
  return <AbsoluteFill style={{ backgroundColor: "white", opacity: o }} />;
};

const HakoneShots: React.FC = () => {
  const at = useAt();
  return (
    <>
      <Cut from={44} to={47} name="Light painting">
        <LightPainting />
      </Cut>
      <Shots
        shots={[
          [47, 48, 105, "zoomIn", "center 50%", [1.06, 1.12]],
          [48, 49, 107, "whipL", "center 55%"],
          [49, 50, 110, "whipR", "35% 45%", [1.0, 1.08]],
          [50, 51, 124, "punch", "center 40%"],
          [51, 52, 129, "flip", "center 35%"],
          [52, 53, 159, "zoomIn", "center 45%"],
          [53, 54, 167, "whipR", "center 45%"],
        ]}
      />
      <Cut from={54} to={54.5} name="Glitch">
        <Glitchy page={180} pos="center 45%" />
      </Cut>
      <Shots
        shots={[
          [54.5, 55, 107, "cut", "center 35%", [1.3, 1.36]],
          [55, 55.5, 124, "cut", "center 30%", [1.3, 1.36]],
          [55.5, 56, 167, "cut", "center 40%", [1.3, 1.36]],
        ]}
      />
      <Sequence from={at(55.5)} durationInFrames={at(56) - at(55.5)} name="White out">
        <WhiteOut length={at(56) - at(55.5)} />
      </Sequence>
      <Sequence from={at(44.4)} durationInFrames={at(46.3) - at(44.4) + 12} name="Title: Hakone">
        <PlaceTitle index={3} hold={at(46.3) - at(44.4)} />
      </Sequence>
    </>
  );
};

export const HakoneChapter: React.FC = () => (
  <Chapter name="Hakone" from={CHAPTERS.hakone[0]} to={CHAPTERS.hakone[1]}>
    <HakoneShots />
  </Chapter>
);
