import type { I18n } from "../../i18n/i18n";
import type { Stage, TourView } from "../../rynke/tour";
import { dayNumber } from "../../rynke/weeks";
import { html, type SafeHtml } from "../html";

// The Road to Paris card at the top of the Team page (feature 051 US4,
// contracts/team-page.md): the tour's stages on a road from the start town to
// the Velodrome, the team coin after the last stage done, three figures and the
// stage list. It names no rider and sums no km over riders (FR-020).

const WIDTH = 320;
const HEIGHT = 100;
const ROAD_TOP = 30;
const MIDDLE = 65;
const FROM = 30;
const TO = 280;
const COIN = 26;
const BUBBLE_HEIGHT = 20;
/** Place names beyond this many characters are cut on the road. */
const PLACE_MAX = 16;

const round = (n: number) => Math.round(n * 10) / 10;
const bubbleWidth = (text: string) => 12 + 6.5 * [...text].length;
const cut = (town: string) =>
	[...town].length > PLACE_MAX
		? `${[...town].slice(0, PLACE_MAX - 1).join("")}…`
		: town;

/** The right end of each stage on the road: by km, evenly while one has none. */
function stageEnds(stages: readonly Stage[], known: boolean): number[] {
	const weights = stages.map((s) => (known ? (s.km ?? 0) : 1));
	const total = weights.reduce((sum, w) => sum + w, 0);
	let ridden = 0;
	return weights.map((w) => {
		ridden += w;
		return FROM + (total > 0 ? ridden / total : 1) * (TO - FROM);
	});
}

function road(i18n: I18n, view: TourView, label: string): SafeHtml {
	const { stages } = view;
	const known = view.totalKm !== null;
	const ends = stageEnds(stages, known);
	const done = stages.filter((s) => s.done).length;
	const coinAt = done === 0 ? FROM : (ends[done - 1] ?? FROM);
	const stops = stages.slice(0, -1).map((stage, i) => {
		const cls = stage.done ? "rtp-stop done" : "rtp-stop";
		return html`<circle class="${cls}" cx="${round(ends[i] ?? FROM)}" cy="${MIDDLE}" r="3.5"/>`;
	});
	const bubble =
		view.phase === "before"
			? i18n.t("rtp.road.start", {
					date: i18n.formatDay(stages[0]?.date ?? ""),
				})
			: known
				? i18n.t("units.km", {
						value: i18n.formatNumber(view.doneKm ?? 0, { fractionDigits: 0 }),
					})
				: null;
	const width = bubble === null ? 0 : bubbleWidth(bubble);
	const bubbleAt = Math.min(Math.max(coinAt, width / 2), WIDTH - width / 2);
	const tag =
		bubble === null
			? null
			: html`<g class="peloton-you"><rect x="${round(bubbleAt - width / 2)}" y="2" width="${round(width)}" height="${BUBBLE_HEIGHT}" rx="10"/><path d="M${round(coinAt - 5)} ${BUBBLE_HEIGHT + 1.5}L${round(coinAt)} ${BUBBLE_HEIGHT + 7}L${round(coinAt + 5)} ${BUBBLE_HEIGHT + 1.5}Z"/><text x="${round(bubbleAt)}" y="16" text-anchor="middle">${bubble}</text></g>`;
	return html`<svg class="peloton-road rtp-road" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-label="${label}"><rect class="road" y="${ROAD_TOP}" width="${WIDTH}" height="${HEIGHT - ROAD_TOP}" rx="12"/><path class="road-middle" d="M${FROM} ${MIDDLE}H${TO}"/><path class="rtp-done" d="M${FROM} ${MIDDLE}H${round(coinAt)}"/>${stops}<text class="rtp-place" x="${FROM - 8}" y="${HEIGHT - 7}">${cut(view.startTown)}</text><text class="rtp-place" x="${WIDTH - 14}" y="${HEIGHT - 7}" text-anchor="end">${i18n.t("tour.velodrom")}</text><text x="${TO + 2}" y="${MIDDLE + 9}" font-size="20" text-anchor="middle">🏁</text><use href="#coin-mini" x="${round(coinAt - COIN / 2)}" y="${MIDDLE - COIN / 2}" width="${COIN}" height="${COIN}"/>${tag}</svg>`;
}

const km = (i18n: I18n, value: number) =>
	i18n.t("units.km", {
		value: i18n.formatNumber(value, { fractionDigits: 0 }),
	});

const figure = (value: string, sub: string | null) =>
	html`<div class="rtp-figure"><span class="rtp-value">${value}</span>${sub === null ? null : html`<span class="rtp-sub">${sub}</span>`}</div>`;

/** The three figures of the phase; the km ones wait while a stage has no km. */
function figures(i18n: I18n, view: TourView, today: string): SafeHtml {
	const { stages, totalKm, doneKm } = view;
	const first = stages[0]?.date ?? today;
	const last = stages[stages.length - 1]?.date ?? today;
	const toVelodrom =
		totalKm === null
			? null
			: figure(km(i18n, totalKm), i18n.t("rtp.sub.toVelodrom"));
	const length = figure(
		i18n.t("rtp.stages", { n: stages.length }),
		i18n.formatDays(first, last),
	);
	if (view.phase === "before") {
		const days = dayNumber(first) - dayNumber(today);
		return html`${toVelodrom}${length}${figure(i18n.t("rtp.in", { n: days }), i18n.t("rtp.sub.starts"))}`;
	}
	if (view.phase === "after") {
		return html`${toVelodrom}${length}${figure(i18n.formatDay(last), i18n.t("rtp.sub.arrived"))}`;
	}
	const index = stages.findIndex((s) => s.today);
	const stage = stages[index];
	const dayOf = figure(
		i18n.t("rtp.dayOf", { i: index + 1, n: stages.length }),
		stage?.km == null
			? null
			: i18n.t("rtp.sub.today", { km: km(i18n, stage.km) }),
	);
	if (totalKm === null || doneKm === null) return html`${dayOf}`;
	return html`${figure(km(i18n, doneKm), i18n.t("rtp.sub.done"))}${figure(km(i18n, totalKm - doneKm), i18n.t("rtp.sub.left"))}${dayOf}`;
}

function stageRow(i18n: I18n, stage: Stage): SafeHtml {
	const cls = stage.done ? " done" : stage.today ? " today" : "";
	const name = stage.name ?? i18n.t("stage.unnamed", { n: stage.day });
	const today = stage.today
		? html`<span class="rtp-today">${i18n.t("rtp.today")}</span>`
		: null;
	const distance =
		stage.km === null
			? html`<span class="rtp-km muted">–</span>`
			: html`<span class="rtp-km${stage.done ? "" : " muted"}">${km(i18n, stage.km)}</span>`;
	const check = stage.done
		? html`<span class="rtp-check" role="img" aria-label="${i18n.t("rtp.check.done")}">✓</span>`
		: html`<span class="rtp-check empty" aria-hidden="true"></span>`;
	return html`<li class="rtp-stage${cls}"><span class="rtp-day">${i18n.t("rtp.day", { n: stage.day })}${today}</span><span class="rtp-name">${name}<small>${i18n.formatDay(stage.date)}</small></span>${distance}${check}</li>`;
}

/**
 * Before the tour a pointer to Termine; from its first day the viewer's days
 * and their km, only when they are recorded at one (FR-021).
 */
function ownLine(i18n: I18n, view: TourView): SafeHtml | null {
	if (view.phase === "before") {
		const events = html`<a href="/events">${i18n.t("nav.events")}</a>`;
		return html`<p class="rtp-you">${i18n.tHtml("rtp.you.before", { events })}</p>`;
	}
	const own = view.stages.filter((s) => s.attendedByViewer);
	if (own.length === 0) return null;
	const text =
		view.totalKm === null
			? i18n.t("rtp.you.daysNoKm", { n: own.length })
			: i18n.t("rtp.you.days", {
					n: own.length,
					km: km(
						i18n,
						own.reduce((sum, s) => sum + (s.km ?? 0), 0),
					),
				});
	return html`<p class="rtp-you">${text} <a href="/me/badges#badge-card-tour_de_paris">${i18n.t("rtp.you.badges")}</a></p>`;
}

/** The card for `view` on `today` (Berlin, `YYYY-MM-DD`). */
export function renderRoadToParis(
	i18n: I18n,
	view: TourView,
	today: string,
): SafeHtml {
	const label =
		view.totalKm === null
			? i18n.t("rtp.road.labelNoKm", { town: view.startTown })
			: i18n.t("rtp.road.label", {
					done: km(i18n, view.doneKm ?? 0),
					total: km(i18n, view.totalKm),
				});
	return html`<section class="card rtp" aria-labelledby="rtp-title">
<div class="rtp-main">
<h2 class="rtp-title" id="rtp-title">${i18n.t(`rtp.title.${view.phase}`)}</h2>
${road(i18n, view, label)}
<div class="rtp-figures">${figures(i18n, view, today)}</div>
${ownLine(i18n, view)}
</div>
<div class="rtp-side">
<h3 class="rtp-list-title">${i18n.t("rtp.list.title")}</h3>
<ol class="rtp-stages">${view.stages.map((stage) => stageRow(i18n, stage))}</ol>
</div>
</section>`;
}
