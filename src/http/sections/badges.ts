// The Abzeichen section at `/me/badges`, its own tab: the rider's own badges,
// then the team's, under a switch that stays at the top (feature 013 US1, US4,
// contracts/abzeichen-section.md Part I); before the first data only the
// waiting state, as on Rides. The newest badge per category as cards with the
// milestone on the ribbon and the categories without a badge as dotted
// outlines, or, filtered, the gallery of every badge; one popover per earned
// badge. Only earned
// badges are named or pictured, so the next one stays a surprise (SC-003); the
// gallery shows the ones still to earn as empty outlines (issue #109).

import {
	type Badge,
	type BadgeCategoryId,
	type BadgeGroup,
	type BadgeUnit,
	badgeById,
	categoryById,
	ONE_DECIMAL,
	surpriseName,
} from "../../badges/catalog";
import {
	badgeWindow,
	type CategoryProgress,
	type EarnedBadge,
} from "../../badges/evaluate";
import {
	type HintCandidate,
	hintCandidates,
	hintMonkey,
	hintVariant,
} from "../../badges/hints";
import {
	BADGE_OUTLINE,
	BADGE_OUTLINE_PLAIN,
	BADGE_SHAPE_DEFS,
	badgeRibbon,
} from "../../badges/outline";
import { badgePicture } from "../../badges/pictures";
import { RIBBON_TEXT, ribbonTextSize } from "../../badges/ribbon";
import { evaluateTeamBadges, type TeamBadgeSums } from "../../badges/team";
import {
	type BadgeSection,
	buildBadgeSection,
	type Card,
	listedFor,
	type NotYetRow,
	newBadges,
	type ProgressView,
	personalProgress,
} from "../../badges/view";
import { berlinDate, readyPollSeconds } from "../../config";
import { badgeName } from "../../content";
import { hintLinesFor } from "../../content/hints";
import type { FormattedValues } from "../../content/hints/types";
import type { Ctx } from "../../ctx";
import {
	listRevealsStatement,
	listRiderBadgesStatement,
	type RiderBadgesRead,
	revealedOf,
	riderBadgesStatements,
	toRiderBadges,
	upsertRevealsStatement,
} from "../../db/badges";
import { type AttendedEvent, toAttendedEvents } from "../../db/rider-view";
import type { Rider } from "../../db/riders";
import {
	type BalanceRow,
	readBalanceStatement,
	type StoredBalance,
	toStoredBalance,
} from "../../db/rynke";
import { teamBadgeSumsStatements, toTeamBadgeSums } from "../../db/team";
import {
	listRiderAttendanceStatement,
	type RiderAttendanceRow,
} from "../../db/team-events";
import { eventsText } from "../../i18n/events-text";
import type { I18n } from "../../i18n/i18n";
import {
	type CountingWindow,
	countingWindow,
	currentRules,
	lastSeasonDay,
} from "../../rynke/rules";
import type { TeamData } from "../../teams/types";
import { artUrl } from "../art";
import { html, SafeHtml } from "../html";
import { CHEVRON_DOWN, CLOSE, SHARE, TURN } from "../icons";
import { renderWaiting } from "../rider-sections";
import { shellPage } from "../shell";

/** A badge still to earn: the badge's own shape as a dashed outline. */
const OUTLINE = new SafeHtml(BADGE_OUTLINE);
/** In the gallery, whose badges have no ribbon: the circle alone. */
const OUTLINE_PLAIN = new SafeHtml(BADGE_OUTLINE_PLAIN);

/**
 * A badge's name as the team shows it (feature 026 FR-052), and its
 * `picture`: the team's own, the neutral one for another team's motifs, or
 * the shared one (FR-024), as an address with its hash.
 */
export interface BadgeNames {
	(id: string): string;
	picture: (badge: Badge) => string;
}

/** The names and pictures for the page's team and language. */
export function badgeNames(ctx: Pick<Ctx, "team">, i18n: I18n): BadgeNames {
	return Object.assign((id: string) => badgeName(ctx.team, i18n, id), {
		picture: (badge: Badge) => artUrl(badgePicture(ctx.team.art.badges, badge)),
	});
}

/** A badge sparkles for a day after it was earned: today and yesterday. */
const DAY_SECONDS = 24 * 60 * 60;

/** Units counted with plural forms, for "Noch 1 Termin" (feature 026 R3). */
const COUNTED = new Set<BadgeUnit>([
	"events",
	"trainings",
	"riders",
	"attendances",
	"days",
]);

function valueText(
	i18n: I18n,
	unit: BadgeUnit,
	n: number,
	fractionDigits = 0,
): string {
	if (COUNTED.has(unit)) {
		return i18n.t(`badges.value.${unit as "events"}`, { n });
	}
	return i18n.t(`badges.value.${unit}`, {
		n: i18n.formatNumber(n, { fractionDigits }),
	});
}

/** The surprise badges' rule names, as their catalog keys use them. */
type SurpriseName =
	| "new-year"
	| "christmas-eve"
	| "christmas"
	| "night-owl"
	| "early-bird"
	| "rest-day"
	| "day-off"
	| "all-out"
	| "round-the-clock"
	| "relay"
	| "new-years-eve"
	| "sunday-outing";

/**
 * The milestone on the ribbon: "1.000 km", "Halbmarathon", "1,9 km": a
 * decimal only where the threshold has one (research R28); a surprise
 * badge's own word, "Nachteule" (research R34).
 */
export function milestone(i18n: I18n, badge: Badge): string {
	const surprise = surpriseName(badge) as SurpriseName | null;
	if (surprise) return i18n.t(`badges.surprise.${surprise}`);
	if (badge.id === "run-length-half") return i18n.t("badges.value.half");
	if (badge.id === "run-length-pi-run") return i18n.t("badges.value.piRun");
	if (badge.id === "run-length-marathon")
		return i18n.t("badges.value.marathon");
	// A tour badge names its day, "Tag 3", not a count (feature 021).
	if (badge.category === "tour_de_paris") {
		return i18n.t("badges.value.tourDay", { n: badge.threshold });
	}
	return valueText(
		i18n,
		categoryById(badge.category).unit,
		badge.threshold,
		Number.isInteger(badge.threshold) ? 0 : 1,
	);
}

/** The milestone on the ribbon, smaller where it is long. */
function ribbonText(value: string): SafeHtml {
	const size = ribbonTextSize(value);
	const style =
		size < RIBBON_TEXT.size ? ` style="--rp-ribbon-size:${size}"` : "";
	return html`<span class="badge-ribbon-text"${new SafeHtml(style)}>${value}</span>`;
}

/**
 * The badge's picture with its sticker edge, and the ribbon drawn over it
 * when it has one: the same picture with and without (issue #180). The edge
 * goes round both as one shape.
 */
function art(
	src: string,
	badge: Badge,
	size: number,
	ribbon: boolean,
): SafeHtml {
	return html`<span class="badge-art"><img src="${src}" alt="" loading="lazy" width="${size}" height="${size}">${ribbon ? new SafeHtml(badgeRibbon(badge.group)) : null}</span>`;
}

function badgeOf(earned: EarnedBadge): Badge {
	const badge = badgeById(earned.badgeId);
	if (!badge) throw new Error(`Unknown badge ${earned.badgeId}`);
	return badge;
}

/**
 * The badge's own small tilt, as if stuck on by hand: from its id, so it
 * stays the same on the card and in the gallery.
 */
export function tiltOf(id: string): number {
	let hash = 0;
	for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
	// 2 to 6 degrees either way, in tenths: never quite straight.
	const degrees = 2 + (hash % 41) / 10;
	return (hash >>> 8) % 2 === 0 ? degrees : -degrees;
}

/** Whether a badge is new enough to sparkle: earned on or after `since`. */
type IsFresh = (earned: EarnedBadge) => boolean;

/** Four small stars twinkling around a new badge (decoration only). */
const SPARKLES = new SafeHtml(
	'<span class="badge-sparkles" aria-hidden="true"><span></span><span></span><span></span><span></span></span>',
);

/**
 * A badge as a button that opens its large view, tilted like a sticker; its
 * picture also shapes the shine that sweeps over it. A badge earned within
 * the last day sparkles, and shines once on its own.
 */
function badgeButton(
	i18n: I18n,
	names: BadgeNames,
	earned: EarnedBadge,
	size: 200 | 96,
	fresh: boolean,
): SafeHtml {
	const badge = badgeOf(earned);
	const label = i18n.t("badges.label", {
		name: names(badge.id),
		value: milestone(i18n, badge),
	});
	const ribbon = size === 200;
	const src = names.picture(badge);
	return html`<button class="${fresh ? "badge badge-fresh" : "badge"}" popovertarget="badge-${badge.id}" aria-label="${label}" style="--tilt:${tiltOf(badge.id)}deg;--badge-src:url(${src})">${art(src, badge, size, ribbon)}${ribbon ? ribbonText(milestone(i18n, badge)) : null}${fresh ? SPARKLES : null}</button>`;
}

/**
 * The small share button on an earned badge in the list (feature 033
 * FR-001): always there on a phone, shown on hover or focus with a mouse. It
 * opens the share sheet for that badge's large view.
 */
function shareMini(
	i18n: I18n,
	names: BadgeNames,
	earned: EarnedBadge,
): SafeHtml {
	const badge = badgeOf(earned);
	return html`<button type="button" class="icon-button badge-share-mini" data-badge="${badge.id}" aria-label="${i18n.t("badges.share.label", { name: names(badge.id) })}">${SHARE}</button>`;
}

/**
 * The way to the next badge: says it is the next (or, without a badge, the
 * first) one, the bar and what is missing; for a record of one activity or
 * event, the value it needs instead (FR-003a). Never the badge's name or
 * picture (FR-003).
 */
function progressBar(
	i18n: I18n,
	category: BadgeCategoryId,
	progress: ProgressView,
	first: boolean,
): SafeHtml {
	const next = html`<span class="badge-next">${i18n.t(first ? "badges.first" : "badges.next")}</span>`;
	// A record of one activity or event: the next badge's threshold, no bar.
	// 9,5 km aren't "0,5 km to go" when the next run must be 10 km long.
	if (categoryById(category).single) {
		const at = valueText(
			i18n,
			progress.unit,
			progress.next,
			Number.isInteger(progress.next) ? 0 : 1,
		);
		return html`${next}
<span class="badge-missing">${i18n.t("badges.at", { value: at })}</span>`;
	}
	// The width is a number the view model computed, never user input.
	const missing = valueText(
		i18n,
		progress.unit,
		progress.missing,
		ONE_DECIMAL.has(category) ? 1 : 0,
	);
	return html`${next}
<span class="bar" aria-hidden="true"><span style="width:${progress.percent}%"></span></span>
<span class="badge-missing">${i18n.t("badges.missing", { value: missing })}</span>`;
}

/** The category's name in bold with the sentence on how it counts below. */
function categoryHeading(i18n: I18n, category: BadgeCategoryId): SafeHtml {
	return html`<h4>${i18n.t(`badges.category.${category}`)}</h4>
<p class="badge-about">${i18n.t(`badges.about.${category}`)}</p>`;
}

/**
 * A personal card's id, which a hint links to (feature 034 research R7); the
 * team's cards have none.
 */
function cardId(kind: BadgeGroup, category: BadgeCategoryId): SafeHtml | null {
	return kind === "personal" ? html` id="badge-card-${category}"` : null;
}

/**
 * A card with a badge: its name, the badge and the way to the next one. No
 * sentence on how the category counts: the picture fills the circle, and the
 * large view says what the badge was for.
 */
function card(
	i18n: I18n,
	names: BadgeNames,
	card: Card,
	isFresh: IsFresh,
	kind: BadgeGroup,
): SafeHtml {
	return html`<li class="badge-card" data-category="${card.category}"${cardId(kind, card.category)}>
<h4>${i18n.t(`badges.category.${card.category}`)}</h4>
${badgeButton(i18n, names, card.badge, 200, isFresh(card.badge))}${shareMini(i18n, names, card.badge)}
${card.progress ? html`<div class="badge-progress">${progressBar(i18n, card.category, card.progress, false)}</div>` : null}
</li>`;
}

/**
 * A category without a badge: a dotted outline with the sentence on how it
 * counts inside; no bar once its winter month is over (FR-004a).
 */
function emptyCard(i18n: I18n, row: NotYetRow): SafeHtml {
	return html`<li class="badge-card badge-card-empty" data-category="${row.category}"${cardId(row.group, row.category)}>
<h4>${i18n.t(`badges.category.${row.category}`)}</h4>
<div class="badge-slot">${OUTLINE}<p class="badge-about">${i18n.t(`badges.about.${row.category}`)}</p></div>
${row.progress ? html`<div class="badge-progress">${progressBar(i18n, row.category, row.progress, true)}</div>` : null}
</li>`;
}

function group(
	i18n: I18n,
	names: BadgeNames,
	kind: BadgeGroup,
	view: BadgeSection["personal"] | null,
	notYet: readonly NotYetRow[],
	isFresh: IsFresh,
): SafeHtml | null {
	if (!view) return null;
	const empty = notYet.filter((row) => row.group === kind);
	const gallery = view.gallery.map(
		(g) => html`<div class="badge-gallery-category">
${categoryHeading(i18n, g.category)}
<ul>${g.badges.map(
			(b) =>
				html`<li>${badgeButton(i18n, names, b, 96, isFresh(b))}${shareMini(i18n, names, b)}<span class="badge-value">${milestone(i18n, badgeOf(b))}</span></li>`,
		)}${Array.from(
			{ length: g.unearned },
			() =>
				html`<li class="badge-slot" aria-hidden="true">${OUTLINE_PLAIN}</li>`,
		)}</ul>
</div>
`,
	);
	const all = i18n.t(`badges.${kind}.all`, {
		n: i18n.formatNumber(view.count, { fractionDigits: 0 }),
	});
	return html`<section id="badges-${kind}" class="badge-group badge-group-${kind}" aria-labelledby="badges-${kind}-heading">
<h3 id="badges-${kind}-heading"><span class="badges-title-newest">${i18n.t(`badges.${kind}.newest`)}</span><span class="badges-title-all">${all}</span></h3>
${kind === "personal" && view.count === 0 ? html`<p class="badges-empty">${i18n.t("badges.empty")}</p>` : null}
<ul class="badge-cards">
${view.cards.map((c) => card(i18n, names, c, isFresh, kind))}${empty.map((row) => emptyCard(i18n, row))}
</ul>
<div class="badge-gallery">
${gallery}</div>
</section>
`;
}

function anchor(kind: BadgeGroup, current: boolean, label: string): SafeHtml {
	return html`<a class="segmented" href="#badges-${kind}"${current ? html` aria-current="true"` : null}>${label}</a>`;
}

function filter(value: "newest" | "all", label: string): SafeHtml {
	return html`<label><input type="radio" name="badges-filter" value="${value}" autocomplete="off"${value === "newest" ? html` checked` : null}>${label}</label>`;
}

/**
 * The switch at the top: whose badges, links to the two groups that
 * `public/app.js` marks while scrolling past them, and a filter between the
 * newest per category and all, for both groups at once, in CSS alone.
 */
function renderSwitch(i18n: I18n): SafeHtml {
	return html`<div class="badges-switch">
<nav class="kind-switch" aria-label="${i18n.t("badges.switch.group")}">
${anchor("personal", true, i18n.t("badges.switch.personal"))}
${anchor("team", false, i18n.t("badges.switch.team"))}
</nav>
<fieldset class="segmented-group badges-filter"><legend class="visually-hidden">${i18n.t("badges.switch.scope")}</legend>${filter("newest", i18n.t("badges.switch.newest"))}${filter("all", i18n.t("badges.switch.all"))}</fieldset>
</div>
`;
}

/**
 * The large view: the badge at 280 px with its name, what it was for and the
 * date, and a close button for phones, where there's little outside to tap
 * (hidden while hover holds it open). "Teilen" below it carries the share
 * text (feature 033 FR-004, FR-014).
 */
/**
 * What the badge was for; a surprise badge says why it was earned, a tour
 * badge which day of the tour it stands for (feature 021, a stand-in until
 * Phase 2 names the places).
 */
export function forText(
	i18n: I18n,
	team: Pick<TeamData, "eventKinds">,
	badge: Badge,
	value: string,
): string {
	const surprise = surpriseName(badge) as SurpriseName | null;
	// A team without events gets the Sunday outing's text without them
	// (feature 039 R7).
	if (surprise === "sunday-outing") {
		return i18n.t(eventsText(team, "badges.surprise.sunday-outing.for"));
	}
	if (surprise) return i18n.t(`badges.surprise.${surprise}.for`);
	if (badge.category === "tour_de_paris") {
		return i18n.t("badges.tourDay.for", { day: String(badge.threshold) });
	}
	return i18n.t(
		`badges.for.${badge.category as Exclude<BadgeCategoryId, "surprise" | "team_surprise" | "tour_de_paris">}`,
		{ value },
	);
}

function popover(
	i18n: I18n,
	team: Pick<TeamData, "eventKinds">,
	names: BadgeNames,
	earned: EarnedBadge,
): SafeHtml {
	const badge = badgeOf(earned);
	const value = milestone(i18n, badge);
	const teamClass = badge.group === "team" ? " badge-large-team" : "";
	const src = names.picture(badge);
	return html`<div popover id="badge-${badge.id}" class="badge-large${teamClass}">
<button type="button" class="icon-button badge-large-close" popovertarget="badge-${badge.id}" popovertargetaction="hide" aria-label="${i18n.t("badges.close")}">${CLOSE}</button>
<span class="badge" style="--badge-src:url(${src})">${art(src, badge, 280, true)}${ribbonText(value)}${SPARKLES}</span>
<h4>${names(badge.id)}</h4>
<p>${forText(i18n, team, badge, value)}</p>
<p>${i18n.t("badges.earnedOn", { date: i18n.formatDate(earned.earnedOn) })}</p>
<button type="button" class="button-outlined badge-share" data-group="${badge.group}" data-share-text="${i18n.t("badges.share.text", { name: names(badge.id), value })}" aria-label="${i18n.t("badges.share.label", { name: names(badge.id) })}">${SHARE}${i18n.t("badges.share.button")}</button>
</div>
`;
}

/** The team's app mark on the shared pictures (feature 033 research R3). */
export interface ShareApp {
	/** The app's name, as installed (`TeamData.shortName`). */
	name: string;
	/** A square picture of the app's icon. */
	icon: string;
}

/**
 * The share sheet, once per page (feature 033 contracts/pages.md).
 * `public/app.js` fills it for the badge it was opened for and draws the
 * pictures in the browser: the rider's photo never leaves the device, and
 * nothing in it names the rider or is ever submitted.
 */
function shareSheet(i18n: I18n, app: ShareApp): SafeHtml {
	const format = (value: "story" | "gif" | "image", checked = false) =>
		html`<label><input type="radio" name="share-format" value="${value}" autocomplete="off"${checked ? html` checked` : null}>${i18n.t(`badges.share.format.${value}`)}</label>`;
	const option = (kind: "shiny") =>
		html`<span class="share-option share-${kind}" hidden><button type="button" role="switch" aria-checked="true" aria-labelledby="share-${kind}-label"></button><span id="share-${kind}-label">${i18n.t(`badges.share.${kind}`)}</span></span>`;
	return html`<dialog class="share-sheet" aria-labelledby="share-sheet-title" data-app="${app.name}" data-icon="${app.icon}" data-saved="${i18n.t("badges.share.saved")}" data-copied="${i18n.t("badges.share.copied")}" data-failed="${i18n.t("badges.share.failed")}">
<div class="share-sheet-head"><h2 id="share-sheet-title">${i18n.t("badges.share.title")}</h2>
<button type="button" class="icon-button share-sheet-close" aria-label="${i18n.t("badges.close")}">${CLOSE}</button></div>
<fieldset class="segmented-group share-formats"><legend class="visually-hidden">${i18n.t("badges.share.formatLegend")}</legend>${format("story", true)}${format("gif")}${format("image")}</fieldset>
<div class="share-preview" data-format="story"><canvas></canvas><video muted playsinline loop hidden></video><img class="share-gif" alt="" hidden>
<div class="share-frame" hidden></div><button type="button" class="share-turn" aria-label="${i18n.t("badges.share.turn")}" hidden>${TURN}</button>
<span class="share-busy" role="status" hidden>${i18n.t("badges.share.recording")}</span></div>
<p class="share-hint share-hint-touch" hidden>${i18n.t("badges.share.hintTouch")}</p>
<p class="share-hint share-hint-mouse" hidden>${i18n.t("badges.share.hintMouse")}</p>
<div class="share-options"><button type="button" class="button-outlined share-pick" hidden>${i18n.t("badges.share.pickPhoto")}</button>${option("shiny")}</div>
<p class="share-hint share-photo-private" hidden>${i18n.t("badges.share.photoPrivate")}</p>
<p class="share-hint share-photo-unreadable" role="status" hidden>${i18n.t("badges.share.photoUnreadable")}</p>
<input type="file" accept="image/*" class="share-file" hidden>
<div class="share-actions">
<button type="button" class="button share-send" hidden>${SHARE}${i18n.t("badges.share.send")}</button>
<button type="button" class="button-outlined share-save">${i18n.t("badges.share.save")}</button>
<button type="button" class="button-outlined share-copy" hidden>${i18n.t("badges.share.copy")}</button>
</div>
<p class="share-status" role="status"></p>
</dialog>
`;
}

/** At most this many pictures in the reveal; the text has the count. */
const REVEAL_PICTURES = 5;

/**
 * The badges new for the rider since their last visit, celebrated once
 * (FR-031, research R16), in the look of feature 012's coin celebration and
 * next to it at the top of the page. It names the category of the first, the
 * rider's own before the team's, whose card the page then scrolls to.
 */
export function renderBadgeReveal(
	i18n: I18n,
	names: BadgeNames,
	badges: readonly EarnedBadge[],
): SafeHtml | null {
	const first = badges[0];
	if (!first) return null;
	const text =
		badges.length === 1
			? i18n.t("badges.reveal.one", {
					name: names(first.badgeId),
				})
			: i18n.t("badges.reveal.many", {
					n: i18n.formatNumber(badges.length, { fractionDigits: 0 }),
				});
	const reveal = badges.map(badgeOf);
	const target =
		reveal.find((badge) => badge.group === "personal") ?? reveal[0];
	return html`<aside class="badges-reveal" role="status" data-scroll-to="${target?.category}">
<span class="badges-reveal-pictures" aria-hidden="true">${badges
		.slice(0, REVEAL_PICTURES)
		.map(
			(b) =>
				html`<img src="${names.picture(badgeOf(b))}" alt="" loading="lazy" width="48" height="48">`,
		)}</span>
<p>${text}</p>
</aside>
`;
}

/** The page renders this many hints; the browser shows one of them (R1, R4). */
const HINTS_RENDERED = 3;

/**
 * The monkey's hints above the cards (feature 034 contracts/badges-page.md):
 * the first three candidates as templates in a hidden slot, for
 * `public/app.js` to show one of them, or none. In the team's hint language,
 * numbers too, whatever the rider picked (FR-014). Nothing without a
 * candidate.
 */
export function renderHints(
	team: Ctx["team"],
	candidates: readonly HintCandidate[],
	today: string,
): SafeHtml | null {
	const shown = candidates.slice(0, HINTS_RENDERED);
	if (shown.length === 0) return null;
	const lines = hintLinesFor(team);
	const number = (n: number | undefined, digits: number) =>
		n === undefined
			? undefined
			: new Intl.NumberFormat(lines.locale, {
					minimumFractionDigits: digits,
					maximumFractionDigits: digits,
				}).format(n);
	const templates = shown.map((candidate) => {
		const { values, category } = candidate;
		const digits = ONE_DECIMAL.has(category) ? 1 : 0;
		const formatted: FormattedValues = {
			n: number(values.n, digits),
			best: number(values.best, digits),
			next: number(
				values.next,
				values.next === undefined || Number.isInteger(values.next) ? 0 : 1,
			),
			left: number(values.left, 0),
			month:
				values.month === undefined ? undefined : lines.monthName(values.month),
		};
		const variants = lines.lines[candidate.line];
		const say =
			variants[hintVariant(candidate.key, today, variants.length)] ??
			variants[0];
		return html`<template data-hint="${candidate.key}"><a class="badge-hint" href="#badge-card-${category}"><img class="quote-monkey-art" src="${artUrl(hintMonkey(candidate))}" alt="" width="104" height="104"><span class="quote" lang="${lines.locale}"><span class="badge-hint-label">${lines.label}</span><span class="badge-hint-text">${say(formatted)}</span><span class="badge-hint-more">${lines.more}${CHEVRON_DOWN}</span></span></a></template>`;
	});
	return html`<div class="badge-hints" data-today="${today}" hidden>${templates}</div>
`;
}

/**
 * The section; badges earned on or after `freshSince` (`YYYY-MM-DD`, the day
 * before today) sparkle. Without it, none do.
 */
export function renderBadges(
	i18n: I18n,
	team: Pick<TeamData, "eventKinds">,
	names: BadgeNames,
	section: BadgeSection,
	app: ShareApp,
	freshSince?: string,
	hints: SafeHtml | null = null,
): SafeHtml {
	const isFresh: IsFresh = (earned) =>
		freshSince !== undefined && earned.earnedOn >= freshSince;
	const earned = [section.personal, section.team].flatMap(
		(view) => view?.gallery.flatMap((g) => g.badges) ?? [],
	);
	return html`<section class="badges" aria-labelledby="badges-heading">
<h2 id="badges-heading" class="visually-hidden">${i18n.t("badges.heading")}</h2>
${section.personal && section.team ? renderSwitch(i18n) : null}${hints}${new SafeHtml(BADGE_SHAPE_DEFS)}
${group(i18n, names, "personal", section.personal, section.notYet, isFresh)}${group(i18n, names, "team", section.team, section.notYet, isFresh)}${earned.map((b) => popover(i18n, team, names, b))}${shareSheet(i18n, app)}</section>`;
}

/** What the badges page reads (issue #185). */
interface BadgesRead {
	/** `null` before the rider's first evaluation: the waiting state. */
	balance: StoredBalance | null;
	attendance: AttendedEvent[];
	badges: RiderBadgesRead;
	sums: TeamBadgeSums;
}

/**
 * The rider's balance and team events, their stored badges and the team's
 * sums in one batch, so they come from one snapshot in one round trip (issue
 * #185); the rides and their counts aren't needed here.
 */
async function readBadgesPage(
	db: D1Database,
	athleteId: string,
	window: CountingWindow,
): Promise<BadgesRead> {
	const riderBadges = riderBadgesStatements(db, athleteId, window);
	const results = await db.batch([
		readBalanceStatement(db, athleteId),
		listRiderAttendanceStatement(db, athleteId),
		...riderBadges,
		...teamBadgeSumsStatements(db),
	]);
	const [balance, attendance] = results;
	if (!balance || !attendance) {
		throw new Error("D1 batch returned too few results");
	}
	const balanceRow = (balance.results as BalanceRow[])[0];
	const [badges, sums] = await Promise.all([
		toRiderBadges(
			db,
			athleteId,
			window,
			results.slice(2, 2 + riderBadges.length),
		),
		toTeamBadgeSums(db, results.slice(2 + riderBadges.length)),
	]);
	return {
		balance: balanceRow ? toStoredBalance(balanceRow) : null,
		attendance: toAttendedEvents(attendance.results as RiderAttendanceRow[]),
		badges,
		sums,
	};
}

/**
 * The rider's stored badges and the team's, worked out from the listed
 * riders' sums on every request (research R15), with the ones new for the
 * rider: of the team's only those earned since they connected. Only a GET
 * marks them as revealed, as with `rynke_seen` (FR-032, research R16).
 */
function badgesOf(
	request: Request,
	ctx: Ctx,
	rider: Rider,
	read: BadgesRead & { balance: StoredBalance },
	window: CountingWindow,
	progress: readonly CategoryProgress[],
): BadgeSection | null {
	const { badges } = read;
	const season = countingWindow(ctx.env);
	const section = buildBadgeSection({
		waiting: false,
		personal: listedFor(ctx.team, season, {
			earned: badges.earned,
			progress,
		}),
		team: listedFor(
			ctx.team,
			season,
			evaluateTeamBadges(read.sums, currentRules(ctx.team.rules), window),
		),
		revealed: badges.revealed,
		connectedOn: berlinDate(rider.connectedAt),
		today: berlinDate(ctx.now()),
		seasonStart: window.seasonStart,
	});
	if (section && section.reveal.length > 0 && request.method === "GET") {
		// After the answer, so the page doesn't wait for the write.
		ctx.waitUntil(
			upsertRevealsStatement(ctx.env.DB, rider.athleteId, section.reveal).run(),
		);
	}
	return section;
}

/**
 * What `hasNewBadges` reads: the rider's badges and reveals and the team's
 * sums, for the batch that also picks the landing page (issue #185).
 */
export function newBadgesStatements(
	db: D1Database,
	athleteId: string,
): D1PreparedStatement[] {
	return [
		listRiderBadgesStatement(db, athleteId),
		listRevealsStatement(db, athleteId),
		...teamBadgeSumsStatements(db),
	];
}

/**
 * Whether the badges page has a badge to reveal to the rider, so the app opens
 * on it (issue #150): the same badges as `badgesOf`'s reveal, from the results
 * of `newBadgesStatements`. Only for a rider with Rynke, since the waiting
 * state reveals nothing; `connectedAt` is theirs.
 */
export async function hasNewBadges(
	ctx: Ctx,
	results: readonly (D1Result | undefined)[],
	connectedAt: number,
): Promise<boolean> {
	const [badges, reveals, ...sums] = results;
	if (!badges || !reveals) {
		throw new Error("D1 batch returned too few results");
	}
	const revealed = revealedOf(
		reveals.results as { badge_id: string; earned_on: string }[],
	);
	const connectedOn = berlinDate(connectedAt);
	const season = countingWindow(ctx.env);
	const personal = listedFor(ctx.team, season, {
		earned: (badges.results as { badge_id: string; earned_on: string }[]).map(
			(row) => ({ badgeId: row.badge_id, earnedOn: row.earned_on }),
		),
		progress: [],
	});
	if (newBadges(personal.earned, [], revealed, connectedOn).length > 0) {
		return true;
	}
	// The team's are worked out on read (research R15).
	const window = badgeWindow(season, berlinDate(ctx.now()));
	const team = listedFor(
		ctx.team,
		season,
		evaluateTeamBadges(
			await toTeamBadgeSums(ctx.env.DB, sums),
			currentRules(ctx.team.rules),
			window,
		),
	);
	return newBadges([], team.earned, revealed, connectedOn).length > 0;
}

export function handleBadges(
	request: Request,
	ctx: Ctx,
	i18n: I18n,
): Promise<Response> {
	// Nothing dated after today counts towards a badge or a bar.
	const season = countingWindow(ctx.env);
	const today = berlinDate(ctx.now());
	const window = badgeWindow(season, today);
	return shellPage(
		request,
		ctx,
		i18n,
		"badges",
		"/me/badges",
		async ({ rider }, read) => {
			const { balance } = read;
			if (!balance) {
				return renderWaiting(
					i18n,
					ctx.env.SEASON_START_DATE,
					readyPollSeconds(ctx.env),
					ctx.team.art.coin,
				);
			}
			const { badges, attendance } = read;
			// What the team lists: no hint names a badge it doesn't (feature 039).
			const { progress } = listedFor(ctx.team, season, {
				earned: [],
				progress: personalProgress(
					{ ...badges, attendance, trainingRynke: balance.trainingRynke },
					window,
				),
			});
			const section = badgesOf(
				request,
				ctx,
				rider,
				{ ...read, balance },
				window,
				progress,
			);
			// The reveal comes first: no hint on a visit that celebrates (R8).
			const hints =
				section?.personal && section.reveal.length === 0
					? renderHints(
							ctx.team,
							hintCandidates({
								today,
								seasonStart: season.seasonStart,
								seasonEnd: lastSeasonDay(season),
								deadline: season.deadline,
								earned: new Set(badges.earned.map((b) => b.badgeId)),
								progress,
								daily: badges.daily,
								longestSwimM: badges.longestSwimM,
								ran: badges.runDistanceM > 0,
								swam: badges.swimDistanceM > 0,
							}),
							today,
						)
					: null;
			const names = badgeNames(ctx, i18n);
			const app = {
				name: ctx.team.shortName,
				icon: ctx.team.art.icons.icon192,
			};
			return section
				? html`${renderBadgeReveal(i18n, names, section.reveal)}${renderBadges(i18n, ctx.team, names, section, app, berlinDate(ctx.now() - DAY_SECONDS), hints)}`
				: html``;
		},
		(athleteId: string) => readBadgesPage(ctx.env.DB, athleteId, window),
	);
}
