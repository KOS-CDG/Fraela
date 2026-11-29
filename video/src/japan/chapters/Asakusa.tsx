import { stagger } from "animejs";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, useCurrentFrame } from "remotion";
import { all, one, useAnimeTimeline } from "../../lib/anime";
import { Chapter, Cut, useAt, useLocal } from "../kit/Cut";
import { Chochin, HEART, Leaves, Polaroid, Shape, Twinkles, WordSticker } from "../kit/Decor";
import { Shots, Sunburst } from "../kit/Fx";
import { StationSign } from "../kit/Line";
import { Photo } from "../kit/Photo";
import { photo } from "../media";
import { CHAPTERS, ms } from "../timeline";
import { GOLD, PINK, RED, ROUND } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- FR06 Ueno and Asakusa, FR07 good morning: film beats 72-88 ----------

// A photo pinned as a polaroid over a blurred copy of itself, with a sticker.
const Snack: React.FC = () => {
  const root = useAnimeTimeline((tl, el) => {
    tl.add(one(el, ".pin"), { scale: [1.6, 1], rotate: [12, -5], opacity: [0, 1], duration: 220, ease: "outQuad" }, 0);
    tl.add(one(el, ".yum"), { scale: [0, 1], rotate: [30, -10], duration: 300, ease: "outBack(3)" }, 180);
  });
  return (
    <AbsoluteFill ref={root} style={{ backgroundColor: "#2A1630" }}>
      <Img
        src={photo(256)}
        style={{ position: "absolute", inset: -60, width: 1200, height: 2040, objectFit: "cover", filter: "blur(28px) brightness(0.75)" }}
      />
      <div className="pin" style={{ position: "absolute", left: 180, top: 240, opacity: 0, transform: "scale(1.6) rotate(12deg)" }}>
        <Polaroid page={256} width={720} caption="sweet stop" pos="center 40%" style={{ position: "relative" }} />
      </div>
      <WordSticker className="yum" text="おいしい" size={96} color={RED} style={{ left: 540, top: 1130, transform: "scale(0) rotate(30deg)" }} />
    </AbsoluteFill>
  );
};

// Senso-ji at night: two paper lanterns drop in and swing to rest.
const LanternNight: React.FC = () => {
  const root = useAnimeTimeline((tl, el) => {
    tl.add(all(el, ".lan"), { y: [-1000, 0], duration: 420, ease: "outBack(1.3)", delay: stagger(110) }, 0);
    tl.add(all(el, ".lan"), { rotate: [-24, 16, -9, 4, 0], duration: 1100, ease: "inOutSine", delay: stagger(110) }, 0);
  });
  return (
    <AbsoluteFill ref={root}>
      <Photo page={269} enter="dark" pos="center 45%" zoom={[1.04, 1.1]} />
      <Chochin className="lan" label="浅草" width={210} style={{ left: 60, top: 200, transform: "translateY(-1000px) rotate(-24deg)" }} />
      <Chochin className="lan" label="雷門" width={250} style={{ left: 780, top: 170, transform: "translateY(-1000px) rotate(-24deg)" }} />
    </AbsoluteFill>
  );
};

// The night ends: a sun swells up from the bottom of the frame.
const Sunrise: React.FC = () => {
  const f = useCurrentFrame();
  const r = interpolate(f, [0, 15], [0, 2400], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <AbsoluteFill>
      <Photo page={291} pos="center 45%" zoom={[1.12, 1.16]} style={{ filter: "brightness(0.7)" }} />
      <div
        style={{
          position: "absolute",
          left: 540 - r,
          top: 2000 - r,
          width: r * 2,
          height: r * 2,
          borderRadius: "50%",
          background: "radial-gradient(circle, #FFFBEA 0%, #FFE08A 22%, #FFB86B 48%, #FFD7B8 100%)",
          boxShadow: "0 0 160px 60px rgb(255 200 120 / 0.8)",
        }}
      />
    </AbsoluteFill>
  );
};

// Good morning: breakfast drops in like a bouncy ball and squashes on every beat.
const Morning: React.FC = () => {
  const local = useLocal();
  const root = useAnimeTimeline((tl, el) => {
    tl.add(one(el, ".drop"), { y: [-1700, 0], duration: 560, ease: "outBounce" }, 0);
    [83, 84, 85].forEach((b) =>
      tl.add(
        one(el, ".squash"),
        { scaleY: [1, 0.9, 1], scaleX: [1, 1.07, 1], duration: 300, ease: "outQuad" },
        ms(local(b)),
      ),
    );
    tl.add(
      all(el, ".ohayo"),
      { y: [-220, 0], scale: [0, 1], duration: 420, ease: "outBack(2.6)", delay: stagger(65) },
      ms(local(82.5)),
    );
    const tilt = [-10, 9, 12];
    all(el, ".stk").forEach((s, i) =>
      tl.add(
        s,
        { scale: [0, 1], rotate: [tilt[i] - 40, tilt[i]], duration: 320, ease: "outBack(3)" },
        ms(local(83 + i)),
      ),
    );
  });
  return (
    <AbsoluteFill ref={root} style={{ backgroundColor: "#FFE7C2", overflow: "hidden" }}>
      <Sunburst a="#FFE9C9" b="#FFDDB0" cy={40} />
      <Twinkles seed="morning" count={14} color={GOLD} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "center" }}>
        {Array.from("おはよう").map((c, i) => (
          <span
            key={i}
            className="ohayo"
            style={{
              display: "inline-block",
              fontFamily: ROUND,
              fontWeight: 800,
              fontSize: 150,
              color: "white",
              WebkitTextStroke: `12px #FF7A3D`,
              paintOrder: "stroke",
              textShadow: "0 10px 0 rgb(160 60 0 / 0.25)",
              transform: "translateY(-220px) scale(0)",
            }}
          >
            {c}
          </span>
        ))}
      </div>
      <div className="drop" style={{ position: "absolute", left: 160, top: 420, transform: "translateY(-1700px)" }}>
        <div className="squash" style={{ transformOrigin: "50% 100%" }}>
          <Polaroid page={297} width={760} caption="good morning" pos="center 40%" style={{ position: "relative", transform: "rotate(-3deg)" }} />
        </div>
      </div>
      <WordSticker className="stk" text="朝ごはん" size={78} color="#FF7A3D" style={{ left: 40, top: 1300, transform: "scale(0) rotate(-50deg)" }} />
      <WordSticker className="stk" text="もぐもぐ" size={70} color={PINK} style={{ left: 640, top: 520, transform: "scale(0)" }} />
      <Shape className="stk" d={HEART} size={170} color={PINK} style={{ left: 830, top: 1250, transform: "scale(0)", filter: "drop-shadow(0 8px 12px rgb(120 0 60 / 0.3))" }} />
    </AbsoluteFill>
  );
};

// A gust of maple leaves over her first kimono selfie, thick enough to wipe the frame.
const Gust: React.FC = () => {
  const local = useLocal();
  return (
    <AbsoluteFill>
      <Photo page={304} enter="punch" pos="center 40%" zoom={[1.04, 1.12]}>
        <Twinkles seed="furin" count={8} color="#FFF3B0" />
      </Photo>
      <Leaves count={26} seed="gust-a" speed={1.1} />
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
        ]}
      />
      <Cut from={75} to={76} name="Sweet stop">
        <Snack />
      </Cut>
      <Cut from={76} to={78} name="Lanterns at Senso-ji">
        <LanternNight />
      </Cut>
      <Shots
        shots={[
          [78, 79, 276, "twirl", "center 50%"],
          [79, 80, 286, "punch", "center 45%"],
          [80, 81, 291, "flip", "center 45%"],
        ]}
      />
      <Cut from={81} to={82} name="Sunrise">
        <Sunrise />
      </Cut>
      <Cut from={82} to={86} name="Good morning">
        <Morning />
      </Cut>
      <Cut from={86} to={88} name="Maple gust">
        <Gust />
      </Cut>
      <Sequence from={at(72.5)} durationInFrames={at(74.9) - at(72.5) + 12} name="Station FR06">
        <StationSign index={5} hold={at(74.9) - at(72.5)} />
      </Sequence>
      <Sequence from={at(82.3)} durationInFrames={at(85) - at(82.3) + 12} name="Station FR07">
        <StationSign index={6} hold={at(85) - at(82.3)} top={1520} />
      </Sequence>
      <Sequence from={at(86.3)} durationInFrames={at(87.6) - at(86.3) + 12} name="Station FR08">
        <StationSign index={7} hold={at(87.6) - at(86.3)} />
      </Sequence>
    </>
  );
};

export const AsakusaChapter: React.FC = () => (
  <Chapter name="FR06-07 Asakusa to breakfast" from={CHAPTERS.asakusa[0]} to={CHAPTERS.asakusa[1]}>
    <AsakusaShots />
  </Chapter>
);
