---
name: "badge-review"
description: "Open the badge review page, where the user moves each badge's picture inside its frame and marks pictures for recolouring with a note, then carry out what they marked: recolour with Gemini, check every picture, build, update the snapshots and commit. Use when the user asks to review, place, move, fit or recolour badges, or to open the badge review page."
argument-hint: "(nothing)"
metadata:
  source: "project-authored for RynkePoints"
user-invocable: true
disable-model-invocation: false
---

The user decides badge by badge; this skill carries out exactly what they marked
and nothing else. Never pick more pictures to recolour yourself, and never send a
picture to Gemini that the user did not mark.

The page is `tools/badge-review/` (art/badges/README.md, "The review page"). It
shows every team's badges as the app does, ribbon and milestone included, read
live from the app's catalog. A move is saved at once: the badge's `fit` in
`art/badges/badges.json` (a shared picture) or `teams/<team>/art/badges/badges.json`
(a team's own take, id `<team>/<badge>`) changes and its SVG is placed again,
without tracing. Recolour marks with their notes wait in
`tools/badge-review/marks.json` (git-ignored, never committed):
`{ "recolour": { "<id>": "<note>" }, "done": "<time>" }`.

## 1. Branch

Check the branch right before starting and again before each commit; the checkout
may change underneath. On `develop` or `main`, cut a branch first:
`git switch --no-track -c art/badge-review-<yyyy-mm-dd> origin/develop`. On an art
branch with work in progress, stay on it.

If `marks.json` already holds marks from an earlier round, say so: the page shows
them, and the user may keep, change or clear them.

## 2. Open the page and wait

Start the server in the background (the Bash tool's `run_in_background`), so you
are told when it stops; it stops when the user clicks **Done**:

```bash
pnpm badge-review        # http://localhost:8793
```

Give the user the address and what they can do there: drag a picture (or use the
sliders or arrow keys) to move it, scroll to zoom, tick **Recolour this picture**
with an optional note, **Save** or **Save, next**, and **Done** at the end. Then
wait. Don't poll the page or the file, and don't look at the user's browser.

If the user says they are finished but the server still runs, ask them to click
**Done**; it also updates the pictures' hashes (`src/http/art-versions.ts`).

## 3. Read what they did

- Moves: `git diff -- art/badges/badges.json teams/*/art/badges/badges.json`
  shows every changed `fit`. They are already in the SVGs; nothing more to do
  for them.
- Recolours: the ids in `marks.json`'s `recolour`, each with the user's note.

## 4. Recolour each marked picture

1. **Look first.** View the current original (`art/badges/originals/<id>.png`,
   or the team's `teams/<team>/art/badges/originals/`) and
   `git log --oneline -- <that file>`. If it was recoloured recently, tell the user
   in your report; the mark stands, so do it anyway.
2. **Recolour or edit?** A note that asks only for colours gets a `recolour`
   text. A note that asks for a change to the drawing (a bigger figure, scenery
   added or taken away, a part redrawn, a shape that doesn't fill the window)
   gets an `edit` text instead, with that change and any colours the note asks
   for, so the picture goes to Gemini once; run it with `--edit` in place of
   `--recolour`. When a note could mean two things, ask the user before sending.
   Write the badge's `recolour` text in its badges.json from the note: name the
   things as they are drawn in this picture and give each its colour, with hex
   codes where it helps. Without a note: natural colours for whatever is drawn in
   gold or cream as a stand-in (cake, presents, wood, leaves, stone, roads),
   coins, trophies and medals stay gold. A background is welcome where it
   belongs to the scene (the sky over a road, a café's wall, a night sky), in the
   colour that thing really has; never pick a background colour just to make the
   picture more colourful, and never pick a stronger colour than the scene wants
   just so the build keeps it. Where nothing belongs there, it stays white.
3. **Run Gemini**, one run at a time (badge-art runs: stop only your own run, by
   its PID, and check with `pgrep -af badge-art` that just one runs; handle browser
   popups yourself). Pass the ids through bash, which splits words (zsh does not):

   ```bash
   bash -c 'pnpm badge-art --recolour distance-1000 europe/running-100'
   ```

   It does 10 badges per run at most; run it again for the rest. A timeout or
   "Gemini ist nicht erreichbar" fails one badge: retry it once. A closed browser
   stops the run; start it again for the rest.
4. **Check every new picture** beside the old one before building: the drawing
   unchanged (after an edit: only the asked change, the face and pose kept), the colours the note asked for, the background still white unless
   asked, Rynke without a tail (any team, any picture), nothing drawn into the
   bottom strip the ribbon covers. If one is wrong, put the old one back with
   `git checkout -- <file>`, sharpen the `recolour` text and try once more, or
   report it to the user.
5. **Build** the pictures, then look at each finished SVG
   (`rsvg-convert -w 300 public/badges/<id>.svg -o <scratch>.png`): tracing keeps
   only a few colours, and a pale one can vanish into the paper or turn into
   another palette colour. If the build drops or changes a colour that belongs
   to the scene, that is the build's fault: tell the user, don't recolour
   around it.

   ```bash
   bash -c 'pnpm badge-build distance-1000 europe/running-100'
   ```

   Never run `pnpm badge-build` without ids for this: it would trace every
   uncommitted picture again.
6. Take each handled id out of `marks.json`, and delete `done`; delete the file
   when nothing is left.

## 5. Snapshots and checks

The pictures' hashes change the pages. Update both snapshot files by running the
whole files with `-u`, never `-t`, then read the `.snap` diff: only picture
addresses (`?v=…`) may change.

```bash
pnpm exec vitest run test/teams/pages-snapshot.test.ts test/teams/season-snapshot.test.ts -u
pnpm exec vitest run test/unit/badge-frame.test.ts test/unit/badge-prompts.test.ts
pnpm typecheck
pnpm exec biome check <changed files>
```

Run only these files, never the whole suite: CI runs the rest.

## 6. Commit

Check the branch. Commit in Conventional Commits, each message ending with the
attribution line:

- `fix(art): move badge pictures in their frame` (badges.json fits and the SVGs);
- `fix(art): recolour <what>` (originals, badges.json `recolour` texts, SVGs,
  `src/http/art-versions.ts`);
- `test(art): update the snapshots for the new picture versions`.

Never commit `tools/badge-review/marks.json`. Don't push or open a pull request
unless the user asks.

## 7. Report

In plain words: which pictures moved, which were recoloured and how they look
now, which failed and why, and what is left in `marks.json`.
