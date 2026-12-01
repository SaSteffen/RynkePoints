# Research: After the Qualification Deadline

The feature mirrors feature 040 ("season and qualification window"): what it did for the days
before the window opens, this does for the days after the deadline. Every decision below reuses
one of 040's seams where one exists.

## R1. A post-deadline ride is a reason, not a column

**Decision**: A new reason code `after_deadline` for a ride dated after the deadline and on or
before the season end. `outside_window` keeps covering before the season start and after the
season end. A ride whose only reason is `after_deadline` is a **post-deadline ride**, as a ride
whose only reason is `before_window` is a pre-window ride.

`isPreWindow` becomes `isSeasonOnly(reasons)`: exactly `["before_window"]` or
`["after_deadline"]`. Everything 040 does for a pre-window ride then holds for both:

- overlap resolution in `evaluateRides` runs over rides with no reason or a season-only reason;
- the result keeps `counts = 0`, `distance_rynke = 0` and stores its real `elevation_dm`;
- a ride failing another rule lists `after_deadline` with its other reasons and is a plain
  not-counting ride (FR-003).

`REASON_CODES` gets `after_deadline` right after `before_window`.

**Rationale**: `ride_results.reasons` is JSON without a constraint, so no migration (040 R3). No
stored result changes: no team has passed a deadline yet (both 30 June 2027), so no stored ride is
dated after one. No rules version or fingerprint changes, for the same reason 040 gave.

**Alternatives**: a `for_badges` column (migration and backfill); keeping `outside_window` and
deciding from the date at every reader (the date test would be repeated in SQL and TypeScript).

## R2. Season-only rides feed badges and every ride figure

**Decision**: `SEASON_RIDE` in `src/db/badges.ts` becomes
`(r.counts = 1 OR r.reasons IN ('["before_window"]', '["after_deadline"]'))`. It already feeds the
badge queries, the organisers' progress graphs and the ride figures (`rider-summaries.ts`), so
post-deadline rides count everywhere km, rides and elevation are shown (spec clarification, FR-001).
The re-evaluation's `preWindow` flag on summary rides (`reevaluate.ts`, `summary.ts`) becomes
`seasonOnly`, so the Team page's km chart and km ranking read them as they read pre-window rides.
Every Rynke sum keeps reading `counts = 1`.

**Rationale**: one SQL fragment and one flag already carry the pre-window rule to every reader; a
test pins the exact JSON of both reason arrays (040 R4).

## R3. Badges count to the season end, Rynke to the deadline

**Decision**: Badges stop reading the deadline as their last day. In `src/rynke/rules.ts`:

- `lastBadgeDay(window)`: `window.today` when set and before the season end, else the season end.
- `inBadgeSeason(date, window)`: season start ≤ date ≤ `lastBadgeDay(window)`.

`badgeWindow(window, today)` keeps clamping `deadline` to `today` (so Rynke-based series still end
at the deadline or today, whichever is first) and always sets `today`. `notAfter` in
`badges/evaluate.ts` splits in two: rides, runs and swims are cut at `lastBadgeDay`, corrections at
the deadline. The Training Rynke series and the team Training Rynke badge keep reading
`inCountingWindow` (deadline), so they don't move (FR-005). Every `window.deadline` bound in the
badge queries of `db/badges.ts`, in `summary.ts`'s badge figures, in `ride-figures.ts` and in
`badges/hints.ts` moves to `lastBadgeDay`/the season end. Team events other than tour days keep
`eventInWindow` (window only).

**Rationale**: one helper names the badge end, as `seasonEnd` names the season end; `tsc` doesn't
help here (no rename), so the list above is the audit, and `test/unit/badge-season.test.ts` covers
each bound with a ride on 2 July.

**Alternatives**: setting `deadline` to the season end in `badgeWindow` (then Training Rynke
badges would count corrections dated after the deadline and every Rynke reader of that window
would have to re-clamp).

## R4. Ride status and reason text

**Decision**: The rider view gains a fifth ride status, `no-longer`, for a result whose only reason
is `after_deadline`: the orange chip of `not-yet` (`.ride-no-longer` shares `.ride-not-yet`'s
colours), text `rynke.ride.noLonger` ("zählt nicht mehr"), "–" for Training Rynke and counted
elevation, and the open "Warum?" box. Its reason text is the new `rynke.reason.afterDeadlineBadges`
("Die Qualifikation endete am {date}. Für Badges zählt die Fahrt weiter."). A ride with other
reasons keeps today's `rynke.reason.outside_window.afterDeadline` line ("Nach dem Stichtag am
{date}.") beside them, since it earns no badge either. The view's existing display code `after_deadline`
(today built from `outside_window` and the date) is now built from the new reason code.

## R5. One "quiet" state for the Team page

**Decision**: `renderTeam`'s `beforeWindow: boolean` becomes
`quiet: { kind: "before" | "after"; date: string } | null`: `before` with the window start before
it opens, `after` with the deadline after it, `null` in between. Everything that reads
`beforeWindow` today reads `quiet !== null`; the texts pick by `kind`:

| Part | before (today) | after (new) |
|---|---|---|
| team total line | `team.total.beforeWindow` | `team.total.afterDeadline` ("Stand vom Stichtag, {date}") |
| note under faded parts | `team.beforeWindow` | `team.afterDeadline` |
| weekly chart | km from season start to today | km from season start to today (`lastDay(today, seasonEnd)`, not the deadline) |
| ranking default | km | km |

The Team view (Team Rynke) gets the same faded wrapper (FR-011); before the window it already has
no figures, so wrapping it in both states is one branch. The faded wrapper
(`renderBeforeWindow`) is renamed `renderQuiet` and takes the note.

## R6. The You page after the deadline

**Decision**: The status box (`rider-sections.ts`, the countdown of feature "deadline countdown")
gets a third state beside "not started" and the countdown: once `today > deadline`, it shows
`rynke.deadline.ended` (date), then `rynke.deadline.reached` or `rynke.deadline.notReached` from the
rider's kept result, then `rynke.deadline.badgesUntil` (season end). No countdown, plan sentence,
"Dir fehlen noch" or pace verdict. The kept result is the `deadline_results` row (feature "team
leaderboard" FR-036), read by athlete with one new statement; no row (connected after the deadline,
or the daily run hasn't recorded yet) means no goal sentence (FR-008). The gauges' heading becomes
`rynke.gauges.atDeadline`; the season chart already ends on the deadline (`progress-view.ts`).

**Rationale**: no new record (spec Assumptions). The only gap is the first hours of 1 July before
the 03:17 run records the results; the box then simply leaves the goal sentence out.

## R7. Where the tour lives

**Decision**: Three new Wrangler vars in every team block, next to the season dates:
`TOUR_START_DATE`, `TOUR_END_DATE` (`YYYY-MM-DD`) and `TOUR_START_TOWN`; all three `""` means the
team has no tour. `config.ts` reads them into `tourOf(env): Tour | null`. Hamburg's block and
`sandbox-hamburg` get Hamburg's tour, `"2027-07-03"`, `"2027-07-10"`, `"Hamburg"`; Europe's blocks
get `""`. Fake mode, the e2e server and the tests run on the `hamburg` block, so they get the same
tour with no override (R12).

The team settings check (`scripts/team-check.mjs`) gets `tourProblems(vars, team)`: all three set or
all three empty; dates real days; first day after the deadline, last day on or before the season
end, last not before first; a start town of 1 to 60 characters; and a team with a tour must list
`tour_de_paris` in `eventKinds` (FR-014, FR-014d).

**Rationale**: the tour changes every season like the season dates, and is checked against them;
040 R1 put the window start beside the deadline for the same reason. A var is team data
(feature 026 contracts/team-data.md), so turning the tour on for Europe or a later team is a
change to its block only (FR-014d).

**Alternatives**: a `tour` field in `teams/<id>/team.ts` (splits one season's dates over two
places); JSON in one var (the check and `worker-configuration.d.ts` can't see its parts).

## R8. Tour days exist by themselves

**Decision**: A pure function `tourDayPlan(tour, events)` (`src/rynke/tour.ts`) lists, for the
current season's `tour_de_paris` events, the dates of the tour that have none (to create) and the
events with no attendance and no participation report that are outside the tour's dates or are a
second event on a tour date (to delete). The step logs every event it deletes. The
daily scheduled run (`scheduled.ts`, 03:17) applies it through two new change kinds of
`applyTeamEventChange`, `create-tour-day` and `delete-tour-day`, so the tour badges are renumbered
as for any tour-day change (feature 021 FR-012). Fake mode and tests call the same step directly.

The **tour day** of a date is the `tour_de_paris` event on it with the lowest `event_id`. Events
saved before this feature keep their records (FR-024): one on a tour date is that date's tour day;
one on another date, or a second one on a tour date, with records stays and earns its badges but
isn't on the card.

**Rationale**: attendance needs a row to point at, so tour days are rows, not derived. The daily
run already owns season housekeeping (deadline results, pruning); a release that sets the tour gets
its days by the next morning, weeks before the card shows. Writing on page views was rejected: GET
requests stay read-only.

**Alternatives**: a unique index on (`kind`, `event_date`) (fails on existing duplicates in
production, and can't express "lowest id"); creating the days in a migration (dates are per team
and change with a var).

## R9. Organisers can't create, move or delete tour days

**Decision**: The domain refuses it, so no route can bypass it. In
`applyTeamEventChange`: `create-event` with kind `tour_de_paris` → `TeamEventRefused("tour_day")`;
`update-event` of a `tour_de_paris` event, or to that kind, → `tour_day`; `delete-event` of a
`tour_de_paris` event → `tour_day`. Only `create-tour-day` and `delete-tour-day` (R8) change them.
The organiser pages offer `tour_de_paris` in no kind select, and a tour day's page shows its date
and kind as text with no delete (contracts/tour-day-page.md).

## R10. Stage town and km on the tour day

**Decision**: Migration `0044_tour_stages.sql` adds two nullable columns to `team_events`:
`stage_town TEXT` (1–60 characters) and `stage_km INTEGER` (> 0). A new change kind `set-stage`
(`eventId`, `town | null`, `km | null`, `by`) updates them and the change record; it is refused
for an event that isn't a tour day. It moves no Rynke and no badge, so it re-evaluates no one.
The route `POST /organiser/events/{id}/stage` checks `requireOrganiserPost` plus
`rider.administrator` (FR-014b).

**Rationale**: add-only, so the release before keeps working (CLAUDE.md migration rule). The stage
belongs to the tour day (spec: "a stage is what a tour day rides"), so it is stored on it; the
name isn't stored (R11).

## R11. Stages are derived

**Decision**: `stagesOf(tour, tourDays, today)` in `src/rynke/tour.ts`, pure, gives the card and
every list what they show: per tour date its day number, date, name, km (or `null`), done
(`date < today`, Berlin), today (`date === today`); plus the phase (`before`, `during`, `after`),
total km and km done when every day has km, else `null` (FR-018a).

Names (FR-014c): `from` is the nearest earlier day with a town, else the start town; a day with a
town is `"{from} – {town}"`, or `"{town}"` when it equals `from` (a city tour); a day without a town
is `stage.unnamed` ("Etappe {n}", catalog text). The last day's end is the Velodrom: the card's
road ends at `tour.velodrom` (catalog), whatever the last town is.

The organiser list, the Termine page and the album show a tour day's derived name instead of its
`name` column; the column stays for other events and for old rows.

## R12. Sample tour in fake mode

**Decision**: The sample tour is Hamburg's real tour, 3–10 July 2027, from Hamburg (the samples'
tour events move one day earlier, from 4–11 July). Sample towns: Bremen, Osnabrück, Arnheim, Antwerpen, Lille, Compiègne, Paris, Paris (day 8
a 40 km city tour), with example km summing to the spec's shape. `teams/hamburg/samples.ts` keeps its
attendees per day and sets `stageTown`/`stageKm` instead of `name`; the dev seed runs R8's step
first, then fills them. Hamburg's pages snapshot changes only where the tour days' names show
(organiser list, Termine): it is updated by running the whole file with `-u` and its diff checked.

## R13. Quotes after the deadline and in tour week

**Decision**: `PhraseSet` gains `tour: readonly string[]`; Hamburg's set gets at least four (the
canvas's examples), the common English set `[]`. `pickQuote` takes the phase: during tour week and
with a non-empty `tour` list it picks only from it; otherwise, after the deadline it picks from the
on-track lists (no "push" quote says a rider is behind once qualifying is over; SC-003 allows the
on-track set's general encouragement); otherwise
as today. `quote_seen` works on the tour list as on any list.

## R14. Notifications

**Decision**: No change. The app's notices are Rynke rises and new badges (feature 013 R17); after
the deadline no Rynke rise exists, and badge notices keep going (spec Edge Cases). A test pins
that a post-deadline ride notifies only a new badge.

## R15. Privacy and consent

**Decision**: No consent revision. Post-deadline rides are data already read, shown in the same
places as rides before the deadline; the card shows no other rider's data; the viewer's own line
is shown only to them. Stage towns and km are team data, not rider data.

## R16. Europe and later teams

**Decision**: Nothing names a team. Europe's block sets the three tour vars to `""`. A test gives
Europe's env a tour and checks tour days, card (English) and admin fields appear (US5 scenario 8).
