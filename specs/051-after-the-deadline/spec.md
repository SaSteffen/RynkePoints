# Feature Specification: After the Qualification Deadline

**Feature Branch**: `051-after-the-deadline`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "After the qualification deadline (issue #434). Mirror the
before-the-window state; rides after the deadline earn every badge they can except Rynke-based
ones; Rynke parts fade under a note like before the window (same parts: peloton, place and list
when Rynke is picked; weekly chart switches to km; ranking starts on km; team total says Stand vom
Stichtag); Road to Paris card on Hamburg's Team page (design canvas
https://claude.ai/artifact/JX89iuuXM1hEJP91Ye813X), a week before the tour until 31 Aug; stages
(date, name, km) set in code as team data, released before the tour; keep tour events too,
settings check refuses mismatched dates; no rider counts; tour quotes only during tour week;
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
- **Stage**: one day of the tour to Paris, set in the team's data with its date, its name (as
  "Hamburg – Bremen") and its distance in km.
- **Tour**: a team's stages of the season, from the first stage day to the last.
- **Tour week**: the days from the first stage to the last, both included.
- **Tour day**: as in feature "season rollover": a team event of the kind "Tour de Paris", created
  by an organiser, at which riders are recorded.
- **Road to Paris**: the new Team page card that shows the tour.

## Clarifications

### Session 2026-12-01

- Q: Which badges do rides after the deadline earn? → A: Every badge they can, up to
  31 August, except those counting Rynke.
- Q: Which parts of the Team page go quiet after the deadline? → A: The same as before the window
  opens: the peloton fades, the place and the list fade when Rynke is picked, the weekly chart
  counts km, the ranking starts on km, and the team total says it shows the result as at the
  deadline.
- Q: Where do the stages come from? → A: They are set in the code as team data, like the
  badges, and released before the tour starts. Nothing about them is measured from Strava.
- Q: Stages and tour days exist side by side; which one wins? → A: Both stay. Tour days keep
  recording who rode and awarding the tour badges; stages draw the card. A tour day on a date that
  is not a stage is refused.
- Q: When does the card show? → A: From seven days before the first stage until the season ends
  on 31 August, at the top of the Team page.
- Q: Rider counts or the km of all riders together? → A: Neither. Not everyone on the tour uses
  the app, so such numbers would be wrong.
- Q: Europe? → A: No tour mode for now: Europe has no stages and no tour days. Everything else
  in this feature applies to Europe too.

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

**Independent Test**: In fake mode with sample stages, pretend the day before the card shows, the
first day it shows, the third stage day and the day after the last stage.

**Acceptance Scenarios**:

1. **Given** Hamburg's stages from 10 to 17 July 2027, **When** a rider opens Team on 2 July,
   **Then** there is no card.
2. **Given** 3 July, **Then** the card "Auf nach Paris" shows at the top of the Team page, above
   the Training/Team switch, in both views: the coin at Hamburg with "Start 10.07.", the figures
   "1.244 km bis Paris", "8 Etappen · 10.–17.07." and "in 7 Tagen · geht's los", and the eight
   stages with day number, name, date and km, none ticked.
3. **Given** 12 July, the third stage day, **Then** the card "Auf dem Weg nach Paris" shows the
   coin after the second stage with "300 km", stages 1 and 2 ticked, stage 3 highlighted as
   "heute", and the figures "300 km gefahren", "944 km noch bis Paris" and "Tag 3 von 8 · heute
   131 km".
4. **Given** 18 July, **Then** the card "Angekommen in Paris" shows the whole road done, every
   stage ticked, and the figures "1.244 km bis Paris", "8 Etappen · 10.–17.07." and "17.07.
   angekommen".
5. **Given** 31 August, **Then** the card still shows; on 1 September it is gone.
6. **Given** any day, **Then** the card shows no number of riders and no km summed over riders.
7. **Given** a rider recorded at the tour days of 10 and 11 July, **When** they open Team on
   12 July, **Then** the card says "Du warst an 2 Tagen dabei: 300 km." with a link to their tour
   badges; before the tour it asks them to say on the Termine tab which days they ride.
8. **Given** a Europe rider on any day, **Then** there is no card.

---

### User Story 5 - Stages are set before the tour and match the tour days (Priority: P2)

The maintainer writes the season's stages into Hamburg's team data and releases them before the
tour. The team settings check refuses stages that don't fit the season. Organisers still create
the tour days and record who rode; a tour day on a date that is not a stage is refused.

**Why this priority**: The card is only as right as the stages; a tour day off the stages would
give badges and a card that disagree.

**Independent Test**: Run the team settings check with stages before the deadline, overlapping,
or without km; create a tour day as an organiser on a stage date and on another date.

**Acceptance Scenarios**:

1. **Given** a stage dated on or before the deadline, after 31 August, or two stages on one day,
   **When** the team settings are checked, **Then** the check fails naming the stage.
2. **Given** a stage without a name or with a distance that isn't a whole number of km above 0,
   **Then** the check fails.
3. **Given** stages from 10 to 17 July, **When** an organiser creates a "Tour de Paris" event on
   13 July, **Then** it is saved as today.
4. **Given** the same stages, **When** an organiser creates or moves a "Tour de Paris" event to
   20 July, **Then** it is refused with a message naming the stage days.
5. **Given** a team without stages, **When** an organiser creates a "Tour de Paris" event, **Then**
   it is refused with a message that the season has no stages yet.

---

### User Story 6 - The monkey talks about the tour during tour week (Priority: P3)

On the tour days, the quote monkey on Team says only tour quotes; before and after, the usual
quotes.

**Why this priority**: Small, but it sets the mood of the week.

**Independent Test**: Open Team in fake mode on the day before the tour and on a stage day.

**Acceptance Scenarios**:

1. **Given** 12 July 2027, a stage day, **When** a Hamburg rider opens Team, **Then** the quote is
   one of Hamburg's tour quotes, as "Morgens Startaufstellung, abends Nudeln. Dazwischen
   Kilometer."
2. **Given** 9 or 18 July, **Then** the quote comes from the usual set.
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
- **No stages in the team data**: no card, no tour quotes; tour days can't be created.
- **A rider recorded at a tour day that is later removed**: their line and their tour badges
  follow, as for badges today.
- **Stages released while the card is already showing** (a fix during tour week): the card follows
  the new stages from the next page load.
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
  of a ride that doesn't count. Its Training Rynke and counted elevation MUST show "–".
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

- **FR-013**: A team's data MUST be able to hold the season's stages: per stage its date, its
  name and its distance in whole km. Hamburg's stages for the 2026/27 season are added before the
  tour, in a release (assumed 8 stages, 10–17 July 2027, until the route is known). Europe has
  none.
- **FR-014**: The team settings check MUST refuse a stage dated on or before the deadline or after
  the season end, two stages on one day, a stage without a name, or a distance that isn't a whole
  number above 0.
- **FR-015**: A team with stages MUST show the Road to Paris card at the top of the Team page,
  above the Training/Team switch, in both views, from seven days before the first stage (but not
  before the day after the deadline) until the season end.
- **FR-016**: The card MUST show a road from the team's start to Paris drawn like the peloton's
  road, a stop at the end of each stage but the last, and the team coin at the end of the last
  stage whose day is over, with a label of the km done (before the tour: the start date).
- **FR-017**: A stage MUST count as done once its day is over (Berlin time); the stage of today
  MUST be highlighted as "heute". Nothing on the card is measured from riders' activities.
- **FR-018**: The card MUST show three figures: before the tour, the km to Paris, the number of
  stages with their dates, and the days until the start; during the tour, the km done, the km
  still to go, and which day it is with today's km; after the last stage, the km to Paris, the
  stages with their dates, and the arrival date.
- **FR-019**: The card MUST list every stage with its day number, name, date and km, ticked once
  done.
- **FR-020**: The card MUST show no number of riders and no km summed over riders.
- **FR-021**: The card MUST show the viewer's own line: before the tour, a pointer to say on the
  Termine tab which days they ride; from the first stage, the number of tour days they are
  recorded at and the sum of those stages' km, with a link to their tour badges; nothing while
  they are recorded at none.
- **FR-022**: The card's title MUST be "Auf nach Paris" before the tour, "Auf dem Weg nach Paris"
  during it and "Angekommen in Paris" after the last stage (German; the card's texts are rider
  texts, in all ten languages, FR-028).

**Tour days**

- **FR-023**: Tour days (feature "season rollover") MUST stay as they are: organisers create them,
  record who rode, and they award the tour badges.
- **FR-024**: Creating or moving a "Tour de Paris" event to a date that is not a stage of the
  season MUST be refused with a message naming the stage days, or saying that the season has no
  stages yet.

**Tour quotes**

- **FR-025**: A team's data MUST be able to hold a set of tour quotes, team content in the team's
  language like the other quotes. Hamburg gets at least four; Europe none.
- **FR-026**: During tour week, the quote monkey MUST pick only from the tour quotes; on every
  other day, never from them.

**Everything else**

- **FR-027**: After the deadline, no notice about pace, the plan or missing Rynke MUST be sent.
- **FR-028**: Every new or changed rider-facing text MUST be in all ten languages, German first,
  except team content (tour quotes, stage names), which follows the team.
- **FR-029**: Up to and including the deadline, every page, result and notice MUST be as today.
- **FR-030**: Fake mode MUST have sample stages for Hamburg and let a maintainer see the states
  before the card, a week before the tour, on a stage day and after arriving, by pretending a day.

### Key Entities

- **Stage**: date, name, distance in km; part of a team's data for a season.
- **Tour quote**: a quote in a team's tour set; shown during tour week only.
- **Ride result**: gains the post-deadline state, besides counting, not counting and pre-window.
- **Tour day**: unchanged team event; its date must be a stage date.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: On every day up to and including the deadline, Hamburg's and Europe's pages,
  results and notices in fake mode are identical before and after the change.
- **SC-002**: A rider out on any day from 1 July to 31 August earns every ride badge the ride
  completes, and 0 Rynke.
- **SC-003**: On 1 July, 0 places on the You page or the Team page say a rider is behind, on
  track, or missing Rynke.
- **SC-004**: A Hamburg rider can tell from the Team page, in under 10 seconds, which stage the
  team is on and how far it is to Paris, on every day of tour week.
- **SC-005**: The card shows on exactly the days from seven days before the first stage to
  31 August, and never for Europe.
- **SC-006**: 100% of quotes shown on stage days are tour quotes, and 0% on other days.

## Assumptions

- The tour is after the deadline; stages before it are refused (FR-014).
- The stage figures in this spec (8 stages, 10–17 July 2027, 1,244 km) are examples until the
  route is known; the release with the real stages goes out before the tour.
- The card's start is the team's home, named by the first stage ("Hamburg"); its end is Paris for
  every team.
- The rider's goal at the deadline is the result kept for the organisers (feature "team
  leaderboard" FR-036); no new record is kept.
- The onboarding tour gets no new steps.
- Europe gets no tour mode now; if it gets stages later, the card works for it unchanged.
- The tour quotes' monkey is the usual quote monkey; a tour-only monkey picture is out of scope.
- Badges for July and August days (as a summer badge) are out of scope; FR-006.
