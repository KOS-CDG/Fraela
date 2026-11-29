import React from "react";
import { Easing, Img, interpolate, useCurrentFrame } from "remotion";
import { photo } from "../media";
import { useCut } from "./Cut";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
const out = Easing.out(Easing.cubic);

// How a shot arrives on its first frames.
export type Enter =
  | "cut"
  | "punch"
  | "whipL"
  | "whipR"
  | "whipUp"
  | "flip"
  | "zoomIn"
  | "twirl"
  | "drop"
  | "dark"
  | "bloom";

// Motion for the first few frames of a shot: a transform, a blur and a flash.
// A whip pans in with a second copy of the photo trailing it (`ghost`) and a
// flip, drop or twirl turns over a blurred copy (`backdrop`), so no frame of
// an entrance is ever empty.
type Motion = {
  readonly transform: string;
  readonly flash: number;
  readonly filter: string;
  readonly ghost?: { readonly x: number; readonly y: number };
  readonly backdrop?: boolean;
};

export const useEnter = (enter: Enter): Motion => {
  const f = useCurrentFrame();
  const k = (n: number) => interpolate(f, [0, n], [0, 1], { ...clamp, easing: out });
  switch (enter) {
    case "punch":
      return {
        transform: `scale(${1.14 - 0.14 * k(6)})`,
        flash: interpolate(f, [0, 4], [0.28, 0], clamp),
        filter: f < 6 ? `brightness(${1.45 - 0.45 * k(6)}) blur(${Math.max(0, 6 - f * 2)}px)` : "none",
      };
    case "whipL":
    case "whipR": {
      const dir = enter === "whipL" ? -1 : 1;
      return {
        transform: `translateX(${dir * 1080 * (1 - k(5))}px)`,
        flash: 0,
        filter: f < 5 ? `blur(${(1 - k(5)) * 30}px)` : "none",
        ghost: f < 5 ? { x: -dir * 1080, y: 0 } : undefined,
      };
    }
    case "whipUp":
      return {
        transform: `translateY(${1920 * (1 - k(5))}px)`,
        flash: 0,
        filter: f < 5 ? `blur(${(1 - k(5)) * 30}px)` : "none",
        ghost: f < 5 ? { x: 0, y: -1920 } : undefined,
      };
    case "flip":
      return {
        transform: `perspective(1600px) rotateY(${90 * (1 - k(7))}deg)`,
        flash: 0,
        filter: "none",
        backdrop: f < 7,
      };
    case "zoomIn":
      return {
        transform: `scale(${1.9 - 0.9 * k(9)})`,
        flash: interpolate(f, [0, 6], [0.25, 0], clamp),
        filter: f < 8 ? `blur(${(1 - k(8)) * 18}px) brightness(${1.35 - 0.35 * k(8)})` : "none",
      };
    case "twirl":
      return {
        transform: `rotate(${-200 * (1 - k(9))}deg) scale(${0.25 + 0.75 * k(9)})`,
        flash: 0,
        filter: "none",
        backdrop: f < 9,
      };
    case "drop": {
      const y = interpolate(f, [0, 9], [-1900, 0], {
        ...clamp,
        easing: Easing.out(Easing.back(1.3)),
      });
      return { transform: `translateY(${y}px)`, flash: 0, filter: "none", backdrop: f < 9 };
    }
    case "bloom":
      return {
        transform: `scale(${1.12 - 0.12 * k(14)})`,
        flash: interpolate(f, [0, 12], [0.85, 0], clamp),
        filter: f < 14 ? `brightness(${1.9 - 0.9 * k(14)}) blur(${(1 - k(12)) * 18}px)` : "none",
      };
    case "dark":
      return {
        transform: "none",
        flash: 0,
        filter: `brightness(${interpolate(f, [0, 12], [0, 1], clamp)})`,
      };
    default:
      return { transform: "none", flash: 0, filter: "none" };
  }
};

// How a shot leaves during its tail, under the next shot's entrance: it
// whips away in the direction the next shot comes from, or pushes in and
// darkens so the next one pops.
const useExit = (next: Enter | undefined): { transform: string; filter: string } => {
  const f = useCurrentFrame();
  const { duration, tail } = useCut();
  const e = f - (duration - tail);
  if (!next || tail <= 0 || e < 0) {
    return { transform: "none", filter: "none" };
  }
  const k = interpolate(e, [0, 5], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  switch (next) {
    case "whipR":
      return { transform: `translateX(${-1080 * k}px)`, filter: `blur(${k * 30}px)` };
    case "whipL":
      return { transform: `translateX(${1080 * k}px)`, filter: `blur(${k * 30}px)` };
    case "whipUp":
      return { transform: `translateY(${-1920 * k}px)`, filter: `blur(${k * 30}px)` };
    default:
      return { transform: `scale(${1 + 0.08 * k})`, filter: `brightness(${1 - 0.45 * k}) blur(${k * 6}px)` };
  }
};

// A full-frame photo for one cut: it arrives with `enter`, drifts from
// zoom[0] to zoom[1] over the cut (a slow push or pull) with a slight turn in
// depth (`tilt` degrees), and leaves with the motion that matches `exit`, the
// next shot's entrance. `alone` is false when the previous shot is still
// underneath during this one's entrance, so the entrance needs no fill.
export const Photo: React.FC<{
  readonly page: number;
  readonly pos?: string;
  readonly zoom?: readonly [number, number];
  readonly enter?: Enter;
  readonly exit?: Enter;
  readonly alone?: boolean;
  readonly tilt?: number;
  readonly drift?: readonly [number, number];
  readonly children?: React.ReactNode;
  readonly style?: React.CSSProperties;
}> = ({
  page,
  pos = "center 35%",
  zoom = [1.04, 1.12],
  enter = "cut",
  exit,
  alone = true,
  tilt = 0,
  drift = [0, 0],
  children,
  style,
}) => {
  const f = useCurrentFrame();
  const { duration, tail } = useCut();
  const t = interpolate(f, [0, duration - tail], [0, 1], clamp);
  const ease = Easing.inOut(Easing.sin)(t);
  const scale = zoom[0] + (zoom[1] - zoom[0]) * ease;
  const motion = useEnter(enter);
  const leave = useExit(exit);
  const img = (
    <Img
      src={photo(page)}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
        objectPosition: pos,
        transform: `perspective(2400px) rotateY(${tilt * (ease - 0.5)}deg) translate(${drift[0] * ease}px, ${drift[1] * ease}px) scale(${scale})`,
      }}
    />
  );
  return (
    <div style={{ position: "absolute", inset: 0, transform: leave.transform, filter: leave.filter }}>
      {alone && motion.backdrop ? (
        <Img
          src={photo(page)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: pos,
            transform: "scale(1.25)",
            filter: "blur(36px) brightness(0.8)",
          }}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          transform: motion.transform,
          filter: motion.filter,
          ...style,
        }}
      >
        {img}
        {alone && motion.ghost ? (
          <div style={{ position: "absolute", inset: 0, transform: `translate(${motion.ghost.x}px, ${motion.ghost.y}px)` }}>
            {img}
          </div>
        ) : null}
        {children}
        {motion.flash > 0 ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: "rgb(255 244 232)",
              mixBlendMode: "screen",
              opacity: motion.flash,
            }}
          />
        ) : null}
      </div>
    </div>
  );
};

// An RGB split: the red and blue channels slide apart by `amount` pixels.
// Wrap anything; with amount 0 it costs nothing.
export const RgbSplit: React.FC<{
  readonly id: string;
  readonly amount: number;
  readonly children: React.ReactNode;
}> = ({ id, amount, children }) => {
  const on = Math.abs(amount) > 0.5;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        filter: on ? `url(#${id})` : "none",
      }}
    >
      {on ? (
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <filter
            id={id}
            x="-5%"
            y="-5%"
            width="110%"
            height="110%"
            colorInterpolationFilters="sRGB"
          >
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"
              result="r"
            />
            <feOffset in="r" dx={-amount} dy={amount * 0.25} result="r2" />
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0"
              result="g"
            />
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0"
              result="b"
            />
            <feOffset in="b" dx={amount} dy={-amount * 0.25} result="b2" />
            <feBlend in="r2" in2="g" mode="screen" result="rg" />
            <feBlend in="rg" in2="b2" mode="screen" />
          </filter>
        </svg>
      ) : null}
      {children}
    </div>
  );
};

// A glitch that kicks in on the given local frames and settles in 5 frames.
export const glitchAmount = (frame: number, hits: readonly number[], size = 26) =>
  hits.reduce((acc, h) => {
    const t = frame - h;
    return t >= 0 && t < 6 ? Math.max(acc, size * (1 - t / 6) * (t % 2 ? 0.6 : 1)) : acc;
  }, 0);

// A white flash that fades over `length` frames from local frame `at`.
export const Flash: React.FC<{
  readonly at: number;
  readonly length?: number;
  readonly strength?: number;
  readonly color?: string;
}> = ({ at, length = 8, strength = 0.8, color = "white" }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + length], [strength, 0], clamp);
  if (f < at || o <= 0) {
    return null;
  }
  return (
    <div
      style={{ position: "absolute", inset: 0, backgroundColor: color, opacity: o }}
    />
  );
};

// A decaying shake from local frame `at`, as a CSS translate.
export const shake = (frame: number, at: number, size = 22, length = 10) => {
  const t = frame - at;
  if (t < 0 || t > length) {
    return "translate(0px, 0px)";
  }
  const k = (1 - t / length) * size;
  return `translate(${(Math.sin(t * 2.7) * k).toFixed(1)}px, ${(Math.cos(t * 3.3) * k * 0.6).toFixed(1)}px)`;
};
