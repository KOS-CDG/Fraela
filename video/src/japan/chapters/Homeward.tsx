import { stagger } from "animejs";
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { all, one, useAnimeTimeline } from "../../lib/anime";
import { Chapter, Cut, useAt } from "../kit/Cut";
import { Bokeh } from "../kit/Finish";
import { Shots } from "../kit/Fx";
import { CabinWindow, GLASS_CENTER } from "../kit/Window";
import { CHAPTERS, ms } from "../timeline";
import { GOLD, MINCHO, SANS, SERIF } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- Departures: film beats 104-112 ----------
// An airport departures board flips through every place of the trip, one a
// beat, over a photo from each, until it lands on HOME: now boarding.

const STOPS = [
  { b: 104, word: "NARITA", jp: "成田", page: 4, pos: "center 55%" },
  { b: 105, word: "DISNEYSEA", jp: "ディズニーシー", page: 31, pos: "center 62%" },
  { b: 106, word: "HAKONE", jp: "箱根", page: 167, pos: "center 45%" },
  { b: 107, word: "TOKYO", jp: "東京", page: 228, pos: "center 45%" },
  { b: 108, word: "UENO", jp: "上野", page: 246, pos: "center 45%" },
  { b: 109, word: "ASAKUSA", jp: "浅草", page: 286, pos: "center 45%" },
  { b: 110, word: "SENSO-JI", jp: "浅草寺", page: 397, pos: "center 40%" },
  { b: 111, word: "HOME", jp: "帰国", page: 0, pos: "" },
] as const;

const TILES = 9;
const TW = 98;
const TH = 140;
const GAP = 10;
const STEP = 2;
const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

const padded = (word: string) => {
  const left = Math.floor((TILES - word.length) / 2);
  return (" ".repeat(left) + word).padEnd(TILES, " ");
};

type Flip = { readonly start: number; readonly from: string; readonly to: string };

// Every flip one tile makes: from each word to the next it runs through one
// or two random letters, a moment after the tile to its left. Each word
// starts flipping just before its beat so it has landed soon after it.
const useFlips = () => {
  const at = useAt();
  return React.useMemo(
    () =>
      Array.from({ length: TILES }, (_, i) => {
        const flips: Flip[] = [];
        let shown = " ";
        STOPS.forEach((s, k) => {
          const target = padded(s.word)[i];
          if (target === shown && target === " ") {
            return;
          }
          const n = 1 + Math.floor(random(`flap-n-${k}-${i}`) * 2);
          const chain = [
            ...Array.from({ length: n }, (_, j) => ALPHA[Math.floor(random(`flap-c-${k}-${i}-${j}`) * ALPHA.length)]),
            target,
          ];
          let t = at(s.b) - 4 + Math.round(i * 0.4) + Math.floor(random(`flap-d-${k}-${i}`) * 2);
          chain.forEach((c) => {
            flips.push({ start: t, from: shown, to: c });
            shown = c;
            t += STEP;
          });
        });
        return flips;
      }),
    [at],
  );
};

const Half: React.FC<{
  readonly ch: string;
  readonly part: "top" | "bottom";
  readonly style?: React.CSSProperties;
}> = ({ ch, part, style }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      width: TW,
      top: part === "top" ? 0 : TH / 2,
      height: TH / 2,
      overflow: "hidden",
      background: part === "top" ? "linear-gradient(180deg, #2C2C33 0%, #232328 100%)" : "linear-gradient(180deg, #1E1E23 0%, #17171B 100%)",
      borderRadius: part === "top" ? "9px 9px 0 0" : "0 0 9px 9px",
      ...style,
    }}
  >
    <div
      style={{
        position: "absolute",
        left: 0,
        width: TW,
        top: part === "top" ? 0 : -TH / 2,
        height: TH,
        lineHeight: `${TH}px`,
        textAlign: "center",
        fontFamily: SANS,
        fontWeight: 700,
        fontSize: TH * 0.66,
        color: "#F4F0E6",
      }}
    >
      {ch}
    </div>
  </div>
);

const Tile: React.FC<{ readonly flips: readonly Flip[] }> = ({ flips }) => {
  const f = useCurrentFrame();
  let last: Flip | undefined;
  for (const flip of flips) {
    if (flip.start <= f) {
      last = flip;
    }
  }
  const settled = !last || f >= last.start + STEP;
  const cur = last ? (settled ? last.to : last.from) : " ";
  const next = last && !settled ? last.to : cur;
  const p = last && !settled ? (f - last.start + 0.5) / STEP : 1;
  return (
    <div style={{ position: "relative", width: TW, height: TH, perspective: 420 }}>
      <Half ch={next} part="top" />
      <Half ch={cur} part="bottom" />
      {!settled && p < 0.5 ? (
        <Half
          ch={cur}
          part="top"
          style={{ transformOrigin: "50% 100%", transform: `rotateX(${-180 * p}deg)`, filter: `brightness(${1 - p})` }}
        />
      ) : null}
      {!settled && p >= 0.5 ? (
        <Half
          ch={next}
          part="bottom"
          style={{ transformOrigin: "50% 0%", transform: `rotateX(${180 * (1 - p)}deg)`, filter: `brightness(${0.5 + (p - 0.5)})` }}
        />
      ) : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: TH / 2 - 1, height: 2, backgroundColor: "rgb(0 0 0 / 0.85)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: TH / 2 + 1, height: 1, backgroundColor: "rgb(255 255 255 / 0.06)" }} />
    </div>
  );
};

const Board: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const flips = useFlips();
  const k = STOPS.reduce((acc, s, i) => (f >= at(s.b) ? i : acc), 0);
  const stop = STOPS[k];
  const home = stop.word === "HOME";
  const sinceStop = f - at(stop.b);
  const blink = home ? (Math.floor(sinceStop / 6) % 2 === 0 ? 1 : 0.35) : 1;
  const root = useAnimeTimeline((tl, el) => {
    tl.add(one(el, ".board"), { y: [420, 0], opacity: [0, 1], filter: ["blur(12px)", "blur(0px)"], duration: 420, ease: "outExpo" }, 0);
  });
  const width = TILES * TW + (TILES - 1) * GAP + 60;
  return (
    <AbsoluteFill ref={root}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 40%, rgb(8 6 14 / 0.7) 72%, rgb(8 6 14 / 0.85) 100%)" }} />
      <div
        className="board"
        style={{
          position: "absolute",
          left: (1080 - width) / 2,
          top: 1200,
          width,
          padding: "26px 30px 28px",
          boxSizing: "border-box",
          borderRadius: 24,
          backgroundColor: "rgb(14 14 18 / 0.94)",
          boxShadow: "0 40px 90px rgb(0 0 0 / 0.55), inset 0 1px 0 rgb(255 255 255 / 0.1), 0 0 0 1px rgb(255 255 255 / 0.06)",
          opacity: 0,
          transform: "translateY(420px)",
          filter: "blur(12px)",
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
          <div style={{ fontFamily: MINCHO, fontWeight: 800, fontSize: 46, color: "white" }}>出発</div>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 22, letterSpacing: "0.42em", color: GOLD }}>DEPARTURES</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 18, marginBottom: 12, fontFamily: SANS, fontWeight: 600, fontSize: 16, letterSpacing: "0.32em", color: "rgb(255 201 77 / 0.7)" }}>
          <span>DESTINATION</span>
          <span>STATUS</span>
        </div>
        <div style={{ display: "flex", gap: GAP }}>
          {flips.map((tile, i) => (
            <Tile key={i} flips={tile} />
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 18 }}>
          <span style={{ fontFamily: MINCHO, fontWeight: 500, fontSize: 40, color: "rgb(255 255 255 / 0.9)" }}>{sinceStop >= 6 ? stop.jp : " "}</span>
          <span
            style={{
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: 24,
              letterSpacing: "0.3em",
              color: home ? GOLD : "rgb(255 255 255 / 0.45)",
              opacity: sinceStop >= 6 ? blink : 0,
              textShadow: home ? "0 0 16px rgb(255 201 77 / 0.7)" : "none",
            }}
          >
            {home ? "NOW BOARDING" : "DEPARTED"}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Dusk: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #1B1A4C 0%, #3D3274 28%, #8B4B8B 50%, #E06F7A 70%, #FFA262 86%, #FFCF92 100%)" }}>
    <Bokeh seed="gate" count={18} opacity={0.55} colors={["255 200 150", "255 160 190", "255 236 200"]} />
  </AbsoluteFill>
);

const DeparturesShots: React.FC = () => (
    <>
      <Shots
        shots={STOPS.filter((s) => s.page).map(
          (s, i) => [s.b, s.b + 1, s.page, "punch", s.pos, i % 2 ? [1.14, 1.06] : [1.06, 1.14]] as const,
        )}
      />
      <Cut from={111} to={112} name="Home: dusk">
        <Dusk />
      </Cut>
      <Cut from={104} to={112} name="Board">
        <Board />
      </Cut>
    </>
);

export const DeparturesChapter: React.FC = () => (
  <Chapter name="Departures" from={CHAPTERS.departures[0]} to={CHAPTERS.departures[1]}>
    <DeparturesShots />
  </Chapter>
);

// ---------- Home: film beat 112 to the end, the song's own ending ----------
// Back in her window seat, at dusk this time. Her kimono portrait floats in
// the glass, the clouds glow, and the shade comes down as the song ends:
// またね、日本。 See you again, Japan.

const HomeWindow: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const push = interpolate(f, [0, at(120.6)], [1, 1.12], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const open = interpolate(f, [at(118.6), at(120.6)], [1, 0.42], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const reflection = interpolate(f, [at(112.6), at(114.2)], [0, 0.16], clamp);
  const fadeIn = interpolate(f, [0, 8], [0, 1], clamp);
  const root = useAnimeTimeline((tl, el) => {
    tl.add(
      all(el, ".ch"),
      { opacity: [0, 1], y: [34, 0], filter: ["blur(16px)", "blur(0px)"], duration: 700, ease: "outExpo", delay: stagger(90) },
      ms(at(114.5)),
    );
    tl.add(one(el, ".see"), { opacity: [0, 1], y: [20, 0], filter: ["blur(10px)", "blur(0px)"], duration: 800, ease: "outQuad" }, ms(at(116)));
  });
  return (
    <AbsoluteFill ref={root} style={{ backgroundColor: "black" }}>
      <AbsoluteFill style={{ opacity: fadeIn, transform: `scale(${push})`, transformOrigin: `${GLASS_CENTER.x}px ${GLASS_CENTER.y}px` }}>
        <CabinWindow palette="dusk" open={open} speed={0.55} reflection={{ page: 343, opacity: reflection, pos: "center 30%" }} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1480, textAlign: "center" }}>
        <div style={{ fontFamily: MINCHO, fontWeight: 800, fontSize: 112, lineHeight: 1.1, color: "#FFF3EA", letterSpacing: "0.06em", textShadow: "0 6px 40px rgb(255 120 80 / 0.35)" }}>
          {Array.from("またね、日本。").map((c, i) => (
            <span key={i} className="ch" style={{ display: "inline-block", opacity: 0, transform: "translateY(34px)", filter: "blur(16px)" }}>
              {c}
            </span>
          ))}
        </div>
        <div className="see" style={{ marginTop: 20, fontFamily: SERIF, fontStyle: "italic", fontSize: 66, color: "rgb(255 214 190)", opacity: 0, transform: "translateY(20px)", filter: "blur(10px)" }}>
          see you again, Japan
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const HomeChapter: React.FC = () => (
  <Chapter name="Home" from={CHAPTERS.home[0]} to={CHAPTERS.home[1]}>
    <HomeWindow />
  </Chapter>
);
