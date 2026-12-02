# Data Model: After the Qualification Deadline

## Team settings (Wrangler vars, every team block)

| Var | Value | Meaning |
|---|---|---|
| `TOUR_START_DATE` | `YYYY-MM-DD` or `""` | The tour's first day |
| `TOUR_END_DATE` | `YYYY-MM-DD` or `""` | The tour's last day |
| `TOUR_START_TOWN` | 1–60 characters or `""` | Where the first stage starts |

All three empty: the team has no tour. Checks (research R7): all or none set; deadline <
`TOUR_START_DATE` ≤ `TOUR_END_DATE` ≤ season end; a team with a tour lists `tour_de_paris` in
`eventKinds`. Values: `hamburg` and `sandbox-hamburg` `"2027-07-03"`, `"2027-07-10"`,
`"Hamburg"`; `europe` and `sandbox-europe` `""` (research R7).

```ts
// src/rynke/tour.ts
interface Tour {
  first: string;      // YYYY-MM-DD
  last: string;       // YYYY-MM-DD
  startTown: string;
}
function tourOf(env): Tour | null;   // null when the three vars are empty
```

## D1: `team_events` (migration `0044_tour_stages.sql`, add-only)

```sql
ALTER TABLE team_events ADD COLUMN stage_town TEXT
  CHECK (stage_town IS NULL OR length(stage_town) BETWEEN 1 AND 60);
ALTER TABLE team_events ADD COLUMN stage_km INTEGER
  CHECK (stage_km IS NULL OR stage_km > 0);
```

Set only on tour days, only by an admin (`set-stage`). Both start `NULL`. Nothing else in the
schema changes; the release before ignores the columns.

**Tour day**: per date of the tour, the `tour_de_paris` event on that date with the lowest
`event_id` (research R8). The daily run creates a missing one and deletes, in the current season,
a `tour_de_paris` event that has no attendance and no participation report and is outside the
tour's dates or a second one on a tour date; it logs each delete. Every other `tour_de_paris` event keeps its records and badges (FR-024).

## Team-event changes (`src/rynke/team-event-change.ts`)

| Change | Who | What |
|---|---|---|
| `create-event` / `update-event` / `delete-event` | organiser | as today; refused with `tour_day` when it creates, moves, re-kinds or deletes a `tour_de_paris` event |
| `create-tour-day` `{ date }` | daily run | inserts a tour day; renumbers tour badges (feature 021 FR-012) |
| `delete-tour-day` `{ eventId }` | daily run | deletes an unrecorded `tour_de_paris` event outside the dates or doubling a tour day; renumbers |
| `set-stage` `{ eventId, town, km, by }` | admin | sets or clears town and km, and the change record; refused (`tour_day`) for an event that isn't a tour day; no re-evaluation |

`TeamEventRefused` gains the codes `tour_day` and `invalid_stage` (town empty or over 60
characters after trimming, km not a whole number above 0).

## Derived: Stage (`stagesOf`, not stored)

```ts
interface Stage {
  day: number;            // 1-based, by date within the tour
  date: string;
  eventId: number | null; // its tour day; null until the daily run made it
  name: string | null;    // null → "Etappe {day}" (catalog)
  km: number | null;
  attendedByViewer: boolean;
  done: boolean;          // date < today (Berlin)
  today: boolean;
}
interface TourView {
  phase: "before" | "during" | "after";
  stages: Stage[];
  totalKm: number | null; // null while any stage has no km (FR-018a)
  doneKm: number | null;
  startTown: string;
  shows: boolean;         // first − 7 days ≤ today ≤ season end, and today > deadline (FR-015)
}
function stagesOf(tour: Tour, tourDays: TourDayRow[], today: string, window: CountingWindow): TourView;
```

Name rule (FR-014c): `from` = nearest earlier stage's town, else `startTown`; town set →
`"{from} – {town}"`, or `"{town}"` when `town === from`; no town → `null`.

## Ride result reasons (`src/rynke/rides.ts`)

`REASON_CODES` gains `after_deadline` after `before_window`. For a ride on date `d`:

| `d` | reason |
|---|---|
| before season start, or after season end | `outside_window` |
| season start ≤ `d` < window start | `before_window` |
| window start ≤ `d` ≤ deadline | none (as today) |
| deadline < `d` ≤ season end | `after_deadline` |

`isSeasonOnly(reasons)`: exactly `["before_window"]` or `["after_deadline"]`. A season-only result
stores `counts = 0`, `distance_rynke = 0`, its real `elevation_dm` (feature 040). The JSON array is
stored in `ride_results.reasons`; no migration.

## Counting window (`src/rynke/rules.ts`)

`CountingWindow` is unchanged. New helper:

```ts
function lastBadgeDay(window: CountingWindow): string; // min(window.today ?? seasonEnd, seasonEnd)
```

`inBadgeSeason` reads it instead of `deadline`. `inCountingWindow`, `eventInWindow` and every Rynke
reader keep the deadline.

## Phrases (`src/content/types.ts`)

`PhraseSet` gains `tour: readonly string[]` (Hamburg ≥ 4, common set `[]`).

## Rider view (`src/http/rider-view.ts`)

Ride `status` gains `"no-longer"` (only reason `after_deadline`). The You page's status box state
gains `ended: { reached: boolean | null; seasonEnd: string }` (`null`: no kept result).
