import { stagger } from "animejs";
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { all, one, useAnimeTimeline } from "../../lib/anime";
import { Chapter, Cut, useAt, useLocal } from "../kit/Cut";
import {
  Bubbles,
  Fireworks,
  HEART,
  Lanterns,
  Polaroid,
  Shape,
  STAR4,
  Twinkles,
  WordSticker,
} from "../kit/Decor";
import { BulbFrame, HeartIris, Shots, polka } from "../kit/Fx";
import { StationSign } from "../kit/Line";
import { Photo } from "../kit/Photo";
import { BEAT_FRAMES, CHAPTERS, ms } from "../timeline";
import { BLUSH, PINK, SOFT_PINK } from "../theme";

// ---------- FR02 DisneySea by day: film beats 16-32 ----------

// Three polaroids slap onto a polka-dot board, one per beat, then a sticker.
const Board: React.FC = () => {
  const local = useLocal();
  const root = useAnimeTimeline((tl, el) => {
    all(el, ".pol").forEach((p, i) => {
      const r = Number(p.dataset.r);
      tl.add(
        p,
        { scale: [0, 1], rotate: [r - 28, r], duration: 380, ease: "outBack(2.2)" },
        ms(local(20 + i)),
      );
    });
    tl.add(
      one(el, ".wink"),
      { scale: [0, 1.4, 0], rotate: [0, 180], duration: 520, ease: "outQuad" },
      ms(local(21.3)),
    );
    tl.add(
      one(el, ".kawaii"),
      { scale: [0, 1], rotate: [-40, 8], duration: 360, ease: "outBack(3)" },
      ms(local(22.5)),
    );
    tl.add(
      all(el, ".heart"),
      { scale: [0, 1], duration: 300, ease: "outBack(3)", delay: stagger(60) },
      ms(local(22.5)) + 80,
    );
  });
  const pols = [
    { page: 20, left: 46, top: 230, r: -8, caption: "ears on" },
    { page: 72, left: 500, top: 600, r: 7, caption: "wink" },
    { page: 66, left: 70, top: 1090, r: -4, caption: "sea day" },
  ];
  return (
    <AbsoluteFill ref={root} style={polka(SOFT_PINK, "rgb(255 255 255 / 0.8)", 84)}>
      {pols.map((p) => (
        <div key={p.page} className="pol" data-r={p.r} style={{ position: "absolute", left: p.left, top: p.top, transform: `scale(0) rotate(${p.r - 28}deg)` }}>
          <Polaroid page={p.page} width={540} caption={p.caption} style={{ position: "relative" }} />
        </div>
      ))}
      <Shape className="wink" d={STAR4} size={120} color="white" style={{ left: 690, top: 760, transform: "scale(0)", filter: "drop-shadow(0 0 12px #FFF3A0)" }} />
      <WordSticker className="kawaii" text="かわいい" size={92} style={{ left: 560, top: 1420, transform: "scale(0) rotate(-40deg)" }} />
      {[
        [930, 1330, 90],
        [610, 1590, 64],
        [960, 1600, 50],
      ].map(([x, y, s], i) => (
        <Shape key={i} className="heart" d={HEART} size={s} color={PINK} style={{ left: x, top: y, transform: "scale(0)", filter: "drop-shadow(0 6px 10px rgb(120 0 60 / 0.3))" }} />
      ))}
    </AbsoluteFill>
  );
};

// The carousel: her on the horse, bobbing, inside a frame of chasing bulbs.
const Carousel: React.FC = () => {
  const f = useCurrentFrame();
  const bob = Math.sin((f / BEAT_FRAMES) * Math.PI) * 26;
  return (
    <AbsoluteFill style={{ backgroundColor: "#3A1F14" }}>
      <AbsoluteFill style={{ transform: `translateY(${bob}px)` }}>
        <Photo page={68} enter="flip" pos="center 45%" zoom={[1.1, 1.16]} />
      </AbsoluteFill>
      <BulbFrame beatFrames={BEAT_FRAMES} />
    </AbsoluteFill>
  );
};

const DisneyDayShots: React.FC = () => {
  const at = useAt();
  return (
    <>
      <Cut from={16} to={18} name="Heart iris">
        <AbsoluteFill style={polka(BLUSH, "rgb(255 62 158 / 0.18)", 70)}>
          <Twinkles seed="iris" count={20} color={PINK} />
        </AbsoluteFill>
        <HeartIris cy={915} length={22}>
          <Photo page={21} pos="center 40%" zoom={[1.16, 1.04]}>
            <Twinkles seed="globe" count={12} color="#FFF3B0" area={[500, 300, 500, 700]} />
          </Photo>
        </HeartIris>
      </Cut>
      <Cut from={18} to={20} name="Mickey window">
        <Photo page={10} enter="flip" pos="center 40%" />
      </Cut>
      <Cut from={20} to={23} name="Polaroid board">
        <Board />
      </Cut>
      <Shots
        shots={[
          [23, 24, 31, "whipL", "center 70%", [1.2, 1.1]],
          [24, 26, 47, "punch", "center 45%"],
        ]}
      />
      <Cut from={26} to={28} name="Carousel">
        <Carousel />
      </Cut>
      <Shots
        shots={[
          [28, 29, 59, "drop", "center 40%"],
          [29, 30, 63, "whipR", "50% 60%", [1.0, 1.08]],
          [30, 31, 20, "punch", "center 30%", [1.12, 1.2]],
          [31, 32, 72, "punch", "center 30%", [1.12, 1.2]],
        ]}
      >
        {(shot) =>
          shot[0] >= 30 ? <Twinkles seed={`end-${shot[2]}`} count={10} color="#FFF3B0" /> : null
        }
      </Shots>
      <Sequence from={at(16.5)} durationInFrames={at(19.5) - at(16.5) + 12} name="Station FR02">
        <StationSign index={1} hold={at(19.5) - at(16.5)} />
      </Sequence>
    </>
  );
};

export const DisneyDayChapter: React.FC = () => (
  <Chapter name="FR02 DisneySea by day" from={CHAPTERS.disneyDay[0]} to={CHAPTERS.disneyDay[1]}>
    <DisneyDayShots />
  </Chapter>
);

// ---------- FR03 DisneySea after dark: film beats 32-44 ----------

const DisneyNightShots: React.FC = () => {
  const at = useAt();
  const shows = [
    { x: 300, y: 520, at: at(33), rgb: "255 120 200", count: 46 },
    { x: 780, y: 420, at: at(35), rgb: "255 214 120", count: 52 },
    { x: 540, y: 560, at: at(42), rgb: "255 62 158", count: 64, heart: true, radius: 300 },
    { x: 250, y: 420, at: at(43), rgb: "140 220 255", count: 50 },
    { x: 830, y: 480, at: at(43.5), rgb: "255 240 170", count: 50 },
  ];
  return (
    <>
      <Cut from={32} to={34} name="Arabian night">
        <Photo page={77} enter="dark" pos="center 50%">
          <Twinkles seed="night" count={22} color="#FFF6C8" area={[0, 160, 1080, 700]} />
        </Photo>
      </Cut>
      <Cut from={34} to={36} name="Lantern night">
        <Photo page={56} enter="whipUp" pos="center 40%">
          <Lanterns count={18} seed="tangled" />
        </Photo>
      </Cut>
      <Shots shots={[[36, 38, 83, "punch", "center 45%"]]} />
      <Cut from={38} to={40} name="Lagoon">
        <Photo page={89} enter="zoomIn" pos="center 50%">
          <Bubbles seed="lagoon" count={26} />
        </Photo>
      </Cut>
      <Shots
        shots={[
          [40, 41, 92, "whipL", "center 45%"],
          [41, 42, 80, "whipR", "center 50%"],
          [42, 44, 94, "punch", "center 55%", [1.04, 1.16]],
        ]}
      />
      <Fireworks shows={shows} />
      <Sequence from={at(32.5)} durationInFrames={at(35.5) - at(32.5) + 12} name="Station FR03">
        <StationSign index={2} hold={at(35.5) - at(32.5)} />
      </Sequence>
    </>
  );
};

export const DisneyNightChapter: React.FC = () => (
  <Chapter name="FR03 DisneySea after dark" from={CHAPTERS.disneyNight[0]} to={CHAPTERS.disneyNight[1]}>
    <DisneyNightShots />
  </Chapter>
);
