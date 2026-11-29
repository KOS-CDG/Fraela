import { stagger, svg } from "animejs";
import React from "react";
import { AbsoluteFill, Img } from "remotion";
import { all, one, useAnimeTimeline } from "../../lib/anime";
import { heartCurve, toPath } from "../../lib/track";
import { Chapter, useAt } from "../kit/Cut";
import { Twinkles } from "../kit/Decor";
import { photo } from "../media";
import { CHAPTERS, STATIONS, ms } from "../timeline";
import { HAND, NIGHT, PINK, PINK_RGB, ROUND, neon } from "../theme";

// ---------- Last stop: film beats 112 to the end, the song's own ending ----------
// The whole line lights up station by station on eighth notes, then folds
// into a neon heart around her: 次は、あなたと。 Next stop: anywhere with you.

const THUMBS = [2, 21, 94, 100, 222, 269, 297, 341];
const LX = 290;
const Y0 = 290;
const DY = 196;
const HEART_D = toPath(heartCurve(540, 830, 26));
const RING_D = toPath(heartCurve(540, 830, 27.6));

const End: React.FC = () => {
  const at = useAt();
  const t = (b: number) => ms(at(b));
  const root = useAnimeTimeline((tl, el) => {
    tl.add(svg.createDrawable(one(el, ".route")), { draw: ["0 0", "0 1"], duration: t(115.6), ease: "linear" }, 0);
    tl.add(all(el, ".dot"), { scale: [0, 1], duration: 260, ease: "outBack(3)", delay: stagger(t(112.5)) }, 0);
    tl.add(all(el, ".thumb"), { scale: [0, 1], rotate: [-30, 0], duration: 320, ease: "outBack(2.4)", delay: stagger(t(112.5)) }, 40);
    tl.add(all(el, ".name"), { x: [-50, 0], opacity: [0, 1], duration: 300, ease: "outQuad", delay: stagger(t(112.5)) }, 60);
    tl.add(one(el, ".map"), { scale: [1, 0.6], opacity: [1, 0], duration: 320, ease: "inQuad" }, t(115.7));
    tl.add(one(el, ".portrait"), { scale: [0, 1], duration: 520, ease: "outBack(1.5)" }, t(116));
    tl.add(svg.createDrawable(one(el, ".ring")), { draw: ["0 0", "0 1"], duration: t(117.4) - t(116), ease: "inOutSine" }, t(116));
    tl.add(all(el, ".tsugi"), { y: [80, 0], scale: [0, 1], opacity: [0, 1], duration: 380, ease: "outBack(2.4)", delay: stagger(70) }, t(117.25));
    tl.add(one(el, ".next"), { y: [40, 0], opacity: [0, 1], duration: 520, ease: "outQuad" }, t(118));
    tl.add(one(el, ".foot"), { opacity: [0, 0.85], duration: 600, ease: "outQuad" }, t(118.6));
  });
  return (
    <AbsoluteFill ref={root} style={{ background: `radial-gradient(circle at 50% 40%, #2A1650 0%, ${NIGHT} 70%)` }}>
      <Twinkles seed="end" count={26} color="#FFE9F6" />
      <div className="map" style={{ position: "absolute", inset: 0 }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <path d={`M${LX} ${Y0} L${LX} ${Y0 + DY * 7}`} stroke="rgb(255 255 255 / 0.18)" strokeWidth={14} strokeLinecap="round" />
          <path className="route" d={`M${LX} ${Y0} L${LX} ${Y0 + DY * 7}`} stroke={PINK} strokeWidth={14} strokeLinecap="round" fill="none" style={{ filter: `drop-shadow(0 0 10px rgb(${PINK_RGB}))` }} />
        </svg>
        {STATIONS.map((s, i) => {
          const y = Y0 + i * DY;
          return (
            <React.Fragment key={s.no}>
              <div className="thumb" style={{ position: "absolute", left: LX - 220, top: y - 76, width: 152, height: 152, borderRadius: "50%", overflow: "hidden", border: "6px solid white", boxSizing: "border-box", transform: "scale(0)", boxShadow: neon(PINK_RGB, 0.4) }}>
                <Img src={photo(THUMBS[i])} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 35%" }} />
              </div>
              <div className="dot" style={{ position: "absolute", left: LX - 22, top: y - 22, width: 44, height: 44, borderRadius: "50%", backgroundColor: "white", border: `9px solid ${PINK}`, boxSizing: "border-box", transform: "scale(0)" }} />
              <div className="name" style={{ position: "absolute", left: LX + 56, top: y - 62, fontFamily: ROUND, color: "white", opacity: 0, transform: "translateX(-50px)" }}>
                <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: 4, color: PINK }}>FR{s.no} · {s.en}</div>
                <div style={{ fontSize: 70, fontWeight: 800, lineHeight: 1.15 }}>{s.jp}</div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
      <div className="portrait" style={{ position: "absolute", inset: 0, transformOrigin: "540px 830px", transform: "scale(0)" }}>
        <div style={{ position: "absolute", inset: 0, clipPath: `path('${HEART_D}')` }}>
          <Img src={photo(343)} style={{ position: "absolute", left: 110, top: 500, width: 860, height: 820, objectFit: "cover", objectPosition: "center 30%" }} />
        </div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible" }}>
        <path className="ring" d={RING_D} fill="none" stroke="white" strokeWidth={14} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 12px rgb(${PINK_RGB})) drop-shadow(0 0 30px rgb(${PINK_RGB}))` }} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1350, textAlign: "center" }}>
        {Array.from("次は、あなたと。").map((c, i) => (
          <span key={i} className="tsugi" style={{ display: "inline-block", fontFamily: ROUND, fontWeight: 800, fontSize: 104, color: "white", textShadow: neon(PINK_RGB, 0.9), opacity: 0, transform: "translateY(80px) scale(0)" }}>
            {c}
          </span>
        ))}
      </div>
      <div className="next" style={{ position: "absolute", left: 0, right: 0, top: 1530, textAlign: "center", fontFamily: HAND, fontSize: 56, color: "#FFD6E8", opacity: 0, transform: "translateY(40px)" }}>
        Next stop: anywhere with you
      </div>
      <div className="foot" style={{ position: "absolute", left: 0, right: 0, top: 1740, textAlign: "center", fontFamily: ROUND, fontWeight: 800, fontSize: 26, letterSpacing: 6, color: "white", opacity: 0 }}>
        FRAELA LINE · JAPAN · 17–23 NOV 2026
      </div>
    </AbsoluteFill>
  );
};

export const LastStopChapter: React.FC = () => (
  <Chapter name="Last stop" from={CHAPTERS.lastStop[0]} to={CHAPTERS.lastStop[1]}>
    <End />
  </Chapter>
);
