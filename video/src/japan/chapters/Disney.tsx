import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, useCurrentFrame } from "remotion";
import { Chapter, Cut, useAt, useLocal } from "../kit/Cut";
import { Fireworks, Lanterns } from "../kit/Decor";
import { Bokeh, LightLeak } from "../kit/Finish";
import { Shots } from "../kit/Fx";
import { Photo } from "../kit/Photo";
import { PlaceTitle } from "../kit/Title";
import { photo } from "../media";
import { BEAT_FRAMES, CHAPTERS } from "../timeline";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- DisneySea by day: film beats 16-32 ----------

// Three photos hang in depth over a soft copy of one of them. Each arrives
// out of the distance on its beat and takes the focus, while the others
// fall back out of focus, the way a lens racks between subjects.
const CARDS = [
  { page: 20, x: 70, y: 180, w: 520, z: -220, ry: 14, rz: -4, pos: "center 30%" },
  { page: 72, x: 480, y: 560, w: 540, z: 0, ry: -12, rz: 3, pos: "center 35%" },
  { page: 66, x: 70, y: 1060, w: 500, z: -120, ry: 10, rz: -2, pos: "center 30%" },
];

const Gallery: React.FC = () => {
  const f = useCurrentFrame();
  const local = useLocal();
  const hits = [20, 21, 22].map(local);
  const focus = hits.reduce((acc, h, i) => (f >= h ? i : acc), 0);
  const sinceFocus = f - hits[focus];
  const dolly = interpolate(f, [0, local(23)], [0, 140], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#2A1A2E", overflow: "hidden" }}>
      <Img
        src={photo(72)}
        style={{
          position: "absolute",
          inset: -80,
          width: 1240,
          height: 2080,
          objectFit: "cover",
          filter: "blur(34px) brightness(0.62) saturate(1.25)",
        }}
      />
      <Bokeh seed="gallery" count={16} opacity={0.45} colors={["255 214 170", "255 170 210", "255 240 200"]} />
      <AbsoluteFill style={{ perspective: 1600, perspectiveOrigin: "540px 900px" }}>
        <AbsoluteFill style={{ transformStyle: "preserve-3d", transform: `translateZ(${dolly}px)` }}>
          {CARDS.map((c, i) => {
            const t = f - hits[i];
            if (t < 0) {
              return null;
            }
            const k = interpolate(t, [0, 12], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.1)) });
            const z = -1700 + (c.z + 1700) * k;
            const ry = c.ry + 34 * (1 - k) + Math.sin(f * 0.03 + i * 2) * 3;
            const dy = Math.sin(f * 0.045 + i * 1.7) * 12;
            const focused = i === focus;
            const rack = interpolate(sinceFocus, [0, 7], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
            const blur = focused ? 0 : i === focus - 1 ? 9 * rack : 9;
            const lift = focused ? 1 + 0.05 * rack : 1;
            return (
              <div
                key={c.page}
                style={{
                  position: "absolute",
                  left: c.x,
                  top: c.y,
                  width: c.w,
                  height: (c.w * 4) / 3,
                  borderRadius: 26,
                  overflow: "hidden",
                  opacity: interpolate(t, [0, 4], [0, 1], clamp),
                  transform: `translate3d(0px, ${dy}px, ${z}px) rotateY(${ry}deg) rotateZ(${c.rz}deg) scale(${lift})`,
                  boxShadow: "0 50px 90px rgb(20 0 30 / 0.5), 0 0 0 2px rgb(255 255 255 / 0.55)",
                  filter: `blur(${blur.toFixed(2)}px) brightness(${focused ? 1 : 0.82})`,
                }}
              >
                <Img src={photo(c.page)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: c.pos }} />
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(150deg, rgb(255 255 255 / 0.22) 0%, transparent 38%)" }} />
              </div>
            );
          })}
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// The carousel: her on the horse rising and falling with the beat, in warm
// fairground light.
const Carousel: React.FC = () => {
  const f = useCurrentFrame();
  const bob = Math.sin((f / BEAT_FRAMES) * Math.PI) * 22;
  return (
    <AbsoluteFill style={{ backgroundColor: "#3A1F14" }}>
      <AbsoluteFill style={{ transform: `translateY(${bob}px) scale(1.06)` }}>
        <Photo page={68} enter="punch" pos="center 45%" zoom={[1.08, 1.16]} />
      </AbsoluteFill>
      <Bokeh seed="carousel" count={20} opacity={0.6} colors={["255 214 140", "255 180 90", "255 236 190"]} />
      <LightLeak at={4} length={26} hue="gold" from="right" />
    </AbsoluteFill>
  );
};

const DisneyDayShots: React.FC = () => {
  const at = useAt();
  return (
    <>
      <Shots
        shots={[
          [16, 18, 21, "bloom", "center 40%", [1.12, 1.03]],
          [18, 20, 10, "flip", "center 40%"],
        ]}
      >
        {(shot) =>
          shot[2] === 21 ? <Bokeh seed="sea" count={10} opacity={0.35} colors={["255 236 180", "255 200 225"]} /> : null
        }
      </Shots>
      <Cut from={20} to={23} name="Gallery">
        <Gallery />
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
      />
      <Sequence from={at(16.5)} durationInFrames={at(19.5) - at(16.5) + 12} name="Title: DisneySea">
        <PlaceTitle index={1} hold={at(19.5) - at(16.5)} />
      </Sequence>
    </>
  );
};

export const DisneyDayChapter: React.FC = () => (
  <Chapter name="DisneySea by day" from={CHAPTERS.disneyDay[0]} to={CHAPTERS.disneyDay[1]}>
    <DisneyDayShots />
  </Chapter>
);

// ---------- DisneySea after dark: film beats 32-44 ----------

const DisneyNightShots: React.FC = () => {
  const at = useAt();
  const shows = [
    { x: 300, y: 520, at: at(33), rgb: "255 150 210", count: 54 },
    { x: 780, y: 420, at: at(35), rgb: "255 214 120", count: 60 },
    { x: 540, y: 520, at: at(42), rgb: "255 236 200", count: 80, radius: 320 },
    { x: 250, y: 420, at: at(43), rgb: "150 210 255", count: 56 },
    { x: 830, y: 480, at: at(43.5), rgb: "255 190 120", count: 56 },
  ];
  return (
    <>
      <Shots
        shots={[
          [32, 34, 77, "dark", "center 50%"],
          [34, 36, 56, "whipUp", "center 40%"],
          [36, 38, 83, "punch", "center 45%"],
          [38, 40, 89, "zoomIn", "center 50%"],
          [40, 41, 92, "whipL", "center 45%"],
          [41, 42, 80, "whipR", "center 50%"],
          [42, 44, 94, "punch", "center 55%", [1.04, 1.16]],
        ]}
      >
        {(shot) =>
          shot[2] === 77 ? (
            <Bokeh seed="arabian" count={14} opacity={0.45} colors={["255 214 140", "140 180 255"]} />
          ) : shot[2] === 56 ? (
            <Lanterns count={12} seed="tangled" />
          ) : shot[2] === 89 ? (
            <Bokeh seed="lagoon" count={16} opacity={0.5} colors={["140 220 255", "200 170 255"]} />
          ) : null
        }
      </Shots>
      <Fireworks shows={shows} />
      <Sequence from={at(32.5)} durationInFrames={at(35.5) - at(32.5) + 12} name="Title: after dark">
        <PlaceTitle index={2} hold={at(35.5) - at(32.5)} />
      </Sequence>
    </>
  );
};

export const DisneyNightChapter: React.FC = () => (
  <Chapter name="DisneySea after dark" from={CHAPTERS.disneyNight[0]} to={CHAPTERS.disneyNight[1]}>
    <DisneyNightShots />
  </Chapter>
);
