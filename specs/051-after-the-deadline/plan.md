# Implementation Plan: After the Qualification Deadline

**Branch**: `051-after-the-deadline` | **Date**: 2026-12-01 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/051-after-the-deadline/spec.md`

## Summary

A ride after the deadline gets its own reason, `after_deadline`, the counterpart of feature 040's
`before_window`: it earns no Rynke but feeds badges and every ride figure, shows an orange "zählt
nicht mehr" mark, and badges now count to the season end instead of the deadline. The Team page's
"before the window" state becomes a "quiet" state with two kinds, so after the deadline the same
parts fade under their own note, and the You page's status box gets an "ended" state from the
result kept at the deadline.

The tour is team configuration: three Wrangler vars (first day, last day, start town). The daily
run keeps exactly one tour day per date; organisers can no longer create, move or delete tour days;
admins set each day's town and km on the tour day's page (two new columns). A pure function derives
the stages, which the new Road to Paris card at the top of the Team page draws. Tour quotes are
optional team content shown only in tour week. Details in [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript on Cloudflare Workers

**Primary Dependencies**: none new

**Storage**: D1; migration `0044_tour_stages.sql` adds two nullable columns to `team_events`
([data-model.md](data-model.md)); ride reasons stay JSON, no migration

**Testing**: Vitest in the Workers runtime; Hamburg's pages snapshot; `scripts/team-check.mjs`

**Target Platform**: every team's app Worker; the gateway is untouched

**Project Type**: web service (server-rendered pages)

**Performance Goals**: the Team page gains one small read (the tour days with their stage and the
viewer's attendance, at most a handful of rows) in its existing batch; the daily run gains one
read and at most a few writes per team

**Constraints**: no Strava call added; no rules version change (no stored ride is after a
deadline yet, research R1); add-only migration; no team named in code (FR-014d); rider text in all
ten catalogs, tour quotes and towns as team content

**Scale/Scope**: two teams, one tour of about eight days per season, a handful of admins

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Result |
|---|---|---|
| I. Privacy and consent | Post-deadline rides are data already read, shown where rides before the deadline are; the card shows no other rider's data; the viewer's tour days only to them. No consent revision (research R15). | Pass |
| II. Strava API citizenship | No request added; post-deadline rides arrive by webhook as today. | Pass |
| III. Rider content wins | Nothing written to Strava; organiser attendance kept on every old tour event (FR-024). | Pass |
| IV. Serverless, minimal deps | No dependency; one add-only migration; points rules stay pure (`evaluateRides` gains a reason, `stagesOf` and `tourDayPlan` are pure). | Pass |
| V. Test-first | Each story starts with failing tests ([quickstart.md](quickstart.md)). | Pass |
| Language | New keys in all ten catalogs, German the key source; tour quotes and town names are team content. | Pass |
| Teams | The tour is vars plus `eventKinds`, checked by `team-check`; nothing names Hamburg; Europe gets the after-deadline state too. | Pass |

Re-check after Phase 1: unchanged, all pass. The release before ignores the new columns, and no
stored result changes (research R1, R10).

## Project Structure

### Documentation (this feature)

```text
specs/051-after-the-deadline/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── team-config.md
│   ├── tour-day-page.md
│   ├── team-page.md
│   └── rider-view.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
wrangler.jsonc                       # TOUR_* vars in every block (R7)
worker-configuration.d.ts            # pnpm types
scripts/team-check.mjs               # tourProblems (R7)
scripts/dev.mjs, package.json        # sample tour vars for fake mode and e2e (R12)
migrations/0044_tour_stages.sql      # stage_town, stage_km (R10)

src/config.ts                        # the three vars
src/rynke/
├── rides.ts                         # after_deadline, isSeasonOnly (R1)
├── rules.ts                         # lastBadgeDay, inBadgeSeason (R3)
├── tour.ts                          # new: Tour, tourOf, stagesOf, tourDayPlan (R8, R11)
├── team-event-change.ts             # tour_day refusals, create/delete-tour-day, set-stage (R8–R10)
├── reevaluate.ts, summary.ts        # seasonOnly rides (R2)
└── ride-figures.ts                  # figures to today, not the deadline (R3)
src/badges/
├── evaluate.ts, team.ts, hints.ts   # badge end vs Rynke end (R3)
src/db/
├── badges.ts                        # SEASON_RIDE, badge-end bounds (R2, R3)
├── team-events.ts                   # stage columns, tour-day reads (R8, R10)
└── deadline-results.ts              # read one rider's kept result (R6)
src/content/types.ts                 # PhraseSet.tour (R13)
src/content/phrases/common.en.ts     # tour: []
teams/hamburg/phrases.de.ts          # tour quotes
teams/hamburg/samples.ts             # sample tour towns and km (R12)
dev/                                 # seed runs the tour-day step
src/work/scheduled.ts                # daily tour-day step (R8)
src/http/
├── rider-view.ts, rider-sections.ts # no-longer status, ended status box, gauges heading (R4, R6)
├── sections/team.ts                 # quiet state, card, quotes (R5, R13)
├── sections/road-to-paris.ts        # new: the card (contracts/team-page.md)
├── sections/events.ts               # stage names on Termine
├── organiser/events.ts              # tour day page, stage route, kind select (R9, R10)
├── router.ts                        # POST /organiser/events/{id}/stage
└── style.ts                         # .ride-no-longer, .rtp-*, .tour-day-*
album/render.ts                      # stage names
src/i18n/messages/*.ts               # all ten catalogs

test/unit/      rides-window, badge-season, tour-stages, tour-day-plan, team-check-tour, quotes
test/integration/ after-deadline, team-after-deadline, road-to-paris, tour-days, pages-snapshot
```

**Structure Decision**: Everything follows an existing seam. The post-deadline ride reuses the
pre-window ride's reason-plus-SQL-fragment design, so every reader already handles it; the Team
page's quiet state generalises the one flag that drives the faded parts. Tour rules live in the
domain (`team-event-change.ts`), so the organiser routes, the daily run and fake mode can't drift.
The stage derivation is one pure module that the card, the organiser pages, Termine and the album
share.

## Complexity Tracking

None.
