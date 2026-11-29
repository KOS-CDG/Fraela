import { stagger } from "animejs";
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { all, one, useAnimeTimeline } from "../../lib/anime";
import { PLACES, ms } from "../timeline";
import { MINCHO, PINK, PINK_RGB, SANS } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// A place title in the lower third, the way a travel film names a location:
// a pink hairline draws, the Japanese name resolves out of
// a blur character by character, the English name wipes in wide-tracked,
// a shine passes over the type, and after `hold` frames it all drifts up and
// dissolves. Lives in its own Sequence.
export const PlaceTitle: React.FC<{
  readonly index: number;
  readonly hold: number;
  readonly top?: number;
  readonly size?: number;
}> = ({ index, hold, top = 1430, size = 132 }) => {
  const f = useCurrentFrame();
  const st = PLACES[index];
  const root = useAnimeTimeline((tl, el) => {
    tl.add(one(el, ".rule"), { scaleX: [0, 1], duration: 420, ease: "inOutQuart" }, 0);
    tl.add(
      all(el, ".ch"),
      {
        opacity: [0, 1],
        y: [36, 0],
        filter: ["blur(14px)", "blur(0px)"],
        duration: 520,
        ease: "outExpo",
        delay: stagger(55),
      },
      90,
    );
    tl.add(
      one(el, ".en"),
      { clipPath: ["inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)"], opacity: [0, 1], duration: 560, ease: "inOutQuart" },
      260,
    );
    tl.add(
      one(el, ".block"),
      { y: [0, -26], opacity: [1, 0], filter: ["blur(0px)", "blur(10px)"], duration: 320, ease: "inQuad" },
      ms(hold),
    );
  });
  const shine = interpolate(f, [26, 50], [-40, 140], clamp);
  const shade = Math.min(
    interpolate(f, [0, 10], [0, 1], clamp),
    interpolate(f, [hold, hold + 10], [1, 0], clamp),
  );
  const chars = Array.from(st.jp);
  return (
    <div ref={root} style={{ position: "absolute", inset: 0 }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: top - 260,
          height: 1920 - top + 260,
          background: "linear-gradient(180deg, transparent 0%, rgb(12 4 20 / 0.55) 55%, rgb(12 4 20 / 0.7) 100%)",
          opacity: shade,
        }}
      />
      <div className="block" style={{ position: "absolute", left: 76, top }}>
        <div
          className="rule"
          style={{
            width: 150,
            height: 4,
            borderRadius: 2,
            backgroundColor: PINK,
            boxShadow: `0 0 12px rgb(${PINK_RGB}), 0 0 28px rgb(${PINK_RGB} / 0.6)`,
            transformOrigin: "0% 50%",
            transform: "scaleX(0)",
            marginBottom: 26,
          }}
        />
        <div style={{ position: "relative", fontFamily: MINCHO, fontWeight: 800, fontSize: chars.length > 5 ? size * 0.72 : size, lineHeight: 1.05, color: "#FFF9F2", letterSpacing: "0.04em", textShadow: "0 6px 30px rgb(0 0 0 / 0.45)" }}>
          {chars.map((c, i) => (
            <span key={i} className="ch" style={{ display: "inline-block", opacity: 0, transform: "translateY(36px)", filter: "blur(14px)" }}>
              {c}
            </span>
          ))}
          <div
            aria-hidden
            style={{
              position: "absolute",
              inset: 0,
              whiteSpace: "nowrap",
              color: "transparent",
              backgroundImage: `linear-gradient(105deg, transparent ${shine - 18}%, rgb(255 255 255 / 0.95) ${shine}%, transparent ${shine + 18}%)`,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              textShadow: "none",
              letterSpacing: "0.04em",
              opacity: f > 24 && f < 52 ? 0.9 : 0,
            }}
          >
            {st.jp}
          </div>
        </div>
        <div
          className="en"
          style={{
            marginTop: 18,
            fontFamily: SANS,
            fontWeight: 600,
            fontSize: 30,
            letterSpacing: "0.5em",
            color: "rgb(255 236 246 / 0.92)",
            whiteSpace: "nowrap",
            opacity: 0,
            clipPath: "inset(0% 100% 0% 0%)",
          }}
        >
          {st.en}
        </div>
      </div>
    </div>
  );
};
