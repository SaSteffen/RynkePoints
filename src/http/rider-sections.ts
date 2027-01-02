import { RIDES_PER_PAGE, type RideKey } from "../db/rider-view";
import type { Rider } from "../db/riders";
import type { MessageId } from "../i18n/catalogs";
import type { I18n } from "../i18n/i18n";
import type { RiderStatus } from "../rynke/pace";
import { FIXABLE_REASONS } from "../rynke/rides";
import { seasonEnd } from "../rynke/rules";
import { dayNumber } from "../rynke/weeks";
import { STRAVA_ORIGIN } from "../strava/result";
import type { CoinArt, RulesHandout } from "../teams/types";
import { artUrl } from "./art";
import { coinArt, flippingCoin, miniCoin } from "./coin";
import type { FetchingLine } from "./fetching";
import { html, type SafeHtml } from "./html";
import { renderQuiet } from "./quiet";
import {
	type Breakdown,
	type EventLine,
	formatRideKey,
	type Gauge,
	type GaugeSource,
	type Gauges,
	type ReasonLine,
	type RideLine,
	type RiderView,
	type RideTable,
	type RulesInfo,
	type Summary,
} from "./rider-view";
import { calmArt, statusArt } from "./status-art";
import type { TourTarget } from "./tour-targets";

// The Rynke sections of the Overview and Rides (feature 005
// contracts/rider-page.md, feature 011 contracts/pages.md), rendered
// from the view model. All text from the catalogs, all numbers through
// `I18n`; the markup and class names are the contract the tests check.

const STATUS = {
	counts: { cls: "ride-counting", text: "rynke.ride.counts" },
	"does-not-count": {
		cls: "ride-not-counting",
		text: "rynke.ride.doesNotCount",
	},
	"being-evaluated": {
		cls: "ride-pending",
		text: "rynke.ride.beingEvaluated",
	},
	// Orange, not red: the window hasn't opened yet (feature 040 research R6).
	"not-yet": { cls: "ride-not-yet", text: "rynke.ride.notYet" },
	// Orange too: qualifying is over, badges go on (feature 051 research R4).
	"no-longer": { cls: "ride-no-longer", text: "rynke.ride.noLonger" },
} as const;

/**
 * Each source's colour class, the same in every gauge and legend
 * (contracts/rider-page.md); 6 is kept for feature 003 Story 6's corrections.
 */
/** The plan status sentence of each rider status (issue #93). */
const STATUS_SENTENCE = {
	push: "rynke.status.push",
	on_track: "rynke.status.onTrack",
	in: "rynke.status.in",
} as const;

const PART_CLASS: Record<GaugeSource, string> = {
	distance: "gauge-part-1",
	elevation: "gauge-part-2",
	team_training: "gauge-part-3",
	training_weekend_day: "gauge-part-4",
	technique_training: "gauge-part-5",
};

/** The handout link's label, which names the handout's language. */
const HANDOUT_LABEL: Record<RulesHandout["locale"], MessageId> = {
	de: "rynke.rules.handout",
	en: "rynke.rules.handoutEnglish",
};

function whole(i18n: I18n, n: number): string {
	return i18n.formatNumber(n, { fractionDigits: 0 });
}

/** A configured `YYYY-MM-DD`, passed as UTC midnight like the season start. */
function day(i18n: I18n, date: string): string {
	return i18n.formatDate(`${date}T00:00:00Z`);
}

/**
 * The turning coin and the one-time message before the first data (015
 * contracts/pages.md); the page script polls every `pollSeconds` (R5).
 */
export function renderWaiting(
	i18n: I18n,
	seasonStart: string,
	pollSeconds: number,
	coin: CoinArt,
): SafeHtml {
	return html`<section class="waiting" role="status" data-waiting data-poll-seconds="${pollSeconds}">
${flippingCoin(coin, "large")}
<h2>${i18n.t("waiting.heading")}</h2>
<p>${i18n.t("waiting.body", { date: day(i18n, seasonStart) })}</p>
</section>`;
}

/**
 * The way back to Strava for a rider whose token stopped working, on You and on
 * Team, where the app opens (issue #73).
 */
export function renderReconnect(i18n: I18n, rider: Rider): SafeHtml | null {
	if (rider.status !== "needs_reconnect") return null;
	return html`<aside class="notice notice-error">
<p>${i18n.t("me.status.needsReconnect")}</p>
<p><a class="button" href="/connect">${i18n.t("me.reconnect")}</a></p>
</aside>
`;
}

/**
 * How far the rider's activities are, or nothing (feature 024 FR-018 to
 * FR-021); the page script asks `/me/fetching` every `pollSeconds` and updates
 * the text (contracts/http-routes.md). While the first import runs, the line
 * carries what to say once it ends (`data-done`), so the script can confirm
 * that every ride since the season start is in rather than just drop the line.
 */
export function renderFetching(
	i18n: I18n,
	line: FetchingLine | null,
	pollSeconds: number,
	seasonStart: string,
): SafeHtml | null {
	if (line === null) return null;
	const done = line.importing
		? html` data-done="${i18n.t("fetching.done", { date: day(i18n, seasonStart) })}"`
		: null;
	return html`<section class="notice fetching" role="status" data-fetching data-poll-seconds="${pollSeconds}"${done}>
<p>${line.text}</p>
</section>
`;
}

/** The rule-change notice, or nothing when the rules are current (015 R2). */
export function renderNotice(i18n: I18n, view: RiderView): SafeHtml | null {
	if (view.state !== "ready" || !view.updating) return null;
	return html`<section class="notice" role="status">
<p>${i18n.t("rynke.notice.updating", {
		date: day(i18n, view.updating.inEffectSince),
		version: String(view.rules.version),
	})}</p>
</section>`;
}

/**
 * Where the rider stands: Rynke on a bike for their status with the plan
 * sentence (issues #92, #93), then what they still need.
 */
export function renderSummary(
	i18n: I18n,
	summary: Summary,
	status: RiderStatus,
	countdown: {
		windowStart: string;
		deadline: string;
		today: string;
		seasonStart: string;
	},
	/** The kept result at the deadline, once it has passed (FR-007). */
	reached: boolean | null = null,
): SafeHtml {
	if (countdown.today > countdown.deadline) {
		return renderEnded(i18n, countdown, reached);
	}
	const days = dayNumber(countdown.deadline) - dayNumber(countdown.today);
	// Before the window opens there is no plan to be on or behind yet.
	const before = countdown.today < countdown.windowStart;
	const unmet = [
		{
			condition: summary.training,
			id: "rynke.missing.training",
			kind: "training",
		},
		{ condition: summary.team, id: "rynke.missing.team", kind: "team" },
		{
			condition: summary.withoutVirtual,
			id: "rynke.missing.withoutVirtual",
			kind: "training",
		},
	] as const;
	const missing = unmet.flatMap(({ condition, id, kind }) =>
		condition && !condition.reached
			? [
					html`<li><span class="chip">${miniCoin(kind)}${i18n.t(id, { n: whole(i18n, condition.missing) })}</span></li>`,
				]
			: [],
	);
	// The gauges below carry the figures; this says only where the rider stands
	// and how long is left until the qualification deadline, as on the
	// organisers' overview.
	return html`<section id="rynke" class="rynke-summary verdict card">
${statusArt(status, "banner")}<div>
<p class="rynke-deadline-date">${i18n.t("rynke.deadline.date", { date: i18n.formatDate(countdown.deadline) })}</p>
${
	// Before the window opens, no countdown yet: when it starts instead.
	before
		? html`<p class="rynke-deadline-start">${i18n.t("rynke.deadline.notStarted", { date: i18n.formatDate(countdown.windowStart) })}</p>`
		: html`<p class="rynke-deadline-count">${i18n.t("rynke.deadline.daysLeft", { n: whole(i18n, days) })}</p>`
}
${before ? null : html`<p class="rynke-status">${i18n.t(STATUS_SENTENCE[status])}</p>\n`}${summary.qualified ? html`<p class="rynke-verdict">${i18n.t("rynke.verdict.in")}</p>\n` : null}
${
	missing.length > 0
		? html`<p>${i18n.t("rynke.verdict.missing")}</p>
<ul class="rynke-missing">${missing}</ul>`
		: null
}</div>
</section>`;
}

/**
 * The status box once the deadline has passed (feature 051 FR-007, FR-008):
 * that qualifying ended, whether the rider had reached their goal then, and
 * that rides earn badges to the season end. No countdown, plan or what is
 * missing.
 */
function renderEnded(
	i18n: I18n,
	window: { deadline: string; seasonStart: string },
	reached: boolean | null,
): SafeHtml {
	return html`<section id="rynke" class="rynke-summary verdict card">
${reached ? statusArt("in", "banner") : calmArt("banner")}<div>
<p class="rynke-deadline-date">${i18n.t("rynke.deadline.ended", { date: i18n.formatDate(window.deadline) })}</p>
${
	reached === null
		? null
		: html`<p class="rynke-verdict">${i18n.t(reached ? "rynke.deadline.reached" : "rynke.deadline.notReached")}</p>
`
}<p class="rynke-status">${i18n.t("rynke.deadline.badgesUntil", { date: i18n.formatDate(seasonEnd(window)) })}</p>
</div>
</section>`;
}

/** One stacked gauge per condition, then the elevation step (FR-020–FR-026). */
export function renderGauges(
	i18n: I18n,
	gauges: Gauges,
	/**
	 * After the deadline, the deadline: the gauges show the Rynke it kept
	 * (FR-009), the elevation step faded under a note, as no Rynke is left to
	 * climb for; null before.
	 */
	deadline: string | null = null,
): SafeHtml {
	const atDeadline = deadline !== null;
	const conditions = [
		{
			label: i18n.t("rynke.training"),
			gauge: gauges.training,
			kind: "training",
			id: null,
		},
		{
			label: i18n.t("rynke.team"),
			gauge: gauges.team,
			kind: "team",
			id: "tour-team",
		},
		{
			label: i18n.t("rynke.withoutVirtual"),
			gauge: gauges.withoutVirtual,
			kind: null,
			id: "tour-outdoor",
		},
	] as const;
	const figures = conditions.flatMap(({ label, gauge, kind, id }) =>
		gauge
			? [
					figure(
						i18n,
						gauge,
						i18n.t("rynke.gauge.caption", {
							label,
							value: whole(i18n, gauge.value),
							target: whole(i18n, gauge.target),
							percent: i18n.t("units.percent", { value: gauge.percent }),
						}),
						kind,
						id,
					),
				]
			: [],
	);
	// In decimetres within the step; shown in metres, what is still missing
	// rounded up.
	const elevation = gauges.elevation;
	const metres = (m: number) => i18n.t("units.m", { value: whole(i18n, m) });
	// One inline run, so the sentence wraps as text; the step and its coin stay
	// together on a narrow screen (issue #92).
	const elevationFigure = figure(
		i18n,
		elevation,
		html`<span class="gauge-caption">${i18n.tHtml("rynke.gauge.elevation", {
			value: metres(Math.floor(elevation.value / 10)),
			target: metres(elevation.target / 10),
			missing: metres(Math.ceil((elevation.target - elevation.value) / 10)),
			step: html`<span class="gauge-step">${i18n.t("rynke.gauge.step", { n: whole(i18n, elevation.stepRynke) })}${coinLabel(i18n, "training")}</span>`,
		})}</span>`,
		null,
		"tour-elevation",
	);
	figures.push(
		deadline === null
			? elevationFigure
			: renderQuiet(i18n, { kind: "after", date: deadline }, elevationFigure),
	);
	return html`<section class="rynke-gauges">
<h2>${i18n.t(atDeadline ? "rynke.gauges.atDeadline" : "rynke.gauges.heading")}</h2>
${figures}</section>`;
}

/** A kind's mini coin in place of its name, the name kept for screen readers. */
function coinLabel(i18n: I18n, kind: "training" | "team"): SafeHtml {
	return html`${miniCoin(kind)}<span class="visually-hidden">${i18n.t(`rynke.${kind}`)}</span>`;
}

/**
 * Ten coins, one for each tenth of the way, collected ones of the kind's
 * colour (feature 012 FR-001); the caption carries the figures.
 */
function coinRow(gauge: Gauge, kind: "training" | "team"): SafeHtml {
	const collected = Math.floor(gauge.percent / 10);
	const coins = Array.from({ length: 10 }, (_, i) =>
		i < collected ? miniCoin(kind) : html`<span class="coin-slot"></span>`,
	);
	return html`<span class="coin-row" aria-hidden="true">${coins}</span>
`;
}

/**
 * One gauge in its own card (feature 011 contracts/pages.md "Overview"); the
 * Training and Team gauges edged in their coin's colour (issue #92). A full
 * bar at 100 % says it's reached. `id` is where a tour step points (feature
 * 020 FR-003).
 */
function figure(
	i18n: I18n,
	gauge: Gauge,
	caption: string | SafeHtml,
	kind: "training" | "team" | null = null,
	id: TourTarget | null = null,
): SafeHtml {
	// Widths are numbers the view model computed, never user input.
	const bar =
		gauge.parts.length === 0
			? html`<span class="gauge-fill" style="width:${gauge.percent}%"></span>`
			: gauge.parts.map(
					(part) =>
						html`<span class="gauge-part ${PART_CLASS[part.source]}" style="width:${part.widthPercent.toFixed(2)}%"></span>`,
				);
	const legend =
		gauge.parts.length === 0
			? null
			: html`<ul class="gauge-legend">${gauge.parts.map(
					(part) =>
						html`<li><span class="gauge-key ${PART_CLASS[part.source]}" aria-hidden="true"></span>${i18n.t(`rynke.source.${part.source}`)}: ${whole(i18n, part.value)}</li>`,
				)}</ul>`;
	return html`<section class="card${kind ? ` gauge-card-${kind}` : ""}">
<figure class="gauge${gauge.reached ? " gauge-reached" : ""}"${id ? html` id="${id}"` : null}>
<figcaption>${caption}</figcaption>
${kind ? coinRow(gauge, kind) : null}<div class="gauge-bar" aria-hidden="true">${bar}</div>
${legend}</figure>
</section>
`;
}

/**
 * One source's row: its name over what it counted, then its Training and Team
 * Rynke; the cell stays empty where a source brings none of a kind. Without
 * Team Rynke (`withTeam` false) there is no Team cell (feature 039).
 */
function breakdownRow(
	label: string,
	detail: string | null,
	training: number,
	team: number | null,
	i18n: I18n,
	withTeam = true,
): SafeHtml {
	const counted =
		detail && html`<span class="breakdown-detail">${detail}</span>`;
	const teamCell = withTeam
		? html`<td>${team === null ? null : whole(i18n, team)}</td>`
		: null;
	return html`<tr><th scope="row">${label}${counted}</th><td>${whole(i18n, training)}</td>${teamCell}</tr>
`;
}

/**
 * Where the Rynke come from (FR-030–FR-033, FR-035); the hero has the totals.
 * Without Team Rynke no Team column, without events (`events` false) no
 * event-kind rows and no events part (feature 039).
 */
export function renderBreakdown(
	i18n: I18n,
	breakdown: Breakdown,
	events = true,
): SafeHtml {
	const metres = i18n.t("units.m", {
		value: whole(i18n, breakdown.elevationM),
	});
	const withTeam = breakdown.teamTotal !== null;
	const teamHead = withTeam
		? html`<th scope="col">${coinLabel(i18n, "team")}</th>`
		: null;
	const eventsPart = events
		? html`<h3>${i18n.t("rynke.events.heading")}</h3>
${
	breakdown.events.length === 0
		? html`<p>${i18n.t("rynke.events.none")}</p>`
		: html`<ul class="rynke-events">${breakdown.events.map((event) =>
				eventItem(i18n, event),
			)}</ul>`
}
`
		: null;
	return html`<section class="rynke-breakdown card card-outlined">
<h2>${i18n.t("rynke.breakdown.heading")}</h2>
<table class="breakdown-table">
<thead><tr><td></td><th scope="col">${coinLabel(i18n, "training")}</th>${teamHead}</tr></thead>
<tbody>
${breakdownRow(i18n.t("rynke.source.distance"), null, breakdown.distanceRynke, null, i18n, withTeam)}${breakdownRow(i18n.t("rynke.source.elevation"), metres, breakdown.elevationRynke, null, i18n, withTeam)}${(
	events ? breakdown.kinds : []
).map((kind) =>
	breakdownRow(
		i18n.t(`rynke.source.${kind.kind}`),
		i18n.t("rynke.breakdown.attended", {
			count: whole(i18n, kind.attended),
		}),
		kind.training,
		kind.team,
		i18n,
		withTeam,
	),
)}</tbody>
</table>
${eventsPart}</section>`;
}

/** Date, kind, the organiser's name for it, and whether it counts (FR-033). */
function eventItem(i18n: I18n, event: EventLine): SafeHtml {
	const parts = [day(i18n, event.date), i18n.t(`rynke.source.${event.kind}`)];
	if (event.name !== null) parts.push(event.name);
	if (!event.counts) parts.push(i18n.t("rynke.events.notCounting"));
	return event.counts
		? html`<li>${parts.join(" · ")}</li>`
		: html`<li class="event-not-counting">${parts.join(" · ")}</li>`;
}

/** The rules version and since when it applies (FR-050), Settings' rules row. */
export function rulesVersion(i18n: I18n, rules: RulesInfo): string {
	return i18n.t("rynke.rules.version", {
		version: String(rules.version),
		date: day(i18n, rules.effectiveDate),
	});
}

/**
 * The counting window, the team's limits and its handout (FR-053; 026
 * FR-022), opened under the rules row in Settings (issue #92).
 */
export function renderRules(
	i18n: I18n,
	rules: RulesInfo,
	handout: RulesHandout,
): SafeHtml {
	const window = i18n.t("rynke.rules.windowDeadline", {
		start: day(i18n, rules.windowStart),
		deadline: day(i18n, rules.deadline),
	});
	return html`<p>${window}</p>
${
	rules.minRideKm !== undefined &&
	html`<p>${i18n.t("rynke.rules.minRide", { limit: wholeKm(i18n, rules.minRideKm) })}</p>
`
}${
	rules.distanceMinKm !== undefined &&
	html`<p>${i18n.t("rynke.rules.distanceMin", {
		outdoor: wholeKm(i18n, rules.distanceMinKm.outdoor),
		virtual: wholeKm(i18n, rules.distanceMinKm.virtual),
	})}</p>
`
}<p><a class="tap" href="${artUrl(handout.path)}">${i18n.t(HANDOUT_LABEL[handout.locale])}</a></p>`;
}

/**
 * The tour's example rides (feature 020 FR-005, FR-007): no link to Strava;
 * the card of the ride that doesn't count and the figures of the short ride
 * are where their steps point.
 */
export interface ExampleRides {
	rejectedRideId: string;
	shortRideId: string;
}

/**
 * The tour's note above the example rider's data or the example team (feature
 * 020 FR-005, FR-013): what follows isn't real.
 */
export function renderExampleNote(
	i18n: I18n,
	text: "tour.example" | "tour.organiser.example" = "tour.example",
): SafeHtml {
	return html`<p class="notice tour-example" role="note">${i18n.t(text)}</p>
`;
}

export function renderRides(
	i18n: I18n,
	rides: RideTable,
	coin: CoinArt,
	example: ExampleRides | null = null,
): SafeHtml {
	const heading = html`<h2>${i18n.t("me.recent.heading")}</h2>`;
	if (rides.rows.length === 0) {
		return html`<section id="rides">
${heading}
${coinArt(coin, "front", "large")}
<p>${i18n.t("me.recent.none")}</p>
</section>`;
	}
	// More than one page: the page script turns the pages into one list
	// (feature 018 contracts/pages.md).
	const lazy = rides.total > RIDES_PER_PAGE;
	return html`<section id="rides"${lazy ? html` data-lazy` : null}>
${heading}
${lazy && renderListLines(i18n, rides)}${rideList(i18n, rides.rows, rides.more, example)}
${lazy && renderMore(i18n)}</section>`;
}

/** The season's total and, from a later page, the way back to the top. */
function renderListLines(i18n: I18n, { total, page }: RideTable): SafeHtml {
	const season = i18n.t("rynke.rides.total", { total: whole(i18n, total) });
	return html`<p class="rides-total">${season}</p>
${page > 1 ? renderNewest(i18n) : null}`;
}

/** Back to the top of the list from a later page (feature 018 FR-014). */
function renderNewest(i18n: I18n): SafeHtml {
	return html`<p class="rides-newest"><a class="tap" href="/me/rides">${i18n.t("rynke.rides.newest")}</a></p>
`;
}

/**
 * The next rides after `more`'s ride, for `GET /me/rides/more` (feature 018
 * contracts/http-routes.md): the page's cards, and where the next batch
 * starts when more follow.
 */
export function renderRideBatch(
	i18n: I18n,
	rows: RideLine[],
	more: RideKey | null,
): SafeHtml {
	return rideList(i18n, rows, more);
}

function rideList(
	i18n: I18n,
	rows: RideLine[],
	more: RideKey | null,
	example: ExampleRides | null = null,
): SafeHtml {
	const next = more && html` data-more="${batchUrl(more)}"`;
	return html`<ol class="ride-list"${next}>
${rows.map((ride) => rideCard(i18n, ride, example))}</ol>`;
}

/** Where the rides after `key` are read (018 contracts/http-routes.md). */
function batchUrl(key: RideKey): string {
	return `/me/rides/more?after=${encodeURIComponent(formatRideKey(key))}`;
}

/**
 * Where the script says what the list is doing; the texts wait in data
 * attributes, as the script holds none (feature 018 research R6).
 */
function renderMore(i18n: I18n): SafeHtml {
	return html`<div class="rides-more" hidden><p class="rides-status" role="status" data-loading="${i18n.t("rynke.rides.loading")}" data-failed="${i18n.t("rynke.rides.failed")}" data-added="${i18n.t("rynke.rides.added")}"></p><button type="button" class="button-outlined" data-retry hidden>${i18n.t("rynke.rides.retry")}</button></div>
`;
}

/** Whole kilometres, as a limit is given. */
function wholeKm(i18n: I18n, km: number): string {
	return i18n.t("units.km", {
		value: i18n.formatNumber(km, { fractionDigits: 0 }),
	});
}

function kilometres(i18n: I18n, m: number): string {
	return i18n.t("units.km", {
		value: i18n.formatNumber(m / 1000, { fractionDigits: 1 }),
	});
}

/** Hours and minutes, minutes rounded down; minutes alone below an hour. */
function duration(i18n: I18n, s: number): string {
	const min = Math.floor(s / 60);
	return min < 60
		? i18n.t("units.durationMin", { min })
		: i18n.t("units.duration", { h: Math.floor(min / 60), min: min % 60 });
}

function kmh(i18n: I18n, value: number, fractionDigits: number): string {
	return i18n.t("units.kmh", {
		value: i18n.formatNumber(value, { fractionDigits }),
	});
}

/** One reason in plain words, with its figure and limit (research R12). */
function reasonText(i18n: I18n, reason: ReasonLine): string {
	switch (reason.code) {
		case "flagged":
			return i18n.t("rynke.reason.flagged");
		case "manual":
			return i18n.t("rynke.reason.manual");
		case "pause": {
			if (reason.pausedS === null) {
				return i18n.t("rynke.reason.pause.noMovingTime");
			}
			const times = {
				paused: duration(i18n, reason.pausedS),
				moving: duration(i18n, reason.movingS),
			};
			if (!reason.share) return i18n.t("rynke.reason.pause.noLimit", times);
			const { num, den } = reason.share;
			const line =
				num === den
					? i18n.t("rynke.reason.pause.moving", times)
					: num * 2 === den
						? i18n.t("rynke.reason.pause", times)
						: i18n.t("rynke.reason.pause.share", {
								...times,
								share: `${num}/${den}`,
							});
			const tier = reason.longRide;
			if (!tier) return line;
			const factor = tier.maxPausedShare.num / tier.maxPausedShare.den;
			return `${line} ${i18n.t("rynke.reason.pause.longRide", {
				km: tier.minKm,
				factor: i18n.formatNumber(factor, {
					fractionDigits: Number.isInteger(factor) ? 0 : 1,
				}),
				speed: kmh(i18n, tier.minKmh, 0),
				climb: tier.climbMPerKm,
			})}`;
		}
		case "too_slow":
		case "too_fast": {
			const speed = kmh(i18n, reason.kmhTenths / 10, 1);
			return reason.limitKmh === null
				? i18n.t(`rynke.reason.${reason.code}.noLimit`, { speed })
				: i18n.t(`rynke.reason.${reason.code}`, {
						speed,
						// Whole today; a fractional limit must not be rounded away.
						limit: kmh(
							i18n,
							reason.limitKmh,
							Number.isInteger(reason.limitKmh) ? 0 : 1,
						),
					});
		}
		case "too_short": {
			const distance = i18n.t("units.km", {
				value: i18n.formatNumber(reason.distanceKmTenths / 10, {
					fractionDigits: 1,
				}),
			});
			return reason.limitKm === null
				? i18n.t("rynke.reason.too_short.noLimit", { distance })
				: i18n.t("rynke.reason.too_short", {
						distance,
						limit: wholeKm(i18n, reason.limitKm),
					});
		}
		case "climbing_rate": {
			const rate = i18n.t("units.mPerH", { value: whole(i18n, reason.mPerH) });
			return reason.limitMPerH === null
				? i18n.t("rynke.reason.climbing_rate.noLimit", { rate })
				: i18n.t("rynke.reason.climbing_rate", {
						rate,
						limit: i18n.t("units.mPerH", {
							value: whole(i18n, reason.limitMPerH),
						}),
					});
		}
		case "excluded_sport_type":
			return i18n.t("rynke.reason.excluded_sport_type", {
				sport: i18n.t(`sport.${reason.sportType}`),
			});
		case "before_season":
			return i18n.t("rynke.reason.outside_window", {
				date: day(i18n, reason.date),
			});
		case "after_deadline":
			return i18n.t("rynke.reason.outside_window.afterDeadline", {
				date: day(i18n, reason.date),
			});
		case "before_window":
			return i18n.t("rynke.reason.before_window", {
				date: day(i18n, reason.date),
			});
		case "after_deadline_badges":
			return i18n.t("rynke.reason.after_deadline", {
				date: day(i18n, reason.date),
			});
		case "overlap": {
			const ride = reason.countedInstead;
			return ride === null
				? i18n.t("rynke.reason.overlap.noRide")
				: i18n.t("rynke.reason.overlap", {
						date: i18n.formatDate(ride.startDateLocal),
						time: i18n.formatTime(ride.startDateLocal),
						distance: kilometres(i18n, ride.distanceM),
					});
		}
		case "unknown":
			return i18n.t("rynke.reason.unknown");
	}
}

/**
 * How to fix the ride, folded under the fix hint. Strava sends no event for a
 * crop: the ride edit re-check picks it up within 24 hours, so the rider only
 * waits (feature 036 contracts/ride-card.md). A manual entry's upload and
 * deletion are reported, so that alone is a matter of minutes.
 */
function fixSteps(i18n: I18n, ride: RideLine): SafeHtml {
	const codes = new Set<string>(ride.reasons.map((reason) => reason.code));
	const crop = FIXABLE_REASONS.some((code) => codes.has(code));
	const steps: MessageId[] = [];
	if (crop) steps.push("rynke.ride.fix.crop");
	if (codes.has("manual")) steps.push("rynke.ride.fix.manual");
	steps.push(crop ? "rynke.ride.fix.wait_recheck" : "rynke.ride.fix.wait");
	return html`<details class="ride-fix"><summary class="tap">${i18n.t("rynke.ride.fix.summary")}</summary><ol>${steps.map(
		(key) => html`<li>${i18n.t(key)}</li>`,
	)}</ol></details>`;
}

/**
 * Reasons, unknown figures and the fix hint in the card's disclosure, open
 * only for a ride that doesn't count (011 clarification Q5); none when
 * there is nothing to explain (FR-042–FR-044).
 */
function explanation(i18n: I18n, ride: RideLine): SafeHtml | null {
	const reasons =
		ride.reasons.length === 0
			? null
			: html`<ul class="ride-reasons">${ride.reasons.map(
					(reason) => html`<li>${reasonText(i18n, reason)}</li>`,
				)}</ul>`;
	const unknown =
		ride.unknownFigures.length === 0
			? null
			: html`<p>${[
					...ride.unknownFigures.map((code) => i18n.t(`rynke.unknown.${code}`)),
					i18n.t("rynke.unknown.mayChange"),
				].join(" ")}</p>`;
	const fixHint = ride.fixHint
		? html`<p>${i18n.t("rynke.ride.fixHint")}</p>${fixSteps(i18n, ride)}`
		: null;
	if (!reasons && !unknown && !fixHint) return null;
	const open =
		ride.status === "does-not-count" ||
		ride.status === "not-yet" ||
		ride.status === "no-longer"
			? html` open`
			: null;
	return html`<details class="ride-why"${open}><summary class="tap">${i18n.t("rynke.ride.why")}</summary>${reasons}${unknown}${fixHint}</details>
`;
}

/** Why a counting ride under its kind's minimum earned no km Rynke. */
function belowMinimum(i18n: I18n, ride: RideLine): SafeHtml | null {
	if (ride.belowMinKm === null) return null;
	return html`<p class="ride-note">${i18n.t(
		ride.isVirtual
			? "rynke.ride.belowMinimum.virtual"
			: "rynke.ride.belowMinimum.outdoor",
		{ limit: wholeKm(i18n, ride.belowMinKm) },
	)}</p>
`;
}

/** One ride as a card (011 contracts/pages.md "Rides", research R7). */
function rideCard(
	i18n: I18n,
	ride: RideLine,
	example: ExampleRides | null,
): SafeHtml {
	const status = STATUS[ride.status];
	// The rider's local date: Strava writes local wall-clock time with a `Z`.
	const date = i18n.formatDate(ride.startDateLocal);
	const km = kilometres(i18n, ride.distanceM);
	// Never 0 for a ride still being evaluated (FR-041), nor for one that
	// can't count yet (feature 040).
	const pending =
		ride.status === "being-evaluated" ||
		ride.status === "not-yet" ||
		ride.status === "no-longer";
	const rynke = pending ? "–" : whole(i18n, ride.distanceRynke);
	// A mini coin for each ride that earned Training Rynke (feature 012); a
	// ride that counts without them gets no coin on its status either (020
	// FR-011).
	const earns = ride.status === "counts" && ride.distanceRynke > 0;
	const earned = earns ? html` ${miniCoin("training")}` : null;
	const statusText =
		ride.status === "counts" && !earns
			? "rynke.ride.countsWithoutRynke"
			: status.text;
	const metres = pending
		? "–"
		: i18n.t("units.m", { value: whole(i18n, ride.elevationM) });
	const gain = i18n.t("units.m", { value: whole(i18n, ride.elevationGainM) });
	const virtual = ride.isVirtual
		? html` · ${i18n.t("rynke.ride.virtual")}`
		: null;
	// Plain escaped text, never the link; same tab, like the app's other links
	// to Strava (008 research R4).
	const name =
		ride.name === null
			? null
			: html`<span class="ride-name">${ride.name}</span> `;
	// The tour's example rides are invented: no link (feature 020 FR-007).
	const strava = example
		? null
		: html`<p class="ride-strava">${name}<a class="tap strava-activity" href="${STRAVA_ORIGIN}/activities/${ride.activityId}">${i18n.t("brand.viewOnStrava")}</a></p>
`;
	const figures =
		example?.shortRideId === ride.activityId
			? html` id="tour-short-ride"`
			: null;
	const card =
		example?.rejectedRideId === ride.activityId
			? html` id="tour-rejected-ride"`
			: null;
	return html`<li class="ride-card ${status.cls}"${card}>
<div class="ride-head"><span class="ride-date">${date}</span> <span class="chip ride-status">${i18n.t(statusText)}</span></div>
<dl class="ride-figures"${figures}><div><dt>${i18n.t("me.recent.col.distance")}</dt><dd>${km}</dd></div><div><dt>${i18n.t("rynke.training")}</dt><dd>${rynke}${earned}</dd></div><div><dt>${i18n.t("rynke.rides.col.elevationTotal")}</dt><dd>${metres}</dd></div></dl>
${strava}<p class="ride-meta">${i18n.t(`sport.${ride.sportType}`)} · ${gain}${virtual}</p>
${belowMinimum(i18n, ride)}${explanation(i18n, ride)}</li>
`;
}
