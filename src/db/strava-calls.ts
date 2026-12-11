import {
	type CallCount,
	STRAVA_ACTIONS,
	STRAVA_ENDPOINTS,
	type StravaAction,
	type StravaEndpoint,
} from "../strava/calls";
import { CALL_ALLOWANCES } from "../usage/allowances";
import { isOneOf } from "../work/messages";

// This team's Strava calls per UTC day (feature 047 data-model.md): calls and
// held-back calls by action and endpoint in `strava_calls_daily`, the highest
// daily total Strava reported in `strava_seen_daily`. Counts only, kept 30 days.

/**
 * The statements that count one answered call, and raise the day's Strava
 * count to `seen` if that is higher, for a batch.
 */
export function countCallStatements(
	db: D1Database,
	day: string,
	action: StravaAction,
	endpoint: StravaEndpoint,
	seen: number | null,
): D1PreparedStatement[] {
	const call = db
		.prepare(
			`INSERT INTO strava_calls_daily (day, action, endpoint, calls)
			VALUES (?, ?, ?, 1)
			ON CONFLICT (day, action, endpoint) DO UPDATE SET calls = calls + 1`,
		)
		.bind(day, action, endpoint);
	if (seen === null) return [call];
	return [
		call,
		db
			.prepare(
				`INSERT INTO strava_seen_daily (day, seen) VALUES (?, ?)
				ON CONFLICT (day) DO UPDATE SET seen = MAX(seen, excluded.seen)`,
			)
			.bind(day, seen),
	];
}

/** Counts one call the budget refused before it was made. */
export async function countHeldBack(
	db: D1Database,
	day: string,
	action: StravaAction,
	endpoint: StravaEndpoint,
): Promise<void> {
	await db
		.prepare(
			`INSERT INTO strava_calls_daily (day, action, endpoint, held_back)
			VALUES (?, ?, ?, 1)
			ON CONFLICT (day, action, endpoint) DO UPDATE SET held_back = held_back + 1`,
		)
		.bind(day, action, endpoint)
		.run();
}

/**
 * Every count from `since` on, and each day's Strava count, in one batch. An
 * action or endpoint this release doesn't know, from a later one, is left out.
 */
export async function readCalls(
	db: D1Database,
	since: string,
): Promise<{ counts: CallCount[]; seen: Map<string, number> }> {
	const [counts, seen] = await db.batch([
		db
			.prepare(
				`SELECT day, action, endpoint, calls, held_back FROM strava_calls_daily
				WHERE day >= ? ORDER BY day`,
			)
			.bind(since),
		db
			.prepare("SELECT day, seen FROM strava_seen_daily WHERE day >= ?")
			.bind(since),
	]);
	const rows = (counts?.results ?? []) as {
		day: string;
		action: string;
		endpoint: string;
		calls: number;
		held_back: number;
	}[];
	return {
		counts: rows.flatMap((r) =>
			isOneOf(STRAVA_ACTIONS, r.action) && isOneOf(STRAVA_ENDPOINTS, r.endpoint)
				? [
						{
							day: r.day,
							action: r.action,
							endpoint: r.endpoint,
							calls: r.calls,
							heldBack: r.held_back,
						},
					]
				: [],
		),
		seen: new Map(
			((seen?.results ?? []) as { day: string; seen: number }[]).map((r) => [
				r.day,
				r.seen,
			]),
		),
	};
}

/**
 * The counts and Strava's count from `since` on, as `readCalls` gives them,
 * and the first day with a count from `firstFrom` on: what the usage marks
 * need of the calls table's days (feature 048), without its history. Unknown
 * actions and endpoints are left out of the first day too, as `readCalls`
 * leaves them out.
 */
export async function readRecentCalls(
	db: D1Database,
	since: string,
	firstFrom: string,
): Promise<{
	counts: CallCount[];
	seen: Map<string, number>;
	first: string | null;
}> {
	const [calls, first] = await Promise.all([
		readCalls(db, since),
		db
			.prepare(
				`SELECT MIN(day) AS day FROM strava_calls_daily
				WHERE day >= ?1
					AND action IN (SELECT value FROM json_each(?2))
					AND endpoint IN (SELECT value FROM json_each(?3))`,
			)
			.bind(
				firstFrom,
				JSON.stringify(STRAVA_ACTIONS),
				JSON.stringify(STRAVA_ENDPOINTS),
			)
			.first<{ day: string | null }>(),
	]);
	return { ...calls, first: first?.day ?? null };
}

/**
 * Deletes the days before `firstKept`, the other teams' call totals with them;
 * their other counts keep 13 months (FR-017).
 */
export async function pruneStravaCalls(
	db: D1Database,
	firstKept: string,
): Promise<void> {
	await db.batch([
		db.prepare("DELETE FROM strava_calls_daily WHERE day < ?").bind(firstKept),
		db.prepare("DELETE FROM strava_seen_daily WHERE day < ?").bind(firstKept),
		db
			.prepare(
				`DELETE FROM usage_team_daily WHERE day < ?
				AND allowance IN (${CALL_ALLOWANCES.map(() => "?").join(", ")})`,
			)
			.bind(firstKept, ...CALL_ALLOWANCES),
	]);
}
