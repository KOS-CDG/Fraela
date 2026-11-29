// The edit's colours: her pink, airport-board gold, ink and the night.
export const PINK = "#FF3E9E";
export const PINK_RGB = "255 62 158";
export const GOLD = "#FFC94D";
export const INK = "#2B1631";
export const NIGHT = "#0E0A24";

// Titles: a Japanese serif, an English serif italic and a wide-tracked sans.
export const MINCHO = '"Shippori Mincho", "Instrument Serif", serif';
export const SERIF = '"Instrument Serif", Georgia, serif';
export const SANS = '"DM Sans", system-ui, sans-serif';

export const neon = (rgb: string, k = 1) =>
  `0 0 ${6 * k}px rgb(${rgb} / 0.95), 0 0 ${18 * k}px rgb(${rgb} / 0.8), 0 0 ${42 * k}px rgb(${rgb} / 0.55)`;
