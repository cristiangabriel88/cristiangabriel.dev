# Stanley Van Adventures page

`/stanleyvanadventures/` is a standalone page with no build step: plain HTML, CSS and JS. Everything it
shows comes from one config file, so new films, frames, grades and recordings
need no layout changes.

```
stanleyvanadventures/
  index.html            text, hero image, dialogs, SEO and JSON-LD
  css/stanley.css
  js/stanley.js          renders the collections; cinema, viewer, comparison, sound player
  data/collection.js     THE CONFIG: films, stills, grades, sounds, kit (edit this)
  data/media.js          generated: image sizes, colours, waveform peaks (do not edit)
  media/                 generated: optimised AVIF/WebP, sounds, hero loop, og.jpg
  fonts/                 Archivo + Source Serif 4, self-hosted woff2
stanley-src/             full-quality masters (gitignored, keep a backup)
scripts/stanley-media.js the pipeline: stanley-src/ -> stanleyvanadventures/media/ + data/media.js
```

## Adding things

1. Put the master file in `stanley-src/` (see below).
2. Run `npm run stanley-media`. It only rebuilds what changed; add `-- --force` to
   rebuild everything.
3. Add an entry to `stanleyvanadventures/data/collection.js`. The comment at the top explains each
   field.

| What | Master file | Notes |
|---|---|---|
| Film cover | `stanley-src/films/<videoId>.jpg` | YouTube `maxresdefault.jpg`; letterbox bars are trimmed automatically |
| Still frame | `stanley-src/stills/<slug>.jpg` | A full-resolution export of a real frame. Record the second (`t`) it comes from: the caption links to that moment |
| Colour grade | `stanley-src/grades/<slug>.before.jpg` and `<slug>.after.jpg` | The **same frame**, same resolution: the camera original (F-Log / Samsung Log) and the final grade. The script refuses mismatched sizes |
| Recording | `stanley-src/sounds/<slug>.wav` (or flac/mp3/m4a) | Original field recordings only. Needs `ffmpeg` on PATH. Becomes AAC plus waveform peaks |

**Colour & Light** and **The Sound of Places** stay hidden until `grades` / `sounds`
contain entries whose files exist. Nothing simulated is ever shown.

To offer ambient sound on the opening screen, set `heroSound` to a recording's slug. It
never plays until the visitor presses the button.

## Hero loop

`media/hero/reeds.webm` and `reeds.mp4` are a 3.8 s seamless loop of a single shot from
*Foggy Lake Camping*: the reeds framed by the large tree trunk on the left. The shot's
last second is crossfaded into its first, so the seam is invisible. It always plays (muted, looped),
whatever the OS motion or Save-Data settings; if a browser blocks autoplay it starts on
the visitor's first touch, scroll or key press. The still shows until it is moving.
The poster `stills/hero-reeds` is the loop's first frame (0:46.4).

To replace it, export a 6 to 10 s muted 1280x720 clip as VP9 webm and H.264 mp4
(`-pix_fmt yuv420p -movflags +faststart`), under about 2 MB each.

## Notes

- The page needs no backend, API keys or third-party scripts. YouTube is only contacted
  when a visitor opens a film (`youtube-nocookie.com`, one player at a time).
- Testing locally: serve the repo root (`python -m http.server`) and open `/stanleyvanadventures/`.
  Every animation (hero loop, smooth scroll, reveals, parallax, transitions) runs
  regardless of the OS reduce-motion setting.
