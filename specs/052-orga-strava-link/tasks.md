---

description: "Task list for Orga Rider Name Links to Strava"
---

# Tasks: Orga Rider Name Links to Strava

**Input**: Design documents from `/specs/052-orga-strava-link/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/rider-list.md, quickstart.md

**Tests**: test-first (constitution Principle V, research R8): each story's tests are written first and must fail before its implementation.

**Organization**: both stories are P1 and change the same rendering in `src/http/organiser/overview.ts`, so they run one after the other (US1, then US2), each independently testable.

Run only the targeted test files named in [quickstart.md](quickstart.md), never the full suite. The look-at-it checks in quickstart.md happen on the live site after release; they are not tasks here.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1 = look a rider up on Strava, US2 = correct a rider's Rynke on purpose

---

## Phase 1: Setup

No setup: no dependency, migration or configuration changes.

---

## Phase 2: Foundational (blocking both stories)

**Purpose**: the shared helper, icons and text both stories use.

- [X] T001 [P] Export a helper `stravaProfileUrl(athleteId: string): string` returning `https://www.strava.com/athletes/${athleteId}` from `src/db/organiser.ts`, and make `withProfileLinks` build its `profileLink` with it; `profileLink` stays set only for a shared first name (research R1). Cover the helper in `test/unit/overview.test.ts` beside the existing "links the profile only for a shared first name" test, which stays unchanged.
- [X] T002 [P] Move the `OPENS_ELSEWHERE` svg from `src/http/landing.ts` into `src/http/icons.ts` unchanged and export it; import it in `src/http/landing.ts` so the landing page's markup stays byte for byte the same. Add and export a `PENCIL` icon in `src/http/icons.ts`, drawn with the module's `icon(paths)` helper in the same stroke style as its other icons (research R3).
- [X] T003 [P] Add three keys to all ten catalogs in `src/i18n/messages/{de,en,da,fi,fr,is,lt,nb,nl,sv}.ts`, German the source, next to the other `organiser.overview.*` keys (research R5): `organiser.overview.correct` ("Rynke korrigieren" / "Correct Rynke"), `organiser.overview.correct.label` ("Rynke korrigieren für {name}" / "Correct Rynke for {name}"), `organiser.overview.profile.opens` ("auf Strava, öffnet in neuem Fenster" / "on Strava, opens in a new window"). Keep "Rynke" as the term in every language, as the catalogs already do; no team name in the text. Then run `test/unit/catalogs.test.ts` and `test/unit/messages.test.ts`.

**Checkpoint**: unit and catalog tests pass; nothing on the pages has changed yet except where the landing page imports its arrow from.

---

## Phase 3: User Story 1 – Look a rider up on Strava (Priority: P1) 🎯 MVP

**Goal**: every rider's name on Orga › Rider opens the rider's Strava profile in a new tab, with the arrow, the hover hint and the screen-reader text.

**Independent Test**: as an organiser on Orga › Rider, the name of every rider in both table views and both phone bodies links to `https://www.strava.com/athletes/<id>` with `target="_blank"`, `rel="noopener"`, `title="Auf Strava ansehen"` and the hidden new-window text; no `rider-profile` link appears in the list.

### Tests for User Story 1 (write first, must fail)

- [X] T004 [US1] In `test/integration/organiser-overview.test.ts`, rewrite "links both Jonas to Strava" (around lines 254–278) and add tests per [contracts/rider-list.md](contracts/rider-list.md) "Name link": in the figures table, the percent table (`?view=…`) and both phone bodies, every rider's name is an `a.strava-name` to that rider's own Strava address, with `target="_blank"`, `rel="noopener"`, the hover hint from `organiser.attendance.profile`, the arrow, and visually hidden " (auf Strava, öffnet in neuem Fenster)"; the two riders sharing a first name each link to their own profile; no `a.rider-profile` in the rider list; the phone summary line keeps its plain, unlinked name. Run the file and confirm these tests fail.

### Implementation for User Story 1

- [X] T005 [US1] In `src/http/organiser/overview.ts`, change `nameLinks` (used by `renderTable`, `renderPercentTable`, `percentBody` and `fullBody`) to render `<a class="strava-name" href="${stravaProfileUrl(id)}" target="_blank" rel="noopener" title="${t("organiser.attendance.profile")}"><span class="rider-name">…</span>${OPENS_ELSEWHERE}<span class="visually-hidden"> (${t("organiser.overview.profile.opens")})</span></a>` for every rider, and drop the `rider-profile` link there (research R2). Leave `profileLink` on the rider and the other pages that use it untouched.
- [X] T006 [US1] In `src/http/style.ts`, size the arrow inside `.strava-name` to about 14 px, slightly faded, aligned with the name text, following the design draft (research R3); the landing page's club-link arrow keeps its size.
- [X] T007 [US1] Run `test/integration/organiser-overview.test.ts` and `test/integration/tour.test.ts`: the US1 tests pass. Old tests that clicked the name to reach the corrections page may now fail; US2 fixes them through the correction control.

**Checkpoint**: names lead to Strava in all four places.

---

## Phase 4: User Story 2 – Correct a rider's Rynke on purpose (Priority: P1)

**Goal**: a pencil beside the correction coins in every table row and a "Rynke korrigieren" button at the end of every opened phone row lead to the corrections page, which stays unchanged.

**Independent Test**: as an organiser, every table row (both views) and every phone body has a correction control to `/organiser/riders/<id>`; nothing else on the rider list links there.

### Tests for User Story 2 (write first, must fail)

- [X] T008 [US2] In `test/integration/organiser-overview.test.ts`, rewrite "links each name to the rider's corrections" and add tests per [contracts/rider-list.md](contracts/rider-list.md) "Correction control": in both table views every Korrekturen cell holds `span.correction-cell` with the coins, their hidden text and an `a.icon-button` to `/organiser/riders/<id>` with `title="Rynke korrigieren"` and `aria-label="Rynke korrigieren für <firstName>"`, in every row whatever the sums; every phone body ends with `p.rider-correct > a.button-outlined` to the same address with the pencil and "Rynke korrigieren"; on the whole rider list `/organiser/riders/<id>` appears only in these controls (SC-003); for a team without Team Rynke (Europe) the pencil sits beside the Training coin alone. Check that the `cardOf`/`rowOf` helpers still find rows by the corrections address. Run the file and confirm these tests fail.

### Implementation for User Story 2

- [X] T009 [US2] In `src/http/organiser/overview.ts`, wrap the Korrekturen cell's output in both table views (from `coinPair()`) in `<span class="correction-cell">`, followed by `<a class="icon-button" href="/organiser/riders/${id}" title="${t("organiser.overview.correct")}" aria-label="${t("organiser.overview.correct.label", { name })}">${PENCIL}</a>`, in every row (research R4).
- [X] T010 [US2] In `src/http/organiser/overview.ts`, end both phone bodies (`percentBody` and `fullBody`) with `<p class="rider-correct"><a class="button-outlined" href="/organiser/riders/${id}">${PENCIL}${t("organiser.overview.correct")}</a></p>`.
- [X] T011 [US2] In `src/http/style.ts`, lay out `.correction-cell` as one right-aligned inline group (coins, then pencil, small gap) so it sits under the right-aligned Korrekturen heading, and give `.rider-correct` the spacing of the phone body's other paragraphs, following the design draft; the existing `icon-button` and `button-outlined` already give the 44 px touch target and focus ring (FR-008).
- [X] T012 [US2] Run `test/integration/organiser-overview.test.ts` and `test/integration/tour.test.ts`: all pass. The tour's example team renders through the same code and sits in its `inert` block, so it needs no change (research R6).

**Checkpoint**: both stories work; the corrections page itself is untouched.

---

## Phase 5: Polish & Cross-Cutting

- [X] T013 In `e2e/strava-review.review.ts` (the "12-organiser-rider" step, around line 244), stop reaching Tina's corrections page through `firstLink(page, "/organiser/riders/", "Tina")`, whose name link now goes to Strava: take the Strava name link whose text is "Tina", read the athlete id from its address, and visit `/organiser/riders/<id>`. This works in every language the script runs in (research R8). Run `pnpm lint` on it; don't run the review script.
- [X] T014 Update Hamburg's pages snapshot by running the whole file: `pnpm vitest run test/teams/pages-snapshot.test.ts -u` (never `-t`), and check that the `.snap` diff shows only the name links, the correction cell and the phone button on the rider list.
- [X] T015 Run `pnpm lint` and `pnpm typecheck`, and the targeted test files from [quickstart.md](quickstart.md) once more: all pass.

---

## Dependencies & Execution Order

- **Foundational (T001–T003)**: no dependencies, all three in parallel; they block both stories.
- **US1 (T004–T007)**: after Foundational. T004 before T005; T006 after T005.
- **US2 (T008–T012)**: after US1, because both change the same rendering file and the old corrections tests are rewritten here. T008 before T009/T010; T011 after them.
- **Polish (T013–T015)**: T013 can follow T009 at any time; T014 and T015 come last.

## Parallel Example

```text
T001 address helper (src/db/organiser.ts, test/unit/overview.test.ts)
T002 icons (src/http/icons.ts, src/http/landing.ts)
T003 catalogs (src/i18n/messages/*.ts)
```

## Implementation Strategy

- **MVP**: Foundational + US1 make names lead to Strava. They don't ship alone, because organisers would lose their way to corrections. Ship US1 and US2 together.
- Commit after each phase; the after-implement hook commits the code.
