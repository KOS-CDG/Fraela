import React from "react";
import { AbsoluteFill, Img, interpolate, random, useCurrentFrame } from "remotion";
import g0 from "../grain/grain-0.png";
import g1 from "../grain/grain-1.png";
import g2 from "../grain/grain-2.png";
import g3 from "../grain/grain-3.png";
import g4 from "../grain/grain-4.png";
import g5 from "../grain/grain-5.png";

const GRAIN = [g0, g1, g2, g3, g4, g5];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Film grain: a different tile at a different offset every frame, laid over
// the picture in overlay mode so it lives in the midtones. The tiles are
// <Img>s so the render waits for them to load.
export const Grain: React.FC<{ readonly strength?: number }> = ({ strength = 0.16 }) => {
  const f = useCurrentFrame();
  const x = Math.floor(random(`gx-${f}`) * 512);
  const y = Math.floor(random(`gy-${f}`) * 512);
  const src = GRAIN[f % GRAIN.length];
  return (
    <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: strength, pointerEvents: "none", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -x, top: -y, width: 2048, height: 2560 }}>
        {Array.from({ length: 20 }, (_, i) => (
          <Img
            key={i}
            src={src}
            style={{ position: "absolute", left: (i % 4) * 512, top: Math.floor(i / 4) * 512, width: 512, height: 512 }}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// A soft lens vignette.
export const Vignette: React.FC<{ readonly strength?: number }> = ({ strength = 0.42 }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 75% 62% at 50% 48%, transparent 55%, rgb(8 2 14 / ${strength}) 100%)`,
    }}
  />
);

// A warm light leak that blooms across the frame around local frame `at`,
// the way light spills into a film camera between shots.
export const LightLeak: React.FC<{
  readonly at: number;
  readonly length?: number;
  readonly hue?: "warm" | "pink" | "gold" | "cool";
  readonly from?: "left" | "right";
}> = ({ at, length = 22, hue = "warm", from = "left" }) => {
  const f = useCurrentFrame();
  const t = (f - at) / length;
  if (t < -0.5 || t > 0.6) {
    return null;
  }
  const o = interpolate(t, [-0.5, 0, 0.6], [0, 1, 0], clamp);
  const dir = from === "left" ? 1 : -1;
  const x = 540 + dir * interpolate(t, [-0.5, 0.6], [-900, 700]);
  const colors = {
    warm: ["255 170 90", "255 90 60"],
    pink: ["255 120 190", "255 62 158"],
    gold: ["255 220 140", "255 160 60"],
    cool: ["150 200 255", "190 130 255"],
  }[hue];
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: o }}>
      <div
        style={{
          position: "absolute",
          left: x - 900,
          top: -200,
          width: 1800,
          height: 2400,
          background: `radial-gradient(ellipse 38% 55% at 50% 40%, rgb(${colors[0]} / 0.95) 0%, rgb(${colors[1]} / 0.55) 40%, transparent 72%)`,
          filter: "blur(30px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: x - 300 * dir - 500,
          top: 900,
          width: 1000,
          height: 1200,
          background: `radial-gradient(circle at 50% 50%, rgb(${colors[1]} / 0.7), transparent 65%)`,
          filter: "blur(40px)",
        }}
      />
    </AbsoluteFill>
  );
};

// Out-of-focus lights drifting slowly, for night scenes and title cards.
export const Bokeh: React.FC<{
  readonly seed: string;
  readonly count?: number;
  readonly colors?: readonly string[];
  readonly opacity?: number;
}> = ({ seed, count = 16, colors = ["255 200 140", "255 120 180", "140 190 255"], opacity = 0.55 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity }}>
      {Array.from({ length: count }, (_, i) => {
        const r = 40 + random(`${seed}-r-${i}`) * 140;
        const x = random(`${seed}-x-${i}`) * 1080 + Math.sin(f * 0.012 + i) * 30;
        const y = random(`${seed}-y-${i}`) * 1920 - f * (0.3 + random(`${seed}-v-${i}`) * 0.8);
        const c = colors[i % colors.length];
        const tw = 0.55 + 0.45 * Math.sin(f * 0.05 + i * 1.7);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - r,
              top: ((y % 2100) + 2100) % 2100 - 100 - r,
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              background: `radial-gradient(circle, rgb(${c} / ${0.55 * tw}) 0%, rgb(${c} / ${0.35 * tw}) 55%, rgb(${c} / ${0.5 * tw}) 68%, transparent 72%)`,
              filter: `blur(${2 + (i % 3) * 3}px)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// An anamorphic streak with a hot core, for flashes and the glitter trail.
export const Flare: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly power: number;
  readonly rgb?: string;
}> = ({ x, y, power, rgb = "255 220 170" }) =>
  power <= 0.01 ? null : (
    <AbsoluteFill style={{ mixBlendMode: "screen" }}>
      <div
        style={{
          position: "absolute",
          left: x - 900,
          top: y - 10 * power,
          width: 1800,
          height: 20 * power,
          background: `linear-gradient(90deg, transparent, rgb(${rgb} / ${0.75 * power}) 45%, rgb(255 255 255 / ${power}) 50%, rgb(${rgb} / ${0.75 * power}) 55%, transparent)`,
          filter: "blur(4px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: x - 260 * power,
          top: y - 260 * power,
          width: 520 * power,
          height: 520 * power,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgb(255 255 255 / ${power}) 0%, rgb(${rgb} / ${0.6 * power}) 25%, transparent 70%)`,
        }}
      />
    </AbsoluteFill>
  );

// Specks of dust floating in a shaft of light.
export const Dust: React.FC<{ readonly seed: string; readonly count?: number; readonly rgb?: string }> = ({
  seed,
  count = 40,
  rgb = "255 240 210",
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen" }}>
      {Array.from({ length: count }, (_, i) => {
        const r = 1.5 + random(`${seed}-r-${i}`) * 4.5;
        const x = random(`${seed}-x-${i}`) * 1080 + Math.sin(f * 0.02 + i * 1.3) * 40 + f * 0.25;
        const y = random(`${seed}-y-${i}`) * 1920 + Math.cos(f * 0.017 + i) * 30 - f * 0.35;
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(f * 0.06 + i * 2.1));
        const near = r > 4.6;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: (((x % 1100) + 1100) % 1100) - 10,
              top: (((y % 1960) + 1960) % 1960) - 20,
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              backgroundColor: `rgb(${rgb} / ${0.75 * tw})`,
              boxShadow: `0 0 ${r * 3}px rgb(${rgb} / ${0.6 * tw})`,
              filter: near ? "blur(2px)" : "none",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
