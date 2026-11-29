import { stagger, svg } from "animejs";
import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from "remotion";
import { all, useAnimeTimeline } from "../../lib/anime";
import { Chapter, Cut, useAt, useLocal } from "../kit/Cut";
import { Twinkles } from "../kit/Decor";
import { Shots } from "../kit/Fx";
import { StationSign } from "../kit/Line";
import { Photo, RgbSplit, glitchAmount } from "../kit/Photo";
import { CHAPTERS, ms } from "../timeline";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- FR04 Hakone: film beats 44-56, the build into the chorus ----------

// A torii drawn in neon over a dusk sky and Fuji; on the last half beat we fly
// through its gate into the real torii on Lake Ashi.
const TORII = [
  "M118 650 Q300 596 540 594 Q780 596 962 650",
  "M168 704 L912 704",
  "M214 846 L866 846",
  "M540 704 L540 846",
  "M334 704 L314 1520",
  "M746 704 L766 1520",
];

const NeonTorii: React.FC = () => {
  const f = useCurrentFrame();
  const local = useLocal();
  const root = useAnimeTimeline((tl, el) => {
    tl.add(
      svg.createDrawable(all(el, ".beam")),
      { draw: ["0 0", "0 1"], duration: 420, ease: "inOutQuad", delay: stagger(70) },
      ms(2),
    );
  });
  const fly = interpolate(f, [local(45.4), local(46)], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const buzz = f < 20 && f % 5 === 2 ? 0.55 : 1;
  return (
    <AbsoluteFill ref={root} style={{ background: "linear-gradient(180deg, #1C0F3F 0%, #5B2468 40%, #D8566A 72%, #FFB070 100%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <path d="M-20 1560 L300 1330 Q540 1150 600 1160 L660 1170 Q760 1210 1100 1470 L1100 1940 L-20 1940 Z" fill="#2A1438" />
        <path d="M455 1228 Q540 1150 600 1160 L660 1170 Q700 1188 735 1216 L690 1236 L650 1210 L610 1240 L570 1212 L520 1244 Z" fill="#FFF4FA" />
        <rect x={0} y={1520} width={1080} height={400} fill="#3C2A5C" opacity={0.6} />
      </svg>
      <Twinkles seed="dusk" count={16} color="#FFE9F4" area={[0, 160, 1080, 600]} />
      <AbsoluteFill style={{ transform: `scale(${1 + fly * 9})`, transformOrigin: "540px 1180px", opacity: buzz }}>
        <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible" }}>
          {TORII.map((d, i) => (
            <path
              key={i}
              className="beam"
              d={d}
              fill="none"
              stroke="#FFF2F0"
              strokeWidth={i < 2 ? 30 : 24}
              strokeLinecap="round"
              style={{ filter: "drop-shadow(0 0 10px #FF3B3B) drop-shadow(0 0 30px #FF2E5E)" }}
            />
          ))}
        </svg>
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, backgroundColor: "white", opacity: fly * 0.85 }} />
    </AbsoluteFill>
  );
};

const Glitchy: React.FC<{ readonly page: number; readonly pos: string }> = ({ page, pos }) => {
  const f = useCurrentFrame();
  const amount = glitchAmount(f, [0, 3], 36);
  return (
    <RgbSplit id={`hk-${page}`} amount={amount}>
      <AbsoluteFill style={{ transform: `translateX(${amount * (f % 2 ? -0.8 : 0.8)}px)` }}>
        <Photo page={page} pos={pos} zoom={[1.1, 1.16]} />
      </AbsoluteFill>
    </RgbSplit>
  );
};

const WhiteOut: React.FC<{ readonly length: number }> = ({ length }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, length], [0, 0.9], { ...clamp, easing: Easing.in(Easing.quad) });
  return <AbsoluteFill style={{ backgroundColor: "white", opacity: o }} />;
};

const HakoneShots: React.FC = () => {
  const at = useAt();
  return (
    <>
      <Cut from={44} to={46} name="Neon torii">
        <NeonTorii />
      </Cut>
      <Shots
        shots={[
          [46, 47, 100, "zoomIn", "center 50%", [1.06, 1.12]],
          [47, 48, 105, "punch", "center 50%"],
          [48, 49, 107, "whipL", "center 55%"],
          [49, 50, 110, "whipR", "35% 45%", [1.0, 1.08]],
          [50, 51, 124, "punch", "center 40%"],
          [51, 52, 129, "flip", "center 35%"],
          [52, 53, 159, "zoomIn", "center 45%"],
          [53, 54, 167, "whipR", "center 45%"],
        ]}
      >
        {(shot) =>
          shot[2] === 159 ? <Twinkles seed="fuji" count={9} color="white" area={[360, 420, 360, 300]} /> : null
        }
      </Shots>
      <Cut from={54} to={54.5} name="Glitch">
        <Glitchy page={180} pos="center 45%" />
      </Cut>
      <Shots
        shots={[
          [54.5, 55, 124, "cut", "center 30%", [1.3, 1.36]],
          [55, 55.5, 129, "cut", "center 30%", [1.3, 1.36]],
          [55.5, 56, 159, "cut", "center 40%", [1.3, 1.36]],
        ]}
      />
      <Sequence from={at(55.5)} durationInFrames={at(56) - at(55.5)} name="White out">
        <WhiteOut length={at(56) - at(55.5)} />
      </Sequence>
      <Sequence from={at(44.3)} durationInFrames={at(45.4) - at(44.3) + 12} name="Station FR04">
        <StationSign index={3} hold={at(45.4) - at(44.3)} />
      </Sequence>
    </>
  );
};

export const HakoneChapter: React.FC = () => (
  <Chapter name="FR04 Hakone" from={CHAPTERS.hakone[0]} to={CHAPTERS.hakone[1]}>
    <HakoneShots />
  </Chapter>
);
