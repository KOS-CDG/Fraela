import React from "react";
import { Img, random, useCurrentFrame } from "remotion";
import { CanvasLayer, drawFireworks, type Firework } from "../../lib/Canvas";
import { photo } from "../media";
import { HAND, INK, PINK, ROUND, RED, neon } from "../theme";

// ---------- Paper things ----------

// A polaroid with a strip of tape and a handwritten caption.
export const Polaroid: React.FC<{
  readonly page: number;
  readonly width: number;
  readonly caption?: string;
  readonly pos?: string;
  readonly className?: string;
  readonly style?: React.CSSProperties;
  readonly tape?: string;
}> = ({ page, width, caption, pos = "center 35%", className, style, tape = "#FFB3D2" }) => {
  const border = width * 0.05;
  return (
    <div
      className={className}
      style={{
        position: "absolute",
        width,
        padding: `${border}px ${border}px ${border * 3.4}px`,
        backgroundColor: "#FFFDF9",
        boxShadow: "0 26px 50px rgb(40 0 30 / 0.35)",
        boxSizing: "border-box",
        ...style,
      }}
    >
      <div style={{ width: "100%", aspectRatio: "3 / 4", overflow: "hidden" }}>
        <Img
          src={photo(page)}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }}
        />
      </div>
      {caption ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: border * 0.9,
            textAlign: "center",
            fontFamily: HAND,
            fontSize: width * 0.07,
            color: INK,
          }}
        >
          {caption}
        </div>
      ) : null}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: -width * 0.04,
          width: width * 0.36,
          height: width * 0.09,
          marginLeft: -width * 0.18,
          backgroundColor: tape,
          opacity: 0.85,
          transform: "rotate(-4deg)",
        }}
      />
    </div>
  );
};

// A red immigration stamp: ARRIVED, the date and the airport.
export const ArrivalStamp: React.FC<{ readonly className?: string; readonly style?: React.CSSProperties }> = ({
  className,
  style,
}) => (
  <div
    className={className}
    style={{
      position: "absolute",
      width: 520,
      padding: "18px 26px",
      border: `9px solid ${RED}`,
      borderRadius: 26,
      color: RED,
      fontFamily: ROUND,
      fontWeight: 800,
      textAlign: "center",
      lineHeight: 1.05,
      backgroundColor: "rgb(255 255 255 / 0.12)",
      boxShadow: `inset 0 0 0 5px rgb(255 255 255 / 0.2)`,
      ...style,
    }}
  >
    <div style={{ fontSize: 34, letterSpacing: 6 }}>日本国 · JAPAN</div>
    <div style={{ fontSize: 112, letterSpacing: 4 }}>入国</div>
    <div style={{ fontSize: 46, letterSpacing: 8 }}>ARRIVED</div>
    <div
      style={{
        marginTop: 10,
        paddingTop: 10,
        borderTop: `5px solid ${RED}`,
        fontSize: 34,
        letterSpacing: 4,
      }}
    >
      17 NOV 2026 · NARITA
    </div>
  </div>
);

// ---------- Drawn shapes ----------

export const MAPLE =
  "M0 -50 L8 -22 L28 -34 L22 -10 L46 -12 L30 6 L40 14 L14 16 L18 34 L0 22 L-18 34 L-14 16 L-40 14 L-30 6 L-46 -12 L-22 -10 L-28 -34 L-8 -22 Z";
export const STAR4 =
  "M0 -10C1 -2 2 -1 10 0C2 1 1 2 0 10C-1 2 -2 1 -10 0C-2 -1 -1 -2 0 -10Z";
export const HEART =
  "M0 6C-2 2 -10 -1 -10 -6C-10 -10 -6 -12 -3 -11C-1 -10 0 -8 0 -7C0 -8 1 -10 3 -11C6 -12 10 -10 10 -6C10 -1 2 2 0 6Z";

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

// Maple leaves tumbling across the frame in a gust from the left.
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
              filter: "drop-shadow(0 6px 8px rgb(0 0 0 / 0.25))",
            }}
          />
        );
      })}
    </>
  );
};

// Glowing lanterns drifting up into the night.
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
              opacity: flicker,
            }}
          />
        );
      })}
    </>
  );
};

// Soft clouds rushing past a plane window.
export const Clouds: React.FC<{ readonly seed: string; readonly speed?: number }> = ({
  seed,
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => {
        const w = 300 + random(`${seed}-w-${i}`) * 500;
        const y = random(`${seed}-y-${i}`) * 1800;
        const v = (30 + random(`${seed}-v-${i}`) * 40) * speed;
        const x = 1300 - ((frame * v + random(`${seed}-o-${i}`) * 2600) % 2600);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: w,
              height: w * 0.42,
              borderRadius: "50%",
              backgroundColor: "white",
              filter: `blur(${18 + (i % 3) * 10}px)`,
              opacity: 0.85,
            }}
          />
        );
      })}
    </>
  );
};

// Bubbles rising, for the mermaid lagoon.
export const Bubbles: React.FC<{ readonly seed: string; readonly count?: number }> = ({
  seed,
  count = 22,
}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const r = 12 + random(`${seed}-r-${i}`) * 40;
        const x = random(`${seed}-x-${i}`) * 1080 + Math.sin(frame * 0.1 + i) * 16;
        const y = 1950 - ((frame * (6 + random(`${seed}-v-${i}`) * 8) + random(`${seed}-o-${i}`) * 2000) % 2100);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: r,
              height: r,
              borderRadius: "50%",
              border: "3px solid rgb(255 255 255 / 0.75)",
              background: "radial-gradient(circle at 30% 30%, rgb(255 255 255 / 0.7), rgb(180 240 255 / 0.1) 60%)",
            }}
          />
        );
      })}
    </>
  );
};

// Little twinkling four-point stars scattered over a shot.
export const Twinkles: React.FC<{
  readonly seed: string;
  readonly count?: number;
  readonly color?: string;
  readonly area?: readonly [number, number, number, number];
}> = ({ seed, count = 14, color = "white", area = [0, 0, 1080, 1920] }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const s = 20 + random(`${seed}-s-${i}`) * 40;
        const x = area[0] + random(`${seed}-x-${i}`) * area[2];
        const y = area[1] + random(`${seed}-y-${i}`) * area[3];
        const tw = Math.max(0, Math.sin(frame * (0.2 + random(`${seed}-f-${i}`) * 0.2) + i * 2)) ** 3;
        return (
          <Shape
            key={i}
            d={STAR4}
            size={s}
            color={color}
            style={{
              left: x - s / 2,
              top: y - s / 2,
              opacity: tw,
              transform: `rotate(${frame * 3 + i * 20}deg)`,
              filter: `drop-shadow(0 0 8px ${color})`,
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
}> = ({ text, rgb, on, size, style, vertical }) => {
  const frame = useCurrentFrame();
  const t = frame - on;
  const lit = t < 0 ? 0.08 : t < 10 ? (random(`neon-${text}-${t}`) > 0.45 ? 1 : 0.15) : 0.92 + 0.08 * Math.sin(frame * 0.7);
  return (
    <div
      style={{
        position: "absolute",
        fontFamily: ROUND,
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

// A paper lantern (chōchin) hanging on a cord.
export const Chochin: React.FC<{
  readonly label: string;
  readonly width: number;
  readonly className?: string;
  readonly style?: React.CSSProperties;
}> = ({ label, width, className, style }) => (
  <div
    className={className}
    style={{
      position: "absolute",
      width,
      transformOrigin: "50% -400px",
      ...style,
    }}
  >
    <div style={{ position: "absolute", left: width / 2 - 2, top: -400, width: 4, height: 400, backgroundColor: "#2A1A12" }} />
    <div style={{ height: width * 0.12, margin: "0 18%", backgroundColor: "#2A1A12", borderRadius: 6 }} />
    <div
      style={{
        height: width * 1.25,
        borderRadius: "46% / 40%",
        background: "radial-gradient(circle at 50% 45%, #FF7A5C 0%, #E8382F 55%, #A3141E 100%)",
        boxShadow: "0 0 60px rgb(255 90 60 / 0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: ROUND,
        fontWeight: 800,
        fontSize: width * 0.36,
        color: "#1C0A08",
        writingMode: "vertical-rl",
        backgroundImage:
          "repeating-linear-gradient(0deg, rgb(0 0 0 / 0.12) 0 3px, transparent 3px 22px), radial-gradient(circle at 50% 45%, #FF7A5C 0%, #E8382F 55%, #A3141E 100%)",
      }}
    >
      {label}
    </div>
    <div style={{ height: width * 0.12, margin: "0 18%", backgroundColor: "#2A1A12", borderRadius: 6 }} />
  </div>
);

// A badge sticker with a word on it, for popping onto photos.
export const WordSticker: React.FC<{
  readonly text: string;
  readonly className?: string;
  readonly style?: React.CSSProperties;
  readonly color?: string;
  readonly size?: number;
}> = ({ text, className, style, color = PINK, size = 64 }) => (
  <div
    className={className}
    style={{
      position: "absolute",
      padding: `${size * 0.22}px ${size * 0.45}px`,
      borderRadius: size,
      backgroundColor: color,
      color: "white",
      fontFamily: ROUND,
      fontWeight: 800,
      fontSize: size,
      lineHeight: 1,
      border: `${size * 0.09}px solid white`,
      boxShadow: "0 12px 30px rgb(40 0 30 / 0.35)",
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {text}
  </div>
);

