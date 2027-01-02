# Changelog

What changed in each version of the app, newest first. The app shows this list
on its changelog page, linked from Settings.

<!--
Every release adds its version at the top, in the pull request that raises the
version in package.json (README "Releasing", the release skill); a test keeps
the two equal. The app reads this file, so it keeps one shape: after this
introduction, a "## X.Y.Z" heading per version, then one "- " line per change
(a long one may go on in lines indented by two spaces). The entries are short,
starting with a category in brackets ("[UI]: …"),
plain English for the administrators, without formatting or links, and name no
team, place or rider: every team shows the same list.
-->

## 1.13.0

- [Rules]: Long tours at a good pace may pause longer, where the team's rules allow it.

## 1.12.0

- [Rules]: The solstice badge counts on either solstice (a ride on the shortest day earns it too).
- [UI]: Brighter badge pictures, many redrawn, and better placed in their frame.

## 1.11.1

- [UI]: Rynke no longer has a tail in any picture (speech-bubble monkeys, page-switch shows and badges).
- [UI]: More badge pictures in natural colours (green hills, grey roads and bridges, a pink piggy bank, colourful Easter eggs).

## 1.11.0

- [UI]: Improved peloton display on the Team page (a rider far ahead shares the breakaway with everyone clearly ahead of the bunch).

## 1.10.0

- [UI]: Badge pictures in natural colours.
- [Admin]: Fixed the Strava request warning in the usage view.

## 1.9.2

- [UI]: Fixed the position of the tab numbers on phones.

## 1.9.1

- [Performance]: Faster imports and admin pages.

## 1.9.0

- [Rules]: Winter badges count a day with an outdoor ride of at least 2 km (even when the ride itself earns no Rynke).

## 1.8.0

- [Rules]: Indoor trainer rides count as virtual rides (even when the trainer app calls them e-bike rides). New rules version.

## 1.7.1

- [Strava]: Fixed the ride re-check for riders who hide their start times.

## 1.7.0

- [Rules]: Virtual rides need no minimum average speed (indoor climbs to the summit count; outdoor rides unchanged).

## 1.6.2

- [Strava]: The gateway passes Strava's notices about a rider only to the rider's own team, not every team.

## 1.6.1

- [UI]: Clearer messages on the start page right after connecting to Strava.

## 1.6.0

- [Rules]: Rides after the qualification deadline earn badges but no more Rynke.
- [UI]: The road to Paris on the Team page, from a week before the tour.
- [Orga]: On the rider list, a name opens the rider's Strava profile.
- [UI]: The start page leads new riders through connecting step by step.

## 1.5.3

- [Strava]: A stuck season import starts again when the rider signs in.

## 1.5.2

- [Performance]: Faster rider pages.

## 1.5.1

- [Strava]: Edits to older rides are no longer picked up (the ride re-check reads only each rider's newest 50 activities).

## 1.5.0

- [UI]: Both sides of the team's coin on the Team page.
- [UI]: A note on Android that the installed app can take two minutes to appear.

## 1.4.0

- [Admin]: Warnings in the usage view can be marked as seen.
- [Admin]: Fewer false gateway routing warnings.

## 1.3.0

- [Admin]: Redesigned usage view, with what needs a look at the top.
- [Admin]: An earlier notice level at 25 % for every usage figure.
- [Admin]: A season graph of CPU time in the usage view.

## 1.2.0

- [Admin]: The Admin tab opens on Riders and Roles.
- [Admin]: The usage view shows daily CPU time.
- [Strava]: New and changed rides reach only the rider's own teams.
- [Performance]: Faster import of rides from before the season.

## 1.1.0

- [Admin]: Give and take the Orga and Admin roles on the new Riders and Roles tab.
- [UI]: Riders see a card when their role changes; new Orga members can take a tour.
- [UI]: Settings shows who is in the Orga.

## 1.0.0

- [UI]: Settings shows the app version and links to this list.
- [UI]: Redesigned Settings page.
- [UI]: Sign out on every device at once from Settings.
- [Strava]: Ready for Strava's larger activity numbers from mid-2027.
- [Teams]: A rider rides for one team at a time (switching deletes their rides, Rynke and badges at the old team).
