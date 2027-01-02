import {
	type AttendedEvent,
	MAX_RIDE_BATCH,
	RIDES_PER_PAGE,
	type RideKey,
	type RideRow,
	type RiderViewRead,
} from "../db/rider-view";
import type { StoredBalance } from "../db/rynke";
import { isSeasonOnly, type UnknownFigureCode } from "../rynke/rides";
import {
	type CountingWindow,
	eventInWindow,
	maxSpeedKmhFor,
	minSpeedKmhFor,
	type RynkeRules,
	type Share,
} from "../rynke/rules";
import type {
	EventKind,
	TeamEventKind,
	TeamEventSum,
} from "../rynke/team-events";
import type { CyclingSportType } from "../strava/activity";
import { isStravaId } from "../strava/id";

// The rider page's view model (feature 005 data-model.md, research R6): what
// the Rynke sections of the Overview and Rides show, built from one reading.
// Pure: no D1, no clock, no text. Every number is stored or derived from
// stored values (FR-004); every rule value comes from the rules of the stored
// version, and is left out when that version is unknown (FR-013).

export type RiderView =
	/** No balance yet: the first data is still on its way (015 research R1). */
	| { state: "waiting" }
	| {
			state: "ready";
			/** `null` when the balance is of the version in effect (FR-051). */
			updating: UpdateNotice | null;
			summary: Summary;
			/** `null` when the balance's rules version is unknown (FR-013). */
			gauges: Gauges | null;
			breakdown: Breakdown;
			rules: RulesInfo;
			rides: RideTable;
	  };

/** The rules the numbers were computed with, and the counting window (FR-050). */
export interface RulesInfo {
	version: number;
	/** `YYYY-MM-DD` */
	effectiveDate: string;
	/** `YYYY-MM-DD`, `QUALIFICATION_START_DATE`. */
	windowStart: string;
	/** `YYYY-MM-DD`, `QUALIFICATION_DEADLINE`. */
	deadline: string;
	/** The version's minimum ride length; absent without one (feature 039). */
	minRideKm?: number;
	/** The version's minimum for kilometre Rynke; absent without one. */
	distanceMinKm?: { outdoor: number; virtual: number };
}

/**
 * The rules section's figures for a stored version; `rules` are that
 * version's, `null` when unknown.
 */
export function rulesInfo(
	version: number,
	effectiveDate: string,
	rules: RynkeRules | null,
	window: CountingWindow,
): RulesInfo {
	const info: RulesInfo = {
		version,
		effectiveDate,
		windowStart: window.windowStart,
		deadline: window.deadline,
	};
	if (rules?.minRideKm !== undefined) info.minRideKm = rules.minRideKm;
	if (rules?.distanceMinKm !== undefined) {
		info.distanceMinKm = rules.distanceMinKm;
	}
	return info;
}

/** Other rules are in effect, so the numbers are being updated (research R4). */
export interface UpdateNotice {
	inEffectVersion: number;
	/** `YYYY-MM-DD` */
	inEffectSince: string;
}

export interface Summary {
	training: Condition;
	/** `null` when the version has no Team Rynke (feature 039). */
	team: Condition | null;
	/**
	 * `null` when the rider has no virtual ride (FR-012), or the version needs
	 * nothing from outside them (feature 039 research R15).
	 */
	withoutVirtual: Condition | null;
	/** Stored (FR-011, FR-023). */
	qualified: boolean;
}

export interface Condition {
	value: number;
	/** `null` when the balance's rules version is unknown (FR-013). */
	target: number | null;
	/** Stored; 0 when reached (FR-014). */
	missing: number;
	reached: boolean;
}

export interface Gauges {
	training: Gauge;
	/** `null` when the version has no Team Rynke (feature 039). */
	team: Gauge | null;
	/**
	 * `null` when the rider has no virtual ride (FR-012), or the version needs
	 * nothing from outside them (feature 039 research R15).
	 */
	withoutVirtual: Gauge | null;
	elevation: ElevationGauge;
}

export interface Gauge {
	value: number;
	target: number;
	/** Rounded down and capped at 100, so 100 only when reached (FR-020). */
	percent: number;
	reached: boolean;
	/** Empty: the gauge is undivided (FR-022). */
	parts: GaugePart[];
}

/** Decimetres within the current elevation step (FR-021). */
export interface ElevationGauge extends Gauge {
	/** The Training Rynke the step brings. */
	stepRynke: number;
}

/** Feature 003 Story 6 adds corrections (research R5). */
export type GaugeSource = "distance" | "elevation" | TeamEventKind;

export interface GaugePart<S extends string = GaugeSource> {
	source: S;
	value: number;
	/** Share of the bar, two decimals (research R7). */
	widthPercent: number;
}

/**
 * Where the Rynke come from (FR-030–FR-033, FR-035); feature 003 Story 6 adds
 * corrections (research R5).
 */
export interface Breakdown {
	distanceRynke: number;
	/** Rounded down. */
	elevationM: number;
	elevationRynke: number;
	/** `null` when the balance's rules version is unknown (FR-013). */
	elevationStepM: number | null;
	elevationStepRynke: number | null;
	/** Rounded up. */
	toNextStepM: number;
	trainingTotal: number;
	/**
	 * `null` when the version has no Team Rynke (feature 039): no Team column
	 * in the breakdown.
	 */
	teamTotal: number | null;
	/**
	 * Stored per kind, in `TEAM_EVENT_KINDS` order (FR-032); empty for a balance
	 * stored before team events existed.
	 */
	kinds: TeamEventSum[];
	/** Newest first (FR-033). */
	events: EventLine[];
}

export interface EventLine {
	eventId: number;
	/** `YYYY-MM-DD` */
	date: string;
	kind: EventKind;
	name: string | null;
	/**
	 * `false` outside the counting window (FR-033); a tour day's runs to the
	 * season end (feature 021 FR-003).
	 */
	counts: boolean;
}

export interface RideTable {
	rows: RideLine[];
	/** The season's rides, all pages. */
	total: number;
	/** The page the list starts at, 1 … last page (feature 018 FR-014). */
	page: number;
	/**
	 * Where the next batch starts: the last row's key when older rides follow
	 * it, else `null` (feature 018 data-model.md "RideTable").
	 */
	more: RideKey | null;
}

export interface RideLine {
	activityId: string;
	/** Strava's name of the ride, shown only to its rider (008 FR-008). */
	name: string | null;
	startDateLocal: string;
	sportType: CyclingSportType;
	distanceM: number;
	elevationGainM: number;
	/**
	 * `not-yet`: a pre-window ride (feature 040 research R6); `no-longer`: a
	 * post-deadline ride (feature 051 research R4).
	 */
	status:
		| "being-evaluated"
		| "counts"
		| "does-not-count"
		| "not-yet"
		| "no-longer";
	/** 0 unless the ride counts. */
	distanceRynke: number;
	/** Metres towards the elevation total; 0 unless the ride counts. */
	elevationM: number;
	isVirtual: boolean;
	/**
	 * The km minimum of the ride's kind when it counts but is under it, so its
	 * kilometres earned nothing (Europe's rules version 5); else `null`.
	 */
	belowMinKm: number | null;
	/** In the stored order; empty unless the ride doesn't count (FR-042). */
	reasons: ReasonLine[];
	/** Figures Strava hasn't sent yet, so the result may change (FR-043). */
	unknownFigures: UnknownFigureCode[];
	/** The rider can fix one of the reasons (FR-044). */
	fixHint: boolean;
}

/**
 * Why a ride doesn't count, with its own figure and the limit of the result's
 * rules version: `null` when that version is unknown (FR-013). Figures are
 * rounded towards the limit they broke (research R12).
 */
export type ReasonLine =
	| { code: "flagged" | "manual" }
	/** `pausedS` is `null` only without moving time. */
	| {
			code: "pause";
			pausedS: number | null;
			movingS: number;
			share: Share | null;
			/** The result's version's second chance for long rides, if any. */
			longRide: NonNullable<RynkeRules["longRidePause"]> | null;
	  }
	/** Speed in tenths of km/h: rounded down when too slow, up when too fast. */
	| {
			code: "too_slow" | "too_fast";
			kmhTenths: number;
			limitKmh: number | null;
	  }
	/** Distance in tenths of a km, rounded down; the limit in whole km. */
	| { code: "too_short"; distanceKmTenths: number; limitKm: number | null }
	| { code: "climbing_rate"; mPerH: number; limitMPerH: number | null }
	| { code: "excluded_sport_type"; sportType: CyclingSportType }
	/** `SEASON_START_DATE`. */
	| { code: "before_season"; date: string }
	/** `QUALIFICATION_START_DATE`: a ride in the season before the window opens. */
	| { code: "before_window"; date: string }
	/** `QUALIFICATION_DEADLINE`. */
	| { code: "after_deadline"; date: string }
	/** `QUALIFICATION_DEADLINE`, on a ride that still counts for badges. */
	| { code: "after_deadline_badges"; date: string }
	| {
			code: "overlap";
			countedInstead: { startDateLocal: string; distanceM: number } | null;
	  }
	/** A code this page has no text for. */
	| { code: "unknown"; stored: string };

/** Reasons a rider can fix on Strava (FR-044). */
const FIXABLE = new Set<string>([
	"pause",
	"too_slow",
	"too_fast",
	"climbing_rate",
	"manual",
]);

export interface ViewContext extends CountingWindow {
	/** `rulesForVersion` over the team's rules, passed in to keep this module pure. */
	rulesFor: (version: number) => RynkeRules | null;
}

/**
 * `rules` are those of the balance's version (`rulesForVersion`), `inEffect`
 * the version the evaluation uses now (`currentRules`).
 */
export function buildRiderView(
	read: RiderViewRead,
	rules: RynkeRules | null,
	inEffect: RynkeRules,
	context: ViewContext,
): RiderView {
	const balance = read.balance;
	if (!balance) return { state: "waiting" };
	return {
		state: "ready",
		// "Differs", not "older": a higher version only shows while a deploy is
		// rolled back, and then the numbers are about to change too (research R4).
		updating:
			balance.rulesVersion === inEffect.version
				? null
				: {
						inEffectVersion: inEffect.version,
						inEffectSince: inEffect.effectiveDate,
					},
		summary: summary(balance, read.virtualCount, rules),
		gauges: rules && gauges(balance, read.virtualCount, rules),
		breakdown: breakdown(balance, rules, read.attendance, context),
		rules: rulesInfo(
			balance.rulesVersion,
			balance.rulesEffectiveDate,
			rules,
			context,
		),
		rides: rideTable(read, context),
	};
}

function breakdown(
	balance: StoredBalance,
	rules: RynkeRules | null,
	attendance: AttendedEvent[],
	context: ViewContext,
): Breakdown {
	return {
		distanceRynke: balance.distanceRynke,
		elevationM: Math.floor(balance.elevationDm / 10),
		elevationRynke: balance.elevationRynke,
		elevationStepM: rules?.elevationStepM ?? null,
		elevationStepRynke: rules?.elevationStepRynke ?? null,
		toNextStepM: Math.ceil(balance.elevationToNextStepDm / 10),
		trainingTotal: balance.trainingRynke,
		teamTotal: rules?.teamThreshold === null ? null : balance.teamRynke,
		kinds: balance.teamEvents,
		events: attendance.map(({ eventId, date, kind, name }) => ({
			eventId,
			date,
			kind,
			name,
			counts: eventInWindow(kind, date, context),
		})),
	};
}

/** The summary of a rider's balance, as on the Overview; also the push text's. */
export function summary(
	balance: StoredBalance,
	virtualCount: number,
	rules: RynkeRules | null,
): Summary {
	return {
		training: condition(
			balance.trainingRynke,
			rules?.trainingThreshold ?? null,
			balance.trainingMissing,
		),
		// Unknown rules keep the Team figure without a target (FR-013).
		team:
			rules?.teamThreshold === null
				? null
				: condition(
						balance.teamRynke,
						rules?.teamThreshold ?? null,
						balance.teamMissing,
					),
		withoutVirtual:
			virtualCount === 0 || rules?.minOutsideTraining === 0
				? null
				: condition(
						balance.trainingWithoutVirtual,
						rules?.minOutsideTraining ?? null,
						balance.virtualShareMissing,
					),
		qualified: balance.qualified,
	};
}

function condition(
	value: number,
	target: number | null,
	missing: number,
): Condition {
	return { value, target, missing, reached: missing === 0 };
}

function gauges(
	balance: StoredBalance,
	virtualCount: number,
	rules: RynkeRules,
): Gauges {
	const stepDm = rules.elevationStepM * 10;
	// The stored per-kind sums, never recomputed from counts (FR-004).
	const kinds = balance.teamEvents;
	return {
		training: gauge(
			balance.trainingRynke,
			rules.trainingThreshold,
			gaugeParts<GaugeSource>(
				[
					{ source: "distance", value: balance.distanceRynke },
					{ source: "elevation", value: balance.elevationRynke },
					...kinds.map((k) => ({ source: k.kind, value: k.training })),
				],
				rules.trainingThreshold,
			),
		),
		team: teamGauge(balance.teamRynke, kinds, rules.teamThreshold),
		withoutVirtual:
			virtualCount === 0 || rules.minOutsideTraining === 0
				? null
				: gauge(balance.trainingWithoutVirtual, rules.minOutsideTraining),
		elevation: {
			...gauge(stepDm - balance.elevationToNextStepDm, stepDm),
			stepRynke: rules.elevationStepRynke,
		},
	};
}

/** The Team gauge, or `null` without Team Rynke (feature 039). */
function teamGauge(
	value: number,
	kinds: StoredBalance["teamEvents"],
	threshold: number | null,
): Gauge | null {
	if (threshold === null) return null;
	return gauge(
		value,
		threshold,
		gaugeParts<GaugeSource>(
			kinds.map((k) => ({ source: k.kind, value: k.team })),
			threshold,
		),
	);
}

function gauge(value: number, target: number, parts: GaugePart[] = []): Gauge {
	return {
		value,
		target,
		percent: percent(value, target),
		reached: value >= target,
		parts,
	};
}

/** Rounded down, so 249.5 of 250 never shows 100 (research R7). */
export function percent(value: number, target: number): number {
	return Math.min(100, Math.floor((value * 100) / target));
}

/**
 * Each part's share of `max(total, target)`: the filled width matches the
 * percentage, and above the target the parts fill the bar in proportion.
 * Rounded down to two decimals, so the widths never add up to more than 100.
 * Parts of 0 get no segment; negative corrections leave the gauge undivided
 * (FR-022).
 */
export function gaugeParts<S extends string>(
	parts: { source: S; value: number }[],
	target: number,
): GaugePart<S>[] {
	if (parts.some((p) => p.source === "corrections" && p.value < 0)) return [];
	const total = parts.reduce((sum, p) => sum + p.value, 0);
	const whole = Math.max(total, target);
	return parts
		.filter((p) => p.value > 0)
		.map((p) => ({
			...p,
			widthPercent: Math.floor((p.value * 10000) / whole) / 100,
		}));
}

/**
 * The requested table page: `?page=N` with N of 1 to 4 digits and no leading
 * zero, otherwise 1, also for several `page` parameters (contracts/http-routes.md).
 */
export function parsePage(url: URL): number {
	const pages = url.searchParams.getAll("page");
	const page = pages.length === 1 ? pages[0] : undefined;
	return page && /^[1-9][0-9]{0,3}$/.test(page) ? Number(page) : 1;
}

/**
 * A ride key in a query string: `<start_date>~<activity id>` (feature 018
 * data-model.md "Ride key").
 */
export function formatRideKey(key: RideKey): string {
	return `${key.startDate}~${key.activityId}`;
}

const RIDE_KEY =
	/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z)~([1-9]\d{0,18})$/;

/** The key `formatRideKey` wrote, or `null` for anything else. */
export function parseRideKey(value: string | null): RideKey | null {
	const match = value?.match(RIDE_KEY);
	if (!match?.[1] || !match[2]) return null;
	const activityId = match[2];
	return isStravaId(activityId) ? { startDate: match[1], activityId } : null;
}

/**
 * A batch's `limit`: 1 to `MAX_RIDE_BATCH`, `RIDES_PER_PAGE` when missing,
 * `null` for anything else, also for several (018 contracts/http-routes.md).
 */
export function parseBatchLimit(url: URL): number | null {
	const limits = url.searchParams.getAll("limit");
	if (limits.length === 0) return RIDES_PER_PAGE;
	const limit = limits.length === 1 ? limits[0] : undefined;
	if (!limit || !/^[1-9][0-9]{0,3}$/.test(limit)) return null;
	const n = Number(limit);
	return n <= MAX_RIDE_BATCH ? n : null;
}

/** The cards of `rides`, as the ride table shows them (018 research R2). */
export function rideLines(rides: RideRow[], context: ViewContext): RideLine[] {
	return rides.map((ride) => rideLine(ride, context));
}

function rideTable(read: RiderViewRead, context: ViewContext): RideTable {
	const from =
		read.rides.length === 0 ? 0 : (read.page - 1) * RIDES_PER_PAGE + 1;
	const last = read.rides.at(-1);
	const older =
		last !== undefined && from + read.rides.length - 1 < read.rideCount;
	return {
		rows: rideLines(read.rides, context),
		total: read.rideCount,
		page: read.page,
		more: older
			? { startDate: last.startDate, activityId: last.activityId }
			: null,
	};
}

function rideLine(ride: RideRow, context: ViewContext): RideLine {
	const result = ride.result;
	const counts = result?.counts === true;
	const reasons =
		result && !counts
			? reasonLines(ride, context.rulesFor(result.rulesVersion), context)
			: [];
	const min =
		counts && result
			? context.rulesFor(result.rulesVersion)?.distanceMinKm
			: undefined;
	const minKm = min && (result?.isVirtual ? min.virtual : min.outdoor);
	return {
		activityId: ride.activityId,
		name: ride.name,
		startDateLocal: ride.startDateLocal,
		sportType: ride.sportType,
		distanceM: ride.distanceM,
		elevationGainM: ride.elevationGainM,
		status: !result
			? "being-evaluated"
			: counts
				? "counts"
				: isSeasonOnly(result.reasons)
					? result.reasons[0] === "after_deadline"
						? "no-longer"
						: "not-yet"
					: "does-not-count",
		distanceRynke: counts ? result.distanceRynke : 0,
		elevationM: counts ? result.elevationDm / 10 : 0,
		isVirtual: result?.isVirtual ?? false,
		belowMinKm: minKm && ride.distanceM < minKm * 1000 ? minKm : null,
		reasons,
		unknownFigures: result?.unknownFigures ?? [],
		fixHint: (result?.reasons ?? []).some((code) => FIXABLE.has(code)),
	};
}

/** Each stored reason with its figures (research R12). */
function reasonLines(
	ride: RideRow,
	rules: RynkeRules | null,
	context: ViewContext,
): ReasonLine[] {
	// Feature 003 records only `pause` without moving time, so the speeds and
	// the climbing rate always have one to divide by.
	const tenths = (ride.distanceM * 36) / ride.movingS;
	return (ride.result?.reasons ?? []).map((stored): ReasonLine => {
		const code: string = stored;
		switch (code) {
			case "flagged":
			case "manual":
				return { code };
			case "pause":
				return {
					code,
					pausedS:
						ride.movingS === 0 || ride.elapsedS === null
							? null
							: ride.elapsedS - ride.movingS,
					movingS: ride.movingS,
					share: rules?.maxPausedShare ?? null,
					longRide: rules?.longRidePause ?? null,
				};
			case "too_short":
				return {
					code,
					// 24.96 km is 24.9 km, never 25.0 km beside "at least 25 km".
					distanceKmTenths: Math.floor(ride.distanceM / 100),
					limitKm: rules?.minRideKm ?? null,
				};
			case "too_slow":
				return {
					code,
					kmhTenths: Math.floor(tenths),
					limitKmh: rules
						? minSpeedKmhFor(rules, ride.result?.isVirtual ?? false)
						: null,
				};
			case "too_fast":
				return {
					code,
					kmhTenths: Math.ceil(tenths),
					limitKmh: rules
						? maxSpeedKmhFor(rules, ride.result?.isVirtual ?? false)
						: null,
				};
			case "climbing_rate":
				return {
					code,
					// The decimetres feature 003 compares.
					mPerH: Math.ceil(
						(Math.round(ride.elevationGainM * 10) * 360) / ride.movingS,
					),
					limitMPerH: rules?.maxClimbMPerH ?? null,
				};
			case "excluded_sport_type":
				return { code, sportType: ride.sportType };
			case "outside_window":
				return ride.startDateLocal.slice(0, 10) < context.seasonStart
					? { code: "before_season", date: context.seasonStart }
					: {
							code: "after_deadline",
							date: context.deadline,
						};
			case "before_window":
				return { code, date: context.windowStart };
			// Alone, the ride still counts for badges (feature 051 FR-002).
			case "after_deadline":
				return isSeasonOnly(ride.result?.reasons ?? [])
					? { code: "after_deadline_badges", date: context.deadline }
					: { code, date: context.deadline };
			case "overlap":
				return { code, countedInstead: ride.countedInstead };
			default:
				return { code: "unknown", stored: code };
		}
	});
}
