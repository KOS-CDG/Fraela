import { Video } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, useCurrentFrame } from "remotion";
import { Chapter, Cut, useAt, useLocal } from "../kit/Cut";
import { NeonText } from "../kit/Decor";
import { Shots, bump, useBeats } from "../kit/Fx";
import { Flash, RgbSplit, glitchAmount } from "../kit/Photo";
import { PlaceTitle } from "../kit/Title";
import { CLIPS, photo } from "../media";
import { CHAPTERS } from "../timeline";
import { MINCHO, PINK_RGB } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- Tokyo: film beats 56-72, the chorus drops ----------

// Dhale's Shibuya clip slams in on the drop, glitching on the off-beats,
// with neon signs buzzing on around it.
const Shibuya: React.FC = () => {
  const f = useCurrentFrame();
  const local = useLocal();
  const beats = useBeats();
  const amount = glitchAmount(f, [56, 58, 60, 61.5].map(local), 40);
  const z = bump(f, beats(56, 62, 56), 0.05, 8);
  const jitter = amount > 0 ? (f % 2 ? -1 : 1) * amount * 0.9 : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <RgbSplit id="shibuya" amount={amount}>
        <AbsoluteFill style={{ transform: `translateX(${jitter}px) scale(${1.04 * z})` }}>
          <Video src={CLIPS.shibuya} muted objectFit="cover" style={{ width: "100%", height: "100%" }} />
        </AbsoluteFill>
      </RgbSplit>
      {amount > 0 ? (
        <AbsoluteFill
          style={{
            backgroundImage: "repeating-linear-gradient(0deg, rgb(0 0 0 / 0.35) 0 3px, transparent 3px 7px)",
            opacity: Math.min(1, amount / 20),
          }}
        />
      ) : null}
      <NeonText text="恋" rgb={PINK_RGB} on={local(57)} size={190} vertical font={MINCHO} style={{ right: 50, top: 300 }} />
      <NeonText text="渋谷" rgb="120 230 255" on={local(59)} size={120} vertical font={MINCHO} style={{ left: 46, top: 560 }} />
      <Flash at={0} length={10} strength={1} />
    </AbsoluteFill>
  );
};

// A wall of nine screens that flicker on one by one, then the camera
// dives into the middle one.
const WALL = [228, 187, 190, 192, 222, 196, 217, 219, 241];
const ORDER = [4, 0, 8, 2, 6, 1, 7, 3, 5];
const TINTS = ["255 62 158", "120 230 255", "255 214 120"];

const Screens: React.FC = () => {
  const f = useCurrentFrame();
  const local = useLocal();
  const dive = interpolate(f, [local(63.4), local(64)], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const W = 336;
  const H = 548;
  const G = 18;
  const top = 190;
  return (
    <AbsoluteFill style={{ backgroundColor: "#07051A" }}>
      <AbsoluteFill
        style={{
          transform: `translateY(${-90 * dive}px) scale(${1 + 2.6 * dive})`,
          transformOrigin: `540px ${top + H * 1.5 + G}px`,
        }}
      >
        {WALL.map((page, i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const on = local(62) + ORDER.indexOf(i) * 1.6;
          const lit = f >= on;
          const flick = f - on < 4 ? (f % 2 ? 0.4 : 1) : 1;
          const tint = TINTS[i % 3];
          const center = i === 4;
          return (
            <div
              key={page}
              style={{
                position: "absolute",
                left: G + col * (W + G),
                top: top + row * (H + G),
                width: W,
                height: H,
                borderRadius: 14,
                overflow: "hidden",
                backgroundColor: "#110C28",
                border: `5px solid rgb(${tint} / ${lit ? 0.95 : 0.25})`,
                boxShadow: lit ? `0 0 26px rgb(${tint} / 0.8)` : "none",
                boxSizing: "border-box",
              }}
            >
              {lit ? (
                <Img
                  src={photo(page)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: page === 196 ? "55% 50%" : "center 45%",
                    opacity: flick,
                    transform: `scale(${center ? 1 : 1.06 + 0.04 * Math.sin(f * 0.2 + i)})`,
                  }}
                />
              ) : null}
              {center && dive > 0 ? null : (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    backgroundImage: "repeating-linear-gradient(0deg, rgb(0 0 0 / 0.22) 0 2px, transparent 2px 5px)",
                  }}
                />
              )}
            </div>
          );
        })}
      </AbsoluteFill>
      <Flash at={local(63)} length={6} strength={0.5} />
    </AbsoluteFill>
  );
};

const TokyoShots: React.FC = () => {
  const at = useAt();
  return (
    <>
      <Cut from={56} to={62} name="Shibuya clip">
        <Shibuya />
      </Cut>
      <Cut from={62} to={64} name="Screen wall">
        <Screens />
      </Cut>
      <Shots
        shots={[
          [64, 65, 222, "cut", "center 45%", [1.0, 1.08]],
          [65, 66, 219, "whipL", "center 45%"],
          [66, 67, 217, "punch", "center 40%"],
          [67, 68, 192, "whipR", "center 50%"],
          [68, 69, 196, "flip", "55% 50%"],
          [69, 70, 190, "punch", "center 50%"],
          [70, 71, 187, "whipUp", "center 40%"],
          [71, 72, 241, "zoomIn", "center 50%"],
        ]}
      />
      <Sequence from={at(57)} durationInFrames={at(60) - at(57) + 12} name="Title: Tokyo">
        <PlaceTitle index={4} hold={at(60) - at(57)} />
      </Sequence>
    </>
  );
};

export const TokyoChapter: React.FC = () => (
  <Chapter name="Tokyo" from={CHAPTERS.tokyo[0]} to={CHAPTERS.tokyo[1]}>
    <TokyoShots />
  </Chapter>
);
