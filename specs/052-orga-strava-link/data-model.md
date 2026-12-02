# Data Model: Orga Rider Name Links to Strava

No stored data changes: no migration, no new table or column, nothing read from
or written to Strava.

## Derived values

| Value | From | Used by |
|---|---|---|
| Strava profile address | the rider's athlete ID: `https://www.strava.com/athletes/<id>` | the name link on Orga › Rider (every rider); the existing duplicate-name links elsewhere |
| Corrections address | the rider's athlete ID: `/organiser/riders/<id>` (unchanged) | the correction controls only |

The overview rider keeps its `profileLink` field unchanged: set only when two
riders share a first name, read by the progress graphs' legend (research R1).
