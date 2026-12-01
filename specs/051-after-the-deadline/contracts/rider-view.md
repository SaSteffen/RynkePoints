# Contract: Rides and the You page after the deadline

## Ride card (everywhere rides are listed)

| Result | Chip | Training Rynke / counted elevation | "Warum?" |
|---|---|---|---|
| only reason `after_deadline` | `.ride-no-longer`, orange, `rynke.ride.noLonger` "zählt nicht mehr" | "–" / "–" | open, `rynke.reason.afterDeadlineBadges` "Die Qualifikation endete am 30.06.2027. Für Badges zählt die Fahrt weiter." |
| `after_deadline` with other reasons | red, as any ride that doesn't count | as today | its reasons and `rynke.reason.outside_window.afterDeadline` |
| on the deadline day or before | as today | as today | as today |
| after the season end | as today (next season) | | |

## Status box on `/me` (FR-007, FR-008)

After the deadline it holds, in order:

1. `rynke.deadline.ended`: "Die Qualifikation endete am {date}."
2. with a kept result: `rynke.deadline.reached` or `rynke.deadline.notReached` (no figures of
   what was missing); without one: nothing.
3. `rynke.deadline.badgesUntil`: "Deine Fahrten sammeln bis zum {date} weiter Badges."

No countdown, no plan sentence, no "Dir fehlen noch", no pace verdict.

## Gauges and season chart

The Rynke gauges show the balances (unchanged after the deadline) under `rynke.gauges.atDeadline`
("Stand vom Stichtag"). The season chart ends on the deadline, as today.

## Ride figures

Km, rides and elevation (You page, Team page, organiser figures) count post-deadline rides, as
pre-window rides (`SEASON_RIDE`, research R2), up to today.
