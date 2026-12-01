# Quickstart: After the Qualification Deadline

Each story starts with failing tests (Principle V). Run only the files a story touches
(`pnpm vitest run <file>`); CI runs the full suites.

## Automated checks per story

| Story | Tests (new or extended) | Proves |
|---|---|---|
| US1 rides keep earning badges | `test/unit/rides-window.test.ts`, `test/unit/badge-season.test.ts`, `test/integration/after-deadline.test.ts` | reason `after_deadline` and its JSON; a 50 km ride on 2 July earns the distance badge dated 2 July; Training Rynke and its badges don't move; a too-short ride after the deadline earns nothing; 1 September is next season; the deadline day counts; ride figures include it |
| US2 You page | `test/integration/after-deadline.test.ts` | status box for reached / not reached / no kept result; no countdown, plan or "Dir fehlen noch"; orange chip and open reason |
| US3 Team page | `test/integration/team-after-deadline.test.ts` (beside `team-before-window.test.ts`) | total line, faded peloton and note, km chart to today, km ranking, Rynke picked faded, Team view faded; 30 June unchanged |
| US4 card | `test/unit/tour-stages.test.ts`, `test/integration/road-to-paris.test.ts` | names (start town, city tour, missing town), phases, km figures and their absence, visible days (30 June no, 1 July yes, 31 Aug yes, 1 Sep no; a tour from 20 July: 12 July no, 13 July yes), no rider counts, own line, Europe none |
| US5 tour days | `test/unit/tour-day-plan.test.ts`, `test/unit/team-check-tour.test.ts`, `test/integration/tour-days.test.ts` | daily step creates/deletes idempotently and renumbers badges; organiser create/move/delete refused; admin-only stage route; old events kept; Europe given a tour gets everything |
| US6 quotes | `test/unit/quotes.test.ts` | tour list only in tour week; on-track lists after the deadline; common set has none |
| all | `test/teams/pages-snapshot.test.ts` (whole file, `-u`, diff checked) | before the deadline nothing changes but tour days' dates and names (FR-029, SC-001) |
| all | `node scripts/team-check.mjs`, `pnpm typecheck`, `pnpm lint` | config and catalogs |

## By hand in fake mode

```bash
pnpm dev:hamburg     # http://localhost:8789, Hamburg's tour 3–10 July
```

On `/_dev/`, pretend a day and sign in as the named sample rider:

| Day | Who | Expect |
|---|---|---|
| 30 June | Tina TrainingDone | everything as today |
| 1 July | Tina TrainingDone | You: status box "Qualifikation endete…"; Team: "Stand vom Stichtag", faded peloton, km chart and ranking |
| 30 June | any rider | no card |
| 1 July | any rider | "Auf nach Paris" at the top of Team, in both views |
| 5 July | Olga Organiser (recorded at the first two days) | "Auf dem Weg nach Paris", day 3 "heute", own line for days 1–2 |
| 11 July | any rider | "Angekommen in Paris"; day 8 named "Paris" |
| any July day | Alex Admin | `/organiser/events/{tour day}`: town and km fields, preview |
| any July day | Olga Organiser | the same page without fields; new event form has no Tour de Paris |

`pnpm dev:europe`: no card, no tour days, the after-deadline state as in Hamburg.
