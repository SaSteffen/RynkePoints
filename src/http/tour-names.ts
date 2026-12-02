import { tourDaysStatement } from "../db/team-events";
import type { I18n } from "../i18n/i18n";
import { type Tour, type TourDayRow, tourOf, tourStages } from "../rynke/tour";

// What a tour day shows where other events show their name (feature 051
// FR-014c): the stage's name from the towns, "Etappe {n}" without a town.

export interface TourDayEvent {
	event_id: number;
	kind: string;
	event_date: string;
	stage_town: string | null;
	stage_km: number | null;
}

/**
 * The shown name of each tour day among `events`, by event id; empty for a team
 * without a tour. An old Tour de Paris event off the tour's dates has none.
 */
export function tourDayNames(
	i18n: I18n,
	env: Partial<
		Pick<Env, "TOUR_START_DATE" | "TOUR_END_DATE" | "TOUR_START_TOWN">
	>,
	events: readonly TourDayEvent[],
): Map<number, string> {
	const tour: Tour | null = tourOf(env);
	if (tour === null) return new Map();
	const rows = events
		.filter((e) => e.kind === "tour_de_paris")
		.map((e) => ({ ...e, attended: 0 }));
	const names = new Map<number, string>();
	for (const stage of tourStages(tour, rows, "")) {
		if (stage.eventId !== null) {
			names.set(
				stage.eventId,
				stage.name ?? i18n.t("stage.unnamed", { n: stage.day }),
			);
		}
	}
	return names;
}

/** `rows` with each tour day's name replaced by its stage's. */
export function withStageNames<
	T extends TourDayEvent & { name: string | null },
>(
	i18n: I18n,
	env: Parameters<typeof tourDayNames>[1],
	rows: readonly T[],
): T[] {
	const names = tourDayNames(i18n, env, rows);
	return rows.map((row) =>
		names.has(row.event_id)
			? { ...row, name: names.get(row.event_id) ?? null }
			: row,
	);
}

/**
 * The shown name of each of the tour's days, read from the database: for a page
 * that lists a rider's own events, which don't hold the days around them.
 */
export async function readTourDayNames(
	db: D1Database,
	i18n: I18n,
	env: Parameters<typeof tourDayNames>[1],
): Promise<Map<number, string>> {
	const tour = tourOf(env);
	if (tour === null) return new Map();
	const { results } = await tourDaysStatement(db, tour).all<TourDayRow>();
	return tourDayNames(
		i18n,
		env,
		results.map((row) => ({ ...row, kind: "tour_de_paris" })),
	);
}
