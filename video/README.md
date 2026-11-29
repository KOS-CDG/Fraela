# Fraela 2026 film

The birthday film shown on the 2026 page, made with [Remotion](https://www.remotion.dev) and [anime.js](https://animejs.com).

```
npm ci
npm run dev      # preview and edit in Remotion Studio
npm run render   # writes ../public/media/2026/film/fraela-2026.mp4
npm run poster   # writes ../public/media/2026/film/fraela-2026-poster.webp
```

## The story

A phone buzzes at 11:59 and its clock flips to midnight on the song's first chord. A postcard arrives; she taps it and the camera dives in. The card turns over, writes its message and is postmarked at midnight, then flies off as the band comes in. Postcards take off, a paper plane draws an arrow through a heart across the night, the moon rises with her face in it, the nights of the year flick past and the stars join into a heart. A heartbeat fills a heart with her photos, footsteps cross a map to her, the curtains open on the portrait of the year, sparks gather into a heart in the firelight, and the postcard comes out of the flare stamped Delivered. Fireworks for her birthday night, and the camera pulls back out of the phone it all happened in: 12:01, opened just now, screen off.

## Timing

- The song is exactly 60 BPM: at 30 fps a beat is 30 frames and a bar is 120. Its first downbeat is 0.136 s into the recording. `src/timeline.ts` has the bars and the scenes.
- One beat of sound effects comes first (the cold open), so the song's first chord lands on frame 30.
- The film plays bars 0 to 17 of the song (the intro, first verse and first chorus), then jumps to bar 52 (the end of the last chorus) and the outro. Both bars have the same chords, and the cut is on the bar line during a held note, with a four-frame crossfade. `songBar(n)` gives the film frame of any bar on either side of the jump.
- The song plays from the phone's speaker until the camera dives into the postcard, and goes back into the phone when the camera pulls out at the end (equal-power crossfades in `src/Fraela2026.tsx`). The music dips for a moment under three loud effects: the heart slam, the fire and the Delivered stamp.
- Each scene starts on a bar line, and the big moments inside a scene are timed to the words they illustrate. The pictures follow the song's imagery; no lyrics appear on screen.

## Code

- `src/scenes/` has one file per scene, and each plays its own sound effects from `src/audio/`. `src/Fraela2026.tsx` joins them and adds the music. In the Studio, the Fraela2026-Scenes folder previews each scene with its part of the music.
- The words come from `../src/gallery-2026.json`, the same file the page uses (its `film` section). Photos are named by their page in Fraela_pics_compressed.pdf: `src/lib/photos.ts` serves the page's copy of a photo on the 2026 page, or the film's own copy from `src/photos/` (made with `../tools/build_film_photos.py`).
- Motion is shared between the two libraries. anime.js does the choreography: entrances, slams, flips, stamps, curtains and camera moves. `src/lib/anime.ts` builds a paused anime.js timeline once and seeks it to the current frame, so every frame renders the same way in any order. Elements that anime.js moves exist on every frame, get their starting look from CSS, and React never sets their transform or opacity. Remotion keeps the clock and draws whatever follows a formula of the frame: the paper plane's path, the heart monitor, the map walk, the counters, and the flames, sparks and fireworks on a canvas (`src/lib/Canvas.tsx`).

## Sound

- The music is "Last Night on Earth" by Green Day, a commercial recording used for this personal gift only. `last-night-a.mp3` is the song's first 73.6 s and `last-night-b.mp3` the 26.5 s from 206 s, both cut with ffmpeg's stream copy; b's first sample is 205.98857 s into the song (measured by cross-correlation).
- The phone-speaker versions are the song's first 10 s and the 16 s from 216 s, filtered with `highpass=f=480,highpass=f=480,lowpass=f=3600,lowpass=f=3600,equalizer=f=1700:t=q:w=1.1:g=5,acompressor=threshold=0.08:ratio=3:attack=4:release=90:makeup=2`, mono at 16 kHz.
- The fire, crackle, fireworks, sparkler, footstep, impact, pop, riser, whoosh and sparkle sounds were generated with ElevenLabs for this film. The heartbeat, phone buzz, tap, flip clock, stamp and pen sounds are synthesised by `../tools/synth_film_sfx.py`. The shutter, chime, whip and paper sounds come from remotion.media.

## Japan edit: Fraela in Japan

A one-minute 9:16 edit of Fraela's Japan trip (17-23 November 2026) to "Electric Love" by BØRNS, in `src/japan/` (composition `FraelaJapan`).

```
npm run render:japan   # writes out/fraela-japan-electric-love.mp4 and out/fraela-japan-mix.wav
# then limit the mix to -1.5 dBFS and make the 75 MB copy to share:
ffmpeg -i out/fraela-japan-electric-love.mp4 -i out/fraela-japan-mix.wav -map 0:v -map 1:a \
  -af "alimiter=limit=0.84:attack=2:release=80:level=disabled" \
  -c:v libx264 -crf 21 -preset slow -c:a aac -b:a 320k -movflags +faststart out/fraela-japan-share.mp4
```

- The idea: a trip from one window seat to another. Her pass taps the gate reader and the doors part onto her plane window by day; each outfit in FRAELA_JAPAN_By_Outfit.pdf gets its place in the trip, named by a film-style title (the Japanese name in Shippori Mincho resolving out of a blur over the English in wide-tracked type, with a pink hairline and a light sweep). At the end an airport departures board flips through every place to HOME, and we are back at the window at dusk: またね、日本。 See you again, Japan. No dates or route codes appear on screen. Japan only: the birthday lunch photo (outfit 09) was taken in the Philippines and is left out.
- The finish: every frame gets a light grade, a lens vignette and film grain (`grain/`, written by `../tools/build_japan_grain.py`), light leaks bloom across the frame between places, whips move both shots so no frame is ever half empty, and set pieces add depth: bokeh, an anamorphic flare, a glitter comet into DisneySea, three photos racking focus in 3D, a light painting of the torii on Lake Ashi, morning god rays, and the ink of the immigration stamp and the omikuji seal.
- Timing: the song is a steady 119.88 BPM, so a beat is 15.015 frames; scenes and cuts are placed by film beat (`src/japan/timeline.ts`, `kit/Cut.tsx`). The music edit (`../tools/build_japan_music.py`) plays bars 2-9, jumps to bars 22-41 (the build and the first chorus) and then to the song's own ending, with 30 ms equal-power crossfades on bar lines whose chords and sound match. The chorus drops on beat 56 (Tokyo) and is loudest from beat 88 (the kimono spin). No lyrics appear on screen.
- Pictures: `src/japan/photos.json` lists the PDF pages used, and `../tools/build_japan_photos.py` writes them to `photos/` as webp. `clips/kimono.mp4` is Dhale's vidfrae.mov from 9 to 17 s, graded; `clips/shibuya.mp4` is the Shibuya crossing clip. Japanese text uses Shippori Mincho, loaded only in the chunks the edit needs (`../tools/build_japan_fonts.mjs` writes `fonts.ts`; run it again after changing any Japanese text).
- Motion: anime.js times the titles, the pass and the gate, the welcome stamp, the light painting, the omikuji, the board and the last words; shot entrances and exits (whips, flips, punches, drops, blooms), the plane window, the 3D gallery, the split-flap tiles and the particles are formulas of the frame in `kit/` and `chapters/`.
- Sound: every effect is cued by film beat in `src/japan/FraelaJapan.tsx`. Gate, chime, taiko, furin, music box, crosswalk, ship horn, glitch, plane, wand and split-flap clatter are synthesised by `../tools/synth_japan_sfx.py`; the street sound is from the Shibuya clip; the rest are the film's own effects in `src/audio/`. The music sits at 0.7 under the effects, and a limiter after rendering catches the few transient peaks (the mix measures -13 LUFS, -1.4 dBTP). "Electric Love" is a commercial recording used for this personal gift only.

Remotion is free for individuals and small teams. See its [license](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
