# Quickstart: Orga Rider Name Links to Strava

## Tests (test-first)

Run only the affected files (never the full suite locally):

```bash
pnpm vitest run test/integration/organiser-overview.test.ts test/unit/overview.test.ts test/unit/catalogs.test.ts test/unit/messages.test.ts test/integration/tour.test.ts
pnpm vitest run test/teams/pages-snapshot.test.ts -u   # whole file; check the .snap diff
pnpm lint && pnpm typecheck
```

Expected: the overview tests fail before the change (the name still leads to the
corrections page, no pencil), pass after.

## Look at it

```bash
pnpm dev:hamburg   # http://localhost:8789
```

Sign in as Olga Organiser from `/_dev/`, open Orga › Rider.

1. **Desktop (1280 px), figures view**: each name has a small arrow; hovering
   shows "Auf Strava ansehen"; clicking opens `strava.com/athletes/<id>` in a new
   tab. The Korrekturen column shows the coins and a pencil together under the
   heading; the pencil's hint is "Rynke korrigieren"; it opens "Korrekturen für
   <Name>" in the same tab.
2. **Percent view**: the same.
3. **Phone (390 px)**: open a row; the name in it links to Strava as above; the
   body ends with an outlined "Rynke korrigieren" button that opens the
   corrections page.
4. **Duplicate first names**: no separate "Auf Strava ansehen" link beside the
   name; the open-requests box and the progress graphs' legend still show theirs.
5. **Keyboard**: Tab reaches the name and the pencil in each row, with a visible
   focus ring.
6. **Europe** (`pnpm dev:europe`, Oskar Organiser): the same, in English, and the
   pencil sits beside the Training coin alone when the team has no Team Rynke.

Compare with the design draft:
https://claude.ai/artifact/9GtM44cNqsPGbMrgUNb3fB
