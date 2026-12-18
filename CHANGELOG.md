# Changelog

What changed in each version of the app, newest first. The app shows this list
on its changelog page, linked from Settings.

<!--
Every release adds its version at the top, in the pull request that raises the
version in package.json (README "Releasing", the release skill); a test keeps
the two equal. The app reads this file, so it keeps one shape: after this
introduction, a "## X.Y.Z" heading per version, then one "- " line per change
(a long one may go on in lines indented by two spaces). The entries are short
plain English for the administrators, without formatting or links, and name no
team, place or rider: every team shows the same list.
-->

## 1.11.0

- Improved the peloton display.

## 1.10.0

- Badge pictures use natural colours.
- Fixed the Strava request warning on the usage page.

## 1.9.2

- Fixed the position of the tab numbers on phones.

## 1.9.1

- Faster imports and admin pages.

## 1.9.0

- Winter badges count a day with an outdoor ride of at least 2 km, even when the ride itself earns no Rynke.

## 1.8.0

- Indoor trainer rides count as virtual rides, even when the trainer app calls them e-bike rides. New rules version.

## 1.7.1

- Fixed the check for edited rides for riders who hide their start times.

## 1.7.0

- Virtual rides no longer need a minimum average speed: indoor climbs to the summit count. Outdoor rides unchanged.

## 1.6.2

- Strava updates about a rider reach only the rider's own team.

## 1.6.1

- Clearer messages right after connecting to Strava.

## 1.6.0

- Rides after the qualification deadline earn badges but no more Rynke.
- The Team page shows the road to Paris from a week before the tour.
- On the organisers' rider list, a name opens the rider's Strava profile.
- The start page leads new riders through connecting step by step.

## 1.5.3

- A stuck season import starts again when the rider signs in.

## 1.5.2

- Faster rider pages.

## 1.5.1

- Edits to older rides are no longer picked up: the daily re-check reads only each rider's newest 50 activities.

## 1.5.0

- The Team page shows both sides of the team's coin.
- Installing on Android shows a note that the app can take two minutes to appear.

## 1.4.0

- Usage warnings can be marked as seen.
- Fewer false gateway routing warnings.

## 1.3.0

- Redesigned usage view, with what needs a look at the top.
- An earlier notice level at 25 % for every usage figure.
- A season graph of CPU time.

## 1.2.0

- The Admin tab opens on Riders and Roles.
- The usage view shows daily CPU time.
- Ride updates from Strava reach only the rider's own teams.
- Faster import of rides from before the season.

## 1.1.0

- Administrators give and take the Orga and Admin roles on the new Riders and Roles tab.
- Riders see a card when their role changes; new Orga members can take a tour.
- Settings shows who is in the Orga.

## 1.0.0

- Settings shows the app version and links to this list.
- Redesigned Settings page.
- Sign out on every device at once from Settings.
- Ready for Strava's larger activity numbers from mid-2027.
- A rider rides for one team at a time; switching teams deletes their rides, Rynke and badges at the old team.
