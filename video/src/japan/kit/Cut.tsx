import React, { createContext, useContext } from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { beat } from "../timeline";

// A chapter knows the film beat it starts on, so everything inside it can be
// placed by film beat and still run on the chapter's own clock.
const ChapterContext = createContext({ base: 0, pre: 0 });
const CutContext = createContext({ duration: 1, start: 0, tail: 0 });

export const Chapter: React.FC<{
  readonly name: string;
  readonly from: number;
  readonly to: number;
  // Frames to start early (a pre-roll under the previous chapter's exit) or
  // to keep running after `to`.
  readonly pre?: number;
  readonly tail?: number;
  readonly children: React.ReactNode;
}> = ({ name, from, to, pre = 0, tail = 0, children }) => (
  <Sequence
    name={name}
    from={beat(from) - pre}
    durationInFrames={beat(to) - beat(from) + pre + tail}
  >
    <ChapterContext.Provider value={{ base: from, pre }}>
      {children}
    </ChapterContext.Provider>
  </Sequence>
);

// The chapter's local frame for a film beat.
export const useAt = () => {
  const { base, pre } = useContext(ChapterContext);
  return (b: number) => beat(b) - beat(base) + pre;
};

export const useCut = () => useContext(CutContext);

// The cut's local frame for a film beat (anime.js and interpolate inside a
// Cut run on the cut's own clock).
export const useLocal = () => {
  const at = useAt();
  const { start } = useContext(CutContext);
  return (b: number) => at(b) - start;
};

// One shot, from film beat `from` to film beat `to`, filling the frame.
export const Cut: React.FC<{
  readonly from: number;
  readonly to: number;
  readonly name?: string;
  readonly tail?: number;
  readonly children: React.ReactNode;
}> = ({ from, to, name, tail = 0, children }) => {
  const at = useAt();
  const duration = at(to) - at(from) + tail;
  return (
    <Sequence name={name} from={at(from)} durationInFrames={duration}>
      <CutContext.Provider value={{ duration, start: at(from), tail }}>
        <AbsoluteFill style={{ overflow: "hidden" }}>{children}</AbsoluteFill>
      </CutContext.Provider>
    </Sequence>
  );
};
