# Prompt: sticker album mock-ups from real Hamburg data

Paste this into a Claude Code session on the branch `docs/sticker-album-idea`.
Delete this file before the branch is merged.

---

We want to try a physical incentive for Team Rynkeby Hamburg: riders who earn
certain badges also get a real round sticker (2.5 cm, 3 cm at most) for a paper
album, so riders who aren't training this winter start again. Badges in the app
stay exactly as they are. The concept, the estimates and the open questions are in
`specs/backlog/sticker-album.md`. A first mock-up is in
`specs/backlog/sticker-album-mockup.png`: a winter album page with a five-step
ladder and a full A4 sheet of 70 stickers.

Your job: show what the winter album page would look like for real Hamburg riders,
and how many stickers we would really need.

1. Read `CLAUDE.md`, `.specify/memory/constitution.md` and
   `specs/backlog/sticker-album.md`, and look at the mock-up. Then find out how
   earned badges are stored (migrations, `src/`), which winter and surprise badges
   Hamburg has (`teams/hamburg/badge-names.de.ts`, `src/content/hints/`), and how
   the season album (feature 021, `album/`) renders its print-ready A4 pages. Reuse
   its layout, fonts and print stylesheet where that fits instead of starting
   from scratch.

2. Propose a mapping of Hamburg's badges to the winter ladder: one starter, two
   middle, one hard, one surprise. Hamburg has winter badges per month at 1, 5 and
   10 rides and surprise badges such as "Winterschlaf beendet". Keep in mind each
   sticker can be earned only once per rider, and that I don't want one sticker
   per month. Show me the mapping and wait for my OK before you build anything.

3. Build the winter album page first against fake mode only (synthetic sample
   riders, `pnpm season:album --local` or `pnpm dev`). One A4 page per rider:
   title "Winter", the five sticker spots, earned stickers shown filled, the rest
   as empty "hier kleben" spots, and a line saying how many of the five the rider
   has. Rider-facing text is German and addresses the rider as "du". Use simple
   placeholder icons on the stickers; the Rynke art comes later. No 🦧 emoji.
   Also render one A4 sticker sheet at 25 mm (7 × 10 = 70 stickers). Show me the
   result before step 4.

4. Only after I say so: run the same against Hamburg's real data, read only. Ask
   me first how to read production (I may run the command myself); never write
   to production and never call Strava. Make pages for three or four riders I
   name, plus aggregate counts: how many riders have earned each mapped sticker
   so far, and how many 2.5 cm and 3 cm sheets that means.

5. Real rider data never goes into the repo, which is public: not in commits, not
   in fixtures, not in screenshots. Write those pages to a git-ignored folder
   (like `season-albums/`) and tell me where they are. Aggregate counts without
   names are fine to add to `specs/backlog/sticker-album.md`.

6. Anything reusable without personal data (a script, a template) may be
   committed on this branch with Conventional Commit messages. Don't touch `src/`
   for this, don't push without asking me, and never merge.

Keep questions to me short and few. When you're done, tell me what you built,
where the pages are, and the real sticker numbers.
