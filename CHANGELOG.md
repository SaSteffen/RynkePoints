# Changelog

What changed in each version of the app, newest first. The app shows this list
on its changelog page, linked from Settings.

<!--
Every release adds its version at the top, in the pull request that raises the
version in package.json (README "Releasing", the release skill); a test keeps
the two equal. The app reads this file, so it keeps one shape: after this
introduction, a "## X.Y.Z" heading per version, then one "- " line per change
(a long one may go on in lines indented by two spaces). The entries are short,
starting with the part of the app they touch ("Usage view: …"),
plain English for the administrators, without formatting or links, and name no
team, place or rider: every team shows the same list.
-->

## 1.11.0

- Peloton: improved display.

## 1.10.0

- Badges: pictures in natural colours.
- Usage view: fixed the Strava request warning.

## 1.9.2

- Navigation: fixed the position of the tab numbers on phones.

## 1.9.1

- Performance: faster imports and admin pages.

## 1.9.0

- Badges: winter badges count a day with an outdoor ride of at least 2 km (even when the ride itself earns no Rynke).

## 1.8.0

- Rules: indoor trainer rides count as virtual rides (even when the trainer app calls them e-bike rides). New rules version.

## 1.7.1

- Ride re-check: fixed for riders who hide their start times.

## 1.7.0

- Rules: virtual rides need no minimum average speed (indoor climbs to the summit count; outdoor rides unchanged).

## 1.6.2

- Strava gateway: Strava's notices about a rider reach only the rider's own team, not every team.

## 1.6.1

- Start page: clearer messages right after connecting to Strava.

## 1.6.0

- Qualification deadline: later rides earn badges but no more Rynke.
- Team page: the road to Paris, from a week before the tour.
- Orga rider list: a name opens the rider's Strava profile.
- Start page: leads new riders through connecting step by step.

## 1.5.3

- Strava import: a stuck season import starts again when the rider signs in.

## 1.5.2

- Rider pages: faster.

## 1.5.1

- Ride re-check: edits to older rides are no longer picked up (only each rider's newest 50 activities are read).

## 1.5.0

- Team page: both sides of the team's coin.
- App install: a note on Android that the app can take two minutes to appear.

## 1.4.0

- Usage view: warnings can be marked as seen.
- Usage view: fewer false gateway routing warnings.

## 1.3.0

- Usage view: redesigned, with what needs a look at the top.
- Usage view: an earlier notice level at 25 % for every figure.
- Usage view: a season graph of CPU time.

## 1.2.0

- Admin: opens on Riders and Roles.
- Usage view: daily CPU time.
- Strava gateway: new and changed rides reach only the rider's own teams.
- Strava import: faster for rides from before the season.

## 1.1.0

- Admin: give and take the Orga and Admin roles on the new Riders and Roles tab.
- Roles: riders see a card when their role changes; new Orga members can take a tour.
- Settings: shows who is in the Orga.

## 1.0.0

- Settings: shows the app version and links to this list.
- Settings: redesigned.
- Settings: sign out on every device at once.
- Strava import: ready for Strava's larger activity numbers from mid-2027.
- Teams: a rider rides for one team at a time (switching deletes their rides, Rynke and badges at the old team).
