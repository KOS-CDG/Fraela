// The Fraela Line's colours: a neon pink line on cream, sky and night.
export const PINK = "#FF3E9E";
export const PINK_RGB = "255 62 158";
export const SOFT_PINK = "#FFD6E8";
export const BLUSH = "#FFEAF3";
export const CREAM = "#FFF8EF";
export const SKY = "#BFE4FF";
export const MINT = "#B8F2DF";
export const GOLD = "#FFC94D";
export const RED = "#E8382F";
export const INK = "#2B1631";
export const NIGHT = "#0E0A24";

export const ROUND = '"M PLUS Rounded 1c", "DM Sans", system-ui, sans-serif';
export const HAND = '"Homemade Apple", cursive';

export const neon = (rgb: string, k = 1) =>
  `0 0 ${6 * k}px rgb(${rgb} / 0.95), 0 0 ${18 * k}px rgb(${rgb} / 0.8), 0 0 ${42 * k}px rgb(${rgb} / 0.55)`;
