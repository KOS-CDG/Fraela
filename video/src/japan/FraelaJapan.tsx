import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { AsakusaChapter } from "./chapters/Asakusa";
import { DisneyDayChapter, DisneyNightChapter } from "./chapters/Disney";
import { HakoneChapter } from "./chapters/Hakone";
import { KimonoChapter } from "./chapters/Kimono";
import { LastStopChapter } from "./chapters/LastStop";
import { HookChapter, NaritaChapter } from "./chapters/Opening";
import { TokyoChapter } from "./chapters/Tokyo";
import "./fonts";
import { LineMap } from "./kit/Line";
import { SfxTrack, type Cue } from "./kit/Sfx";
import { MUSIC } from "./media";
import { FILM_FRAMES, beat } from "./timeline";
import { NIGHT } from "./theme";

// Every sound effect, by film beat. The music carries the edit; these sit
// under it and mark the cuts, the station arrivals (a ding-dong, like a
// Tokyo platform) and the big moments.
const station = (b: number): Cue => ({ b, sfx: "chime", v: 0.32 });
const shutters = (from: number, to: number, step = 1, v = 0.38): Cue[] =>
  Array.from({ length: Math.round((to - from) / step) }, (_, i) => ({ b: from + i * step, sfx: "shutter", v }));

export const CUES: readonly Cue[] = [
  // Hook: the neon buzzes on, the pass flies up and taps the gate.
  { b: 0, sfx: "glitch", v: 0.25 },
  { b: 1.5, sfx: "glitch", v: 0.3 },
  { b: 1, sfx: "sparkle", v: 0.35 },
  { b: 2, sfx: "whoosh", v: 0.45, lead: 0.2 },
  { b: 3, sfx: "gate", v: 0.75 },
  // FR01 Narita
  { b: 4, sfx: "plane", v: 0.4 },
  station(4.4),
  { b: 4.5, sfx: "shutter", v: 0.5 },
  { b: 8, sfx: "whoosh", v: 0.5 },
  { b: 8.5, sfx: "sparkle", v: 0.35 },
  { b: 10, sfx: "stamp", v: 0.6 },
  { b: 12, sfx: "whip", v: 0.42 },
  { b: 14.5, sfx: "wand", v: 0.55 },
  // FR02 DisneySea by day
  { b: 16, sfx: "sparkle", v: 0.5 },
  station(16.5),
  { b: 18, sfx: "flip", v: 0.5 },
  { b: 20, sfx: "pop", v: 0.5 },
  { b: 21, sfx: "pop", v: 0.5 },
  { b: 21.3, sfx: "sparkle", v: 0.3 },
  { b: 22, sfx: "pop", v: 0.5 },
  { b: 22.5, sfx: "boing", v: 0.4 },
  { b: 23, sfx: "whip", v: 0.42 },
  { b: 24, sfx: "shutter", v: 0.4 },
  { b: 26, sfx: "musicBox", v: 0.45 },
  { b: 28, sfx: "boing", v: 0.45 },
  { b: 29, sfx: "whip", v: 0.42 },
  ...shutters(30, 32),
  // FR03 DisneySea after dark
  { b: 32, sfx: "sparkle", v: 0.4 },
  station(32.5),
  { b: 33, sfx: "fireworkFar", v: 0.45 },
  { b: 34, sfx: "whoosh", v: 0.35, lead: 0.3 },
  { b: 35, sfx: "fireworkFar", v: 0.45 },
  { b: 36, sfx: "shutter", v: 0.4 },
  { b: 38, sfx: "pop", v: 0.35 },
  { b: 40, sfx: "whip", v: 0.42 },
  { b: 41, sfx: "whip", v: 0.42 },
  { b: 42, sfx: "firework", v: 0.5 },
  { b: 43, sfx: "firework", v: 0.45 },
  // FR04 Hakone: the build
  { b: 44, sfx: "taiko", v: 0.38 },
  station(44.3),
  { b: 46, sfx: "whoosh", v: 0.35 },
  { b: 46, sfx: "taiko", v: 0.45 },
  { b: 47, sfx: "shutter", v: 0.4 },
  { b: 48, sfx: "whip", v: 0.42 },
  { b: 49, sfx: "whip", v: 0.42 },
  { b: 50, sfx: "shipHorn", v: 0.4, len: 2 },
  { b: 51, sfx: "flip", v: 0.45 },
  { b: 52, sfx: "sparkle", v: 0.45 },
  { b: 53, sfx: "whip", v: 0.45 },
  { b: 54, sfx: "glitch", v: 0.5 },
  ...shutters(54.5, 56, 0.5, 0.42),
  { b: 56, sfx: "riser", v: 0.38 },
  // FR05 Tokyo: the drop
  { b: 56, sfx: "impact", v: 0.55 },
  { b: 56, sfx: "glitch", v: 0.4 },
  { b: 56, sfx: "street", v: 0.3, len: 6 },
  { b: 57, sfx: "crosswalk", v: 0.4 },
  station(57),
  { b: 58, sfx: "glitch", v: 0.4 },
  { b: 60, sfx: "glitch", v: 0.4 },
  { b: 61.5, sfx: "glitch", v: 0.45 },
  { b: 62, sfx: "sparkle", v: 0.3 },
  { b: 63, sfx: "impact", v: 0.38 },
  { b: 64, sfx: "whoosh", v: 0.5 },
  ...shutters(65, 72),
  // FR06 Ueno and Asakusa, FR07 good morning
  { b: 72, sfx: "taiko", v: 0.4 },
  station(72.5),
  { b: 74, sfx: "whip", v: 0.42 },
  { b: 75, sfx: "pop", v: 0.5 },
  { b: 76, sfx: "furin", v: 0.4 },
  { b: 78, sfx: "whoosh", v: 0.45 },
  { b: 79, sfx: "shutter", v: 0.4 },
  { b: 80, sfx: "flip", v: 0.45 },
  { b: 81, sfx: "sparkle", v: 0.45 },
  { b: 82, sfx: "boing", v: 0.6 },
  station(82.3),
  { b: 82.5, sfx: "pop", v: 0.35 },
  { b: 83, sfx: "pop", v: 0.45 },
  { b: 84, sfx: "pop", v: 0.45 },
  { b: 85, sfx: "pop", v: 0.45 },
  // FR08 kimono at Senso-ji: the chorus at full tilt
  { b: 86, sfx: "furin", v: 0.4 },
  station(86.3),
  { b: 87.2, sfx: "whoosh", v: 0.38 },
  { b: 88, sfx: "impact", v: 0.42 },
  { b: 88, sfx: "taiko", v: 0.32 },
  { b: 88, sfx: "sparkle", v: 0.45 },
  { b: 90, sfx: "pop", v: 0.45 },
  { b: 92, sfx: "whip", v: 0.42 },
  { b: 93, sfx: "shutter", v: 0.4 },
  { b: 94, sfx: "whip", v: 0.42 },
  { b: 95, sfx: "shutter", v: 0.4 },
  { b: 96, sfx: "furin", v: 0.35 },
  { b: 96.5, sfx: "pop", v: 0.45 },
  { b: 100, sfx: "whoosh", v: 0.4 },
  { b: 101, sfx: "paper", v: 0.7 },
  { b: 101.5, sfx: "taiko", v: 0.3 },
  { b: 102.25, sfx: "stamp", v: 0.6 },
  { b: 102.5, sfx: "sparkle", v: 0.45 },
  { b: 103, sfx: "shutter", v: 0.4 },
  { b: 104, sfx: "whoosh", v: 0.4 },
  { b: 105, sfx: "whip", v: 0.42 },
  { b: 106, sfx: "flip", v: 0.45 },
  { b: 107, sfx: "shutter", v: 0.4 },
  ...shutters(108, 112, 0.5, 0.36),
  // Last stop
  { b: 112, sfx: "musicBox", v: 0.5 },
  ...Array.from({ length: 8 }, (_, i): Cue => ({ b: 112 + i * 0.5, sfx: "pop", v: 0.22 })),
  { b: 116, sfx: "wand", v: 0.55 },
  { b: 117.25, sfx: "chime", v: 0.4 },
  { b: 118, sfx: "sparkle", v: 0.4 },
];

const MUSIC_VOLUME = 0.7;

const FadeOut: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [FILM_FRAMES - 14, FILM_FRAMES - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return o > 0 ? <AbsoluteFill style={{ backgroundColor: "black", opacity: o }} /> : null;
};

export const FraelaJapan: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: NIGHT }}>
    <NaritaChapter />
    <DisneyDayChapter />
    <DisneyNightChapter />
    <HakoneChapter />
    <TokyoChapter />
    <AsakusaChapter />
    <KimonoChapter />
    <LastStopChapter />
    <HookChapter />
    <LineMap show={[beat(4.2), beat(112)]} />
    <FadeOut />
    <Audio src={MUSIC} volume={MUSIC_VOLUME} />
    <SfxTrack cues={CUES} />
  </AbsoluteFill>
);
