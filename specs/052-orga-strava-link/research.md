# Research: Orga Rider Name Links to Strava

All decisions below were made while drafting the design and writing the spec;
nothing is left open.

## R1: Where the Strava address comes from

**Decision**: Build the profile address from the rider's athlete ID with one
small helper that the duplicate-name links already use
(`https://www.strava.com/athletes/<id>`). The name link uses that helper for every
rider. The rider's `profileLink` field stays as it is (set only for a duplicate
first name), because the progress graphs' legend still reads it.

**Rationale**: The address is already built in `withProfileLinks`; pulling it
into one exported helper keeps it in one place. Removing `profileLink` would
change the legend, which the spec keeps out of scope.

**Alternatives considered**: Setting `profileLink` for every rider. Rejected:
that would make the legend, the open-requests box and the attendance page link
every name too.

## R2: The name link's markup

**Decision**: In the shared `nameLinks` helper of the overview page (used by the
table in figures, the table in percent and both phone row bodies), the name
becomes
`<a class="strava-name" href="…/athletes/<id>" target="_blank" rel="noopener" title="Auf Strava ansehen">`,
holding the name, the existing external-link arrow, and a visually hidden
"(auf Strava, öffnet in neuem Fenster)". The separate `rider-profile` link is no
longer rendered there.

**Rationale**: One helper feeds all four places, so they can't differ (spec edge
case "both table views"). `rel="noopener"` is what the landing page's club link
already uses and is what FR-002 asks for. `title` gives the hover hint the user
asked for, reusing the existing "Auf Strava ansehen" key (FR-010). The hidden
text gives screen readers the destination and the new window (FR-003).

**Alternatives considered**: `rel="noopener noreferrer"`. Not needed: the
address carries nothing private, and the app's other Strava link uses
`noopener` alone. `aria-describedby` for the hint: more markup for the same
result.

## R3: The arrow and the pencil

**Decision**: Move the landing page's "opens elsewhere" arrow into the shared
icons module, unchanged, and use it in both places. Add a pencil icon there in
the same stroke style as the other icons. The arrow next to the name is sized
down (about 14 px) and slightly faded, as in the draft.

**Rationale**: One arrow for "leaves the app" across the app; the landing page's
markup stays byte for byte the same. The icons module is where every other
inline icon lives.

**Alternatives considered**: A second arrow drawn for this page. Rejected:
two icons for one meaning.

## R4: The correction controls

**Decision**:
- Table (both views): the Korrekturen cell wraps the coins and an
  `icon-button` link with the pencil in one right-aligned group. The link has
  `title="Rynke korrigieren"` and `aria-label="Rynke korrigieren für <name>"` and
  goes to `/organiser/riders/<id>` in the same tab. The pencil is in every row,
  whatever the correction sums are.
- Phone rows (both bodies): the body ends with a paragraph holding a
  `button-outlined` link with the pencil and "Rynke korrigieren", to the same
  address.

**Rationale**: `icon-button` and `button-outlined` already meet the app's touch
target (`--rp-tap`, 44 px) and show focus and hover, so FR-008 comes for free.
A link, not a button, because it goes to a page. In the draft, putting the coins
and the pencil in one right-aligned group placed both under the right-aligned
heading (FR-006); the build checks this on a 1280 px screenshot.

**Alternatives considered**: A pencil beside the name. Rejected in the draft:
it would crowd the name link and sit far from the correction figures.

## R5: New text

**Decision**: Three new keys in all ten catalogs, German the source:

| Key | de | en |
|---|---|---|
| `organiser.overview.correct` | Rynke korrigieren | Correct Rynke |
| `organiser.overview.correct.label` | Rynke korrigieren für {name} | Correct Rynke for {name} |
| `organiser.overview.profile.opens` | auf Strava, öffnet in neuem Fenster | on Strava, opens in a new window |

The hover hint reuses `organiser.attendance.profile`.

**Rationale**: FR-010. The same words serve every team: the text names no team
and no event kind.

## R6: The organiser tour's example team

**Decision**: The example rows render through the same helper and so get the
same Strava links and pencils. The example sits in an `inert` block, so none of
it can be clicked or focused, as with today's links to the corrections page.

**Rationale**: The tour shows the real page; a different rendering for it would
be a second code path. Its athlete IDs are made up, and inert links are never
followed.

## R7: Consent and Strava's guidelines

**Decision**: No consent or privacy-notice change. The name link keeps the name
as its text; "Auf Strava ansehen" goes into the hover hint.

**Rationale**: Organisers already see every rider's first name and athlete ID
(it is in the corrections page's address) and already get this link when first
names collide. The link reads and shows no Strava data, so it is neither a new
Strava request nor new data shown (constitution Principle I). Strava's brand
guidelines ask for "View on Strava" as link text; the user decided on
2026-12-02 to keep the name as the link text, with the guideline's words as the
hover hint (spec Assumptions).

## R8: Tests that change

**Decision**: Test-first, in these files only:

- Overview page integration tests: every name links to that rider's Strava
  profile in a new tab with the hover hint and the hidden text, in both table
  views and both phone bodies; no `rider-profile` link in the rider list; every
  row and every phone body has a correction control to
  `/organiser/riders/<id>`, and nothing else in the list goes there. The old
  "links both Jonas to Strava" and "links each name to the rider's corrections"
  tests are rewritten; the helpers that find a rider's row by its corrections
  address keep working, because the correction control carries that address.
- Overview unit test: the duplicate-only `profileLink` stays as it is; the new
  address helper is covered.
- The catalog tests cover the new keys in all ten languages.
- Hamburg's pages snapshot: updated by running its whole file with `-u`, diff
  checked.
- The Strava review script finds Tina's corrections page by the link's text
  "Tina", which the name no longer leads to. It looks for the correction control
  whose label names Tina instead.

No new end-to-end test: the change is server-rendered markup that the
integration tests read directly.
