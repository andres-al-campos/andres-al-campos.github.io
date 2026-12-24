# Hero

Updated 2026-12-20 16:55, at 1.0.0.

The first screen: a field of grass in a summer breeze, seen from the shade of a tree behind you, with
the site's words over the sky. The scene is `assets/hero/hero.html`, drawn in WebGL inside a frame;
the words, the sky and the sheet of cards that rises over it are `index.html`'s.

## Sub-features

- The scene: sky, hills (each a real shape lit by the sun), grass moving in gusts, and the dappled
  shade of the tree behind you, its branches swaying with the same gusts.
- Thirds: the title sits on the upper third and the field's edge on the lower; the shade holds still
  when the horizon moves. On a phone the shade is half its laptop width at full depth, so its edge
  spans the screen.
- The words: the name and the role "design technologist", "One less thing.", three short lines, two closing
  lines ending on the call to action, then the GitHub and Email links. On a portrait screen the role takes
  its own line under the name.
- Email, with a mouse, swaps the word for the address, copies it and says "Copied" (or selects it and
  says to press ⌘C if the copy fails). On a touch screen it opens the mail app.
- First paint: a tiny still from `assets/hero/stills/version.js` paints with the page, the full still
  fades in over it, and the live hero covers it at its first frame, which is the moment the stills are
  baked at. The cards' posters wait for that first frame (`afterHero`), or 4 s if it stalls.
- The hero steps its quality down by itself when frames come slowly, down to the still.
- Out of view it freezes on its last frame and does no GPU work. With one card across, it keeps
  drawing while the first card is on screen. It also freezes while the browser window isn't focused or the
  tab is in the background, and picks up where it stopped.
- The sheet rises over the hero: its glass is the painted grass blurred under the cards' deep blue.
  Reduce Transparency makes it solid.
- A chevron fades in after 2.5 s to say there's more below, and leaves once you scroll.
- Reduced motion: the hero draws one frame and holds it.
- Sharing the site's link shows a picture of the hero, `assets/link-preview.jpg`, with the page's title and description.

## How to get to it

Open the site. `./build.sh` serves it on 127.0.0.1:8770 and opens it.

## Driving it

`./build.sh check --drives` runs `tests/drives/hero.mjs`: headless Chrome loads the page at 1440x900
and 390x844, waits for `window.heroDrawnAt`, and fails on any exception or if the hero fell back to its
still, if the hero doesn't pause on a faked blur and resume on focus, or if rows of the sky's strip sit off
their color. ✓ line: `✓ hero drive: the hero draws at 1440x900 and 390x844, pauses while the window is
unfocused, has no lines in its sky strip, and throws no exceptions`. Screenshots
land in `build/drives/`. How the scene looks and moves is judged by eye, on the Mac and a phone.
`tests/sky-dither.mjs`, in plain `./build.sh check`, checks that `index.html` still calls `ditherSky()`.

The tuning panel opens with `?panel` on `assets/hero/hero.html`; `?time=<s>` freezes the wind at a
moment, which is how the stills are baked.

## Calls

- 2026-12-01 18:18, 1.0.0. The body says the relief, not what caused it. "One less thing" is the hook, and the lines after it
  finish it: to think about, to make time for, to spend energy on. The owner: "you're naming the things
  that cause the weight, not the feeling of having it lifted." Applies *The hero is one moment under a tree*.
- 2026-12-02 20:00, 1.0.0. The last line, "Let's take something off yours.", is the call to action, right above the Email link: an
  offer to work together that mirrors "off my mind" in the line before. It was "Let's take one off yours."; the
  owner found the left-out noun not "super easy to read", and after "Each of these tools" the "one" could be a
  tool. "Tell me what's on yours" was the softer runner-up.
- 2026-12-01 18:18, 1.0.0. The links are white, underlined on hover with a mouse and from the start on a touch screen, where
  there's no hover to show them. The titles' amber was tried on the words and on the underline: on the
  bright sky it nearly vanished (about 1.2:1). Icons and outlined pills were tried and dropped.
  Applies *Theirs to use*.
- 2026-12-01 18:18, 1.0.0. With a mouse, Email shows and copies the address instead of opening a mail app, which most desktop
  readers don't use. Applies *Theirs to use*.
- 2026-12-01 18:53, 1.0.0. The hero fills the whole first screen, with no card showing, though the seed asks for each tool in a
  few seconds. The arrow says there's more below; the owner, asked whether to show more of the cards:
  "its good the way it is. the arrow does the work".
- 2026-12-20 16:55, 1.0.0. The name line carries the role, "design technologist", at the name's size, so "One less thing." stays the
  loudest thing there. The owner makes internal tools and prototypes at a design group, and that title is the one
  sources tie to that work. "Creative technologist" was set aside as the broadest and least settled title,
  often read as agency or installation work; "design engineer" as the title for shipping a product's polished
  UI, which the cards (tools more than interfaces) don't yet show. The one-line pitch is in the page's
  descriptions, not the hero body, whose copy is settled. Applies *Only the subject draws the eye*.
- 2026-12-02 19:55, 1.0.0. The scroll arrow is a sign, not a button: clicking it does nothing. It used to glide down to the cards;
  the owner: "the arrow should not scroll you down on click".
- 2026-12-01 18:18, 1.0.0. Out of view the hero freezes on its last frame rather than swapping in the still: the still is baked
  at wind time 0, so a swap would make the grass jump each time it left or came back. Applies *Change things smoothly, and only where the user should look*.
- 2026-12-01 23:17, 1.0.0. The sky is dithered: the page draws it into a strip 16 px wide, each pixel nudged up to half a shade
  before rounding, since headless Floorp drew the plain gradient in stripes. Each row's nudges are spread
  evenly and shuffled. With plain random ones the repeat made whole rows light or dark, and the sky showed
  new lines: 0.23 of a shade in an 8 px strip at ±1, 0.29 for the plain gradient, 0.025 now. The strip stays
  narrow because Chrome counts it as the largest paint once it's bigger than the title (64 px did, at 520 ms
  against 64). First paint, largest paint and the hero's first frame take the same time with and without it;
  the owner: "if it makes the loading slower it's not worth it".

## Gotchas

- The owner still sees faint bars in the sky, on the site and in every picture of it, after the dither, and stopped
  there on purpose ("good enough", 2026-12-01). The row check can pass while they're visible. One cause not
  tried: the sky is drawn through 21 rounded stops, so its slope changes at each one.
- The loading still is a compressed picture with bands of its own in its sky, and it can cover the dithered sky
  until the hero's first frame. Whether a reader sees those bands hasn't been checked.
- Opened as a file, the browser gives the page and its hero frame different origins, and the page
  can't read the hero; serve it (`./build.sh`, or `python3 dev/serve.py`).
- The sky is not `position: fixed`. While a fixed layer touches a screen edge, iPhone Safari paints a
  solid band there from its color. The sky scrolls inside the hero's box and a scroll-driven animation
  moves it down by the scroll instead.
- `index.html`'s CSS holds a baked copy of the hero's sky (21 stops down to the horizon at 72.6% of the
  hero's height, plus 40 px), so the sky is right at the first paint. Re-bake it if the hero's sky keys
  or camera change.
- After changing the hero's defaults, re-bake the stills with `dev/render-stills.sh <version>` (it
  needs Chrome, `cwebp` and `uv`). The version goes in the stills' address, since a browser keeps a
  decoded picture by address.
- After changing how the hero looks or its words, remake the link's picture with `node dev/render-link-preview.mjs`. The
  apps that show it keep the old one by address, so a new picture needs a new address in `index.html`.
- iOS 26 Safari colors both of its bars from the page background and ignores `theme-color`. The page
  sets the background to the sky over the hero and blends it to the card blue as the sheet rises.
- Each 10 KB in `version.js` delays the first paint about 8 ms at 20 Mbit/s and 55 ms on slow 4G,
  since it loads before the page paints.
