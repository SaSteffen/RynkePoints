# Contract: Tour days for organisers and admins

Design draft: https://claude.ai/artifact/2FdAfN4Z3kGCktfag8SzSc

## `GET /organiser/events/{id}` for a tour day

Same page, same attendance section. The edit form is replaced (German shown):

```html
<h2>Etappe 2 · Tour de Paris</h2>
<dl class="tour-day-facts"><dt>Datum</dt><dd>04.07.2027</dd><dt>Art</dt><dd>Tour de Paris</dd></dl>
<p class="tour-day-lock">Die Tour-Tage dieser Saison stehen fest: …</p>
<!-- admin -->
<form method="post" action="/organiser/events/{id}/stage" class="organiser-form">
  <label>Etappe endet in<input type="text" name="town" maxlength="60" value="Osnabrück"><span class="field-hint">Start: Bremen, wo Etappe 1 endet</span></label>
  <label>Kilometer<input type="number" name="km" min="1" step="1" inputmode="numeric" value="131"><span class="field-hint">…</span></label>
  <div class="stage-preview"><span>So steht die Etappe auf der Team-Seite</span><strong>Bremen – Osnabrück · 131 km</strong><span>…</span></div>
  <button class="button">Speichern</button>
</form>
<!-- organiser who isn't an admin: the same <dl> with Etappe and Kilometer, and a note that admins set them -->
```

- The hint names where the stage starts: the start town on day 1, else the nearest earlier town
  ("wo Etappe {n} endet"); on the last day it adds the Velodrom.
- The preview shows the derived name and km, `Etappe {n} · – km` when empty, and says when a stage
  ends where it starts (city tour) or when a missing km hides the card's totals.
- No delete section. No kind, date or name field.
- A `tour_de_paris` event that isn't a tour day (an old one off the dates) shows the facts only,
  with its attendance checklist: no fields, no delete (R9). The domain refuses every edit and delete
  of a Tour de Paris event.
- The preview shows the saved stage, not the typing.

## `POST /organiser/events/{id}/stage`

| Check | Result |
|---|---|
| not same origin, not signed in, consent missing, not an organiser | 403, as `requireOrganiserPost` |
| organiser but not an admin | 403 |
| event missing | redirect to the list with notice `event_missing`, as the other event posts |
| not a tour day | redirect back with notice `tour_day` |
| town over 60 characters, km not a whole number > 0 | redirect back with notice `invalid_stage` |
| ok | `set-stage`; empty field clears it; redirect back with the saved notice |

## Kind select, list and Termine

- The new-event form and the edit form of other events offer every kind of `team.eventKinds`
  except `tour_de_paris`, with the hint "Die Tour-Tage legt die App selbst an." when the team has a
  tour.
- Creating or editing to `tour_de_paris`, moving or deleting a tour day: refused with notice
  `tour_day` (domain refusal, R9), whatever the form sent.
- The organiser list, the rider's Termine page and the season album show a tour day's derived
  stage name (`Bremen – Osnabrück`, `Etappe 3`) where other events show their name.

## Daily run

`scheduled.ts` applies `tourDayPlan` once a day (research R8). Idempotent: a second run changes
nothing.
