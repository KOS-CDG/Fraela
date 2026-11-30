import React from "react";
import { AbsoluteFill, Img, random, useCurrentFrame } from "remotion";
import { photo } from "../media";
import { Flare } from "./Finish";

// The cabin window of her flight, used twice: by day on the way in, at dusk
// on the way home. The glass sits in a recessed plastic surround; outside,
// a sea of cloud drifts by under nearer wisps, with the wing and the sun.

export const GLASS = { x: 210, y: 330, w: 660, h: 920, r: 236 } as const;
export const GLASS_CENTER = { x: GLASS.x + GLASS.w / 2, y: GLASS.y + GLASS.h / 2 };

const LOOK = {
  day: {
    wall: "linear-gradient(180deg, #EFE9E2 0%, #E3DACF 55%, #D2C7B9 100%)",
    spill: "radial-gradient(ellipse 72% 46% at 50% 40%, rgb(255 255 255 / 0.6), transparent 72%)",
    bezel: "linear-gradient(165deg, #FCFAF7 0%, #EAE3DA 45%, #CBBFB0 100%)",
    lip: "linear-gradient(165deg, #D9D0C4 0%, #BDB1A2 100%)",
    sky: "linear-gradient(180deg, #2A69BE 0%, #4A8FDB 28%, #8CC1EE 58%, #D3E9F9 78%, #F3F8FC 100%)",
    top: "255 255 255",
    shadow: "184 204 230",
    floor: 0.7,
    sun: { x: 0.84, y: 0.1, rgb: "255 250 232", power: 0.55 },
    wing: ["#E2E6EC", "#A4ADB9"],
    edge: "255 255 255",
    shade: "#F1ECE5",
  },
  dusk: {
    wall: "linear-gradient(180deg, #3B2A33 0%, #2A1E27 55%, #18121A 100%)",
    spill: "radial-gradient(ellipse 78% 50% at 50% 42%, rgb(255 140 90 / 0.3), transparent 72%)",
    bezel: "linear-gradient(165deg, #6E5258 0%, #4B373F 45%, #2A1E26 100%)",
    lip: "linear-gradient(165deg, #3E2E35 0%, #22181E 100%)",
    sky: "linear-gradient(180deg, #1B1A4C 0%, #3D3274 22%, #8B4B8B 44%, #E06F7A 62%, #FFA262 76%, #FFCF92 86%, #FFE5BE 100%)",
    top: "255 200 172",
    shadow: "112 66 116",
    floor: 0.72,
    sun: { x: 0.42, y: 0.62, rgb: "255 206 140", power: 1 },
    wing: ["#3C2D45", "#1C1524"],
    edge: "255 176 120",
    shade: "#4C3B42",
  },
} as const;

export type Palette = keyof typeof LOOK;

// The cloud floor: puffs along a soft edge over a solid layer, drifting left.
const CloudFloor: React.FC<{ readonly palette: Palette; readonly speed: number }> = ({ palette, speed }) => {
  const f = useCurrentFrame();
  const look = LOOK[palette];
  const top = GLASS.h * look.floor;
  const span = GLASS.w + 600;
  return (
    <div style={{ position: "absolute", inset: 0, filter: "blur(5px)" }}>
      {Array.from({ length: 26 }, (_, i) => {
        const r = 70 + random(`floor-r-${i}`) * 110;
        const x = ((random(`floor-x-${i}`) * span - f * speed * (0.8 + (i % 3) * 0.15)) % span + span) % span - 300;
        const y = top + random(`floor-y-${i}`) * 90 - 20 + (i % 2) * 60;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - r,
              top: y - r * 0.62,
              width: r * 2,
              height: r * 1.24,
              borderRadius: "50%",
              background: `radial-gradient(ellipse at 45% 30%, rgb(${look.top}) 0%, rgb(${look.top} / 0.95) 38%, rgb(${look.shadow}) 100%)`,
            }}
          />
        );
      })}
      <div
        style={{
          position: "absolute",
          left: -40,
          right: -40,
          top: top + 70,
          bottom: -40,
          background: `linear-gradient(180deg, rgb(${look.shadow}) 0%, rgb(${look.top} / 0.9) 60%, rgb(${look.top}) 100%)`,
        }}
      />
    </div>
  );
};

// Wisps of cloud: far ones slow and sharp, near ones fast and very soft.
const Wisps: React.FC<{ readonly palette: Palette; readonly near: boolean; readonly speed: number }> = ({
  palette,
  near,
  speed,
}) => {
  const f = useCurrentFrame();
  const look = LOOK[palette];
  const n = near ? 3 : 6;
  const span = GLASS.w + (near ? 1600 : 900);
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const key = `${near ? "near" : "far"}-${i}`;
        const w = near ? 700 + random(`w-${key}`) * 500 : 260 + random(`w-${key}`) * 320;
        const h = w * (near ? 0.34 : 0.16);
        const v = (near ? 16 : 2.4) * speed * (0.8 + random(`v-${key}`) * 0.5);
        const x = ((random(`x-${key}`) * span - f * v) % span + span) % span - (near ? 900 : 400);
        const y = GLASS.h * (near ? 0.15 + random(`y-${key}`) * 0.7 : 0.32 + random(`y-${key}`) * 0.3);
        return (
          <div
            key={key}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: w,
              height: h,
              borderRadius: "50%",
              background: `radial-gradient(ellipse at 50% 40%, rgb(${look.top} / ${near ? 0.75 : 0.9}) 0%, rgb(${look.shadow} / ${near ? 0.25 : 0.55}) 70%, transparent 100%)`,
              filter: `blur(${near ? 34 : 8}px)`,
            }}
          />
        );
      })}
    </>
  );
};

const Wing: React.FC<{ readonly palette: Palette }> = ({ palette }) => {
  const look = LOOK[palette];
  const W = GLASS.w;
  const H = GLASS.h;
  const tip = { x: W * 0.78, y: H * 0.74 };
  const body = `M-60 ${H + 60} L-60 ${H * 0.86} L${tip.x} ${tip.y} L${tip.x + 22} ${tip.y + 16} L${W * 0.2} ${H + 60} Z`;
  const winglet = `M${tip.x - 4} ${tip.y + 2} L${tip.x + 26} ${tip.y - 92} L${tip.x + 40} ${tip.y - 88} L${tip.x + 22} ${tip.y + 16} Z`;
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id={`wing-${palette}`} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor={look.wing[0]} />
          <stop offset="1" stopColor={look.wing[1]} />
        </linearGradient>
      </defs>
      <path d={body} fill={`url(#wing-${palette})`} />
      <path d={winglet} fill={look.wing[1]} />
      <path
        d={`M-60 ${H * 0.86} L${tip.x} ${tip.y} L${tip.x + 26} ${tip.y - 92}`}
        fill="none"
        stroke={`rgb(${look.edge} / 0.85)`}
        strokeWidth={3}
        style={{ filter: `drop-shadow(0 0 6px rgb(${look.edge}))` }}
      />
      <circle cx={tip.x + 30} cy={tip.y - 80} r={4} fill={palette === "dusk" ? "#FF3B3B" : "#FF6B6B"} style={{ filter: "drop-shadow(0 0 6px #FF3B3B)" }} />
    </svg>
  );
};

export const CabinWindow: React.FC<{
  readonly palette: Palette;
  // How far the window shade is up, from 0 (closed) to 1 (open).
  readonly open?: number;
  // Her photo, faint in the glass like a reflection.
  readonly reflection?: { readonly page: number; readonly opacity: number; readonly pos?: string };
  readonly speed?: number;
  readonly children?: React.ReactNode;
}> = ({ palette, open = 1, reflection, speed = 1, children }) => {
  const look = LOOK[palette];
  const sun = look.sun;
  const shadeH = (1 - open) * (GLASS.h + 30);
  const light = 0.35 + 0.65 * open;
  return (
    <AbsoluteFill style={{ background: look.wall }}>
      <AbsoluteFill style={{ background: look.spill, opacity: light }} />
      {/* The surround: a raised rim sloping in to the glass. */}
      <div
        style={{
          position: "absolute",
          left: GLASS.x - 78,
          top: GLASS.y - 78,
          width: GLASS.w + 156,
          height: GLASS.h + 156,
          borderRadius: GLASS.r + 78,
          background: look.bezel,
          boxShadow:
            palette === "day"
              ? "0 30px 60px rgb(80 60 40 / 0.18), 0 2px 0 rgb(255 255 255 / 0.8), inset 0 -10px 24px rgb(120 100 80 / 0.18)"
              : "0 30px 60px rgb(0 0 0 / 0.45), inset 0 2px 0 rgb(255 255 255 / 0.08), inset 0 -10px 30px rgb(0 0 0 / 0.4)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: GLASS.x - 22,
          top: GLASS.y - 22,
          width: GLASS.w + 44,
          height: GLASS.h + 44,
          borderRadius: GLASS.r + 22,
          background: look.lip,
          boxShadow: `inset 0 14px 22px rgb(0 0 0 / ${palette === "day" ? 0.22 : 0.5})`,
        }}
      />
      {/* The glass and everything seen through it. */}
      <div
        style={{
          position: "absolute",
          left: GLASS.x,
          top: GLASS.y,
          width: GLASS.w,
          height: GLASS.h,
          borderRadius: GLASS.r,
          overflow: "hidden",
          background: look.sky,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: sun.x * GLASS.w - 380,
            top: sun.y * GLASS.h - 380,
            width: 760,
            height: 760,
            borderRadius: "50%",
            background: `radial-gradient(circle, rgb(${sun.rgb}) 0%, rgb(${sun.rgb} / 0.55) 12%, rgb(${sun.rgb} / 0.18) 34%, transparent 62%)`,
          }}
        />
        <Wisps palette={palette} near={false} speed={speed} />
        <CloudFloor palette={palette} speed={speed} />
        <Wing palette={palette} />
        <Flare x={sun.x * GLASS.w} y={sun.y * GLASS.h} power={sun.power} rgb={sun.rgb} />
        <Wisps palette={palette} near speed={speed} />
        {children}
        {reflection && reflection.opacity > 0 ? (
          <Img
            src={photo(reflection.page)}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: reflection.pos ?? "center 35%",
              mixBlendMode: "screen",
              opacity: reflection.opacity,
              filter: "contrast(1.15) saturate(0.7) blur(0.6px)",
            }}
          />
        ) : null}
        {/* Light on the inner pane and the shadow of the recess. */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(118deg, transparent 18%, rgb(255 255 255 / 0.13) 30%, transparent 44%, transparent 62%, rgb(255 255 255 / 0.06) 70%, transparent 78%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: GLASS.w / 2 - 5,
            top: GLASS.h - 74,
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: "rgb(0 0 0 / 0.35)",
          }}
        />
        {shadeH > 0 ? (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              height: shadeH,
              backgroundColor: look.shade,
              backgroundImage: "repeating-linear-gradient(180deg, rgb(0 0 0 / 0.035) 0 2px, transparent 2px 16px)",
              boxShadow: "0 12px 26px rgb(0 0 0 / 0.35)",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                height: 34,
                background: `linear-gradient(180deg, ${look.shade} 0%, rgb(0 0 0 / 0.12) 100%)`,
                borderTop: "1px solid rgb(0 0 0 / 0.08)",
              }}
            >
              <div style={{ position: "absolute", left: "50%", top: 9, width: 120, height: 14, marginLeft: -60, borderRadius: 7, backgroundColor: "rgb(0 0 0 / 0.18)" }} />
            </div>
          </div>
        ) : null}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: GLASS.r,
            boxShadow: `inset 0 0 40px rgb(0 0 0 / ${palette === "day" ? 0.25 : 0.45}), inset 0 18px 30px rgb(0 0 0 / 0.2)`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
