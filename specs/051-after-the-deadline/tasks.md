# Tasks: After the Qualification Deadline

**Input**: Design documents from `/specs/051-after-the-deadline/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ (team-config,
tour-day-page, team-page, rider-view), quickstart.md

**Tests**: Included. The constitution requires test-first (Principle V): each test task is written
and seen failing before its implementation task. Run only the files a task names
(`pnpm vitest run <file>`); CI runs the full suites.

**Organization**: by user story. US1–US3 (P1) are the after-deadline state, US4–US5 (P2) the tour,
US6 (P3) the tour quotes. Design drafts: Road to Paris card
https://claude.ai/artifact/JX89iuuXM1hEJP91Ye813X, tour day page
https://claude.ai/artifact/2FdAfN4Z3kGCktfag8SzSc (read before the UI tasks; their dates are old
examples, the tour is 3–10 July 2027).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1–US6 from spec.md

---

## Phase 1: Setup

- [ ] T001 Rebase `051-after-the-deadline` onto `origin/develop` (no push) and run `pnpm vitest run test/teams/pages-snapshot.test.ts test/unit/rides-window.test.ts test/integration/team-before-window.test.ts`; all must pass untouched before any change (FR-029 guard)

---

## Phase 2: Foundational (blocks US4, US5, US6)

**Purpose**: the tour as team settings, the stage columns and the pure tour module.

- [ ] T002 Add `TOUR_START_DATE`, `TOUR_END_DATE`, `TOUR_START_TOWN` beside the season dates in all four team blocks of `wrangler.jsonc`, with the comment from contracts/team-config.md: `hamburg` and `sandbox-hamburg` `"2027-07-03"`, `"2027-07-10"`, `"Hamburg"`; `europe` and `sandbox-europe` `""`, `""`, `""`; run `pnpm types` to regenerate `worker-configuration.d.ts`
- [ ] T003 Add the three vars to the `Settings` keys in `src/config.ts`, to the album's env pick in `album/routes.ts`, and pass them through in `scripts/season-album.mjs` as it does `SEASON_START_DATE`
- [ ] T004 [P] Write failing tests in `test/unit/team-check-tour.test.ts` for `tourProblems(vars, team)` in `scripts/team-check.mjs`, one per line of contracts/team-config.md: some set some empty → `TOUR_*: set all three or none`; a non-date; first day ≤ `QUALIFICATION_DEADLINE`; last day after the season end (31 August); last before first; start town empty or over 60 characters → `TOUR_START_TOWN: 1 to 60 characters`; a tour with `eventKinds` lacking `tour_de_paris` → `team <id>: eventKinds: a tour, but no Tour de Paris`; all three `""` → no problem; the four real blocks pass
- [ ] T005 Implement `tourProblems` in `scripts/team-check.mjs` beside `seasonDateProblems` and call it for every block until T004 passes and `node scripts/team-check.mjs` passes (FR-014, FR-014d)
- [ ] T006 [P] Create `migrations/0044_tour_stages.sql`, add-only: `ALTER TABLE team_events ADD COLUMN stage_town TEXT CHECK (stage_town IS NULL OR length(stage_town) BETWEEN 1 AND 60);` and `ALTER TABLE team_events ADD COLUMN stage_km INTEGER CHECK (stage_km IS NULL OR stage_km > 0);` (research R10)
- [ ] T007 [P] Write failing tests in `test/unit/tour-stages.test.ts` for `src/rynke/tour.ts`: `tourOf(env)` returns `{ first, last, startTown }` and `null` when all three vars are `""`; `stagesOf(tour, tourDays, today, window)` gives one stage per date (day 1-based), `eventId` of the date's tour day (lowest `event_id`, `null` when missing); names per FR-014c: day 1 `"Hamburg – Bremen"`, a later day from the nearest earlier town, a day whose town equals its `from` named by the town alone (`"Paris"`), no town → `name: null`; `done` is `date < today`, `today` is `date === today` (Berlin dates); phase `before`/`during`/`after`; `totalKm`/`doneKm` `null` while any stage has `km: null` (FR-018a); `shows` true from first − 7 days but not on or before the deadline, until the season end: tour 3–10 July → 30 June no, 1 July yes, 31 Aug yes, 1 Sep no; tour from 20 July → 12 July no, 13 July yes; `attendedByViewer` from the viewer's attendance
- [ ] T008 Implement `src/rynke/tour.ts` (`Tour`, `tourOf`, `Stage`, `TourView`, `stagesOf` as in data-model.md), pure, no DB, until T007 passes
- [ ] T009 In `src/db/team-events.ts`, read `stage_town` and `stage_km` with every team event row and add `tourDaysOf(db, tour, viewer?)`: the season's `tour_de_paris` events on the tour's dates (lowest `event_id` per date) with town, km and whether `viewer` is recorded at each

**Checkpoint**: `node scripts/team-check.mjs` passes with Hamburg's tour; the stages derive from rows.

---

## Phase 3: User Story 1 – Rides after the deadline keep earning badges (P1) 🎯 MVP

**Goal**: a ride after the deadline earns no Rynke but every badge it meets, and counts in every km, ride and elevation figure (FR-001–FR-006).

**Independent test**: a 50 km ride on 2 July 2027 is listed as not counting for qualification, earns the distance badge dated 2 July, and Training Rynke and its badges don't move.

- [ ] T010 [P] [US1] Extend `test/unit/rides-window.test.ts` (failing): `evaluateRides` gives a ride on 1 July 2027 exactly `["after_deadline"]`, `counts = 0`, `distance_rynke = 0`, real `elevation_dm`; on 30 June no reason; on 31 August `after_deadline`; on 1 September `outside_window`; a too-short ride on 2 July gets its own reason plus `after_deadline`; `isSeasonOnly` is true for exactly `["before_window"]` and `["after_deadline"]`; overlap resolution treats a post-deadline ride as it does a pre-window one; pin the stored JSON of both arrays
- [ ] T011 [US1] In `src/rynke/rides.ts`, add `after_deadline` to `REASON_CODES` right after `before_window`, give it to rides with deadline < date ≤ season end (`outside_window` stays for before the season start and after the season end), and rename `isPreWindow` to `isSeasonOnly` covering both arrays, updating every caller, until T010 passes (research R1)
- [ ] T012 [P] [US1] Write failing tests in `test/unit/badge-season.test.ts`: `lastBadgeDay(window)` is `min(window.today ?? seasonEnd, seasonEnd)`; `inBadgeSeason` accepts 2 July and 31 August 2027 and refuses 1 September; `inCountingWindow` still refuses 1 July
- [ ] T013 [US1] Add `lastBadgeDay` to `src/rynke/rules.ts` and switch `inBadgeSeason` to it; keep `badgeWindow` clamping `deadline` to `today` and always setting `today` (research R3), until T012 passes
- [ ] T014 [US1] In `src/db/badges.ts`, change `SEASON_RIDE` to `(r.counts = 1 OR r.reasons IN ('["before_window"]', '["after_deadline"]'))` and move every `window.deadline` bound of a ride, run or swim badge query to `lastBadgeDay`; keep the Training Rynke queries on the deadline (FR-004, FR-005)
- [ ] T015 [US1] In `src/badges/evaluate.ts`, split `notAfter`: rides, runs and swims cut at `lastBadgeDay`, corrections at the deadline; in `src/badges/team.ts` and `src/badges/hints.ts`, move ride/run/swim bounds to `lastBadgeDay`, leaving the Training Rynke series and team Training Rynke badge on `inCountingWindow`
- [ ] T016 [US1] Rename the `preWindow` flag to `seasonOnly` in `src/rynke/reevaluate.ts` and `src/rynke/summary.ts` (set from `isSeasonOnly`), move `summary.ts`'s badge-figure bounds to `lastBadgeDay`, and make `src/rynke/ride-figures.ts` count to today (capped at the season end) instead of the deadline
- [ ] T017 [US1] Check `src/db/organiser-graphs.ts` and `src/db/rider-summaries.ts` read `SEASON_RIDE` and no deadline bound for ride figures; move any such bound to the season end
- [ ] T018 [US1] Write `test/integration/after-deadline.test.ts` (ride part): a 50 km ride on 2 July 2027 earns the distance badge dated 2 July; the rider's Training Rynke and Training Rynke badges are unchanged; a ride on the deadline day earns Rynke as today; a ride on 1 September 2027 belongs to the next season; the You page ride figures and the organiser ride figures include the 2 July ride; the ride's re-evaluation sends a new-badge notice and nothing else (research R14); make it pass with fixes in the files of T014–T017
- [ ] T019 [US1] Run `pnpm vitest run test/unit/rides-window.test.ts test/unit/badge-season.test.ts test/integration/after-deadline.test.ts test/integration/team-before-window.test.ts test/integration/badges-scheduled.test.ts`

**Checkpoint**: post-deadline rides feed badges and figures; nothing before the deadline changed.

---

## Phase 4: User Story 2 – Riders see that the training phase is over (P1)

**Goal**: the You page's rides and status box say qualification ended, with no "behind" talk (FR-002, FR-003, FR-007–FR-009).

**Independent test**: on 1 July 2027, a rider who reached their goal, one who didn't and one with no kept result each see the right status box; a post-deadline ride shows the orange "zählt nicht mehr" chip.

- [ ] T020 [P] [US2] Add the keys of contracts/rider-view.md to all ten catalogs `src/i18n/messages/{de,en,da,fi,fr,is,lt,nb,nl,sv}.ts`, German first: `rynke.ride.noLonger` ("zählt nicht mehr"), `rynke.reason.afterDeadlineBadges` ("Die Qualifikation endete am {date}. Für Badges zählt die Fahrt weiter."), `rynke.deadline.ended` ("Die Qualifikation endete am {date}."), `rynke.deadline.reached`, `rynke.deadline.notReached`, `rynke.deadline.badgesUntil` ("Deine Fahrten sammeln bis zum {date} weiter Badges."), `rynke.gauges.atDeadline` ("Stand vom Stichtag"); follow the German gender wording rules
- [ ] T021 [P] [US2] Add the You page cases to `test/integration/after-deadline.test.ts` (failing): ride card with only `after_deadline` → `.ride-no-longer`, "zählt nicht mehr", "–" for Training Rynke and counted elevation, "Warum?" open with `rynke.reason.afterDeadlineBadges`; with other reasons → red with `rynke.reason.outside_window.afterDeadline`; status box on 1 July for a rider with a `deadline_results` row reached / not reached / no row, in the order of contracts/rider-view.md; no countdown, plan sentence, "Dir fehlen noch" or pace verdict; gauges titled "Stand vom Stichtag"; the season chart still ends on 30 June (FR-009); on 30 June the page is as today
- [ ] T022 [US2] In `src/db/deadline-results.ts`, add a statement reading one rider's kept result by athlete id for the season's deadline
- [ ] T023 [US2] In `src/http/rider-view.ts`, add ride status `"no-longer"` for a result whose reasons are exactly `["after_deadline"]` and build the display code `after_deadline` from the new reason; add the status box state `ended: { reached: boolean | null; seasonEnd: string }` when today (Berlin) > deadline, from T022's row (`null` without one)
- [ ] T024 [US2] In `src/http/rider-sections.ts`, render the `no-longer` chip and open reason, the `ended` status box (ended, reached/notReached or nothing, badgesUntil), and the gauges heading `rynke.gauges.atDeadline` after the deadline; drop countdown, plan and missing-Rynke lines in that state
- [ ] T025 [P] [US2] In `src/http/style.ts`, add `.ride-no-longer` sharing `.ride-not-yet`'s orange colours
- [ ] T026 [US2] Run `pnpm vitest run test/integration/after-deadline.test.ts test/integration/deadline-results.test.ts` until it passes

**Checkpoint**: the You page tells riders qualification is over and their rides still earn badges.

---

## Phase 5: User Story 3 – The Team page's Rynke parts wait under a note (P1)

**Goal**: after the deadline the Team page fades its Rynke parts under a note, as before the window opens (FR-010–FR-012).

**Independent test**: Hamburg's Team page on 29 June 2027 is as today; on 1 July the total says "Stand vom Stichtag, 30.06.2027", the peloton and Rynke ranking are faded, the km chart and ranking run to today.

- [ ] T027 [P] [US3] Add `team.total.afterDeadline` ("Stand vom Stichtag, {date}") and `team.afterDeadline` (Rynke stopped counting on the deadline; the part fills again in the new season) to all ten catalogs in `src/i18n/messages/`
- [ ] T028 [P] [US3] Write failing tests in `test/integration/team-after-deadline.test.ts`, beside `team-before-window.test.ts`, per contracts/team-page.md "Quiet state": total line, peloton in `.before-window` (faded, `inert`) with the note, weekly km chart from season start to today including a 2 July ride, ranking opening on km, Rynke picked → place card and list faded, Team view ranking and chart faded under the note; on 30 June unchanged
- [ ] T029 [US3] In `src/http/sections/team.ts`, replace `beforeWindow: boolean` with `quiet: { kind: "before" | "after"; date: string } | null` (`before` with the window start before it opens, `after` with the deadline when today > deadline, else `null`), rename `renderBeforeWindow` to `renderQuiet` taking the note, pick total line and note by `kind`, end the km chart at `lastDay(today, seasonEnd)`, and wrap the Team view's ranking and chart in both states (research R5); update the caller that computes the flag
- [ ] T030 [US3] Run `pnpm vitest run test/integration/team-after-deadline.test.ts test/integration/team-before-window.test.ts` until both pass

**Checkpoint**: the after-deadline state is complete for every team (Europe too) — releasable alone.

---

## Phase 6: User Story 4 – Hamburg follows the tour on the Team page (P2)

**Goal**: the Road to Paris card at the top of the Team page from 1 July to 31 August (FR-015–FR-022).

**Independent test**: with Hamburg's tour 3–10 July 2027: 30 June no card; 1 July "Auf nach Paris", "in 2 Tagen"; 5 July "Auf dem Weg nach Paris", day 3 "heute"; 11 July "Angekommen in Paris"; 1 September gone.

- [ ] T031 [P] [US4] Add the card's keys to all ten catalogs in `src/i18n/messages/`: `rtp.title.before` ("Auf nach Paris"), `rtp.title.during` ("Auf dem Weg nach Paris"), `rtp.title.after` ("Angekommen in Paris"), the figures of contracts/team-page.md (`{total} km bis zum Velodrom`, `{n} Etappen · {from}–{to}`, `in {d} Tagen · geht's los`, `{done} km gefahren`, `{left} km noch bis zum Velodrom`, `Tag {i} von {n} · heute {km} km`, `{date} angekommen`), `Start {date}`, `Tag {n}`, `heute`, `stage.unnamed` ("Etappe {n}"), `tour.velodrom` ("Velodrom"), the own line ("Du warst an {n} Tagen dabei: {km} km." with and without km, the pointer to Termine before the tour), the road's `aria-label`
- [ ] T032 [P] [US4] Write failing tests in `test/integration/road-to-paris.test.ts` against US4's scenarios, writing the eight tour days with their `stage_town`/`stage_km` and attendance straight into D1 (no dependency on US5's daily step or admin form): no card on 30 June; on 1 July the card is first in the page body above the quote, the total and the Training/Team switch, in both views, with "Start 03.07.", "1.244 km bis zum Velodrom", "8 Etappen · 03.–10.07.", "in 2 Tagen · geht's los" and eight unticked stages; on 5 July coin after stage 2 "300 km", stages 1–2 ticked, stage 3 "heute", "300 km gefahren", "944 km noch bis zum Velodrom", "Tag 3 von 8 · heute 131 km"; on 11 July "Angekommen in Paris", "10.07. angekommen"; 31 August shown, 1 September gone; a missing km → "–" and no km figure, coin label or own-line km; a rider recorded at 3 and 4 July sees "Du warst an 2 Tagen dabei: 300 km." with a link to `/badges#tour_de_paris` on 5 July, and a rider recorded at none sees no own line from 3 July (FR-021); no rider count anywhere (FR-020); a city tour day named "Paris" counting its 40 km; Europe (no tour) no card
- [ ] T033 [US4] Create `src/http/sections/road-to-paris.ts` rendering the card from a `TourView` with the markup of contracts/team-page.md (`.card.rtp`, `.rtp-main`, `.rtp-title`, `svg.peloton-road.rtp-road` from the start town to the Velodrom with a stop per stage end but the last and the team coin after the last done stage, `.rtp-figures`, `ol.rtp-stages` with `done`/`today`, `.rtp-you`), reusing the peloton's road drawing and the team coin; match the Road to Paris design draft
- [ ] T034 [US4] In `src/http/sections/team.ts`, add the viewer's tour days (T009's `tourDaysOf`) to the page's existing read batch when the team has a tour, build the view with `stagesOf`, and render the card first in the page body in both views when `shows`
- [ ] T035 [P] [US4] Add the `.rtp-*` styles to `src/http/style.ts` from the design draft, phone and desktop
- [ ] T036 [US4] Run `pnpm vitest run test/unit/tour-stages.test.ts test/integration/road-to-paris.test.ts` until both pass

**Checkpoint**: the card follows the tour from the stage rows; admins can't set them yet (rows may be empty → "Etappe {n}", "–").

---

## Phase 7: User Story 5 – Admins set the stages; the tour days are there by themselves (P2)

**Goal**: one tour day per tour date without anyone creating it; organisers can't create, move or delete one; only admins set town and km (FR-013–FR-014d, FR-023, FR-024).

**Independent test**: after the daily step, Termine lists eight Tour de Paris days 3–10 July; an organiser can't make, move or delete one; an admin sets town and km on the tour day's page and the card shows them.

- [ ] T037 [P] [US5] Write failing tests in `test/unit/tour-day-plan.test.ts` for `tourDayPlan(tour, events)`: dates without a tour day → create; a season `tour_de_paris` event with no attendance and no participation report → delete when outside the dates or a second one on a tour date; one with records → kept; two events on one date → the lower `event_id` is the tour day; earlier seasons untouched; a team without a tour → creates nothing, deletes only unrecorded current-season tour events (none in practice)
- [ ] T038 [US5] Add `tourDayPlan` to `src/rynke/tour.ts`, pure, until T037 passes (research R8)
- [ ] T039 [P] [US5] Extend `test/integration/team-events-apply.test.ts` (failing): `create-event` with kind `tour_de_paris`, `update-event` of a `tour_de_paris` event or to that kind, and `delete-event` of one → `TeamEventRefused("tour_day")`; `create-tour-day { date }` inserts one and renumbers tour badges (feature 021 FR-012); `delete-tour-day { eventId }` deletes an unrecorded one and renumbers; `set-stage { eventId, town, km, by }` sets, trims and clears both and writes the change record, refuses a non-tour-day with `tour_day`, a town empty or over 60 characters after trimming or a km not a whole number above 0 with `invalid_stage`, and re-evaluates no one
- [ ] T040 [US5] In `src/rynke/team-event-change.ts`, add the refusals and the three change kinds of data-model.md and the codes `tour_day` and `invalid_stage` to `TeamEventRefused`; persist `stage_town`/`stage_km` through `src/db/team-events.ts`; until T039 passes
- [ ] T041 [US5] In `src/work/scheduled.ts`, add a daily step (beside `recordDeadlineResults`, in `runSteps`) that reads the season's tour events, applies `tourDayPlan` through `create-tour-day`/`delete-tour-day`, logs each deleted event (id, date), and is idempotent
- [ ] T042 [P] [US5] Add the organiser keys to all ten catalogs in `src/i18n/messages/`: tour day lock text ("Die Tour-Tage dieser Saison stehen fest: …"), "Etappe endet in", "Kilometer", the start hint ("Start: {town}, wo Etappe {n} endet" and the day-1 and last-day/Velodrom variants), the preview label ("So steht die Etappe auf der Team-Seite") with its city-tour and missing-km notes, the admins-set-them note for organisers, the kind-select hint ("Die Tour-Tage legt die App selbst an."), notices `tour_day` and `invalid_stage`
- [ ] T043 [P] [US5] Write failing tests in `test/integration/tour-days.test.ts`: the scheduled step on Hamburg's env creates eight tour days 3–10 July, a second run changes nothing; Termine lists them with the riders' sign-up as today; the new-event form and other events' edit forms offer no `tour_de_paris` and show the hint; posting kind `tour_de_paris`, moving or deleting a tour day → notice `tour_day`; `GET /organiser/events/{id}` of a tour day as an admin shows "Etappe 2 · Tour de Paris", date and kind as text, the town and km fields with hint and preview, no delete; as an organiser who is not an admin the same facts without fields; `POST /organiser/events/{id}/stage` per the table in contracts/tour-day-page.md (403 cross-origin/signed-out/no consent/not organiser, 403 organiser not admin, 404 missing, `tour_day` for a non-tour day, `invalid_stage`, saved and redirected; empty field clears); an old `tour_de_paris` event off the dates keeps its attendance and shows as today minus the kind option and delete; Europe's env given a tour (3 vars + `tour_de_paris` kind) gets tour days, the English card and admin fields (US5 scenario 8)
- [ ] T044 [US5] In `src/http/organiser/events.ts`, drop `tour_de_paris` from every kind select (hint when the team has a tour), render a tour day's page per contracts/tour-day-page.md (facts `<dl>`, lock note, admin-only stage form with hint and preview, no delete, no kind/date/name fields), handle `POST /organiser/events/{id}/stage` with `requireOrganiserPost` plus `viewer.rider.administrator`, mapping `TeamEventRefused` to notices; match the tour day design draft
- [ ] T045 [US5] Register `POST /organiser/events/{id}/stage` in `src/http/router.ts`
- [ ] T046 [P] [US5] Add the `.tour-day-*` and `.stage-preview` styles to `src/http/style.ts` from the tour day design draft
- [ ] T047 [US5] Show a tour day's derived stage name (`Bremen – Osnabrück`, "Etappe {n}") where other events show their name: the organiser list in `src/http/organiser/events.ts`, Termine in `src/http/sections/events.ts`, the season album in `album/render.ts`
- [ ] T048 [US5] Update the samples for Hamburg (FR-030): in `teams/hamburg/samples.ts` move the eight tour events to 3–10 July (`onDate` from `07-03`) with the same attendees per day, replace `name` with `stageTown`/`stageKm` (Bremen, Osnabrück, Arnheim, Antwerpen, Lille, Compiègne, Paris, Paris; day 8 a 40 km city tour; example km totalling 1,244 with days 1–2 summing to 300 and day 3 at 131); in `dev/fake-strava/samples.ts` and `dev/fake-strava/seed.ts`, run the tour-day step first, then attach attendees and set the stages through `set-stage`
- [ ] T049 [US5] Run `pnpm vitest run test/unit/tour-day-plan.test.ts test/unit/team-check-tour.test.ts test/integration/team-events-apply.test.ts test/integration/tour-days.test.ts test/integration/road-to-paris.test.ts` until all pass

**Checkpoint**: tour days, stages and the card agree; turning the tour on for another team is its settings only.

---

## Phase 8: User Story 6 – The monkey talks about the tour during tour week (P3)

**Goal**: tour quotes only during tour week; after the deadline no "behind" quotes (FR-025, FR-026).

**Independent test**: 5 July 2027 → a Hamburg tour quote; 2 and 11 July → the usual set (on-track only); Europe never a tour quote.

- [ ] T050 [P] [US6] Extend `test/unit/quotes.test.ts` (failing): `pickQuote` during tour week with a non-empty `tour` list picks only from it; after the deadline outside tour week only from the on-track lists; before the deadline as today; a team with a tour but `tour: []` keeps its usual quotes; the common set has `tour: []`; Hamburg has at least four
- [ ] T051 [US6] Add `tour: readonly string[]` to `PhraseSet` in `src/content/types.ts`, `tour: []` to `src/content/phrases/common.en.ts`, and at least four German tour quotes to `teams/hamburg/phrases.de.ts` (team content; dry and specific, no punchlines, no charity angle, no Hamburg place names), e.g. "Morgens Startaufstellung, abends Nudeln. Dazwischen Kilometer."
- [ ] T052 [US6] Pass the tour phase and the after-deadline state to `pickQuote` in `src/http/sections/team.ts` and implement the rule of research R13 until T050 passes; `quote_seen` works on the tour list as on any other

---

## Phase 9: Polish & Cross-Cutting

- [ ] T053 Run `pnpm vitest run test/teams/pages-snapshot.test.ts -u` (whole file, never `-t`) and check the `.snap` diff: only tour days' names and dates change (organiser list, Termine); anything else is a bug to fix, not to accept (FR-029, SC-001)
- [ ] T054 [P] Run `pnpm vitest run test/teams/no-other-team.test.ts test/unit/dev-guard.test.ts test/unit/catalogs.test.ts test/unit/messages.test.ts`; fix any missing key or team leak
- [ ] T055 Check the onboarding tour (`src/http/tour.ts`, `src/http/tour-example.ts`) after the deadline: a step on a faded part shows it faded with its note (spec Edge Cases); adjust the example data if it hard-codes the deadline state
- [ ] T056 Run `node scripts/team-check.mjs`, `pnpm typecheck` and `pnpm lint`

Version and changelog are not part of this feature: they go in the release's own pull request (`release` skill).

---

## Dependencies & Execution Order

- **Setup (T001)** → everything.
- **Foundational (T002–T009)** blocks US4, US5 and US6 only. US1–US3 need just T001.
- **US1 (T010–T019)** first: US2 and US3 read its reason and `lastBadgeDay`.
- **US2 (T020–T026)** and **US3 (T027–T030)** after US1, independent of each other.
- **US4 (T031–T036)** after Foundational and US3 (the card sits in the quiet Team page); its tests seed tour days directly, so it doesn't wait for US5.
- **US5 (T037–T049)** after Foundational; its pages snapshot and sample tasks after US4 so the card shows the samples.
- **US6 (T050–T052)** after Foundational and US3.
- **Polish** after every story.

Within a story: test task → implementation → run.

## Parallel Examples

- Foundational: T004, T006 and T007 together (team-check, migration, tour module).
- US1: T010 and T012 together, then T011 and T013.
- US2: T020, T021 and T025 together.
- US3: T027 and T028 together.
- US4: T031, T032 and T035 together.
- US5: T037, T039, T042, T043 and T046 together.
- After US1: US2 and US3 in parallel; after Foundational: US4 and US5 tests in parallel.

## Implementation Strategy

1. **MVP**: Setup + US1 — rides after the deadline keep earning badges and count in the figures.
2. **After-deadline state**: + US2 + US3 — releasable before 1 July 2027 for every team, without the tour.
3. **Tour**: Foundational + US4 + US5 — Hamburg's tour days appear the morning after the release; admins fill towns and km.
4. **Quotes**: + US6.
5. Polish. Version and changelog come later, in the release's own pull request.
