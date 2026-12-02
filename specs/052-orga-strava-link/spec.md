# Feature Specification: Orga Rider Name Links to Strava

**Feature Branch**: `orga-strava-link`

**Created**: 2026-12-02

**Status**: Draft

**Input**: User description: "Orga › Rider overview (organiser rider list): the rider's name links to the rider's Strava profile instead of the Rynke corrections page; corrections move behind an explicit edit control. Name opens the Strava profile in a new tab with a small external-link arrow, \"View on Strava\" as hover text; the separate \"Auf Strava ansehen\" link for duplicate first names goes away there. Desktop table: a pencil button beside the coins in the Korrekturen column, coins and pencil together under the heading. Phone: an outlined \"Rynke korrigieren\" button at the end of an opened rider row. Both lead to the existing corrections page, which stays unchanged. Every team, both table views. Design draft: https://claude.ai/artifact/9GtM44cNqsPGbMrgUNb3fB"

## Context and terms

Orga › Rider lists every rider: on a wide screen as a table (in figures or in
percent), on a phone as a list whose rows open. In both, the rider's first name
is underlined like a link and leads to the **corrections page** ("Korrekturen
für …"), where organisers add a Rynke correction. Organisers don't expect that:
an underlined name reads as "show me this person", not "change their Rynke".

Today a link to the rider's **Strava profile** ("Auf Strava ansehen") appears
beside the name only when two riders share a first name (feature 004, FR-022).

- **Strava profile link**: a plain link to the rider's public profile on Strava.
  The app reads nothing through it and writes nothing to Strava.
- **Correction control**: the new way to the corrections page: a pencil button
  in the table, a "Rynke korrigieren" button in an opened phone row.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Look a rider up on Strava (Priority: P1)

An organiser sees a rider who needs a push and wants to see who it is and what
they've been riding. They click the rider's name and Strava's profile of that
rider opens in a new tab, while the rider list stays open.

**Why this priority**: it is what the underlined name promises; today it leads
somewhere unexpected.

**Independent Test**: as an organiser on Orga › Rider, the name of every rider,
in the table and in an opened phone row, leads to that rider's Strava profile in
a new tab; hovering it shows "Auf Strava ansehen".

**Acceptance Scenarios**:

1. **Given** an organiser on Orga › Rider on a wide screen, **When** they click a
   rider's name in the table, **Then** that rider's Strava profile opens in a new
   tab and Orga › Rider stays open in the first.
2. **Given** the same on a phone, **When** they open a rider's row and tap the
   name there, **Then** the same happens.
3. **Given** a rider's name, **When** the organiser hovers it, **Then** "Auf Strava
   ansehen" (in the organiser's language) shows as its hint, and a small arrow
   beside the name shows that the link leaves the app.
4. **Given** two riders with the same first name, **When** the organiser looks at
   their rows, **Then** each name leads to that rider's own profile, and no
   separate "Auf Strava ansehen" link appears beside either.
5. **Given** a screen reader, **When** it reaches a name, **Then** it announces
   the name, that it opens Strava, and that it opens in a new window.

---

### User Story 2 - Correct a rider's Rynke on purpose (Priority: P1)

An organiser wants to add a correction for a rider. On a wide screen they click
the pencil beside the rider's correction coins; on a phone they open the rider's
row and tap "Rynke korrigieren". Either leads to the rider's corrections page,
which works as before.

**Why this priority**: without it organisers lose their way to corrections once
the name leads to Strava.

**Independent Test**: as an organiser, every rider row has a correction control
that leads to that rider's corrections page; nothing else in the list leads
there.

**Acceptance Scenarios**:

1. **Given** the table, **When** the organiser looks at the Korrekturen column,
   **Then** every row shows the Training and Team coins with the correction sums
   and a pencil button right beside them, all under the column's heading.
2. **Given** the pencil of a rider, **When** the organiser hovers it, **Then**
   "Rynke korrigieren" shows as its hint; a screen reader announces "Rynke
   korrigieren für <first name>".
3. **Given** the pencil, **When** the organiser activates it, **Then** the
   rider's corrections page opens in the same tab.
4. **Given** an opened rider row on a phone, **When** the organiser scrolls to its
   end, **Then** an outlined "Rynke korrigieren" button with a pencil is there,
   and it opens the rider's corrections page.
5. **Given** the corrections page, **When** it opens, **Then** it looks and works
   as today, its back link included.

### Edge Cases

- **Both table views**: the table in figures and the table in percent behave the
  same.
- **Teams without Team Rynke**: the pencil sits beside the Training coin alone,
  as the coins do today.
- **Every team**: the change is the same for each team; no team-specific text.
- **Profile not visible**: what a Strava profile shows is the rider's own Strava
  privacy setting; the app links regardless and shows nothing in its place.
- **Other places with the duplicate-name link** (the open-requests box, the
  attendance page, the progress graphs' legend): unchanged, out of scope.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: On Orga › Rider, the rider's first name in the table (both views)
  and in an opened phone row MUST link to that rider's Strava profile, for every
  rider, and MUST NOT lead to the corrections page any more.
- **FR-002**: The Strava profile link MUST open in a new tab or window and MUST
  NOT give Strava a handle on the app's page.
- **FR-003**: The name link MUST show a small arrow after the name that marks it
  as leaving the app, MUST carry "Auf Strava ansehen" (in the organiser's
  language) as its hover hint, and MUST give screen readers the name, that it
  opens Strava, and that it opens in a new window.
- **FR-004**: The separate "Auf Strava ansehen" link beside a duplicate first
  name MUST NOT appear on Orga › Rider any more; the name does its job.
- **FR-005**: Every table row MUST show a pencil button beside the correction
  coins in the Korrekturen column, with "Rynke korrigieren" as hover hint and
  "Rynke korrigieren für <first name>" for screen readers, leading to the rider's
  corrections page.
- **FR-006**: The correction coins and the pencil MUST sit together under the
  Korrekturen heading (today the coins sit left of it).
- **FR-007**: Every opened phone row MUST end with an outlined "Rynke korrigieren"
  button with a pencil, leading to the rider's corrections page.
- **FR-008**: The correction controls MUST be at least as large as the app's
  minimum touch target and reachable by keyboard.
- **FR-009**: The corrections page MUST stay unchanged.
- **FR-010**: New text (the correction button, its screen-reader label, the
  new-window hint) MUST be in the catalogs in all ten languages; the hover hint
  reuses the existing "Auf Strava ansehen".
- **FR-011**: The link MUST NOT call Strava: no request, nothing read or written.
- **FR-012**: Only organisers MUST see the links and controls, as today.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: From Orga › Rider an organiser reaches any rider's Strava profile
  in one click or tap on a wide screen and in two on a phone (open the row, tap
  the name).
- **SC-002**: An organiser reaches any rider's corrections page in one click on a
  wide screen and two taps on a phone.
- **SC-003**: No element on Orga › Rider leads to the corrections page except the
  correction controls.
- **SC-004**: Every new text exists in all ten languages.

## Assumptions

- **Strava's guidelines**: Strava asks for "View on Strava" as the text of links
  to Strava data. The user decided on 2026-12-02 that the name stays the link
  text and "Auf Strava ansehen" goes into its hover hint.
- **No consent change**: organisers already see who each rider is by first name
  and already get this link when first names collide; the rider's Strava number
  is already in the corrections page's address. The app reads and shares no new
  Strava data, so the consent and privacy texts stay as they are.
- The corrections page keeps its plain heading; it gets no Strava link.
- Design draft: https://claude.ai/artifact/9GtM44cNqsPGbMrgUNb3fB
