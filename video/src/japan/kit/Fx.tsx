import React from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame } from "remotion";
import { CanvasLayer } from "../../lib/Canvas";
import { makeTrack, smoothThrough, type Point } from "../../lib/track";
import { Cut, useAt } from "./Cut";
import { Photo, type Enter } from "./Photo";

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

// Entrances that leave part of the frame uncovered for a few frames; the
// shot before them stays underneath for TAIL frames and moves out of the way.
const OVERLAP: readonly Enter[] = ["whipL", "whipR", "whipUp", "flip", "twirl", "drop"];
const TAIL = 6;

export const Shots: React.FC<{
  readonly shots: readonly Shot[];
  readonly children?: (shot: Shot, i: number) => React.ReactNode;
}> = ({ shots, children }) => (
  <>
    {shots.map((shot, i) => {
      const [from, to, page, enter = "cut", pos, zoom] = shot;
      const next = shots[i + 1];
      const nextEnter = next && next[0] === to ? (next[3] ?? "cut") : undefined;
      const tail = nextEnter && OVERLAP.includes(nextEnter) ? TAIL : 0;
      const prev = shots[i - 1];
      const covered = Boolean(prev && prev[1] === from && OVERLAP.includes(enter));
      return (
        <Cut key={`${from}-${page}`} from={from} to={to} tail={tail} name={`p${page}`}>
          <Photo
            page={page}
            enter={enter}
            exit={tail ? nextEnter : undefined}
            alone={!covered}
            pos={pos}
            tilt={i % 2 ? -3 : 3}
            zoom={zoom ?? (i % 2 ? [1.14, 1.04] : [1.04, 1.14])}
          >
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

// ---------- Light ----------

const glow = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rgb: string,
  alpha: number,
) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
  g.addColorStop(0, `rgb(${rgb} / ${alpha})`);
  g.addColorStop(0.22, `rgb(${rgb} / ${alpha * 0.5})`);
  g.addColorStop(1, `rgb(${rgb} / 0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgb(255 253 248 / ${alpha})`;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.55, 0, Math.PI * 2);
  ctx.fill();
};

// A four-point glint: two thin crossed rays.
const glint = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, alpha: number) => {
  ctx.lineWidth = 1.4;
  for (const [dx, dy] of [
    [1, 0],
    [0, 1],
  ]) {
    const g = ctx.createLinearGradient(x - dx * size, y - dy * size, x + dx * size, y + dy * size);
    g.addColorStop(0, "rgb(255 255 255 / 0)");
    g.addColorStop(0.5, `rgb(255 255 255 / ${alpha})`);
    g.addColorStop(1, "rgb(255 255 255 / 0)");
    ctx.strokeStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - dx * size, y - dy * size);
    ctx.lineTo(x + dx * size, y + dy * size);
    ctx.stroke();
  }
};

const SPARK = ["255 246 222", "255 214 140", "255 170 214", "200 226 255"];

// A comet of glitter that flies through `stops` from local frame `from` for
// `length` frames. It leaves a bright ribbon behind its head and sheds sparks
// that drift, fall, twinkle and go out.
export const GlitterTrail: React.FC<{
  readonly stops: readonly Point[];
  readonly from: number;
  readonly length: number;
  readonly seed: string;
  readonly rate?: number;
}> = ({ stops, from, length, seed, rate = 7 }) => {
  const track = React.useMemo(() => makeTrack(smoothThrough(stops, 24).points), [stops]);
  const ease = Easing.inOut(Easing.sin);
  const draw = React.useCallback(
    (ctx: CanvasRenderingContext2D, frame: number) => {
      const t = frame - from;
      if (t < 0) {
        return;
      }
      ctx.globalCompositeOperation = "lighter";
      const head = Math.min(t, length);
      const sparks = Math.floor(head * rate);
      for (let i = 0; i < sparks; i++) {
        const born = i / rate;
        const age = t - born;
        const life = 14 + random(`${seed}-l-${i}`) * 26;
        if (age > life) {
          continue;
        }
        const p = track.at(ease(born / length));
        const a = random(`${seed}-a-${i}`) * Math.PI * 2;
        const v = 0.5 + random(`${seed}-v-${i}`) * 2.8;
        const x = p.x + Math.cos(a) * v * age + Math.sin(age * 0.3 + i) * 3;
        const y = p.y + Math.sin(a) * v * age * 0.7 + 0.05 * age * age;
        const k = 1 - age / life;
        const tw = 0.55 + 0.45 * Math.sin(age * (0.7 + random(`${seed}-f-${i}`)) + i);
        const r = 1.5 + random(`${seed}-r-${i}`) * 3.2;
        glow(ctx, x, y, r * (0.5 + 0.5 * k), SPARK[i % SPARK.length], k * tw);
        if (r > 3.1 && k > 0.35) {
          glint(ctx, x, y, r * 7 * k, k * tw);
        }
      }
      if (t > length + 3) {
        ctx.globalCompositeOperation = "source-over";
        return;
      }
      const h = ease(head / length);
      for (let j = 0; j < 40; j++) {
        const q = h - j * 0.004;
        if (q < 0) {
          break;
        }
        const p = track.at(q);
        glow(ctx, p.x, p.y, 6.5 * (1 - j / 40), "255 226 170", 0.6 * (1 - j / 40));
      }
      const p = track.at(h);
      glow(ctx, p.x, p.y, 10, "255 244 220", 1);
      glint(ctx, p.x, p.y, 90, 0.9);
      ctx.globalCompositeOperation = "source-over";
    },
    [ease, from, length, rate, seed, track],
  );
  return <CanvasLayer width={1080} height={1920} draw={draw} />;
};

// Shafts of light from (x, y), turning very slowly, as through a window or
// trees in the morning.
export const GodRays: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly seed: string;
  readonly rgb?: string;
  readonly strength?: number;
}> = ({ x, y, seed, rgb = "255 236 200", strength = 1 }) => {
  const f = useCurrentFrame();
  const stops: string[] = [];
  let angle = 0;
  let i = 0;
  while (angle < 360) {
    const gap = 3 + random(`${seed}-g-${i}`) * 9;
    const width = 1.5 + random(`${seed}-w-${i}`) * 5;
    const a = (0.08 + random(`${seed}-a-${i}`) * 0.22) * strength;
    stops.push(`rgb(${rgb} / 0) ${angle}deg`, `rgb(${rgb} / ${a.toFixed(3)}) ${angle + width / 2}deg`, `rgb(${rgb} / 0) ${angle + width}deg`);
    angle += width + gap;
    i++;
  }
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `conic-gradient(from ${f * 0.08}deg at ${x}px ${y}px, ${stops.join(", ")})`,
          WebkitMaskImage: `radial-gradient(circle at ${x}px ${y}px, black 0%, rgb(0 0 0 / 0.6) 35%, transparent 80%)`,
          maskImage: `radial-gradient(circle at ${x}px ${y}px, black 0%, rgb(0 0 0 / 0.6) 35%, transparent 80%)`,
          filter: "blur(5px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: x - 500,
          top: y - 500,
          width: 1000,
          height: 1000,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgb(${rgb} / ${0.5 * strength}) 0%, transparent 65%)`,
        }}
      />
    </AbsoluteFill>
  );
};
