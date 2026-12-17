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

## Sticker mapping (Hamburg, agreed December 2026)

No new badges. A sticker is earned by any one of its badges, once per rider. The
long-ride stickers are the exception: they need one ride of that length from the
1st of their month on (a March sticker can still be earned in April), so a long
ride in September doesn't count for them. Every sticker carries the picture of
one of its badges. The album is A5 landscape, with both sides of the coin on
the cover; the sticker sheets are A4.
`scripts/sticker-album.mjs` draws the
albums and counts the stickers.

| Page | Starter | Middle | Middle | Hard | Surprise |
| --- | --- | --- | --- | --- | --- |
| Winter | Los geht's: any month's 1-day winter badge | Dranbleiben: any 5-day winter badge | Winterschlaf beendet (the badge's bear art) | Legende: any 10-day winter badge | Christmas Eve, Christmas, New Year or Festive 500 |
| Frühling | Mit Proviant: a 50 km ride from February | Hundert am Stück: a 100 km ride from March | Stammplatz: 10 team events | Satteltag: a 150 km ride from April | Easter or Pi Day |
| Aufbau | Gut im Saft: 250 Rynke | Von früh bis spät: 200 km ride badge | Dauerbrenner: 300 Rynke | Durch die Nacht: 250 km ride badge | Solstice or Tour de Rynke |
| Tour de Paris | one sticker per tour day badge (8) | | | | |

## Open questions

- What triggers the surprise sticker?
- Where to print, and what a batch costs.
- Who hands out stickers, and at which meetings.
- Do riders who join later still get an album and the earlier pages?
