# Contract: Orga › Rider list markup

The served HTML of `/organiser/riders` (and `?view=…` table views) for an
organiser. German text shown; every other language uses its catalog's words.
Unchanged parts are left out.

## Name link (table rows in both views, phone row bodies in both views)

```html
<a class="strava-name" href="https://www.strava.com/athletes/{id}" target="_blank" rel="noopener" title="Auf Strava ansehen"><span class="rider-name">{firstName}</span>{arrow icon, aria-hidden}<span class="visually-hidden"> (auf Strava, öffnet in neuem Fenster)</span></a>
```

- Present for every rider, not only for duplicate first names.
- No `<a class="rider-profile">` follows it in these places.
- The phone row's summary line keeps its plain name (no link), as today.

## Correction control, table (both views)

The Korrekturen cell:

```html
<td class="number"><span class="correction-cell"><span class="coin-pair" aria-hidden="true">…as today…</span><span class="visually-hidden">…as today…</span><a class="icon-button" href="/organiser/riders/{id}" title="Rynke korrigieren" aria-label="Rynke korrigieren für {firstName}">{pencil icon}</a></span></td>
```

- In every row, whatever the correction sums.
- Coins and pencil sit together, right-aligned under the column heading.

## Correction control, phone row body (both views)

Last element of `.rider-row-body`:

```html
<p class="rider-correct"><a class="button-outlined" href="/organiser/riders/{id}">{pencil icon}Rynke korrigieren</a></p>
```

## Invariants

- On the rider list, `/organiser/riders/{id}` appears only in correction
  controls (SC-003).
- The page makes no Strava request when rendered.
- The corrections page itself is unchanged.
- Other places with duplicate-name links (open-requests box, attendance page,
  progress graphs' legend) are unchanged.
