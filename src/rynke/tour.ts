import { type CountingWindow, isCalendarDate, seasonEnd } from "./rules";
import { addDays } from "./weeks";

// The tour to Paris (feature 051 data-model.md): team settings, its tour days
// and the stages they ride. Pure: the card, the organiser pages, Termine, the
// album and the daily run all derive from the same rows here.

/** A team's tour this season; `null` for a team without one. */
export interface Tour {
	/** `YYYY-MM-DD`, after the deadline. */
	first: string;
	/** `YYYY-MM-DD`, on or before the season end. */
	last: string;
	startTown: string;
}

/**
 * The tour from the team settings: all three vars set, or all three `""` for
 * no tour (`scripts/team-check.mjs` refuses anything else).
 */
export function tourOf(
	env: Partial<
		Pick<Env, "TOUR_START_DATE" | "TOUR_END_DATE" | "TOUR_START_TOWN">
	>,
): Tour | null {
	const first = env.TOUR_START_DATE ?? "";
	const last = env.TOUR_END_DATE ?? "";
	const startTown = (env.TOUR_START_TOWN ?? "").trim();
	if (first === "" && last === "" && startTown === "") return null;
	if (!isCalendarDate(first) || !isCalendarDate(last) || startTown === "") {
		throw new Error("TOUR_*: set all three or none");
	}
	return { first, last, startTown };
}

/** Every date of the tour, first to last. */
export function tourDates(tour: Tour): string[] {
	const dates: string[] = [];
	for (let d = tour.first; d <= tour.last; d = addDays(d, 1)) dates.push(d);
	return dates;
}

/** A season `tour_de_paris` event with its stage, as `tourDaysOf` reads it. */
export interface TourDayRow {
	event_id: number;
	event_date: string;
	stage_town: string | null;
	stage_km: number | null;
	/** 1 when the viewer is recorded at it. */
	attended: number;
}

export interface Stage {
	/** 1-based, by date within the tour. */
	day: number;
	date: string;
	/** Its tour day; null until the daily run made it. */
	eventId: number | null;
	/** Null → "Etappe {day}" (catalog). */
	name: string | null;
	town: string | null;
	km: number | null;
	attendedByViewer: boolean;
	/** Its day is over (Berlin). */
	done: boolean;
	today: boolean;
}

export interface TourView {
	phase: "before" | "during" | "after";
	stages: Stage[];
	/** Null while any stage has no km (FR-018a). */
	totalKm: number | null;
	doneKm: number | null;
	startTown: string;
	/** First − 7 days ≤ today ≤ season end, and today after the deadline (FR-015). */
	shows: boolean;
}

/**
 * The tour day of each date: the `tour_de_paris` event on it with the lowest
 * `event_id` (research R8). Rows on other dates are left out.
 */
export function tourDaysByDate<
	T extends { event_id: number; event_date: string },
>(tour: Tour, rows: readonly T[]): Map<string, T> {
	const byDate = new Map<string, T>();
	for (const row of rows) {
		if (row.event_date < tour.first || row.event_date > tour.last) continue;
		const kept = byDate.get(row.event_date);
		if (!kept || row.event_id < kept.event_id) byDate.set(row.event_date, row);
	}
	return byDate;
}

/**
 * A stage's name (FR-014c): from the nearest earlier stage's town, else the
 * start town, to its own; its town alone when that is where it starts (a city
 * tour); null without a town.
 */
function stageName(from: string, town: string | null): string | null {
	if (town === null) return null;
	return town === from ? town : `${from} – ${town}`;
}

/** The stages of `tour`, one per date, from its tour days; `today` is Berlin's. */
export function tourStages(
	tour: Tour,
	tourDays: readonly TourDayRow[],
	today: string,
): Stage[] {
	const byDate = tourDaysByDate(tour, tourDays);
	let from = tour.startTown;
	return tourDates(tour).map((date, i): Stage => {
		const row = byDate.get(date);
		const town = row?.stage_town ?? null;
		const name = stageName(from, town);
		if (town !== null) from = town;
		return {
			day: i + 1,
			date,
			eventId: row?.event_id ?? null,
			name,
			town,
			km: row?.stage_km ?? null,
			attendedByViewer: (row?.attended ?? 0) === 1,
			done: date < today,
			today: date === today,
		};
	});
}

/** The stages of `tour` on `today` (Berlin), from its tour days. */
export function stagesOf(
	tour: Tour,
	tourDays: readonly TourDayRow[],
	today: string,
	window: CountingWindow,
): TourView {
	const stages = tourStages(tour, tourDays, today);
	const allKm = stages.every((s) => s.km !== null);
	const sum = (list: Stage[]) => list.reduce((km, s) => km + (s.km ?? 0), 0);
	const phase =
		today < tour.first ? "before" : today > tour.last ? "after" : "during";
	return {
		phase,
		stages,
		totalKm: allKm ? sum(stages) : null,
		doneKm: allKm ? sum(stages.filter((s) => s.done)) : null,
		startTown: tour.startTown,
		shows:
			today >= addDays(tour.first, -7) &&
			today > window.deadline &&
			today <= seasonEnd(window),
	};
}

/** A season `tour_de_paris` event, as `tourDayPlan` reads it. */
export interface PlanEvent {
	event_id: number;
	event_date: string;
	/** It has attendance or a participation report. */
	recorded: boolean;
}

/**
 * What the daily step does with the season's Tour de Paris events (research
 * R8): `create` the dates of the tour that have no tour day, `delete` the
 * events that aren't one (off the dates, or a second on a date) and hold no
 * record. Anything recorded stays, with its badges. A team without a tour
 * creates nothing. Events of other seasons are left alone.
 */
export function tourDayPlan(
	tour: Tour | null,
	events: readonly PlanEvent[],
	window: CountingWindow,
): { create: string[]; delete: number[] } {
	const inSeason = (date: string) =>
		date >= window.seasonStart && date <= seasonEnd(window);
	const season = events.filter((e) => inSeason(e.event_date));
	const days = tour
		? tourDaysByDate(tour, season)
		: new Map<string, PlanEvent>();
	const dayIds = new Set([...days.values()].map((e) => e.event_id));
	return {
		// Only dates of this season: one left in a past season would otherwise
		// be created again on every run, as the season's days never hold it.
		create: tour
			? tourDates(tour).filter((date) => inSeason(date) && !days.has(date))
			: [],
		delete: season
			.filter((e) => !dayIds.has(e.event_id) && !e.recorded)
			.map((e) => e.event_id),
	};
}
