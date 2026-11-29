import kimono from "./clips/kimono.mp4";
import shibuya from "./clips/shibuya.mp4";
import boing from "./audio/boing.wav";
import crosswalk from "./audio/crosswalk.wav";
import music from "./audio/electric-love-edit.mp3";
import furin from "./audio/furin.wav";
import glitch from "./audio/glitch.wav";
import musicBox from "./audio/music-box.wav";
import plane from "./audio/plane.wav";
import popper from "./audio/popper.wav";
import shipHorn from "./audio/ship-horn.wav";
import street from "./audio/shibuya-ambience.wav";
import taiko from "./audio/taiko.wav";
import wand from "./audio/wand.wav";
import gate from "./audio/gate.wav";
import chime from "./audio/chime.wav";
import firework from "../audio/firework.mp3";
import fireworkFar from "../audio/firework-far.mp3";
import flip from "../audio/flip.wav";
import impact from "../audio/impact.mp3";
import paper from "../audio/paper.wav";
import pop from "../audio/pop.mp3";
import riser from "../audio/riser.mp3";
import shutter from "../audio/shutter.wav";
import sparkle from "../audio/sparkle.mp3";
import stamp from "../audio/stamp.wav";
import whip from "../audio/whip.wav";
import whoosh from "../audio/whoosh.mp3";
import { PHOTOS } from "./photos";

export const CLIPS = { kimono, shibuya };
export const MUSIC = music;

export const SFX = {
  boing,
  chime,
  crosswalk,
  firework,
  fireworkFar,
  flip,
  furin,
  gate,
  glitch,
  impact,
  musicBox,
  paper,
  plane,
  pop,
  popper,
  riser,
  shipHorn,
  shutter,
  sparkle,
  stamp,
  street,
  taiko,
  wand,
  whip,
  whoosh,
};
export type SfxName = keyof typeof SFX;

export const photo = (page: number) => {
  const src = PHOTOS[page];
  if (!src) {
    throw new Error(`Photo ${page} is not in photos.json`);
  }
  return src;
};
