# Spec backlog

Prompts for features that don't have a spec yet. Each file holds one prompt to
paste into `/speckit.specify` in a fresh session (on a fresh branch from
`develop`); then run the usual `/speckit.clarify`, `/speckit.plan`,
`/speckit.tasks` and `/speckit.implement`. Delete the prompt file in the same
branch once its spec exists.

This directory has no number prefix on purpose, so Spec Kit's feature numbering
ignores it.

## Open

- season data cleanup — [season-data-cleanup.md](season-data-cleanup.md);
  what happens to the past season's data at the rollover, after feature 021's
  season albums, done in a downtime window in late August or early September.
  Decide before the next rollover (1 September), for every team,
  Sponsoring-Rynke's season included.
- sticker album — [sticker-album.md](sticker-album.md); real round stickers
  for a paper season album, tied to selected badges, to get riders training in
  winter. Not a spec prompt yet: concept, estimates and the next step (album
  mock-ups from real Hamburg data).

Every earlier prompt here has its spec under `specs/` and was deleted with it.
