// The winter categories' own ride rule (feature 013, Clarifications
// 2026-12-11): a winter day is a day with one outdoor ride of at least 2 km
// that meets every rule but the pause rule. Only Winter November to Winter
// February read it, for every team; Rynke, every other badge and Winterschlaf
// beendet keep the counting rides.

import type { ReasonCode } from "../rynke/rides";

/** A winter day needs one outdoor ride of at least this many metres. */
export const WINTER_MIN_RIDE_M = 2000;

/**
 * The reasons a ride may have and still make a winter day: the pause rule, and
 * the dates of a season-only ride (features 040, 051), which counts for the
 * badges anyway. Any other reason keeps the ride out.
 */
export const WINTER_IGNORED_REASONS: readonly ReasonCode[] = [
	"pause",
	"before_window",
	"after_deadline",
];

/** One ride as the winter rule sees it: its result and two of its figures. */
export interface WinterCandidate {
	reasons: readonly string[];
	isVirtual: boolean;
	distanceM: number;
	/**
	 * A ride without moving time lists only the pause (feature 003 research
	 * R7): its speed and climbing were never checked, so it never makes a
	 * winter day.
	 */
	movingS: number;
}

/** Whether the ride makes its local start date a winter day. */
export function countsForWinter(ride: WinterCandidate): boolean {
	return (
		!ride.isVirtual &&
		ride.movingS > 0 &&
		ride.distanceM >= WINTER_MIN_RIDE_M &&
		ride.reasons.every((reason) =>
			(WINTER_IGNORED_REASONS as readonly string[]).includes(reason),
		)
	);
}

const IGNORED_SQL = WINTER_IGNORED_REASONS.map((r) => `'${r}'`).join(", ");

/**
 * `countsForWinter` for a query over `ride_results r` joined with
 * `activities a`, for a rider without a stored row (db/badges.ts).
 */
export const WINTER_RIDE_SQL = `(r.is_virtual = 0 AND a.moving_time_s > 0
	AND a.distance_m >= ${WINTER_MIN_RIDE_M}
	AND NOT EXISTS (SELECT 1 FROM json_each(r.reasons)
		WHERE value NOT IN (${IGNORED_SQL})))`;
