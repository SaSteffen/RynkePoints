---
name: "rejection-report"
description: "Publish a web page on why rides don't count, for every team (Hamburg and Europe): counts per rejection reason, how far past the limit the rejected rides are, who is affected, and whether the rejections look legitimate or point at a rule that needs attention or changing. Use when the user asks for a rejection report, rejected rides, why rides don't count, or whether the ride rules still fit."
argument-hint: "(optional) a team id to look at only one team; add 'local' for the fake-mode data instead of production"
metadata:
  source: "project-authored for RynkePoints"
user-invocable: true
disable-model-invocation: false
---

The report answers one question per team: **are the rides we reject the rides the
rules mean to reject?** A rule that mostly catches cars, trains and duplicate
recordings works. A rule that mostly catches honest rides just past its limit, from
many riders, may need a change.

The output is a web page with figures: `page.html` beside this file, filled with
the numbers and the verdicts, saved as `rejection-reports/<date>.html` (git-ignored)
and published as the private claude.ai artifact **Rejected rides**. It holds counts
and shares only: no athlete ID, rider name or ride name, ever. Riders appear as
numbers, so the page can be shared with organisers. The repo is public, so never
commit a report.

## 1. Get the numbers

`scripts/rejection-stats.mjs` reads each team's stored rides and results and prints
one JSON document. It only runs SELECTs.

```bash
node scripts/rejection-stats.mjs --remote                  # every team, production
node scripts/rejection-stats.mjs --team europe --remote    # one team
node scripts/rejection-stats.mjs --team hamburg --local --persist-to .wrangler/fake-state-hamburg
```

- Asking for this skill is the user's go-ahead to read production, read only. Use
  `--remote` unless the user said `local`, or Wrangler isn't logged in (then say so
  and offer the `--local` run on the fake-mode data, which is synthetic and only shows
  that the report works).
- Redirect the JSON into the scratchpad and read it from there.
- A failure that says `no such table` means that database lacks the migration: report
  it, don't work around it.
- **Stale results.** `rejectedByRulesVersion` should only hold the current
  `rulesVersion`. Rides still judged under an older version mean the rules changed
  and the app hasn't re-checked them yet: that happens in the team's daily run (03:17
  UTC). Don't publish a page on stale results. Tell the user, who can start the daily
  run (`ADMIN_TOKEN=<team's token> RYNKE_URL=<team's address> pnpm daily:run`; each
  team has its own token, and a wrong one answers 404), or offer to wait for the
  nightly run. Once started, re-run the stats every half minute until only the
  current version is left; that usually takes a few minutes.

What the JSON holds per team: the rules in effect, rides stored and judged (rides
the season and window already place out are not judged), the rejection rate, and per
reason: rides, rides with only that reason, riders, the share one single rider
accounts for (`topRiderPercent`), kilometres, the median ride length (`kmMedian`),
rides of 50 km or more (`longRides`), rides with no distance at all (`noDistance`,
e.g. an indoor session without a sensor), virtual rides, sport types, and for the
reasons a number decides (`too_fast`, `too_slow`, `climbing_rate`, `pause`,
`too_short`) how far past the limit the rides are (`within5/10/25Percent`, p10 /
median / p90 over the limit). It also holds the monthly trend, rejections by rules
version, rides with unknown elapsed time (those pass the pause rule unchecked), the
median length of a ride that breaks no rule (`passingKmMedian`) and how many rejected
rides are 50 km or more (`longRejectedRides`).

## 2. Read it against the rules

Read what the team decided, not only the values: `teams/<id>/team.ts` (rule history
with the reasons and dates beside each version) and the rules handout
(`teams/hamburg/rynke-punkte.md`, `teams/europe/rynke-points.md`). A rule already
decided on purpose (for example Europe's higher virtual speed limit) is not news.
The meaning of each reason is in `src/rynke/rides.ts` (`REASON_CODES`, `reasonsFor`).
Europe is a distributed team with no regular group rides: don't explain its numbers
with group rides.

Judge each reason on these signals, per team and then Hamburg against Europe:

| Signal | Points to |
| --- | --- |
| Rides far past the limit (median over 25%) | Legitimate: the rule catches what it is for (car, train, bad recording). |
| Many rides within 10% of the limit, from many riders | The limit may be too tight: honest rides are caught. A candidate for a rule change. |
| One rider makes up most of a reason (`topRiderPercent` high, few riders) | Not a rule problem: one device or habit. Organiser may talk to that rider. |
| Many riders, few rides each | A rule that honest riders keep meeting: look at the margin. |
| A reason that is mostly virtual rides | The virtual limits (`virtualMaxSpeedKmh`, climb rate on indoor elevation) may not fit. |
| Rejection rate rising month by month | Something changed: an app or device update, a season effect, or a rule version. |
| Same reason high on one team, low on the other | The rules differ, or the riders do: compare the rule values first. |
| `flagged`, `manual`, `excluded_sport_type` | Legitimate by design (not rule values under any version); only a sudden jump is worth a line. |
| `overlap` | Usually two recordings of one ride (watch and bike computer), so legitimate; high with many riders may be an app syncing twice. |
| Many rides with only one reason | Changing that one rule would flip those rides; with several reasons it would not. |
| A reason's median length far below `passingKmMedian` | Short trips (to the shop, to work, recording left running): little lost even if honest. |
| Rejected rides of 50 km or more | Real rides that don't count: name each one in the chat (step 5), they matter most to riders. |
| `too_slow` that is mostly `noDistance` | Indoor sessions recorded without distance: a setup question, and they would earn nothing anyway. |
| Rejections under an older rules version | Results not yet re-evaluated, or old-version behaviour: say which. |

Small numbers prove nothing: under about 20 rides in a reason, say it is too few to
tell, and don't recommend a rule change from it. The app stores only cycling rides, so
this covers those and nothing else.

## 3. Write the verdicts

Write the findings as JSON into the scratchpad, plain English, no markup (the page
shows every string as text):

```json
{
  "summary": { "<team>": { "status": "legitimate|watch|review", "text": "one line" } },
  "recommendations": ["one item per recommendation, all teams"],
  "teams": {
    "<team>": {
      "reasons": { "<reason code>": { "verdict": "legitimate|watch|review|few", "why": "..." } },
      "trend": "months with a notable rise or fall",
      "recommendation": "..."
    }
  },
  "comparison": "the teams against each other",
  "limits": "what the numbers can't tell"
}
```

- `few` is *too few to tell*; `review` is *review the rule*. Give every reason in
  the JSON a verdict, and a `why` with the numbers behind it (rides within 10% of the
  limit, riders, one rider's share) to every one not plainly legitimate.
- A recommendation to change a rule names the rule, the value now, the value the
  numbers suggest, and how many rides that would let in (rides within the chosen
  margin that have only that reason). Say what would still be rejected, so the
  change doesn't open the door to cars. If nothing needs changing, say so.
- Only claim what the JSON shows: `ridesPerRider` doesn't say whether the top rider
  of one reason is the top rider of another.

## 4. Build and publish the page

```bash
node .claude/skills/rejection-report/build-page.mjs <stats.json> <findings.json>
```

It prints the path of the page. The page draws its own figures from the numbers:
rejections per reason with the single most-affected rider set apart, the monthly
rejection rate per team, and how far past the limit the rides are. Look at it once
(a screenshot with Playwright's Chromium) and fix what is visibly broken.

Then publish it with `publish_files` as `index.html`: find the existing artifact
with `list_artifacts` (query `Rejected rides`) and republish it with its slug and
version, so the link the organisers have stays the same; create it (title
`Rejected rides`, icon `chart`) only if there is none. Never change who can see it.

## 5. Examples in the chat

The page names no one; the user, a maintainer, usually wants to see the rides behind
it. Print the examples and give them in the reply only, as tables with the Strava
links:

```bash
node .claude/skills/rejection-report/examples.mjs --remote            # every reason, 5 longest each
node .claude/skills/rejection-report/examples.mjs --remote --team hamburg --reason pause --limit 50
```

Per reason, the longest rides with rider first name, title, distance, moving and
elapsed time, average speed, climbing and type; then every rejected ride of 50 km or
more and every one with no distance. The app stores nothing else about a ride (no
heart rate, power or cadence). Show the long rides, the too-fast ones and a few of
each other reason; mark private rides (their link opens only for the rider). Never
put this output on the page, in the artifact or in a file in the repo.

Rules are the team's to decide: a changed value is a new rules version in
`teams/<id>/team.ts`, decided with the team. This skill recommends and never edits
rules, code or the database. Give the user the link, the summary and the examples, and stop.
