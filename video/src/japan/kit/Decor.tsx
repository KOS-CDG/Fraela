import React from "react";
import { random, useCurrentFrame } from "remotion";
import { CanvasLayer, drawFireworks, type Firework } from "../../lib/Canvas";
import { MINCHO, neon } from "../theme";

// ---------- Drawn shapes ----------

export const MAPLE =
  "M0 -50 L8 -22 L28 -34 L22 -10 L46 -12 L30 6 L40 14 L14 16 L18 34 L0 22 L-18 34 L-14 16 L-40 14 L-30 6 L-46 -12 L-22 -10 L-28 -34 L-8 -22 Z";
export const STAR4 =
  "M0 -10C1 -2 2 -1 10 0C2 1 1 2 0 10C-1 2 -2 1 -10 0C-2 -1 -1 -2 0 -10Z";

export const Shape: React.FC<{
  readonly d: string;
  readonly size: number;
  readonly color: string;
  readonly className?: string;
  readonly style?: React.CSSProperties;
  readonly viewBox?: string;
}> = ({ d, size, color, className, style, viewBox = "-11 -11 22 22" }) => (
  <svg
    className={className}
    viewBox={viewBox}
    width={size}
    height={size}
    style={{ position: "absolute", overflow: "visible", ...style }}
  >
    <path d={d} fill={color} />
  </svg>
);

// ---------- Particles (pure functions of the frame) ----------

// Maple leaves tumbling across the frame in a gust from the left. The
// biggest are nearest the lens and the smallest furthest, so both are soft.
export const Leaves: React.FC<{
  readonly count: number;
  readonly seed: string;
  readonly start?: number;
  readonly speed?: number;
  readonly colors?: readonly string[];
}> = ({ count, seed, start = 0, speed = 1, colors = ["#E8442E", "#F27B2A", "#F6B13D", "#D62B4F"] }) => {
  const frame = useCurrentFrame();
  const t = frame - start;
  if (t < 0) {
    return null;
  }
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const delay = random(`${seed}-d-${i}`) * 20;
        const lt = t - delay;
        if (lt < 0) {
          return null;
        }
        const size = 40 + random(`${seed}-s-${i}`) * 70;
        const vx = (18 + random(`${seed}-vx-${i}`) * 26) * speed;
        const vy = (6 + random(`${seed}-vy-${i}`) * 10) * speed;
        const x = -150 + lt * vx + Math.sin(lt * 0.12 + i) * 40;
        const y = -100 + random(`${seed}-y-${i}`) * 1700 + lt * vy;
        if (x > 1250 || y > 2050) {
          return null;
        }
        return (
          <Shape
            key={i}
            d={MAPLE}
            size={size}
            color={colors[i % colors.length]}
            viewBox="-52 -52 104 104"
            style={{
              left: x,
              top: y,
              transform: `rotate(${lt * (6 + i % 5) + i * 40}deg) scaleX(${Math.cos(lt * 0.2 + i).toFixed(2)})`,
              filter: `blur(${size > 92 ? 4 : size < 52 ? 1.6 : 0}px) drop-shadow(0 6px 8px rgb(0 0 0 / 0.25))`,
            }}
          />
        );
      })}
    </>
  );
};

// Glowing lanterns drifting up into the night, soft when near or far.
export const Lanterns: React.FC<{ readonly count: number; readonly seed: string }> = ({
  count,
  seed,
}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const size = 26 + random(`${seed}-s-${i}`) * 50;
        const x = random(`${seed}-x-${i}`) * 1080;
        const y = 1950 - ((frame * (3 + random(`${seed}-v-${i}`) * 5) + random(`${seed}-o-${i}`) * 2000) % 2100);
        const flicker = 0.75 + 0.25 * Math.sin(frame * 0.4 + i * 3);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.sin(frame * 0.05 + i) * 20,
              top: y,
              width: size,
              height: size * 1.25,
              borderRadius: "40% 40% 45% 45%",
              background: "radial-gradient(circle at 50% 60%, #FFF2B0 0%, #FFB347 45%, #FF6A2B 100%)",
              boxShadow: `0 0 ${size}px rgb(255 160 60 / ${0.7 * flicker})`,
              filter: `blur(${size > 62 ? 5 : size < 36 ? 2 : 0}px)`,
              opacity: flicker,
            }}
          />
        );
      })}
    </>
  );
};

// Fireworks on a full-frame canvas (shapes from ../lib/Canvas).
export const Fireworks: React.FC<{ readonly shows: readonly Firework[] }> = ({ shows }) => (
  <CanvasLayer
    width={1080}
    height={1920}
    draw={(ctx, frame) => drawFireworks(ctx, frame, shows, 1920)}
  />
);

// ---------- Neon ----------

// Text that glows like a neon tube and flickers as it switches on at `on`.
export const NeonText: React.FC<{
  readonly text: string;
  readonly rgb: string;
  readonly on: number;
  readonly size: number;
  readonly style?: React.CSSProperties;
  readonly vertical?: boolean;
  readonly font?: string;
}> = ({ text, rgb, on, size, style, vertical, font = MINCHO }) => {
  const frame = useCurrentFrame();
  const t = frame - on;
  const lit = t < 0 ? 0.08 : t < 10 ? (random(`neon-${text}-${t}`) > 0.45 ? 1 : 0.15) : 0.92 + 0.08 * Math.sin(frame * 0.7);
  return (
    <div
      style={{
        position: "absolute",
        fontFamily: font,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1,
        color: lit > 0.5 ? "rgb(255 250 252)" : `rgb(${rgb} / 0.35)`,
        textShadow: lit > 0.5 ? neon(rgb, size / 70) : "none",
        writingMode: vertical ? "vertical-rl" : undefined,
        opacity: Math.max(lit, 0.25),
        ...style,
      }}
    >
      {text}
    </div>
  );
};
