import { Audio } from "@remotion/media";
import React from "react";
import { Sequence } from "remotion";
import { SFX, type SfxName } from "../media";
import { beat } from "../timeline";

// A sound effect on a film beat. Some sounds peak a little after they start,
// so `lead` (seconds) starts them early enough to peak on the beat.
export type Cue = {
  readonly b: number;
  readonly sfx: SfxName;
  readonly v?: number;
  readonly lead?: number;
  // Beats to play before cutting the sound off (default: the whole file).
  readonly len?: number;
};

const LEAD: Partial<Record<SfxName, number>> = {
  impact: 0.15,
  whoosh: 0.45,
  riser: 1.8,
  plane: 0.9,
};

export const cueFrame = (c: Cue) =>
  beat(c.b) - Math.round((c.lead ?? LEAD[c.sfx] ?? 0) * 30);

export const SfxTrack: React.FC<{ readonly cues: readonly Cue[] }> = ({ cues }) => (
  <>
    {cues.map((c, i) => (
      <Sequence
        key={`${c.sfx}-${i}`}
        name={`sfx ${c.sfx} @${c.b}`}
        from={cueFrame(c)}
        durationInFrames={c.len ? beat(c.b + c.len) - cueFrame(c) : undefined}
        layout="none"
      >
        <Audio src={SFX[c.sfx]} volume={c.v ?? 0.8} />
      </Sequence>
    ))}
  </>
);
