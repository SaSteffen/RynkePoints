# Implementation Plan: Orga Rider Name Links to Strava

**Branch**: `orga-strava-link` | **Date**: 2026-12-02 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/052-orga-strava-link/spec.md`

## Summary

On Orga › Rider the rider's name stops leading to the corrections page and
links to the rider's Strava profile instead, for every rider, in a new tab, with
a small arrow, "Auf Strava ansehen" as hover hint and a hidden "opens in a new
window" for screen readers. The corrections page is reached through a pencil
button beside the correction coins in both tables and an outlined "Rynke
korrigieren" button at the end of each opened phone row. Everything happens in
the overview page's rendering: the one helper that draws the name in all four
places, the Korrekturen cell, and the end of both phone bodies. No data, route,
Strava or consent change. Details in [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript on Cloudflare Workers

**Primary Dependencies**: none new

**Storage**: none changed ([data-model.md](data-model.md))

**Testing**: Vitest in the Workers runtime (`@cloudflare/vitest-plugin`)

**Target Platform**: every team's app Worker; the gateway is untouched

**Project Type**: web service (server-rendered organiser page)

**Performance Goals**: none; a few more bytes per rider row, no extra reads

**Constraints**: no Strava request (FR-011); organiser-only page as today
(FR-012); reuse the app's button classes and icon module; no new client script

**Scale/Scope**: one page, two table views and two phone bodies; up to the
app's 999 riders per team

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Result |
|---|---|---|
| I. Privacy and consent | No Strava data read or shown; organisers already see each rider's first name and athlete ID and already get this link for shared first names. No consent revision, no privacy-notice line (research R7). Brand guidelines: the name stays the link text by the user's decision of 2026-12-02, "Auf Strava ansehen" is its hover hint (spec Assumptions). | Pass (user decision recorded) |
| II. Strava API citizenship | A plain link; no request. | Pass |
| III. Rider content wins | Nothing written anywhere. | Pass |
| IV. Serverless, minimal deps | No dependency, no migration. | Pass |
| V. Test-first | The overview tests are rewritten to fail first (research R8, [quickstart.md](quickstart.md)). | Pass |
| Language | Three new keys in all ten catalogs, German the key source; the hint reuses an existing key. | Pass |
| Teams | No branch per team; the same markup for every team; no team name in the new text. | Pass |

Re-check after Phase 1: unchanged, all pass.

## Project Structure

### Documentation (this feature)

```text
specs/052-orga-strava-link/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── rider-list.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
src/db/
└── organiser.ts                 # the Strava profile address as one helper (R1)

src/http/
├── icons.ts                     # the "opens elsewhere" arrow moved here, a pencil added (R3)
├── landing.ts                   # uses the moved arrow; markup unchanged
├── organiser/overview.ts        # name link, Korrekturen cell, phone-body button (R2, R4)
└── style.ts                     # name arrow size, the coins-and-pencil group, the phone button's spacing

src/i18n/messages/*.ts           # three new keys, all ten catalogs (R5)

test/integration/
└── organiser-overview.test.ts   # name links, correction controls, both views (R8)
test/unit/
└── overview.test.ts             # address helper; duplicate-only profileLink unchanged
test/teams/__snapshots__/        # Hamburg's pages snapshot, whole file with -u

e2e/
└── strava-review.review.ts      # finds Tina's corrections page by the control's label (R8)
```

**Structure Decision**: The change belongs to the overview page's own
rendering, where one helper already draws the name for both tables and both
phone bodies; changing it there keeps all four equal. The address helper moves
to where the duplicate-name links already build it, so both use one. The other
pages with duplicate-name links, and the corrections page, stay untouched.

## Complexity Tracking

None.
