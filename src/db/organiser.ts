import { SHARING_SINCE_VERSION } from "../consent";
import { consentedRiderIdsSince, sharedRiderExists } from "./consents";

// The riders an organiser sees (feature 014 research R10): connected riders who
// share their data with the team, filtered inside SQL (004 FR-021). That
// includes the organiser themselves.

export interface ListedRiderRow {
	athlete_id: string;
	first_name: string;
}

export interface ListedRider extends ListedRiderRow {
	/** The Strava profile, set only when another listed rider shares the name. */
	profileLink: string | null;
}

/**
 * The listed riders' IDs as a subquery, for reads that run in the same batch as
 * `listListedRidersStatement` (feature 016 data-model.md).
 */
export const LISTED_RIDER_IDS = `SELECT athlete_id FROM riders
	WHERE status = 'connected' AND guest = 0
		AND athlete_id IN (${consentedRiderIdsSince(SHARING_SINCE_VERSION)})`;

/**
 * `LISTED_RIDER_IDS` as a condition, for a query that starts from `riders` as
 * `alias`, so its rows are checked once (feature 030 research R5). `alias` comes
 * from code, never request input.
 */
export function listedRiderFilter(alias: string): string {
	return `${alias}.status = 'connected'
		AND ${sharedRiderExists(alias, SHARING_SINCE_VERSION)}`;
}

/** `ListedRiderRow`s ordered by first name. */
export function listListedRidersStatement(db: D1Database) {
	return db.prepare(
		`SELECT CAST(athlete_id AS TEXT) AS athlete_id, first_name FROM riders
		WHERE athlete_id IN (${LISTED_RIDER_IDS})
		ORDER BY first_name COLLATE NOCASE, riders.athlete_id`,
	);
}

/** A rider's Strava profile, a plain link that reads nothing from Strava. */
export function stravaProfileUrl(athleteId: string): string {
	return `https://www.strava.com/athletes/${athleteId}`;
}

/** Tells riders with the same first name apart, case-insensitively (004 FR-022). */
export function withProfileLinks(rows: ListedRiderRow[]): ListedRider[] {
	const counts = new Map<string, number>();
	for (const row of rows) {
		const name = row.first_name.toLowerCase();
		counts.set(name, (counts.get(name) ?? 0) + 1);
	}
	return rows.map((row) => ({
		...row,
		profileLink:
			(counts.get(row.first_name.toLowerCase()) ?? 0) > 1
				? stravaProfileUrl(row.athlete_id)
				: null,
	}));
}
