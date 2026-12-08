# To My Fairest Love

Run `npm ci` and `npm run dev`. Use `npm run build` to create the static site in `dist/`.

- `index.html` contains the stationary year selector.
- `2025/index.html` and `public/archive-media/` contain the original birthday archive. Menus use simple labels and solid colors, and playback starts through the media controls.
- `2026/index.html` is the 2026 gallery: the best formal photos of Fraela in four chapters, with notes, a birthday film and parallax scrolling built with anime.js.
- `archive/index.html` is the monthly Creativity archive. It opens through the Archive link on the home page and both year pages.

## Creativity archive

To rebuild the monthly archive, install Pillow with WebP support and run:

```
python tools/build_creativity_archive.py path/to/Phone_Exact_Order
```

The importer reads the sequence and local timestamp in each filename. It leaves the export intact and replaces the generated manifest at `src/creativity-archive.json` and web media in `public/media/creativity/`. The generated files are used by the normal Vite build, so the source export is only needed to rebuild them.

## 2026 gallery

All the words and the photo choices live in `src/gallery-2026.json`: the intro, each chapter's title and message, every photo's caption and description, the film's lines and the closing note. Edit that file and both the page and the film follow. The section colours are in `src/gallery-2026-tones.json`.

To rebuild the photos after changing the selection, install Pillow with WebP support and `pdfimages` (poppler-utils), then run:

```
python3 tools/build_gallery_2026.py path/to/Fraela_pics_compressed.pdf
```

The tool takes the listed pages from the PDF, writes a large and a small WebP of each to `public/media/2026/photos/`, removes photos that are no longer listed and records their sizes in `src/gallery-2026-photos.json`.

### From the Archive

Each chapter can point to a Creativity item in its `memory` entry in `src/gallery-2026.json`. Use the item's `archiveId` from `src/creativity-archive.json` and add a `caption` about the moment. For a photo, add descriptive `alt` text and its thumbnail `width` and `height`. The gallery reuses the archive files and links directly to the item.

For a file outside the archive, put it in `public/media/2026/memories/` and use `kind` (`photo`, `video`, or `audio`) and `file` in place of `archiveId`. Add a `transcript` for spoken audio or a `captions` WebVTT filename for a clip with speech. A clip can also have a `poster` filename.

## 2026 film

The film is a Remotion project in `video/`. It reads the same content file and the photos in `public/media/2026/`, plus 17 extra photos from the same shoots that only the film uses (`video/src/photos/`). It is cut to "Last Night on Earth" by Green Day (60 BPM): it opens on a phone at 11:59 that flips to midnight on the song's first chord, follows a postcard through the night, and ends back on the phone at 12:01. Scenes start on bars of the song and the pictures follow what each line sings about, without putting any lyrics on screen. Remotion keeps time and places the sound; anime.js drives the choreography.

```
cd video
npm ci
npm run dev      # preview and edit in Remotion Studio
npm run render   # writes public/media/2026/film/fraela-2026.mp4
npm run poster   # writes public/media/2026/film/fraela-2026-poster.webp
```

Scene starts are in `video/src/timeline.ts`, in bars of the song. The film plays the song from its start to the end of the first chorus, then jumps to the last chorus and the outro (see `video/README.md`).

Sound: the music is "Last Night on Earth" by Green Day (`video/src/audio/last-night-*.mp3` and the phone-speaker versions `phone-*.wav`), a commercial recording used here for a personal gift and not licensed for any other use. The fire, crackle, fireworks, sparkler, footstep, impact, pop, riser, whoosh and sparkle effects were generated with ElevenLabs. The heartbeat, phone buzz, screen tap, flip clock, rubber stamp and pen sounds are synthesised by `tools/synth_film_sfx.py`. The shutter, chime, whip and paper sounds come from Remotion's sound library at remotion.media.

The film's extra photos are made from the same PDF:

```
python3 tools/build_film_photos.py path/to/Fraela_pics_compressed.pdf 140 186 213 410 414 427 439 443 444 448 455 555 565 617 836 867 917
```
