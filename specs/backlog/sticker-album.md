# Sticker album

An idea from the steering meeting (December 2026): riders who earn certain badges
also get a real round sticker for a paper album, to get riders who aren't training
this winter back on the bike. Badges in the app stay exactly as they are.

Mock-up (Claude Design canvas):
[Rynke sticker album mock-up](https://claude.ai/artifact/YAzWEBiXMxfBbiVHZFkdPi)

![Winter album page and a full A4 sticker sheet](sticker-album-mockup.png)

## Concept

- One album per season, one page per phase: Winter, Spring, Build-up, Tour de
  Paris.
- Each phase page has a ladder of five stickers: one easy starter, two middle, one
  hard, one surprise whose trigger stays secret. The Tour de Paris page has one
  sticker per tour day (8).
- Each sticker is tied to one badge and can be earned once per rider. The app marks
  which badges carry a sticker.
- Stickers are handed out in person at team meetings and rides.

## Estimates (Hamburg, 25 riders)

Round stickers, 2.5 cm (preferred) or 3 cm at most. A4 sheets of round labels are
sold ready-cut and blank, for printing at home or the office.

| Diameter | Stickers per A4 sheet | Winter (125 max) | Whole season (575 max) |
| --- | --- | --- | --- |
| 2.5 cm | 70 (7 × 10) | 2 sheets | 9 sheets |
| 3 cm | 48 (6 × 8) | 3 sheets | 12 sheets |

Winter = 5 stickers × 25 riders; season = 23 stickers (5 + 5 + 5 + 8) × 25 riders.
At 2.5 cm one sheet holds 14 of each winter design, so two sheets give 28 of each.

## Next step: album mock-ups from real Hamburg data

Prompt for a Claude Code session in this repo:

"Read `specs/backlog/sticker-album.md` and look at the mock-up. Using Hamburg's
real earned badges (read only; ask me before reading production), map the winter
badges to the five-step ladder and draw the winter album page for three or four
riders, showing which stickers each has earned. Keep everything with real rider
data out of the repo (it is public): write it to a git-ignored folder or a Claude
Design canvas only."

## Open questions

- Which badges map to starter, middle and hard? Hamburg already has winter badges
  per month at 1, 5 and 10 rides (`teams/hamburg/badge-names.de.ts`) and surprise
  badges such as "Winterschlaf beendet".
- What triggers the surprise sticker?
- Where to print, and what a batch costs.
- Who hands out stickers, and at which meetings.
- Do riders who join later still get an album and the earlier pages?
