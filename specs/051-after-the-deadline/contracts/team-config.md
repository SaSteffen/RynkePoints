# Contract: Tour configuration and the team settings check

## Vars

Every team block in `wrangler.jsonc` (sandboxes too) sets `TOUR_START_DATE`, `TOUR_END_DATE` and
`TOUR_START_TOWN`, beside the season dates. `""` in all three: no tour. Hamburg (and `sandbox-hamburg`):

```jsonc
// Changing them is a deploy. One tour per season, after the deadline (feature 051).
"TOUR_START_DATE": "2027-07-03",
"TOUR_END_DATE": "2027-07-10",
"TOUR_START_TOWN": "Hamburg",
```

`pnpm types` regenerates `worker-configuration.d.ts`; `config.ts` lists the three.

## `node scripts/team-check.mjs`

`tourProblems(vars, team)` adds one line per problem, as `seasonDateProblems` does:

| Input | Line |
|---|---|
| some set, some empty | `TOUR_*: set all three or none` |
| a date that isn't a real day | `TOUR_START_DATE: "…", not a date` |
| first day ≤ deadline | `TOUR_START_DATE: "…", not after QUALIFICATION_DEADLINE "…"` |
| last day > season end | `TOUR_END_DATE: "…", after the season end "…"` |
| last before first | `TOUR_END_DATE: "…", before TOUR_START_DATE "…"` |
| town empty or over 60 characters | `TOUR_START_TOWN: 1 to 60 characters` |
| tour set, `eventKinds` without `tour_de_paris` | `team <id>: eventKinds: a tour, but no Tour de Paris` |

A team without a tour is never a problem. Tested in `test/unit/team-check-tour.test.ts`.

## Turning the tour on for a team

Set the three vars in its block and list `tour_de_paris` in its `eventKinds`. Nothing else: no
code names a team (FR-014d). Tour quotes are optional team content (`PhraseSet.tour`).
