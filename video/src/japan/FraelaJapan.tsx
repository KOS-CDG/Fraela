import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { AsakusaChapter } from "./chapters/Asakusa";
import { DisneyDayChapter, DisneyNightChapter } from "./chapters/Disney";
import { HakoneChapter } from "./chapters/Hakone";
import { DeparturesChapter, HomeChapter } from "./chapters/Homeward";
import { KimonoChapter } from "./chapters/Kimono";
import { HookChapter, NaritaChapter } from "./chapters/Opening";
import { TokyoChapter } from "./chapters/Tokyo";
import "./fonts";
import { Grain, LightLeak, Vignette } from "./kit/Finish";
import { SfxTrack, type Cue } from "./kit/Sfx";
import { MUSIC } from "./media";
import { FILM_FRAMES, beat } from "./timeline";
import { NIGHT } from "./theme";

// Every sound effect, by film beat. The music carries the edit; these sit
// under it and mark the cuts, the place titles (a soft whoosh) and the big
// moments.
const title = (b: number): Cue => ({ b, sfx: "whoosh", v: 0.2, lead: 0.2 });
const shutters = (from: number, to: number, step = 1, v = 0.38): Cue[] =>
  Array.from({ length: Math.round((to - from) / step) }, (_, i) => ({ b: from + i * step, sfx: "shutter", v }));

export const CUES: readonly Cue[] = [
  // Hook: a streak of light, her name, the pass taps the gate.
  { b: 0, sfx: "whoosh", v: 0.25, lead: 0 },
  { b: 1, sfx: "sparkle", v: 0.35 },
  { b: 2, sfx: "whoosh", v: 0.45, lead: 0.2 },
  { b: 3, sfx: "gate", v: 0.75 },
  // Narita: the window seat, welcome, the glitter comet.
  { b: 4, sfx: "plane", v: 0.4 },
  title(4.4),
  { b: 8, sfx: "whoosh", v: 0.5 },
  { b: 8.5, sfx: "sparkle", v: 0.35 },
  { b: 10, sfx: "stamp", v: 0.6 },
  { b: 12, sfx: "whip", v: 0.42 },
  { b: 14.5, sfx: "wand", v: 0.55 },
  // DisneySea by day
  { b: 16, sfx: "sparkle", v: 0.5 },
  title(16.5),
  { b: 18, sfx: "flip", v: 0.5 },
  ...shutters(20, 23, 1, 0.32),
  { b: 23, sfx: "whip", v: 0.42 },
  { b: 24, sfx: "shutter", v: 0.4 },
  { b: 26, sfx: "musicBox", v: 0.45 },
  { b: 28, sfx: "whip", v: 0.35 },
  { b: 29, sfx: "whip", v: 0.42 },
  ...shutters(30, 32),
  // DisneySea after dark
  { b: 32, sfx: "sparkle", v: 0.4 },
  title(32.5),
  { b: 33, sfx: "fireworkFar", v: 0.45 },
  { b: 34, sfx: "whoosh", v: 0.35, lead: 0.3 },
  { b: 35, sfx: "fireworkFar", v: 0.45 },
  { b: 36, sfx: "shutter", v: 0.4 },
  { b: 38, sfx: "sparkle", v: 0.3 },
  { b: 40, sfx: "whip", v: 0.42 },
  { b: 41, sfx: "whip", v: 0.42 },
  { b: 42, sfx: "firework", v: 0.5 },
  { b: 43, sfx: "firework", v: 0.45 },
  // Hakone: the light painting, through the gate, the build
  { b: 44, sfx: "taiko", v: 0.38 },
  { b: 44.2, sfx: "wand", v: 0.35 },
  title(44.4),
  { b: 47, sfx: "whoosh", v: 0.45 },
  { b: 47, sfx: "taiko", v: 0.45 },
  { b: 48, sfx: "whip", v: 0.42 },
  { b: 49, sfx: "whip", v: 0.42 },
  { b: 50, sfx: "shipHorn", v: 0.4, len: 2 },
  { b: 51, sfx: "flip", v: 0.45 },
  { b: 52, sfx: "sparkle", v: 0.45 },
  { b: 53, sfx: "whip", v: 0.45 },
  { b: 54, sfx: "glitch", v: 0.5 },
  ...shutters(54.5, 56, 0.5, 0.42),
  { b: 56, sfx: "riser", v: 0.38 },
  // Tokyo: the drop
  { b: 56, sfx: "impact", v: 0.55 },
  { b: 56, sfx: "glitch", v: 0.4 },
  { b: 56, sfx: "street", v: 0.3, len: 6 },
  { b: 57, sfx: "crosswalk", v: 0.4 },
  { b: 58, sfx: "glitch", v: 0.4 },
  { b: 60, sfx: "glitch", v: 0.4 },
  { b: 61.5, sfx: "glitch", v: 0.45 },
  { b: 62, sfx: "sparkle", v: 0.3 },
  { b: 63, sfx: "impact", v: 0.38 },
  { b: 64, sfx: "whoosh", v: 0.5 },
  ...shutters(65, 72),
  // Ueno and Asakusa, then good morning
  { b: 72, sfx: "taiko", v: 0.4 },
  title(72.5),
  { b: 74, sfx: "whip", v: 0.42 },
  { b: 75, sfx: "shutter", v: 0.4 },
  { b: 76, sfx: "furin", v: 0.4 },
  { b: 78, sfx: "whoosh", v: 0.45 },
  { b: 79, sfx: "shutter", v: 0.4 },
  { b: 80, sfx: "flip", v: 0.45 },
  { b: 81, sfx: "whoosh", v: 0.35, lead: 0.3 },
  { b: 82, sfx: "sparkle", v: 0.45 },
  title(82.4),
  { b: 86, sfx: "furin", v: 0.4 },
  { b: 87.2, sfx: "whoosh", v: 0.38 },
  // Kimono at Senso-ji: the chorus at full tilt
  { b: 88, sfx: "impact", v: 0.42 },
  { b: 88, sfx: "taiko", v: 0.32 },
  { b: 88, sfx: "sparkle", v: 0.45 },
  title(88.4),
  { b: 92, sfx: "whip", v: 0.42 },
  { b: 93, sfx: "shutter", v: 0.4 },
  { b: 94, sfx: "whip", v: 0.42 },
  { b: 95, sfx: "shutter", v: 0.4 },
  { b: 96, sfx: "furin", v: 0.35 },
  { b: 99, sfx: "whoosh", v: 0.4 },
  { b: 100, sfx: "paper", v: 0.7 },
  { b: 100.5, sfx: "taiko", v: 0.3 },
  { b: 101.25, sfx: "stamp", v: 0.6 },
  { b: 101.5, sfx: "sparkle", v: 0.45 },
  ...shutters(102, 104, 0.5, 0.36),
  // Departures: the board flips through the trip to HOME
  { b: 104, sfx: "whoosh", v: 0.35, lead: 0.2 },
  ...Array.from({ length: 8 }, (_, i): Cue => ({ b: 104 + i, sfx: "flaps", v: 0.45 })),
  { b: 111, sfx: "chime", v: 0.4 },
  // Home: the window seat at dusk
  { b: 112, sfx: "plane", v: 0.35 },
  { b: 112, sfx: "musicBox", v: 0.5 },
  { b: 114.5, sfx: "sparkle", v: 0.35 },
  { b: 116, sfx: "chime", v: 0.3 },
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

// Light spilling across the frame where the trip moves on to a new place.
const LEAKS = [
  { b: 16, hue: "pink", from: "left" },
  { b: 32, hue: "cool", from: "right" },
  { b: 44, hue: "warm", from: "left" },
  { b: 72, hue: "gold", from: "right" },
  { b: 88, hue: "pink", from: "left" },
  { b: 104, hue: "warm", from: "right" },
] as const;

export const FraelaJapan: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: NIGHT }}>
    <AbsoluteFill style={{ filter: "contrast(1.05) saturate(1.06)" }}>
      <NaritaChapter />
      <DisneyDayChapter />
      <DisneyNightChapter />
      <HakoneChapter />
      <TokyoChapter />
      <AsakusaChapter />
      <KimonoChapter />
      <DeparturesChapter />
      <HomeChapter />
      <HookChapter />
    </AbsoluteFill>
    {LEAKS.map((l) => (
      <LightLeak key={l.b} at={beat(l.b)} length={24} hue={l.hue} from={l.from} />
    ))}
    <Vignette strength={0.38} />
    <Grain strength={0.14} />
    <FadeOut />
    <Audio src={MUSIC} volume={MUSIC_VOLUME} />
    <SfxTrack cues={CUES} />
  </AbsoluteFill>
);
