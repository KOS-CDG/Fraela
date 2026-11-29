// The Japan edit: 1080x1920 at 30 fps, cut to "Electric Love" by BØRNS.
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

// The song is a steady 119.88 BPM. The music edit (tools/build_japan_music.py)
// starts on a downbeat, so film beat b starts b beats in; a beat is 15.015
// frames and a bar is 4 beats. Beats may be fractional (b + 0.5 is an eighth).
export const BPM = 119.88;
export const BEAT_FRAMES = (60 / BPM) * FPS;
export const beat = (b: number) => Math.round(b * BEAT_FRAMES);

// The song edit: film beats 0-31 are song bars 2-9 (soft intro, groove, first
// verse), beats 32-111 are bars 22-41 (the build and the first chorus, loudest
// from beat 88), and from beat 112 the song's own ending, faded out by 60.1 s.
export const DROP = 56; // first beat of the chorus
export const PEAK = 88; // the loudest part of the chorus starts
export const FILM_FRAMES = 1810;

// Chapters by film beat: [first beat, beat after the last].
// Each outfit in FRAELA_JAPAN_By_Outfit.pdf is one station of the Fraela Line.
export const CHAPTERS = {
  hook: [0, 4],
  narita: [4, 16],
  disneyDay: [16, 32],
  disneyNight: [32, 44],
  hakone: [44, 56],
  tokyo: [56, 72],
  asakusa: [72, 88],
  kimono: [88, 112],
  lastStop: [112, 121],
} as const;

export const STATIONS = [
  { no: "01", jp: "成田", en: "NARITA", beat: 4 },
  { no: "02", jp: "ディズニーシー", en: "TOKYO DISNEYSEA", beat: 16 },
  { no: "03", jp: "シーの夜", en: "DISNEYSEA AFTER DARK", beat: 32 },
  { no: "04", jp: "箱根", en: "HAKONE", beat: 44 },
  { no: "05", jp: "東京", en: "TOKYO", beat: 56 },
  { no: "06", jp: "上野・浅草", en: "UENO · ASAKUSA", beat: 72 },
  { no: "07", jp: "おはよう", en: "GOOD MORNING", beat: 82 },
  { no: "08", jp: "浅草寺", en: "SENSŌ-JI", beat: 86 },
] as const;

// anime.js times are in milliseconds.
export const ms = (frames: number) => (frames / FPS) * 1000;
