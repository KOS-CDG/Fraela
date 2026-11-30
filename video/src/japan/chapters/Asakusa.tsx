import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from "remotion";
import { Chapter, Cut, useAt, useLocal } from "../kit/Cut";
import { Leaves } from "../kit/Decor";
import { Bokeh, Dust, Flare, LightLeak } from "../kit/Finish";
import { GodRays, Shots, bump, useBeats } from "../kit/Fx";
import { Photo } from "../kit/Photo";
import { PlaceTitle } from "../kit/Title";
import { CHAPTERS } from "../timeline";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- Ueno and Asakusa, good morning: film beats 72-88 ----------

// Senso-ji at night, warm with the glow of the temple lanterns.
const TempleNight: React.FC = () => (
  <AbsoluteFill>
    <Photo page={269} enter="dark" pos="center 45%" zoom={[1.04, 1.12]} />
    <Bokeh seed="temple" count={16} opacity={0.5} colors={["255 150 80", "255 200 120", "255 90 70"]} />
    <LightLeak at={10} length={24} hue="warm" from="left" />
  </AbsoluteFill>
);

// The night turns over into morning: the sun climbs into the bottom of the
// frame and floods it.
const Sunrise: React.FC = () => {
  const f = useCurrentFrame();
  const local = useLocal();
  const rise = interpolate(f, [local(81), local(82)], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <AbsoluteFill>
      <Photo page={291} enter="flip" pos="center 45%" zoom={[1.06, 1.14]} />
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgb(255 170 90 / 0.55) 0%, transparent 60%)", mixBlendMode: "screen", opacity: rise }} />
      <Flare x={540} y={2000 - rise * 600} power={rise * 2.6} rgb="255 206 140" />
      <LightLeak at={local(81.4)} length={20} hue="gold" from="right" />
    </AbsoluteFill>
  );
};

// Good morning: breakfast in a shaft of morning light, breathing on the beat.
const Morning: React.FC = () => {
  const f = useCurrentFrame();
  const beats = useBeats();
  const z = bump(f, beats(83, 86, 82), 0.025, 9);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${z})` }}>
        <Photo page={297} enter="bloom" pos="center 40%" zoom={[1.04, 1.12]} />
      </AbsoluteFill>
      <GodRays x={140} y={-120} seed="morning" strength={1.6} />
      <Dust seed="morning" count={36} />
    </AbsoluteFill>
  );
};

// A gust of maple leaves over her first kimono selfie, thick enough to wipe
// the frame on the way into the chorus.
const Gust: React.FC = () => {
  const local = useLocal();
  return (
    <AbsoluteFill>
      <Photo page={304} enter="punch" pos="center 40%" zoom={[1.04, 1.12]} />
      <Leaves count={24} seed="gust-a" speed={1.1} />
      <Leaves count={60} seed="gust-b" start={local(87)} speed={1.9} />
    </AbsoluteFill>
  );
};

const AsakusaShots: React.FC = () => {
  const at = useAt();
  return (
    <>
      <Shots
        shots={[
          [72, 74, 246, "punch", "center 45%"],
          [74, 75, 253, "whipL", "center 50%"],
          [75, 76, 256, "punch", "center 40%"],
        ]}
      />
      <Cut from={76} to={78} name="Senso-ji at night">
        <TempleNight />
      </Cut>
      <Shots
        shots={[
          [78, 79, 276, "twirl", "center 50%"],
          [79, 80, 286, "punch", "center 45%"],
        ]}
      />
      <Cut from={80} to={82} name="Sunrise">
        <Sunrise />
      </Cut>
      <Cut from={82} to={86} name="Good morning">
        <Morning />
      </Cut>
      <Cut from={86} to={88} name="Maple gust">
        <Gust />
      </Cut>
      <Sequence from={at(72.5)} durationInFrames={at(75) - at(72.5) + 12} name="Title: Ueno and Asakusa">
        <PlaceTitle index={5} hold={at(75) - at(72.5)} />
      </Sequence>
      <Sequence from={at(82.4)} durationInFrames={at(85.3) - at(82.4) + 12} name="Title: good morning">
        <PlaceTitle index={6} hold={at(85.3) - at(82.4)} />
      </Sequence>
    </>
  );
};

export const AsakusaChapter: React.FC = () => (
  <Chapter name="Ueno and Asakusa" from={CHAPTERS.asakusa[0]} to={CHAPTERS.asakusa[1]}>
    <AsakusaShots />
  </Chapter>
);
