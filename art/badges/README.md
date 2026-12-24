# Art: badge pictures (feature 013)

A badge is two parts:

- **The frame**, drawn exactly in SVG like the coin, never by the image
  generator (its circles are never round): an edge of yellow sunflower petals,
  a ring with three yellow stars at the top and a round cream window. Personal
  badges have a black ring, team badges a light blue one. With the coin's Rynke
  in the window, the frame is the placeholder for every badge without a picture
  of its own.
- **The picture** inside the window, one per badge, generated with Gemini and
  traced into a flat SVG.

## Files

- `badges.json`: every badge (id, group, category, threshold) with its scene,
  the ladders of the spec (`specs/013-badges-achievements/spec.md`,
  Assumptions). `snippets` are shared descriptions (bike, runner outfit, team,
  coins) that scenes pull in with `{{name}}`. A badge whose scene sits badly
  in the round window gets a `fit`: `x` and `y` move the picture right and
  down by that percentage of the window's width (at most 6), `zoom` scales it
  around the centre (0.88 to 1.15, below 1 shows more of the scene). Set it on
  the review page (below); `pnpm badge-build` also puts every picture it
  builds where its fit says.
- `prompt.txt`: the prompt every badge uses; `{{scene}}` is the badge's scene.
- `recolour.txt`: the prompt of `pnpm badge-art --recolour`; `{{scene}}` is the
  badge's `recolour` text, what gets which new colour.
- `edit.txt`: the prompt of `pnpm badge-art --edit`; `{{scene}}` is the badge's
  `edit` text, a change to the drawing itself.
  Each prompt is self-contained, so any one badge can be made again on its own.
- `reference/badge-*.png`: the badge design with the coin's Rynke, 1024 px,
  attached to every prompt as the character and style reference (`personal` or
  `team` by the badge's group). Made by hand (Gemini, then edited); the frame in
  code follows this design.
- `originals/`: one original per badge, `<id>.png`, snapped to its colours by
  `pnpm badge-build` (a fresh download may be `.png` or `.jpg` until then).
- `scripts/badge-prompts.mjs` checks `badges.json` and assembles the prompts;
  `pnpm badge-art` and `pnpm badge-build` refuse to run when it finds a
  problem. `scripts/badge-frame.mjs` draws the frame.

## Making the pictures

The Team page's quote monkeys (`art/quotes/README.md`) come along in the same
runs: `pnpm badge-art` makes them after the badges and `pnpm badge-build`
traces them after the badges; their ids work like badge ids.

```bash
pnpm badge-art                      # every badge without an original
pnpm badge-art distance-100 running-10
pnpm badge-art --force distance-100 # a new take of one badge
pnpm badge-art --print distance-100 # just print the prompt to paste by hand
pnpm badge-art --recolour surprise-christmas-eve  # new colours, same drawing
pnpm badge-art --edit training-rynke-400          # change the drawing
```

`--recolour` gives Gemini the badge's own original instead of the reference,
with `recolour.txt` and the badge's `recolour` text from `badges.json`: it
changes the fills only and keeps the drawing. For a picture whose colours came
out wrong: gold standing in for the natural colour of a thing, like a cake,
a present, a helmet, leaves, wood or stone. A background is fine where it
belongs to the scene, like the sky over a road or a night sky, in that thing's
own colour; it is never chosen just to add colour, and where nothing belongs
it stays white.

`--edit` works the same way with `edit.txt` and the badge's `edit` text, for a
change to the drawing that new colours can't make: a bigger figure, scenery
added or taken away, a helmet redrawn. It keeps the character, his face and the
style, and may name new colours too, so a picture needs only one pass. Note that `pnpm badge-build` takes near-white and light grey
(every channel 170 or more and within 18 of each other) around the picture for
paper and removes it; a pale colour with a clear tint, like a pale sky, stays.
Check the built SVG.

### The review page

```bash
pnpm badge-review                   # http://localhost:8793
```

A local page (`tools/badge-review/`, never deployed) with every team's badges
as the app shows them, ribbon and milestone included, read live from the
app's catalog. Click a badge to move its picture behind the frame (drag, the
sliders or the arrow keys; scroll to zoom): saving writes its `fit` and places
its SVG again at once, without tracing. Tick **Recolour this picture**, with a
note on what should change, to mark it for `--recolour`; the marks wait in
`tools/badge-review/marks.json` (git-ignored). **Done** updates the pictures'
hashes and stops the server. The `badge-review` skill starts the page and
then recolours, checks, builds and commits what was marked.

For each badge the script opens a fresh Gemini chat in Chrome, attaches the
reference, pastes the prompt and waits until Gemini has finished its answer:
it may draw a draft first and the real picture after, or write SVG code. While
Gemini shows its stop button or says it is creating the image, the script waits
on, up to an hour in all (`--max-wait`); otherwise it gives up when the chat
hasn't changed for 15 minutes (`--timeout`), each change starting that over. Every picture of the answer, at full size where it
can, goes into `~/.cache/rynkepoints/badge-art/raw/` as
`<id>-<time>-<n>.<ext>`, to be sorted later; the last image becomes the badge's
original in `originals/`. Every answer in the badge's chat counts, also one to
a message you type into it by hand while the script waits. An answer without an image counts as failed. It
skips badges that already have an original, so an interrupted run just
continues.

A badge with a `prompt` in `badges.json`, like `prompt-tour.txt`, uses that
file beside `prompt.txt` instead: for a series with a look of its own.

To go easy on Gemini it works strictly one badge at a time, in one tab:

- 3 to 8 seconds between the steps of a badge (open, attach, paste, send,
  download): `--step 3-8`;
- 90 to 180 seconds between badges, twice that after a failure: `--pause 90-180`;
- at most 10 badges per run, then it stops; run it again later: `--max 10`.

Each wait is a random point in its range. A full set of 121 badges takes 13 runs
of about half an hour each. Look at
each picture; to retry one, delete it or use `--force`.

- **Sign-in**: the first run opens Chrome with its own profile
  (`~/.cache/rynkepoints/gemini-profile`, outside the repo) and waits up to 10
  minutes for you to sign in to Google; later runs stay signed in. It needs
  Google Chrome installed (`--browser chromium` uses Playwright's Chromium,
  where Google may refuse the sign-in).
- **If Google refuses the sign-in** in the automated window, start Chrome
  yourself with a separate profile, sign in there once, and attach to it:

  ```bash
  google-chrome --remote-debugging-port=9222 \
    --user-data-dir="$HOME/.cache/rynkepoints/gemini-chrome"
  pnpm badge-art --cdp http://127.0.0.1:9222
  ```

- **If Gemini's page changed** and a step fails, the script saves a screenshot
  to the temp folder (`/tmp/rynkepoints-badge-art/<id>.png`) and continues with
  the next badge. The page selectors are in `SELECTORS` at the top of
  `scripts/badge-art.mjs`.
- **Usage limit**: when Gemini says the image limit is reached, the run stops;
  run it again later and it picks up where it stopped.
- **Busy**: when Gemini asks to be asked again later ("more images than
  usual"), the script rests 2 to 5 minutes and asks again in the same chat, up
  to 3 times (`--busy 120-300`, `--retries 3`); then that badge counts as
  failed and the run goes on.
- **Error**: when an answer ends without a picture on an error or a vague
  refusal ("I'm having a hard time fulfilling your request", "I encountered an
  error"), the script rests 10 to 15 minutes and asks again in the same chat,
  up to 3 times (`--again 600-900`, `--retries 3`): asked again too soon, it
  fails again.
- When the full-size download fails, the script keeps the preview image instead
  and says so; it is smaller but usually still traces well.

## Tracing

`pnpm badge-build` builds every badge whose `public/badges/<id>.svg` isn't
committed yet (or has uncommitted changes); a committed, unchanged SVG is
skipped, original and all. `pnpm badge-build distance-100` rebuilds the named
ones whether committed or not (a retake). Both keep the picture list
complete.

It writes the two placeholders (`public/badges/placeholder-{personal,team}.svg`),
then for each original:

1. snaps it to its colours in place, as `originals/<id>.png` (about 50 KB
   instead of 1 to 2 MB; snapping again changes nothing). Its colours are the
   coin's (cream, yellow, gold, fur, muzzle, light blue, sage, red, dark blue,
   ink: Rynke's always exact) plus up to five of the picture's own for what the
   coin has no colour for, like green grass or a grey road. Shades that only
   line the outlines, near-white shading and tiny specks don't get one. An
   original that is already snapped keeps the colours it has. The raw download
   stays on your machine in `~/.cache/rynkepoints/badge-art/raw/`;
2. traces it with the same tracer as the rider-state illustrations
   (`scripts/trace.mjs`): white paper removed, one potrace layer per colour; the
   removed paper lets the window's cream show through;
3. puts the picture into the frame (`scripts/badge-frame.mjs`) as
   `public/badges/<id>.svg`, without the milestone ribbon: the page draws the
   ribbon over the picture and writes the milestone onto it;
4. lists every badge with a picture in `src/badges/pictures.ts`, which the app
   reads to pick the picture or the placeholder.

A run without ids also removes badge SVGs whose original is gone. It needs
ImageMagick and potrace, like `pnpm illustrations`, and a second run without
changes changes no file. Commit the originals, `public/badges/` and
`src/badges/pictures.ts` together.

## A team's own pictures

A few shared pictures show Hamburg (`teamSpecificBadges` in
`teams/hamburg/team.ts`); every other team needs its own take of them (feature
026 FR-024). Its scenes are in its team folder, in
`teams/<team>/art/badges/badges.json`: the badge id and a
scene, using the shared prompt, reference and snippets. Their ids on the
command line are `<team>/<badge>`:

```bash
pnpm badge-art europe/running-100      # into teams/europe/art/badges/originals/
pnpm badge-build europe/running-100    # into public/teams/europe/badges/
```

The team's `art.badges` in `teams/<team>/team.ts` names each picture, e.g.
`"/teams/europe/badges/running-100.svg"`; until then it says `"placeholder"`
and the badge shows the neutral picture.

## Checking a picture

- Rynke looks like the reference (helmet with three vents, orange fur, light
  muzzle, no tail: [`../README.md`](../README.md#rynke-has-no-tail)); team
  pictures show several copies of him, none with a tail.
- No frame, ring or circle drawn around the scene; nothing important near the
  edge, as the window crops it round, and nothing at all in the bottom 15 %
  of the circle, where the milestone ribbon goes (spec FR-040b): the prompt
  asks for the bottom fifth of the canvas to stay empty, for some margin.
- Detailed enough to enjoy at full size (the badge opens large), with the main
  subject still clear; no text or numbers.
