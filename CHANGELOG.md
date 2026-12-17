# Changelog

What changed in each version of the app, newest first. The app shows this list
on its changelog page, linked from Settings.

<!--
Every release adds its version at the top, in the pull request that raises the
version in package.json (README "Releasing", the release skill); a test keeps
the two equal. The app reads this file, so it keeps one shape: after this
introduction, a "## X.Y.Z" heading per version, then one "- " line per change
(a long one may go on in lines indented by two spaces). The entries are plain
English sentences for the administrators, without formatting or links, and
name no team, place or rider: every team shows the same list.
-->

## 1.11.0

- In the peloton, a rider far ahead no longer rides alone in the breakaway while others are clearly ahead of the bunch too: everyone with more than twice the middle rider's Rynke now joins them. A rider far ahead of an even team still rides alone.

## 1.10.0

- Badge pictures now show natural colours: green meadows and trees, grey roads and rock, red Santa hats and colourful presents, where many used to be drawn in gold or cream. 25 badges have new colours; Rynke looks the same everywhere.
- Riders disconnecting from Strava no longer count toward the warning about Strava requests on the usage page.

## 1.9.2

- On the phone, the number on the Orga and Admin tabs now sits at the corner of the tab's icon, also when another tab is selected.

## 1.9.1

- Each call to Strava now waits for one database step afterwards instead of three, so imports, new rides and the checks for edited rides get through their work sooner.
- The number on the Admin tab reads only today's and yesterday's usage figures, so every page an administrator opens loads with less work. The usage view itself still shows all its days.

## 1.9.0

- The winter badges from November to February now count a day with an outdoor ride of at least 2 km, even when the ride itself doesn't count because of its pauses. A shorter ride no longer makes a winter day, and a ride kept out by its pauses still earns no Rynke.

## 1.8.0

- A ride on an indoor trainer counts as a virtual ride even when the trainer app names it an e-bike ride. E-bike rides outdoors still don't count. This is a new rules version.

## 1.7.1

- Riders who hide a ride's start time and ride more than once a day are checked for edited rides again. Their check used to fail every hour, so the usage view warned daily that riders waited over 24 hours and that a list was in the wrong order.

## 1.7.0

- Virtual rides no longer need a lowest average speed where a team's rules say so, so an indoor climb that ends on the summit counts. Rides outdoors keep their lowest speed, and the rules handout names the change.

## 1.6.2

- Strava's notices about a rider's rides now go only to the rider's own team instead of to every team.

## 1.6.1

- Right after connecting, the app says the Strava connection worked and that the rider's rides are being imported. The line counting the import says it comes from Strava, and when the first import ends it says all rides since the season start are in.

## 1.6.0

- Rides after the qualification deadline keep earning badges but no more Rynke, and show why. The You page says qualifying is over and whether the goal was reached; the Team page fades its Rynke parts and keeps the total as it stood at the deadline.
- From a week before the tour until the end of August, the Team page opens with the road to Paris: the stages, the coin, the team's figures and the rider's own days.
- On the organisers' rider list, a rider's name opens their Strava profile; corrections are now behind a pencil, or a button in an opened row on phones. A rider whose first import is still running is marked so.
- The start page leads new riders through one screen at a time: join the team club, agree, then what happens on Strava's page. Connect with Strava works once they tap OK. The consent text now says only bike rides earn Rynke; runs and swims only count towards badges.

## 1.5.3

- A season import that never started or got stuck now starts again when the rider signs in again, and the admin list shows each import as waiting to start, running, stuck or done.

## 1.5.2

- Rider pages answer faster: each page now waits for one trip to the database instead of two or three, and what a page marks as seen is saved after the page is sent.

## 1.5.1

- The ride re-check reads each rider's newest 50 activities instead of 200, and each team makes 75 re-checks a day instead of 150, so the app stays within its computing limits. Every rider is still checked at least once a day; an edit to an older ride is no longer picked up, but renaming that ride still works.

## 1.5.0

- The Team page's total card shows both sides of the team's coin, with the team's own side in front.
- When installing the app on Android, riders see a note that it can take up to two minutes to appear on the home screen.

## 1.4.0

- Each day warning in the usage view's list (Strava calls, ride re-check, gateway routing) has a button to mark it as seen. It then leaves that administrator's list and the Admin tab's number; the day's table keeps its mark, and a new reason brings it back.
- Gateway routing no longer warns of a possible miss on the day a team sends its first full list.

## 1.3.0

- The usage view starts with a list of what needs a look, worst first, and says so in one line when everything is within limits.
- Every usage figure has a third, earlier level, Hinweis, at 25 % for now. Administrators who turned alerts on get a notification for it too.
- Strava's and Cloudflare's figures are rows with a bar marked at each level; a row opens to its levels, how the teams share it and its history.
- The waiting work, Strava calls, ride re-check, gateway routing and CPU time are rows with one line each, and the alerts setting is a switch.
- The Admin tab and Usage show how many usage marks need a look.
- The CPU time row shows a graph of the season: each week's highest daily median CPU time for this team, the other teams and the gateway. Its table shows the median next to the slowest runs.

## 1.2.0

- The Admin tab now opens on Riders and Roles.
- The usage view shows how much CPU time the app used each day, against the free allowance.
- With more than one team on the same Strava app, each new or changed ride from Strava now reaches only the teams the rider belongs to.
- Rides from before the season are found faster.

## 1.1.0

- The admin view's Riders tab is now Riders and Roles. Administrators give and take the Orga and Admin roles there; an administrator is always in the Orga too, and nobody changes their own role.
- One search on Riders and Roles finds every rider, a red line shows only when a rider's connection needs attention, and Change on a row shows their connection, their role and Remove.
- A rider whose role changed sees a card about it the next time they open the app, and someone new in the Orga can start a tour of the Orga tab.
- Settings shows the Orga and the administrators who is in the Orga, with a link for administrators to change it.

## 1.0.0

- The app has a version number. Settings shows it and links to this list of changes.
- Settings is one page of grouped rows instead of nine cards, with the Strava connection on top.
- A rider can sign out on every device at once from Settings. Signing in at one team no longer counts at another.
- Strava's very large activity and athlete numbers, expected from mid-2027, are kept exactly.
- A rider rides for one team at a time. Someone who already rides for another team chooses at sign-in to stay there or switch, and switching deletes their rides, Rynke and badges at the old team. Guests may still be on more than one team.
