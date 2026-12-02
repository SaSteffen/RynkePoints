# Feature Specification: After the Qualification Deadline

**Feature Branch**: `051-after-the-deadline`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "After the qualification deadline (issue #434). Mirror the
before-the-window state; rides after the deadline earn every badge they can except Rynke-based
ones; Rynke parts fade under a note like before the window (same parts: peloton, place and list
when Rynke is picked; weekly chart switches to km; ranking starts on km; team total says Stand vom
Stichtag); Road to Paris card on Hamburg's Team page (design canvas
https://claude.ai/artifact/JX89iuuXM1hEJP91Ye813X), a week before the tour until 31 Aug; the
tour's dates are team data, one tour day per date exists by itself, admins set each day's town
and km in the app; km count to the Velodrom; no rider counts; tour quotes only during tour week;
Europe no tour mode for now."

## Overview

From the qualification deadline (Hamburg and Europe: 30 June 2027) to the end of the season
(31 August), the app is in a phase of its own. Rides no longer earn Rynke, and the result at the
deadline is kept for the organisers (feature "team leaderboard" FR-036). Today riders see the same
pages as during training, which simply stop moving: pace bars that say "behind the plan", a
"you still need" list, a peloton and a Rynke ranking frozen in place, rides marked in red. And
rides after the deadline earn no badges, although the season runs on to 31 August.

This feature gives that phase its own state, mirroring the state before the window opens
(feature "season and qualification window"): Rynke parts wait, faded, under a note; ride figures
and badges keep going. And it gives Hamburg's tour to Paris a place in the app: a "Road to Paris"
card on the Team page that follows the tour stage by stage, and quotes for the tour days.

The change to the next season is issue #433; this feature covers only the time before it.

Design draft: https://claude.ai/artifact/JX89iuuXM1hEJP91Ye813X (Team page a week before the tour,
on the morning of tour day 3, and after arriving in Paris; phone and desktop).

Terms:

- **Deadline**: the team's qualification deadline, the last day of its qualification window.
- **After the deadline**: the days after the deadline up to and including 31 August.
- **Post-deadline ride**: a ride after the deadline that meets every other rule. It would count if
  the window were still open.
- **Tour**: a team's ride to Paris in a season, from its first day to its last, starting from its
  start town; all three set in the team's data. They are fixed long before; nothing else about the
  tour is in the team's data.
- **Tour week**: the days from the tour's first day to its last, both included.
- **Tour day**: as in feature "season rollover", a team event of the kind "Tour de Paris" at which
  riders are recorded. From this feature on there is exactly one per date of the tour, and it
  exists by itself: nobody creates, moves or deletes it.
- **Stage**: what a tour day rides: the town where it ends and its distance in km, both set by an
  admin in the app. Its name is built from the towns: the town it starts from (the tour's start
  town or the previous day's town), a dash, and its own town ("Hamburg – Bremen"); a day ending in
  the town it started from is named by that town alone ("Paris").
- **Velodrom**: where the tour ends in Paris, at the end of the tour's last day.
- **Road to Paris**: the new Team page card that shows the tour.

## Clarifications

### Session 2026-12-01

- Q: Which badges do rides after the deadline earn? → A: Every badge they can, up to
  31 August, except those counting Rynke.
- Q: Which parts of the Team page go quiet after the deadline? → A: The same as before the window
  opens: the peloton fades, the place and the list fade when Rynke is picked, the weekly chart
  counts km, the ranking starts on km, and the team total says it shows the result as at the
  deadline.
- Q: Where do the stages come from? → A: Only the tour's first and last day and its start town
  are team data; they are set in stone. Everything else is derived and starts with defaults: one tour day per
  date exists by itself, and an admin sets each day's town and km in the app. Nothing about the
  stages is measured from Strava.
- Q: Stages and tour days exist side by side; which one wins? → A: Neither: they are one thing. A
  stage is what a tour day rides, so they can't disagree. Organisers still record who rode.
- Q: Stage names or town names? → A: Towns; the stage name is built from them. A day may end
  where it started (a city tour of Paris after arriving a day early).
- Q: What do the km count to? → A: Every day's km, city tours included, up to the Velodrom:
  "1.244 km bis zum Velodrom".
- Q: When does the card show? → A: From seven days before the first stage (but not before the
  day after the deadline) until the season ends on 31 August, at the top of the Team page.
- Q: Rider counts or the km of all riders together? → A: Neither. Not everyone on the tour uses
  the app, so such numbers would be wrong.
- Q: Europe? → A: No tour for now: Europe's data holds none, so it has no tour days and no card.
  Everything else in this feature applies to Europe too.
- Q: Is the tour Hamburg's? → A: No. It is team configuration: any team whose data holds a tour
  (dates and start town) gets tour days, the card and the admin fields, with no change to the code.
- Q: Do rides after the deadline count in the km figures? → A: Yes, everywhere km, rides and
  elevation are shown (Team chart and ranking, You page ride figures, organiser ride figures), as
  rides before the window do.
- Q: When is Hamburg's tour? → A: 3 to 10 July 2027, from Hamburg. It is in Hamburg's team data
  from this feature's release; the card shows from 1 July, the day after the deadline.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Rides after the deadline keep earning badges (Priority: P1)

A rider out on 14 July sees the ride in their list, marked as not counting for qualification any
more, in orange rather than red, and it moves their distance, elevation and other ride badges as
any ride before the deadline would.

**Why this priority**: Badges are the only thing a ride still earns after the deadline; without
them July and August give riders nothing back, and the red mark reads like a fault.

**Independent Test**: In fake mode, pretend a day in July, add a ride for a sample rider and check
its mark, its reason, and the badges it moves.

**Acceptance Scenarios**:

1. **Given** a ride on 14 July 2027 that meets every rule, **When** the rider opens their rides,
   **Then** it shows the orange mark "zählt nicht mehr" / "no longer counts", "–" for Training
   Rynke and counted elevation, and the open reason "Die Qualifikation endete am 30.06.2027. Für
   Badges zählt die Fahrt weiter."
2. **Given** a rider 40 km short of a distance badge on 30 June, **When** they ride 50 km on
   2 July, **Then** they earn that badge, dated 2 July.
3. **Given** the same ride, **Then** their Training Rynke, the Training Rynke badges and the team
   Training Rynke badge don't move.
4. **Given** a ride after the deadline that fails another rule (too short), **Then** it shows as
   not counting, in red, with that reason and the deadline reason, and earns no badge.
5. **Given** a ride on 1 September 2027, **Then** it belongs to the next season, as today.
6. **Given** a ride on the deadline day, **Then** it counts for Rynke as today.

---

### User Story 2 - Riders see that the training phase is over (Priority: P1)

After the deadline, the status box on the You page says that qualification ended on the deadline,
whether the rider reached their goal then, and that their rides keep earning badges until
31 August. The countdown, the plan sentence, "you still need" and "behind the plan" are gone.

**Why this priority**: Today a rider who qualified can read "Du liegst hinter dem Plan" in July;
that is wrong and discouraging.

**Independent Test**: Open the You page of a sample rider who reached the goal and of one who
didn't, on 1 July, in fake mode.

**Acceptance Scenarios**:

1. **Given** a rider who reached the Training goal and the Team goal at the deadline, **When**
   they open the You page on 1 July 2027, **Then** the status box says that qualification ended on
   30.06.2027, that they reached their goal, and that their rides earn badges until 31.08.2027,
   with no countdown, no plan sentence and no "Dir fehlen noch".
2. **Given** a rider who hadn't reached their goal at the deadline, **Then** the status box says
   that qualification ended, without naming what was missing, and the same badge sentence.
3. **Given** either rider, **Then** their Rynke gauges show the result at the deadline, titled as
   such, and the season chart ends on the deadline.
4. **Given** a rider who connects on 10 July 2027, **When** they open the You page, **Then** the
   status box says that qualification ended on 30.06.2027 and that their rides earn badges until
   31.08.2027, with no goal sentence; their rides since 1 September are listed, those after the
   deadline with the orange mark.

---

### User Story 3 - The Team page's Rynke parts wait under a note (Priority: P1)

After the deadline, the Team page works as it does before the window opens: the team total says
the figure is the one at the deadline, the peloton waits faded under a note, the weekly chart
shows the team's km, and the ranking starts on km. Picking Rynke in the ranking shows the place
and the list faded under the same note.

**Why this priority**: A frozen Rynke page all summer looks broken; the km parts keep moving.

**Independent Test**: Open Hamburg's Team page in fake mode on 29 June and on 1 July 2027.

**Acceptance Scenarios**:

1. **Given** 1 July 2027, **When** a rider opens Team, **Then** the team total keeps its Rynke
   figure with the line "Stand vom Stichtag, 30.06.2027".
2. **Given** the same day, **Then** the peloton shows faded and out of reach under the note "Seit
   dem Stichtag am 30.06.2027 zählen keine Rynke mehr. Ab der neuen Saison füllt sich das hier
   wieder."
3. **Given** the same day, **Then** the weekly chart is "Kilometer Woche für Woche", counting the
   team's rides from the season start to today, and the ranking opens on km.
4. **Given** the rider picks Rynke in "Rangliste nach", **Then** the place card and the list show
   faded under the same note.
5. **Given** the Team view (Team Rynke), **Then** its ranking and chart show faded under the same
   note.
6. **Given** 30 June 2027, the deadline day, **Then** the Team page is as today.

---

### User Story 4 - Hamburg follows the tour on the Team page (Priority: P2)

From a week before the tour, Hamburg's Team page opens with the Road to Paris card: a road from
Hamburg to Paris drawn like the peloton's, a stop per stage, the team coin moving along, three
figures and the list of stages. During the tour the coin moves on after each stage; after the last
one the card says the team arrived and stays until the season ends.

**Why this priority**: The tour is the high point of the season; the card gives it a place in the
app for those who ride and those who follow from home.

**Independent Test**: In fake mode with the sample tour, pretend the day before the card shows,
the first day it shows, the third tour day and the day after the last.

**Acceptance Scenarios**:

1. **Given** Hamburg's tour from 3 to 10 July 2027 with every day's town and km set, **When** a
   rider opens Team on 30 June, the deadline day, **Then** there is no card.
2. **Given** 1 July, **Then** the card "Auf nach Paris" shows at the top of the Team page, above
   the Training/Team switch, in both views: the coin at Hamburg with "Start 03.07.", the figures
   "1.244 km bis zum Velodrom", "8 Etappen · 03.–10.07." and "in 2 Tagen · geht's los", and the
   eight stages with day number, name, date and km, none ticked.
3. **Given** 5 July, the third tour day, **Then** the card "Auf dem Weg nach Paris" shows the
   coin after the second stage with "300 km", stages 1 and 2 ticked, stage 3 highlighted as
   "heute", and the figures "300 km gefahren", "944 km noch bis zum Velodrom" and "Tag 3 von 8 ·
   heute 131 km".
4. **Given** 11 July, **Then** the card "Angekommen in Paris" shows the whole road done, every
   stage ticked, and the figures "1.244 km bis zum Velodrom", "8 Etappen · 03.–10.07." and
   "10.07. angekommen".
5. **Given** 31 August, **Then** the card still shows; on 1 September it is gone.
6. **Given** any day, **Then** the card shows no number of riders and no km summed over riders.
7. **Given** a rider recorded at the tour days of 3 and 4 July, **When** they open Team on
   5 July, **Then** the card says "Du warst an 2 Tagen dabei: 300 km." with a link to their tour
   badges; before the tour it asks them to say on the Termine tab which days they ride.
8. **Given** a Europe rider on any day, **Then** there is no card.
9. **Given** the tour arrives in Paris on 9 July and 10 July is a city tour with the town
   "Paris" and 40 km, **Then** stage 8 is named "Paris", "bis zum Velodrom" counts its 40 km too,
   and the card says "Angekommen in Paris" from 11 July.
10. **Given** a tour whose first day is 20 July, **Then** the card shows from 13 July, seven days
    before, and not on 12 July.

---

### User Story 5 - Admins set the stages; the tour days are there by themselves (Priority: P2)

The tour's first and last day and its start town are in Hamburg's team data (3 to 10 July 2027,
from Hamburg), released with this feature. From then on there is one tour day per date on the Termine tab, and nobody creates, moves or deletes
them. An admin sets each day's town and km on the tour day's page (where organisers edit an event
and record who rode), whenever the route is known or changes. Organisers record who rode, as for
any team event.

**Why this priority**: The card is only as right as its stages; with one tour day per date and
the stage kept on it, the card, the tour days and the tour badges can't disagree.

**Independent Test**: Run the team settings check with tour dates before the deadline or the
wrong way round; in fake mode, open Termine, then set towns and km as an admin and watch the card.

**Acceptance Scenarios**:

1. **Given** a tour whose first day is on or before the deadline, whose last day is after
   31 August, whose last day is before its first, that has no start town, or a team with a tour
   whose event kinds lack "Tour de Paris", **When** the team settings are checked, **Then** the
   check fails naming the problem.
2. **Given** Hamburg's tour from 3 to 10 July 2027, **When** anyone opens Termine, **Then** it
   lists eight "Tour de Paris" days, 3 to 10 July, and riders can say which ones they ride.
3. **Given** the same tour, **When** an organiser creates an event, **Then** "Tour de Paris" is not
   among the kinds they can pick, and a tour day can't be moved or deleted.
4. **Given** an admin, **When** they open a tour day's page, **Then** they see its date and kind
   fixed, its stage name as it will show, and fields for its town and km, which they can save;
   there is no delete button. An organiser who is not an admin sees the town and km but can't
   change them.
5. **Given** no town set for day 3, **Then** the card names it "Etappe 3".
6. **Given** a day without km, **Then** the stage list shows "–" for it, and the card shows no
   km figure, no km label on the coin and no km in the rider's line until every day has its km;
   the coin still moves day by day.
7. **Given** a town and km that an admin changes during tour week, **Then** the card shows the
   change on the next page load.
8. **Given** Europe's team data with a tour added (dates, start town) and nothing else changed,
   **Then** Europe gets its tour days, the card in the rider's language and the admin fields, as
   Hamburg does.

---

### User Story 6 - The monkey talks about the tour during tour week (Priority: P3)

On the tour days, the quote monkey on Team says only tour quotes; before and after, the usual
quotes.

**Why this priority**: Small, but it sets the mood of the week.

**Independent Test**: Open Team in fake mode on the day before the tour and on a tour day.

**Acceptance Scenarios**:

1. **Given** 5 July 2027, a tour day, **When** a Hamburg rider opens Team, **Then** the quote is
   one of Hamburg's tour quotes, as "Morgens Startaufstellung, abends Nudeln. Dazwischen
   Kilometer."
2. **Given** 2 or 11 July, **Then** the quote comes from the usual set.
3. **Given** a Europe rider in July, **Then** they never see a tour quote.

### Edge Cases

- **Deadline day**: belongs to the window: rides count, the page is as today. The after-deadline
  state starts the next day.
- **A ride edited on Strava from before to after the deadline** (start date changed): checked
  again, as any re-checked ride (feature "ride edit recheck"); it loses its Rynke and keeps its
  badges if it still earns them.
- **Results kept at the deadline** (feature "team leaderboard" FR-036): unchanged; the You page's
  goal sentence reads the same result.
- **A rider who must reconnect after the deadline**: as today; their kept result stays.
- **Tour week before the card week ends**: the card shows from seven days before the first stage;
  if the deadline is later than that, the card still waits for the day after the deadline.
- **No tour in the team data**: no card, no tour quotes, no tour days.
- **"Tour de Paris" events saved before this feature**: those of earlier seasons stay as they are.
  One of this season on a tour date becomes that date's tour day, with its records; one on another
  date stays with its records and badges, but isn't on the card.
- **Two "Tour de Paris" events on one tour date** (made before this feature): the older one is the
  tour day; the other is removed by the daily run if nobody is recorded at it, else it stays with
  its records, off the card.
- **Tour dates changed in a later release** (not expected; the dates are set in stone): a tour day
  that has recorded riders and falls outside the new dates stays, as above; one without stays only
  if it is in the new dates.
- **A day ending where it started** (a city tour): named by the town alone, a stretch of road
  of its own on the card, its km counted to the Velodrom.
- **Team events after the deadline other than tour days**: earn nothing, as today.
- **Notifications**: no notice about pace, the plan or Rynke missing is sent after the deadline;
  badge notices are sent as for any badge.
- **The onboarding tour after the deadline**: shows the pages as they are; a step on a faded part
  shows it faded with its note.

## Requirements *(mandatory)*

### Functional Requirements

**Rides and badges after the deadline**

- **FR-001**: A ride after the deadline that meets every other rule MUST be listed wherever rides
  are listed with its own mark, "zählt nicht mehr" / "no longer counts", in orange, never the red
  of a ride that doesn't count. Its Training Rynke and counted elevation MUST show "–". It MUST
  count in every ride figure (km, rides, elevation) on the You page, the Team page and the
  organisers' pages, as a pre-window ride does.
- **FR-002**: Its reason MUST say that qualification ended on the deadline and that the ride
  still counts for badges ("Die Qualifikation endete am 30.06.2027. Für Badges zählt die Fahrt
  weiter."), replacing today's "Nach dem Stichtag am {date}." for these rides. Its "Warum?" box
  MUST be open, as for a pre-window ride.
- **FR-003**: A ride after the deadline that fails another rule MUST show as not counting (red),
  with its reasons and the deadline reason.
- **FR-004**: Badges about rides, runs or swims, personal and team, MUST count the season's
  activities that meet every rule but the window, from the season start to the season end
  (31 August), replacing feature "season and qualification window" FR-014's "up to the
  deadline".
- **FR-005**: Badges counting Rynke (the Training Rynke badges and the team Training Rynke badge)
  and team events other than tour days MUST NOT move after the deadline.
- **FR-006**: Which badges a team lists MUST stay as today; this feature adds no badge.

**The You page**

- **FR-007**: After the deadline, the You page's status box MUST say that qualification ended on
  the deadline, whether the rider reached their goal then (from the result kept at the deadline),
  and that rides earn badges until the season end. It MUST NOT show the countdown, the plan
  sentence, "Dir fehlen noch" or the pace verdict.
- **FR-008**: A rider with no result kept at the deadline (connected after it) MUST get the same
  box without the goal sentence.
- **FR-009**: The Rynke gauges MUST show the Rynke at the deadline, titled as the result at the
  deadline, and the season chart MUST end on the deadline.

**The Team page**

- **FR-010**: After the deadline, the Team page MUST treat its Rynke parts as it does before the
  window opens: the team total keeps its figure with the line "Stand vom Stichtag, {date}"; the
  peloton fades under a note; the weekly chart counts the team's km from the season start to
  today; the ranking opens on km; with Rynke picked, the place card and the list fade under the
  note.
- **FR-011**: The Team view (Team Rynke) MUST show its ranking and its chart faded under the same
  note.
- **FR-012**: The note MUST say that Rynke stopped counting on the deadline and that the part
  fills again in the new season.

**Road to Paris**

- **FR-013**: A team's data MUST be able to hold the season's tour: its first and its last day
  and its start town. Hamburg's tour for the 2026/27 season is 3 to 10 July 2027, from Hamburg,
  set in the release of this feature. Europe has none.
- **FR-014**: The team settings check MUST refuse a tour whose first day is on or before the
  deadline, whose last day is after the season end, whose last day is before its first, or that
  has no start town.
- **FR-014a**: For every date of the tour there MUST be exactly one tour day, without anyone
  creating it. Organisers MUST NOT be able to create a "Tour de Paris" event, nor move or delete a
  tour day; they record who rode as for any team event.
- **FR-014b**: An admin, and nobody else, MUST be able to set each tour day's town (free text) and
  distance (a whole number of km above 0) on the tour day's page, at any time in the season, and
  to clear them. Both start empty. On that page the date and the kind can't be changed and there
  is no delete.
- **FR-014c**: A stage's name MUST be built from the towns: the town it starts from (the tour's
  start town for the first day, else the previous day's town), " – ", and its own town; a day whose
  town is the town it starts from is named by that town alone; a day without a town is named
  "Etappe {n}". The last day ends at the Velodrom.
- **FR-014d**: Whether a team has a tour MUST be team configuration only: a team gets tour days,
  the card, the admin fields and tour quotes exactly when its data holds a tour, and no code names
  a team for any of it. The team settings check MUST refuse a tour on a team whose event kinds lack
  "Tour de Paris".
- **FR-015**: A team with a tour MUST show the Road to Paris card at the top of the Team page,
  above the Training/Team switch, in both views, from seven days before the tour's first day (but
  not before the day after the deadline) until the season end.
- **FR-016**: The card MUST show a road from the tour's start town to the Velodrom drawn like the
  peloton's road, a stop at the end of each stage but the last, and the team coin at the end of
  the last stage whose day is over, with a label of the km done (before the tour: the start date).
- **FR-017**: A stage MUST count as done once its day is over (Berlin time); the stage of today
  MUST be highlighted as "heute". Nothing on the card is measured from riders' activities.
- **FR-018**: The card MUST show three figures: before the tour, the km to the Velodrom, the
  number of stages with their dates, and the days until the start; during the tour, the km done,
  the km still to the Velodrom, and which day it is with today's km; after the last stage, the km
  to the Velodrom, the stages with their dates, and the arrival date. Every day's km counts,
  a city tour's too.
- **FR-018a**: While any day has no km, the card MUST leave out every km figure, the coin's km
  label and the km in the viewer's line, and show the rest.
- **FR-019**: The card MUST list every stage with its day number, name, date and km ("–" while
  unset), ticked once done.
- **FR-020**: The card MUST show no number of riders and no km summed over riders.
- **FR-021**: The card MUST show the viewer's own line: before the tour, a pointer to say on the
  Termine tab which days they ride; from the first stage, the number of tour days they are
  recorded at and the sum of those stages' km, with a link to their tour badges; nothing while
  they are recorded at none.
- **FR-022**: The card's title MUST be "Auf nach Paris" before the tour, "Auf dem Weg nach Paris"
  during it and "Angekommen in Paris" after the last stage (German; the card's texts are rider
  texts, in all ten languages, FR-028).

**Tour days**

- **FR-023**: Tour days (feature "season rollover") MUST otherwise stay as they are: riders say on
  Termine which ones they ride, organisers record who rode, and they award the tour badges.
- **FR-024**: "Tour de Paris" events saved before this feature MUST keep their records and
  badges; one of the current season on a tour date MUST become that date's tour day.

**Tour quotes**

- **FR-025**: A team's data MUST be able to hold a set of tour quotes, team content in the team's
  language like the other quotes. Hamburg gets at least four; Europe none. A team with a tour but
  no tour quotes keeps its usual quotes during tour week.
- **FR-026**: During tour week, the quote monkey MUST pick only from the tour quotes; on every
  other day, never from them.

**Everything else**

- **FR-027**: After the deadline, no notice about pace, the plan or missing Rynke MUST be sent.
- **FR-028**: Every new or changed rider-facing text MUST be in all ten languages, German first,
  except team content (tour quotes, stage names), which follows the team.
- **FR-029**: Up to and including the deadline, every page, result and notice MUST be as today,
  except that a team with a tour lists its tour days, under their stage names, from the release
  on (FR-014a), and that the badge tips reckon with badges counting to the season end (FR-004):
  their distance, elevation and similar tips run to 31 August, so a rider may see a different
  first tip than before.
- **FR-030**: Fake mode MUST have a sample tour for Hamburg with towns and km set (one day a city
  tour of Paris) and let a maintainer see the states before the card, on the first day it shows, on a
  tour day and after arriving, by pretending a day.

### Key Entities

- **Tour**: first and last day, start town; part of a team's data for a season.
- **Tour day**: a team event of the kind "Tour de Paris", one per tour date, existing by itself;
  gains a town and a distance in km, set by an admin, both optional.
- **Stage**: not stored; derived from a tour day and the one before it (name, km, done or not).
- **Tour quote**: a quote in a team's tour set; shown during tour week only.
- **Ride result**: gains the post-deadline state, besides counting, not counting and pre-window.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: On every day up to and including the deadline, Hamburg's and Europe's pages,
  results and notices in fake mode are identical before and after the change, but for Hamburg's
  tour days (their dates and stage names on Termine and in the organiser list) and the badge tips
  (FR-029).
- **SC-002**: A rider out on any day from 1 July to 31 August earns every ride badge the ride
  completes, and 0 Rynke.
- **SC-003**: On 1 July, 0 places on the You page or the Team page say a rider is behind or
  missing Rynke, or give a pace verdict; the monkey's quotes come from its on-track set only.
- **SC-004**: A Hamburg rider can tell from the Team page, in under 10 seconds, which stage the
  team is on and how far it is to the Velodrom, on every day of tour week.
- **SC-005**: The card shows on exactly the days from seven days before the first stage (but
  not before the day after the deadline) to 31 August, and never for a team without a tour.
- **SC-006**: 100% of quotes shown on tour days are tour quotes, and 0% on other days.

## Assumptions

- The tour is after the deadline; a tour before it is refused (FR-014).
- Hamburg's tour dates (3 to 10 July 2027) are real; the towns and km in this spec (8 stages,
  1,244 km) are examples, the real ones come from an admin.
- The card's start is the tour's start town from its team data ("Hamburg"); its end is the
  Velodrom in Paris for every team.
- "Admin" is the role of feature "roles"; organisers who are not admins can't change towns or km.
- No route service is used: km are typed by an admin, not computed from the towns.
- The rider's goal at the deadline is the result kept for the organisers (feature "team
  leaderboard" FR-036); no new record is kept.
- The onboarding tour gets no new steps.
- Europe has no tour now; giving it or any later team one is a change to its team data only
  (FR-014d).
- The tour quotes' monkey is the usual quote monkey; a tour-only monkey picture is out of scope.
- Badges for July and August days (as a summer badge) are out of scope; FR-006.
