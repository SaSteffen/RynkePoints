import { compareIds } from "../strava/id";
// A rider's stored summary (feature 030): what team reads add up, worked out
// from the same evaluation as the balance and held as JSON text per column of
// `rider_summaries`. Pure like `tally.ts`; the SQL is in `db/rider-summaries.ts`.

import type { TeamActivity, TeamBadgeSums } from "../badges/team";
import type { Attendance, EventKind } from "./team-events";
import { type DatedCorrection, weekEndOf } from "./weeks";

/**
 * What evaluations write. Raising it makes the daily job work every rider out
 * again. Readers don't follow it: each states the lowest version whose columns
 * it can use, so a new column sends nobody back to adding up rides (feature 029
 * research R14).
 *
 * 5: a correction counts only inside the qualification window, so every
 * balance stored before that is worked out again.
 * 6: `winter_days`, the winter categories' own days (src/badges/winter.ts).
 */
export const RIDER_SUMMARY_VERSION = 6;
/** The lowest version whose `days`, `weeks`, `run_days`, `active`, `attended` hold. */
export const TEAM_SUMMARY_SINCE = 1;
/** The lowest version with `virtual_days` and `own_days`. */
export const OWN_SUMMARY_SINCE = 2;
/**
 * The lowest version whose `rides` hold: version 4, the first with the
 * pre-window rides (feature 040). A version 3 row lacks them, which before a
 * later window opens leaves the ride figures empty, so a rider with one is added
 * up from their rides until the daily job rewrites it.
 */
export const RIDE_SUMMARY_SINCE = 4;
/**
 * The lowest version whose `winter_days` hold. An older row's winter bars
 * read its outdoor days until the daily job rewrites it.
 */
export const WINTER_SUMMARY_SINCE = 6;

/** `[date, distanceM, distanceRynke, elevationDm]`, one per day of rides. */
export type DayEntry = [string, number, number, number];
/** `[weekEnd, distanceRynke, elevationDm]`, one per week of rides. */
export type WeekEntry = [string, number, number];
/** `[date, distanceM]`, one per day of outdoor runs. */
export type RunDayEntry = [string, number];
/** `[date, hour, ride]`, a distinct start; `ride` is 1 for a counting ride. */
export type ActiveEntry = [string, number, 0 | 1];
/** `[date, virtualM]`, one per day with a counting virtual ride. */
export type VirtualDayEntry = [string, number];
/** `[date, longestM, outdoor]`, one per day of rides; `outdoor` is 1 when any wasn't virtual. */
export type OwnDayEntry = [string, number, 0 | 1];
/**
 * `[date, distanceM, elevationDm]`, one per counting or pre-window ride, with
 * the full distance and elevation (feature 032). No time, name or ID. The ride
 * figures count from the season start; Rynke-based sums cut at the window.
 */
export type RideEntry = [date: string, distanceM: number, elevationDm: number];
/**
 * `date`, one per day with a ride that makes a winter day (`countsForWinter`),
 * in date order. A pause-only ride is in no other list.
 */
export type WinterDayEntry = string;

/** The columns of a rider's stored row, as JSON text. */
export interface RiderSummary {
	days: string;
	weeks: string;
	runDays: string;
	active: string;
	attended: string;
	virtualDays: string;
	ownDays: string;
	rides: string;
	winterDays: string;
}

interface StartedFigure {
	/** `YYYY-MM-DD` */
	date: string;
	distanceM: number;
	/** `HH:MM`, local. */
	startTime: string;
}

/**
 * A rider's counting and season-only rides, outdoor runs and swims, from their
 * evaluation.
 */
export interface SummaryFigures {
	rides: readonly (StartedFigure & {
		distanceRynke: number;
		elevationDm: number;
		virtual?: boolean;
		/**
		 * Dated before the window opens or after the deadline: for the badges, the
		 * ride figures and the organiser's daily graphs, never for Rynke (features
		 * 040, 051).
		 */
		seasonOnly?: true;
	})[];
	runs: readonly StartedFigure[];
	swims: readonly StartedFigure[];
	/**
	 * The local start dates of the rides that make a winter day
	 * (`countsForWinter`). Absent: none.
	 */
	winterDates?: readonly string[];
}

const byDateThenValue = (
	a: { date: string; distanceM: number },
	b: { date: string; distanceM: number },
) => compareText(a.date, b.date) || a.distanceM - b.distanceM;

function compareText(a: string, b: string): number {
	return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * The stored row for these figures. All inputs are sorted by value before
 * adding up, since activities arrive in no fixed order: the same figures must
 * give the same text, or an unchanged evaluation would write (research R3).
 */
export function summaryOf(
	figures: SummaryFigures,
	attendance: readonly Pick<Attendance, "eventId">[],
): RiderSummary {
	const rides = [...figures.rides].sort(
		(a, b) =>
			byDateThenValue(a, b) ||
			a.distanceRynke - b.distanceRynke ||
			a.elevationDm - b.elevationDm ||
			Number(a.virtual === true) - Number(b.virtual === true),
	);
	const days: DayEntry[] = [];
	const weeks: WeekEntry[] = [];
	const virtualDays: VirtualDayEntry[] = [];
	const ownDays: OwnDayEntry[] = [];
	for (const ride of rides) {
		const outdoor = ride.virtual === true ? 0 : 1;
		const own = ownDays.at(-1);
		if (own?.[0] === ride.date) {
			own[1] = Math.max(own[1], ride.distanceM);
			if (outdoor === 1) own[2] = 1;
		} else {
			ownDays.push([ride.date, ride.distanceM, outdoor]);
		}
		if (outdoor === 0) {
			const virtualDay = virtualDays.at(-1);
			if (virtualDay?.[0] === ride.date) virtualDay[1] += ride.distanceM;
			else virtualDays.push([ride.date, ride.distanceM]);
		}
		const day = days.at(-1);
		if (day?.[0] === ride.date) {
			day[1] += ride.distanceM;
			day[2] += ride.distanceRynke;
			day[3] += ride.elevationDm;
		} else {
			days.push([
				ride.date,
				ride.distanceM,
				ride.distanceRynke,
				ride.elevationDm,
			]);
		}
		// The team's weeks count only the rides that earned Rynke (feature 040
		// FR-010); the ride figures below count the season's rides.
		if (ride.seasonOnly) continue;
		const weekEnd = weekEndOf(ride.date);
		const week = weeks.at(-1);
		if (week?.[0] === weekEnd) {
			week[1] += ride.distanceRynke;
			week[2] += ride.elevationDm;
		} else {
			weeks.push([weekEnd, ride.distanceRynke, ride.elevationDm]);
		}
	}
	const runDays: RunDayEntry[] = [];
	for (const run of [...figures.runs].sort(byDateThenValue)) {
		const day = runDays.at(-1);
		if (day?.[0] === run.date) day[1] += run.distanceM;
		else runDays.push([run.date, run.distanceM]);
	}
	return {
		days: JSON.stringify(days),
		weeks: JSON.stringify(weeks),
		runDays: JSON.stringify(runDays),
		active: JSON.stringify(activeOf(figures)),
		attended: JSON.stringify(
			attendance.map((a) => a.eventId).sort((a, b) => a - b),
		),
		virtualDays: JSON.stringify(virtualDays),
		ownDays: JSON.stringify(ownDays),
		rides: JSON.stringify(
			rides
				.map((r): RideEntry => [r.date, r.distanceM, r.elevationDm])
				.sort((a, b) => compareText(a[0], b[0]) || a[1] - b[1] || a[2] - b[2]),
		),
		winterDays: JSON.stringify(
			[...new Set(figures.winterDates ?? [])].sort(compareText),
		),
	};
}

/** Distinct by date, hour and kind, sorted; nothing else of a swim (FR-025). */
function activeOf(figures: SummaryFigures): ActiveEntry[] {
	const starts = new Map<string, ActiveEntry>();
	const add = (activities: readonly StartedFigure[], ride: 0 | 1) => {
		for (const { date, startTime } of activities) {
			const hour = Number(startTime.slice(0, 2));
			starts.set(`${date}|${hour}|${ride}`, [date, hour, ride]);
		}
	};
	add(figures.rides, 1);
	add(figures.runs, 0);
	add(figures.swims, 0);
	return [...starts.values()].sort(
		(a, b) => compareText(a[0], b[0]) || a[1] - b[1] || a[2] - b[2],
	);
}

export function parseDays(text: string): DayEntry[] {
	return JSON.parse(text) as DayEntry[];
}

export function parseWeeks(text: string): WeekEntry[] {
	return JSON.parse(text) as WeekEntry[];
}

export function parseRunDays(text: string): RunDayEntry[] {
	return JSON.parse(text) as RunDayEntry[];
}

export function parseActive(text: string): ActiveEntry[] {
	return JSON.parse(text) as ActiveEntry[];
}

export function parseAttended(text: string): number[] {
	return JSON.parse(text) as number[];
}

export function parseVirtualDays(text: string): VirtualDayEntry[] {
	return JSON.parse(text) as VirtualDayEntry[];
}

export function parseOwnDays(text: string): OwnDayEntry[] {
	return JSON.parse(text) as OwnDayEntry[];
}

export function parseRides(text: string): RideEntry[] {
	return JSON.parse(text) as RideEntry[];
}

export function parseWinterDays(text: string): WinterDayEntry[] {
	return JSON.parse(text) as WinterDayEntry[];
}

/** The rider's ride figures on the Badges page, from their row. */
export interface OwnFigures {
	distanceM: number;
	elevationDm: number;
	longestRideM: number;
	virtualDistanceM: number;
	/** Calendar month → winter days (src/badges/winter.ts). */
	winterDays: Partial<Record<number, number>>;
}

/**
 * What the Badges page shows of the rider's rides, up to `last` (`lastBadgeDay`), as adding
 * up their rides gives it (feature 029 research R15). Only these bars: the
 * evaluation still decides earned badges from the rides.
 */
export function ownFiguresOf(
	days: readonly DayEntry[],
	virtualDays: readonly VirtualDayEntry[],
	ownDays: readonly OwnDayEntry[],
	last: string,
	/** Null for a row before `WINTER_SUMMARY_SINCE`: its outdoor days. */
	winterDays: readonly WinterDayEntry[] | null = null,
): OwnFigures {
	const figures: OwnFigures = {
		distanceM: 0,
		elevationDm: 0,
		longestRideM: 0,
		virtualDistanceM: 0,
		winterDays: {},
	};
	for (const [date, distanceM, , elevationDm] of days) {
		if (date > last) continue;
		figures.distanceM += distanceM;
		figures.elevationDm += elevationDm;
	}
	for (const [date, virtualM] of virtualDays) {
		if (date <= last) figures.virtualDistanceM += virtualM;
	}
	for (const [date, longestM] of ownDays) {
		if (date <= last) {
			figures.longestRideM = Math.max(figures.longestRideM, longestM);
		}
	}
	const winter =
		winterDays ??
		ownDays.filter(([, , outdoor]) => outdoor === 1).map(([date]) => date);
	for (const date of winter) {
		if (date > last) continue;
		const month = Number(date.slice(5, 7));
		figures.winterDays[month] = (figures.winterDays[month] ?? 0) + 1;
	}
	return figures;
}

/** A team event as read live: its kind and date never sit in a summary. */
export type StoredEvents = ReadonlyMap<
	number,
	{ kind: EventKind; date: string }
>;

/**
 * The rider's attendance from attended IDs and the events as they are now, by
 * date and then ID. An ID without an event counts for nothing: it was deleted
 * and the rider hasn't been evaluated since (research R7).
 */
export function attendedEvents(
	attended: readonly number[],
	events: StoredEvents,
): Attendance[] {
	const attendance: Attendance[] = [];
	for (const eventId of attended) {
		const event = events.get(eventId);
		if (event) attendance.push({ eventId, kind: event.kind, date: event.date });
	}
	return attendance.sort(byDateThenEvent);
}

function byDateThenEvent(
	a: { date: string; eventId: number },
	b: { date: string; eventId: number },
): number {
	return compareText(a.date, b.date) || a.eventId - b.eventId;
}

/** What the team badges read of one listed rider. */
export interface BadgeRider {
	athleteId: string;
	/** `YYYY-MM-DD` */
	connectedOn: string;
	days: readonly DayEntry[];
	runDays: readonly RunDayEntry[];
	active: readonly ActiveEntry[];
	attended: readonly number[];
	corrections: readonly DatedCorrection[];
}

/**
 * The team's sums from every listed rider, worked out on each read and never
 * stored (FR-009), in the shape `evaluateTeamBadges` takes (research R9): no ID
 * on riders, and riders with nothing to add left out, though they stay in
 * `connectedOn`.
 */
export function teamBadgeSumsOf(
	riders: readonly BadgeRider[],
	events: StoredEvents,
): TeamBadgeSums {
	const runs = new Map<string, number>();
	const attendees = new Map<number, number>();
	const active: TeamActivity[] = [];
	const connectedOn = new Map<string, string>();
	const days = [];
	for (const rider of riders) {
		connectedOn.set(rider.athleteId, rider.connectedOn);
		for (const [date, distanceM] of rider.runDays) {
			runs.set(date, (runs.get(date) ?? 0) + distanceM);
		}
		for (const [date, hour, ride] of rider.active) {
			active.push({
				athleteId: rider.athleteId,
				date,
				hour,
				ride: ride === 1,
			});
		}
		const attendance = attendedEvents(rider.attended, events);
		for (const { eventId } of attendance) {
			attendees.set(eventId, (attendees.get(eventId) ?? 0) + 1);
		}
		if (
			rider.days.length > 0 ||
			attendance.length > 0 ||
			rider.corrections.length > 0
		) {
			days.push({
				rides: rider.days.map(
					([date, distanceM, distanceRynke, elevationDm]) => ({
						date,
						distanceM,
						distanceRynke,
						elevationDm,
					}),
				),
				attendance,
				corrections: rider.corrections,
			});
		}
	}
	return {
		riders: days,
		runs: [...runs]
			.sort(([a], [b]) => compareText(a, b))
			.map(([date, distanceM]) => ({ date, distanceM })),
		events: [...attendees]
			.flatMap(([eventId, count]) => {
				const event = events.get(eventId);
				return event ? [{ eventId, ...event, attendees: count }] : [];
			})
			.sort(byDateThenEvent),
		active: active.sort(
			(a, b) =>
				compareText(a.date, b.date) ||
				compareIds(a.athleteId, b.athleteId) ||
				a.hour - b.hour ||
				Number(a.ride) - Number(b.ride),
		),
		connectedOn,
	};
}
