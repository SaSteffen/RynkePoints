import type { ActivityRecord, RunRecord, SwimRecord } from "../strava/activity";

// Which listed activities a ride edit re-check takes over (feature 036 research
// R7): those not stored as the same kind, and those that differ in a stored
// figure. The refresh time is no figure. Where the list lacks a figure the
// stored activity has, the stored one stays and is no difference (FR-006).
// A stored activity the list should hold but doesn't is gone from Strava
// (FR-006a): deleted, made private without the grant, or no longer a kept
// sport.

/** A rider's listed activities after the import's scope rule. */
export interface KeptActivities {
	records: ActivityRecord[];
	runs: RunRecord[];
	swims: SwimRecord[];
}

/** A rider's stored rides, runs and swims by activity id. */
export interface StoredActivities {
	rides: ReadonlyMap<string, ActivityRecord>;
	runs: ReadonlyMap<string, RunRecord>;
	swims: ReadonlyMap<string, SwimRecord>;
}

/** The ride fields Strava may leave out, read as unknown (`null`). */
const MAY_LACK = [
	"elapsed_time_s",
	"is_manual",
	"is_trainer",
	"is_flagged",
	"name",
] as const;

const RIDE_FIGURES = [
	"sport_type",
	"start_date",
	"start_date_local",
	"timezone",
	"distance_m",
	"moving_time_s",
	"elevation_gain_m",
	"is_private",
	...MAY_LACK,
] as const;

const RUN_FIGURES = [
	"start_date",
	"start_date_local",
	"distance_m",
	"is_private",
] as const;

/** The listed ride with the stored figures it lacks filled in. */
function filled(
	listed: ActivityRecord,
	stored: ActivityRecord,
): ActivityRecord {
	const record = { ...listed };
	for (const field of MAY_LACK) {
		if (record[field] === null) {
			(record as Record<string, unknown>)[field] = stored[field];
		}
	}
	return record;
}

function differs<T>(a: T, b: T, fields: readonly (keyof T)[]): boolean {
	return fields.some((field) => a[field] !== b[field]);
}

export function differences(
	listed: KeptActivities,
	stored: StoredActivities,
): KeptActivities {
	const records: ActivityRecord[] = [];
	for (const record of listed.records) {
		const before = stored.rides.get(record.strava_activity_id);
		if (!before) {
			records.push(record);
			continue;
		}
		const after = filled(record, before);
		if (differs(after, before, RIDE_FIGURES)) records.push(after);
	}
	const changed = <T extends RunRecord>(
		rows: readonly T[],
		before: ReadonlyMap<string, T>,
	) =>
		rows.filter((row) => {
			const was = before.get(row.strava_activity_id);
			return !was || differs(row, was, RUN_FIGURES);
		});
	return {
		records,
		runs: changed(listed.runs, stored.runs),
		swims: changed(listed.swims, stored.swims),
	};
}

/**
 * How far the list's `start_date`s may stray from newest first (FR-026,
 * revised 2026-12-08). Strava sorts by an activity's real start, but an
 * activity whose start time the rider hides lists midnight + 1 s of its day,
 * up to a day and a half off, and a list sorted by local time strays by the
 * time zone, up to 14 hours. Two entries can stray in opposite directions, so
 * twice that, with room: four days. A list really in another order, such as
 * oldest first, still strays by far more over a full list of weeks.
 */
export const ORDER_SLACK_MS = 4 * 24 * 3600 * 1000;

/**
 * Whether the list's starts are newest first within `ORDER_SLACK_MS`: no
 * entry starts later than the slack after any entry before it. An entry
 * without a readable start fails the list.
 */
export function newestFirst(starts: readonly string[]): boolean {
	let earliest = Number.POSITIVE_INFINITY;
	for (const start of starts) {
		const here = Date.parse(start);
		if (!Number.isFinite(here) || here > earliest + ORDER_SLACK_MS) {
			return false;
		}
		earliest = Math.min(earliest, here);
	}
	return true;
}

/** The earliest of the list's starts, whatever their order; none if empty. */
export function earliestStart(starts: readonly string[]): string | undefined {
	let earliest: string | undefined;
	for (const start of starts) {
		if (earliest === undefined || Date.parse(start) < Date.parse(earliest)) {
			earliest = start;
		}
	}
	return earliest;
}

/**
 * The stored activities that are gone from Strava: those that start more than
 * `ORDER_SLACK_MS` after `oldestListed`, the earliest start in the list before
 * the scope rule, and aren't kept from the list as any kind. Only those, since
 * a full list holds the newest 50 and stops there, and an activity just past
 * its end may start a little later than its earliest entry when the order
 * strays (`newestFirst`); a shorter list (`whole`) holds the rider's every
 * activity, so then every stored one is judged. An empty list (`undefined`)
 * judges nothing.
 */
export function gone(
	listed: KeptActivities,
	stored: StoredActivities,
	oldestListed: string | undefined,
	whole: boolean,
): string[] {
	if (oldestListed === undefined) return [];
	const since = whole
		? Number.NEGATIVE_INFINITY
		: Date.parse(oldestListed) + ORDER_SLACK_MS;
	const kept = new Set(
		[...listed.records, ...listed.runs, ...listed.swims].map(
			(a) => a.strava_activity_id,
		),
	);
	const ids = new Set<string>();
	for (const table of [stored.rides, stored.runs, stored.swims]) {
		for (const [id, activity] of table) {
			if (!kept.has(id) && Date.parse(activity.start_date) > since) {
				ids.add(id);
			}
		}
	}
	return [...ids];
}
