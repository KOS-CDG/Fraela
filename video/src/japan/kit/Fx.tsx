import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { HEART } from "./Decor";
import { Cut, useAt } from "./Cut";
import { Photo, type Enter } from "./Photo";
import { PINK_RGB, neon } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- Photo runs ----------

// One full-frame photo per shot: [from beat, to beat, page, enter, pos, zoom].
export type Shot = readonly [
  number,
  number,
  number,
  Enter?,
  string?,
  (readonly [number, number])?,
];

export const Shots: React.FC<{
  readonly shots: readonly Shot[];
  readonly children?: (shot: Shot, i: number) => React.ReactNode;
}> = ({ shots, children }) => (
  <>
    {shots.map((shot, i) => {
      const [from, to, page, enter = "cut", pos, zoom] = shot;
      return (
        <Cut key={`${from}-${page}`} from={from} to={to} name={`p${page}`}>
          <Photo page={page} enter={enter} pos={pos} zoom={zoom ?? (i % 2 ? [1.14, 1.04] : [1.04, 1.14])}>
            {children?.(shot, i)}
          </Photo>
        </Cut>
      );
    })}
  </>
);

// A scale bump on each of the given local frames that settles in `length`
// frames, for making a shot hit on the beat.
export const bump = (frame: number, hits: readonly number[], size = 0.06, length = 7) =>
  1 +
  hits.reduce((acc, h) => {
    const t = frame - h;
    return t >= 0 && t < length ? Math.max(acc, size * (1 - t / length) ** 2) : acc;
  }, 0);

// Local frames of every film beat (or every `step` beats) in [from, to).
export const useBeats = () => {
  const at = useAt();
  return (from: number, to: number, origin: number, step = 1) => {
    const out: number[] = [];
    for (let b = from; b < to - 1e-6; b += step) {
      out.push(at(b) - at(origin));
    }
    return out;
  };
};

// ---------- Heart iris ----------

const HEART_URL = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='-10.5 -12.5 21 19'><path d='${HEART}' fill='black'/></svg>`,
)}")`;

// The shot opens through a heart that pops, hangs for a moment and then
// swells past the edges of the frame, from (cx, cy).
export const HeartIris: React.FC<{
  readonly cx?: number;
  readonly cy?: number;
  readonly length?: number;
  readonly children: React.ReactNode;
}> = ({ cx = 540, cy = 900, length = 20, children }) => {
  const f = useCurrentFrame();
  const pop = interpolate(f, [0, 6], [0, 560], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const swell = interpolate(f, [length * 0.45, length], [0, 5200], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const s = pop + swell;
  if (s > 5000) {
    return <>{children}</>;
  }
  const h = (s * 19) / 21;
  const mask = {
    WebkitMaskImage: HEART_URL,
    maskImage: HEART_URL,
    WebkitMaskSize: `${s}px ${h}px`,
    maskSize: `${s}px ${h}px`,
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskPosition: `${cx - s / 2}px ${cy - h * 0.5}px`,
    maskPosition: `${cx - s / 2}px ${cy - h * 0.5}px`,
  } as React.CSSProperties;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, ...mask }}>{children}</div>
      <svg
        width={s}
        height={h}
        viewBox="-10.5 -12.5 21 19"
        style={{
          position: "absolute",
          left: cx - s / 2,
          top: cy - h * 0.5,
          overflow: "visible",
          filter: `drop-shadow(0 0 14px rgb(${PINK_RGB}))`,
        }}
      >
        <path d={HEART} fill="none" stroke="white" strokeWidth={0.45} />
      </svg>
    </>
  );
};

// ---------- Backgrounds and frames ----------

export const polka = (base: string, dot: string, size = 90): React.CSSProperties => ({
  backgroundColor: base,
  backgroundImage: `radial-gradient(${dot} 18%, transparent 19%), radial-gradient(${dot} 18%, transparent 19%)`,
  backgroundSize: `${size}px ${size}px`,
  backgroundPosition: `0 0, ${size / 2}px ${size / 2}px`,
});

// Rays turning slowly behind a scene.
export const Sunburst: React.FC<{ readonly a: string; readonly b: string; readonly cy?: number }> = ({
  a,
  b,
  cy = 50,
}) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: -900,
        top: -900,
        width: 2880,
        height: 3720,
        background: `repeating-conic-gradient(from ${f * 0.6}deg at 50% ${cy}%, ${a} 0deg 10deg, ${b} 10deg 20deg)`,
      }}
    />
  );
};

// A ring of carousel bulbs around the frame, chasing on eighth notes.
export const BulbFrame: React.FC<{ readonly beatFrames: number; readonly inset?: number }> = ({
  beatFrames,
  inset = 34,
}) => {
  const f = useCurrentFrame();
  const phase = Math.floor(f / (beatFrames / 2)) % 2;
  const bulbs: { x: number; y: number }[] = [];
  const w = 1080 - inset * 2;
  const h = 1920 - inset * 2;
  const step = 62;
  for (let x = 0; x <= w; x += step) {
    bulbs.push({ x: inset + x, y: inset }, { x: inset + x, y: inset + h });
  }
  for (let y = step; y < h; y += step) {
    bulbs.push({ x: inset, y: inset + y }, { x: inset + w, y: inset + y });
  }
  return (
    <>
      <div
        style={{
          position: "absolute",
          inset: inset - 16,
          border: "32px solid #E9B949",
          borderRadius: 40,
          boxShadow: "inset 0 0 40px rgb(0 0 0 / 0.45), 0 0 0 6px #FFF1C9",
        }}
      />
      {bulbs.map((p, i) => {
        const on = (i + phase) % 2 === 0;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: p.x - 11,
              top: p.y - 11,
              width: 22,
              height: 22,
              borderRadius: "50%",
              backgroundColor: on ? "#FFF6D0" : "#B98A2C",
              boxShadow: on ? "0 0 12px 4px rgb(255 230 150 / 0.95), 0 0 30px 8px rgb(255 190 80 / 0.6)" : "none",
            }}
          />
        );
      })}
    </>
  );
};

// A neon outline that throbs on every beat.
export const NeonFrame: React.FC<{
  readonly rgb: string;
  readonly hits: readonly number[];
  readonly style: React.CSSProperties;
}> = ({ rgb, hits, style }) => {
  const f = useCurrentFrame();
  const k = bump(f, hits, 1.2, 10);
  return (
    <div
      style={{
        position: "absolute",
        border: "10px solid rgb(255 250 252)",
        boxShadow: neon(rgb, k),
        textShadow: "none",
        ...style,
      }}
    />
  );
};
