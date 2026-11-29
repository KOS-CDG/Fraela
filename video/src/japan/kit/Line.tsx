import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { all, one, useAnimeTimeline } from "../../lib/anime";
import { BEAT_FRAMES, STATIONS, beat, ms } from "../timeline";
import { CREAM, INK, PINK, PINK_RGB, ROUND, neon } from "../theme";
import { stagger } from "animejs";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

// The station badge: a rounded square with the line letters and the number,
// the way Tokyo's subway marks its stations.
export const Badge: React.FC<{ readonly no: string; readonly size?: number }> = ({
  no,
  size = 96,
}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.24,
      border: `${size * 0.09}px solid ${PINK}`,
      backgroundColor: "white",
      boxSizing: "border-box",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: ROUND,
      fontWeight: 800,
      color: INK,
      lineHeight: 1,
    }}
  >
    <div style={{ fontSize: size * 0.22, letterSpacing: 1 }}>FR</div>
    <div style={{ fontSize: size * 0.42 }}>{no}</div>
  </div>
);

// A Fraela Line station sign that pulls in from the right like a train,
// holds for `hold` frames and leaves to the left. Lives in its own Sequence.
export const StationSign: React.FC<{
  readonly index: number;
  readonly hold: number;
  readonly top?: number;
}> = ({ index, hold, top = 1430 }) => {
  const st = STATIONS[index];
  const prev = STATIONS[index - 1]?.en ?? "HOME";
  const next = STATIONS[index + 1]?.en ?? "YOU";
  const root = useAnimeTimeline((tl, el) => {
    tl.add(
      one(el, ".sign"),
      { x: [1250, 0], duration: 430, ease: "outBack(1.15)" },
      0,
    );
    tl.add(
      all(el, ".ch"),
      {
        y: [46, 0],
        opacity: [0, 1],
        duration: 360,
        ease: "outBack(2)",
        delay: stagger(45),
      },
      140,
    );
    tl.add(
      one(el, ".badge"),
      {
        scale: [0, 1],
        rotate: [-90, 0],
        duration: 420,
        ease: "outBack(2.2)",
      },
      220,
    );
    tl.add(
      one(el, ".sign"),
      { x: [0, -1300], duration: 300, ease: "inBack(1.3)" },
      ms(hold),
    );
  });
  return (
    <div ref={root} style={{ position: "absolute", inset: 0 }}>
      <div
        className="sign"
        style={{
          position: "absolute",
          left: 60,
          top,
          width: 960,
          transform: "translateX(1250px)",
          borderRadius: 30,
          overflow: "hidden",
          backgroundColor: CREAM,
          boxShadow: "0 22px 60px rgb(20 0 30 / 0.45)",
          fontFamily: ROUND,
          color: INK,
        }}
      >
        <div style={{ padding: "26px 40px 14px", textAlign: "center" }}>
          <div style={{ fontSize: st.jp.length > 5 ? 92 : 118, fontWeight: 800, lineHeight: 1.1 }}>
            {Array.from(st.jp).map((c, i) => (
              <span
                key={i}
                className="ch"
                style={{
                  display: "inline-block",
                  opacity: 0,
                  transform: "translateY(46px)",
                }}
              >
                {c}
              </span>
            ))}
          </div>
          <div
            style={{
              fontSize: 38,
              fontWeight: 800,
              letterSpacing: 7,
              marginTop: 6,
              color: PINK,
            }}
          >
            {st.en}
          </div>
        </div>
        <div
          style={{
            height: 82,
            backgroundColor: PINK,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 34px 0 30px",
            color: "white",
            fontWeight: 800,
            fontSize: 26,
            letterSpacing: 2,
          }}
        >
          <span>← {prev}</span>
          <span>{next} →</span>
        </div>
        <div
          className="badge"
          style={{
            position: "absolute",
            left: 28,
            top: 26,
            transform: "scale(0)",
          }}
        >
          <Badge no={st.no} size={104} />
        </div>
      </div>
    </div>
  );
};

const X0 = 150;
const STEP = 112;
const Y = 118;
export const stationX = (i: number) => X0 + i * STEP;

// The line map across the top of the frame: eight stations, the line lit up
// to where she is, and a little train that slides to each new station.
export const LineMap: React.FC<{ readonly show: readonly [number, number] }> = ({
  show,
}) => {
  const f = useCurrentFrame();
  const fade = Math.min(
    interpolate(f, [show[0], show[0] + 8], [0, 1], clamp),
    interpolate(f, [show[1] - 8, show[1]], [1, 0], clamp),
  );
  if (fade <= 0) {
    return null;
  }
  let cur = 0;
  STATIONS.forEach((s, i) => {
    if (f >= beat(s.beat)) {
      cur = i;
    }
  });
  const since = f - beat(STATIONS[cur].beat);
  const k = interpolate(since, [0, 14], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const trainX = cur === 0 ? stationX(0) : stationX(cur - 1) + STEP * k;
  const lastBeat = Math.floor(f / BEAT_FRAMES);
  const pulse = 1 + 0.35 * Math.exp(-(f - lastBeat * BEAT_FRAMES) / 4);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: fade }}>
      <div
        style={{
          position: "absolute",
          left: 80,
          top: Y - 52,
          width: 920,
          height: 104,
          borderRadius: 52,
          backgroundColor: "rgb(20 8 32 / 0.42)",
          border: "2px solid rgb(255 255 255 / 0.25)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: stationX(0),
          top: Y - 4,
          width: stationX(7) - stationX(0),
          height: 8,
          borderRadius: 4,
          backgroundColor: "rgb(255 255 255 / 0.45)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: stationX(0),
          top: Y - 5,
          width: trainX - stationX(0),
          height: 10,
          borderRadius: 5,
          backgroundColor: PINK,
          boxShadow: neon(PINK_RGB, 0.6),
        }}
      />
      {STATIONS.map((s, i) => {
        const passed = i < cur || (i === cur && k >= 1);
        const here = i === cur;
        const size = here ? 30 * (k >= 1 ? pulse : 1) : passed ? 22 : 18;
        return (
          <div
            key={s.no}
            style={{
              position: "absolute",
              left: stationX(i) - size / 2,
              top: Y - size / 2,
              width: size,
              height: size,
              borderRadius: "50%",
              boxSizing: "border-box",
              backgroundColor: passed ? PINK : "white",
              border: `4px solid ${passed || here ? "white" : PINK}`,
              boxShadow: here ? neon(PINK_RGB, 0.5) : "none",
            }}
          />
        );
      })}
      <div
        style={{
          position: "absolute",
          left: trainX - 34,
          top: Y - 62,
          width: 68,
          height: 30,
          borderRadius: 15,
          backgroundColor: "white",
          border: `4px solid ${PINK}`,
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          transform: `translateY(${Math.sin(f * 0.9) * 1.2}px)`,
        }}
      >
        {[0, 1, 2].map((w) => (
          <div
            key={w}
            style={{ width: 10, height: 9, borderRadius: 3, backgroundColor: PINK }}
          />
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: Math.min(Math.max(trainX - 100, 90), 790),
          top: Y + 24,
          width: 200,
          textAlign: "center",
          fontFamily: ROUND,
          fontWeight: 800,
          fontSize: 22,
          letterSpacing: 2,
          color: "white",
          textShadow: "0 2px 8px rgb(0 0 0 / 0.6)",
        }}
      >
        FR{STATIONS[cur].no}
      </div>
    </div>
  );
};
