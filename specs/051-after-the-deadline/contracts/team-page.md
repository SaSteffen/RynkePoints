# Contract: Team page after the deadline and the Road to Paris card

Design draft: https://claude.ai/artifact/JX89iuuXM1hEJP91Ye813X

## Quiet state (FR-010–FR-012)

`quiet` is `{ kind: "after", date: deadline }` when `today > deadline` (Berlin), `{ kind: "before",
date: windowStart }` before the window, else `null`. With `quiet` set, both views of `/team`:

| Part | Shown |
|---|---|
| team total | its Rynke figure, line `team.total.afterDeadline` ("Stand vom Stichtag, 30.06.2027") |
| peloton | in `.before-window` wrapper (faded, `inert`), note `team.afterDeadline` |
| weekly chart (Training) | "Kilometer Woche für Woche", season start to `lastDay(today, seasonEnd)` |
| ranking | opens on km; with Rynke picked, place card and list faded under the note |
| Team view | ranking and chart faded under the note |

On the deadline day `quiet` is `null`: the page is as today (FR-029).

## Road to Paris card

Shown when the team has a tour and `TourView.shows` (data-model.md): first in the page body, above
the quote, the team total and the Training/Team switch, in both views.

```html
<section class="card rtp" aria-labelledby="rtp-title">
  <div class="rtp-main">
    <h2 class="rtp-title" id="rtp-title">Auf nach Paris</h2>
    <svg class="peloton-road rtp-road" role="img" aria-label="…">…</svg>  <!-- start town → Velodrom, a stop per stage end but the last, the team coin after the last done stage, label km done or "Start 03.07." -->
    <div class="rtp-figures">…three .rtp-figure…</div>
  </div>
  <ol class="rtp-stages">
    <li class="rtp-stage done|today"><span class="rtp-day">Tag 3<span>heute</span></span><span class="rtp-name">Osnabrück – Arnheim<small>05.07.</small></span><span class="rtp-km">131 km</span><span class="rtp-check">…</span></li>
  </ol>
  <p class="rtp-you">Du warst an 2 Tagen dabei: 300 km. <a href="/me/badges#badge-card-tour_de_paris">…</a></p>
</section>
```

| Phase | Title | Figures |
|---|---|---|
| before | `rtp.title.before` "Auf nach Paris" | `{total} km bis zum Velodrom` · `{n} Etappen · {from}–{to}` · `in {d} Tagen · geht's los` |
| during | `rtp.title.during` "Auf dem Weg nach Paris" | `{done} km gefahren` · `{left} km noch bis zum Velodrom` · `Tag {i} von {n} · heute {km} km` |
| after | `rtp.title.after` "Angekommen in Paris" | `{total} km bis zum Velodrom` · `{n} Etappen · {from}–{to}` · `{date} angekommen` |

- Any stage without km: every km figure, the coin's km label and the km in `.rtp-you` are left
  out; the stage list shows "–" (FR-018a).
- `.rtp-you`: before the tour, a pointer to Termine; from the first day, only when the viewer is
  recorded at a tour day of the tour: days and the sum of their km, with a link to the tour badges.
- No rider counts, no km summed over riders (FR-020).
- All card texts are catalog keys in ten languages; town names and the start town are shown as
  given.

## Quote

During tour week and with a non-empty `tour` list: a tour quote only. After the deadline
otherwise: the on-track lists. Before: as today (research R13).
