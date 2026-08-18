# Yingxuan Ma — portfolio site

A static site: two columns, a fixed index on the left and a continuous media
stream on the right. No framework, no build step for the page itself — only the
media is preprocessed.

## Open it

```bash
cd "/Users/sam/Desktop/CGI Portfolio/website" && python3 -m http.server 8899
```

Then open <http://localhost:8899>. Opening `index.html` directly off disk works
too (nothing is fetched over XHR), but a local server is closer to how it will
behave when hosted.

## Files

```
index.html                page shell
content.js                ALL the copy and the running order — edit this
main.js                   rendering + the four behaviours (see below)
styles.css                type, layout, light/dark tokens
assets/video/*.mp4        720p H.264 transcodes
assets/poster/*.jpg       one frame per video, shown until it plays
assets/image/*.jpg        stills, long edge capped at 2400px
assets/media-dimensions.js   generated; aspect ratios + durations
tools/build-assets.py     the media pipeline
```

## Editing

**Text, titles, order, captions** — all in `content.js`. Nothing else needs to
change. Projects render in the order they appear there; the index numbers
itself.

**Adding a project**

1. Drop the source files into a folder in `CGI Portfolio/`.
2. Register each one in `tools/build-assets.py` (`VIDEOS` or `IMAGES`) as
   `"slug": "Folder/File.mp4"`.
3. `python3 tools/build-assets.py`
4. Add a project block to `content.js` referencing those slugs.

## The media pipeline

There is no ffmpeg on this machine, so `tools/build-assets.py` uses macOS
built-ins: `avconvert` for video, `qlmanage` for frame grabs, `sips` for
stills, and `pypdf` to pull the archive images out of *Yingxuan Ma 2026.pdf*.

```bash
python3 tools/build-assets.py           # build what's missing
python3 tools/build-assets.py --force   # rebuild everything
python3 tools/build-assets.py --lite    # 540p instead of 720p, ~35% smaller
```

Poster frames are taken a quarter of the way into each clip (a few are
overridden in `POSTER_AT` where that moment is black). `avconvert` has no
bitrate control, so quality is whatever its 1280×720 preset gives — if you ever
install ffmpeg, that's the one thing worth replacing.

Three other tables in that file:

- `PRESET_OVERRIDE` — portrait clips get the 540p preset. The presets fit the
  *long* edge, so 720p would spend its pixels on height that never shows: a
  portrait clip is capped at 84vh on the page and never fills more than about a
  third of the column.
- `ROTATE` — a clip stored in one orientation and meant to be seen in another.
  `avconvert` cannot rotate, so nothing is re-encoded: the poster is turned
  with `sips`, the manifest reports the dimensions as seen, and `main.js` turns
  the video element itself. Currently empty — every source is already the right
  way up — but add `"slug": 270` for a quarter turn anticlockwise if that
  changes.
- `BOARDS` — sheets that carry text are published at 3600px instead of 2400 so
  they can be read when expanded.

## What the page does

1. **Video loads only when it's near the viewport** and plays only while it's
   on screen — 17 clips, but never more than a couple of streams at once.
   Muted, looping, `playsinline`; sound is per-clip via the caption toggle and
   is dropped again when the clip scrolls away.
2. **The index tracks the stream** — the entry for whatever you're looking at
   underlines itself, and the index scrolls to keep it visible.
3. **Hovering an index entry** shows a small preview of that project near the
   cursor.
4. **Clicking any plate** expands it; arrow keys move through everything on the
   page, Escape closes. Research boards are published larger than the screen —
   clicking an expanded board again zooms it to full size so the text can be
   read.

`prefers-reduced-motion` turns off autoplay, smooth scrolling and the hover
preview. There's a light/dark toggle in the info block; light is the default
and the choice is remembered.

## Hosting

The site is ~850 MB, almost all of it video. That is fine on Netlify,
Cloudflare Pages or Vercel. It still fits GitHub Pages (no single file
approaches its 100 MB limit — the longest clip is ~96 MB) but it is close to
the 1 GB soft limit there, so a couple more projects will push it over. Static
hosts serve range requests, so the clips stream rather than download whole.

If you want it lighter: rebuild with `--lite`, or move the long pieces
(`hyperion-poetry`, `birth-of-ai-table`, `rave-eyes-2`, `rave-soul-space`, the
three 60-second Chladni clips) to Vimeo and swap those entries in `content.js`
for embeds.

## A note on the copy

Text taken from your own materials, unchanged in substance:

- **Virtual Forest Reconnection** and **Exploratory Workflow** — condensed from
  the research boards in *Yingxuan Ma 2026.pdf*, including the six workflow
  stages, which are quoted as written.
- **Void Chair** and **Techland** — condensed from the statements in the same
  PDF (Techland's instructor credit, Shona Kitchen, is from that source).
- **Upon Our Fingertips** — the five keywords are from
  *Project Description.docx*.
- **Hyperion** and **Roman Colosseum** — the Nollistudio credit, Dami Lee's
  narration and your role as architectural 3D scene visualizer are as you
  described them.
- **Digital Rave** — the eyes being a 3D scan of your own face, rebuilt as a
  MetaHuman in Unreal Engine, is yours.
- **3D Scan Art** — LiDAR archive, manipulated in Blender with geometry nodes,
  sitting alongside the generated 3D sequences, is yours.

Text I wrote from the work itself, because there was no accompanying writing —
please treat it as a first draft and overwrite it:

- The descriptive paragraphs for **Hyperion**, **Roman Colosseum**, **On the
  Birth of AI**, **Upon Our Fingertips**, **Chladni Plate**, **Orbital
  Studies**, and the About block.
- **广陵散** — the account of Ji Kang's execution, the petition of the three
  thousand students, and his playing the piece a last time follows the standard
  historical record; check it reads the way you want the project framed.

Two things worth a second look:

- The four projects that come out of the PDF (Virtual Forest Reconnection,
  Exploratory Workflow, Techland, Void Chair) are dated **2024**, taken from the
  date on the portfolio book's first page — none of them carried their own year.
- **Digital Rave** and **3D Scan Art** are dated **2023** from their file dates
  (January–October 2023), which is also why the header now reads 2023–2026.
- `v2.png` and `v5-large.png` (the red-sky orb renders) had no folder, so they
  are grouped as **Orbital Studies** under Experiments. Move them if they belong
  to a project.

The 嵇康 line drawing is published in 广陵散 as the historical reference the
figure was built against, and captioned as such rather than as your own work.
The low-resolution Flux drafts in that folder are not published.
