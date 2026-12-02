# Portfolio

The site at [andres-al-campos.github.io](https://andres-al-campos.github.io). Static — no build step,
no dependencies. Push to `main` and GitHub Pages serves it.

`./build.sh` serves it on 127.0.0.1:8770, opens it in a browser and turns on the pre-commit hook
that stamps the docs a commit changes; `./build.sh check` runs the checks in `tests/`, and
`--drives` adds the drives in `tests/drives/`.

## Adding a project

Add an object to the array in `assets/projects.js`. The page builds the cards from that
array, in its order, and the comment at its top says what each field holds.

```js
{
  name: "Thing",
  tagline: "The pitch, in two lines on a card.",
  blurb: "The moment it's for, what it does, and the detail that shows the judgment.",
  tags: ["Swift", "SwiftUI", "macOS"],   // the platform goes in the tags
  repo: "https://github.com/andres-al-campos/Thing",
}
```

## Demo clips

A card can also carry a short demo: `video` and `poster` under `img/`, and `posterAt`, the
second of the clip the poster was taken from. With a pointer the clip plays while the
pointer is on it. On a touch screen with one card across it plays while the card is on
screen; with two across it shows the poster. Every play starts from 0, and a stopped clip
rewinds to `posterAt`, so it settles back on the same picture as the poster. Reduced motion
shows the poster only. Clicking the clip opens it large over the page, with controls, from
where the preview was; on a phone, tapping it opens the system's full-screen player
instead. The card's name links to the repo, underlined while the card is hovered and always
on a phone. One file serves the preview and the large view, so encode it at the
recording's full width, silent, with the index up front, and take the poster from a moment
where the screen holds still:

```bash
ffmpeg -i tour.mp4 -an -vf format=yuv420p \
  -c:v libx264 -crf 24 -preset slow -movflags +faststart img/thing.mp4
ffmpeg -ss 3.2 -i img/thing.mp4 -frames:v 1 -vf scale=960:-2 -q:v 3 img/thing.jpg   # posterAt: 3.2
```

## Marks

Each project card leads with a small hand-drawn mark instead of a screenshot. The marks
live in `assets/marks.js`, keyed by project name — one 32×32 viewBox, one stroke weight, two
amber tones. A new project needs a matching entry there. It's shared by the site
and the local mockups, so edit it there, not in a copy.

## Local preview

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Check both color schemes. Python's server doesn't answer
range requests, so the clips play but can't seek; GitHub Pages does. The cards sit in a grid,
one across on a phone; below 620px the padding tightens.
