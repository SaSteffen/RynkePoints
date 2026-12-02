import type { TourEvent } from "../badges/evaluate";
import type { Attendance, EventKind } from "../rynke/team-events";
import type { Tour } from "../rynke/tour";
import { idsJson } from "../strava/id";
import { SHARED_RIDER_IDS } from "./consents";

// Team events and attendance (feature 003 data-model.md, research R17, R21).
// Writes are statements for `applyTeamEventChange`'s batch. Reads for several
// riders are one statement each, filtered with `json_each` over the rider list.
// Each event carries who last changed it and when, each attendance who
// recorded it (feature 014 research R9).

export interface RiderAttendanceRow {
	event_id: number;
	kind: EventKind;
	event_date: string;
	name: string | null;
}

export interface AttendanceOfRidersRow extends RiderAttendanceRow {
	athlete_id: string;
}

export interface TeamEventRow {
	event_id: number;
	kind: EventKind;
	event_date: string;
	name: string | null;
	/** A tour day's stage, set by an administrator (feature 051); else null. */
	stage_town: string | null;
	stage_km: number | null;
}

/** An event with its change record, for the organiser pages. */
export interface TeamEventRecordRow extends TeamEventRow {
	changed_at: number | null;
	/** Null when the organiser has gone or no longer shares their name (R9). */
	changed_by_name: string | null;
}

export interface TeamEventListRow extends TeamEventRecordRow {
	attendees: number;
}

/**
 * The organiser's first name, only through the consent filter (004 FR-021):
 * `e` is `team_events`, `o` the organiser.
 */
const CHANGED_BY = `LEFT JOIN riders o ON o.athlete_id = e.changed_by
	AND o.athlete_id IN (${SHARED_RIDER_IDS})`;

/** An event as the write functions take it; `kind` already checked. */
export interface TeamEventFields {
	kind: EventKind;
	date: string;
	name: string | null;
}

export function toAttendance(row: RiderAttendanceRow): Attendance {
	return { eventId: row.event_id, kind: row.kind, date: row.event_date };
}

/** The rider's attendances, newest first (feature 005 FR-033 reads it too). */
export function listRiderAttendanceStatement(
	db: D1Database,
	athleteId: string,
) {
	return db
		.prepare(
			`SELECT a.event_id, e.kind, e.event_date, e.name
			FROM attendances a JOIN team_events e ON e.event_id = a.event_id
			WHERE a.athlete_id = ?1
			ORDER BY e.event_date DESC, a.event_id DESC`,
		)
		.bind(athleteId);
}

export function listAttendanceOfRidersStatement(
	db: D1Database,
	athleteIds: string[],
) {
	return db
		.prepare(
			`SELECT CAST(a.athlete_id AS TEXT) AS athlete_id, a.event_id, e.kind, e.event_date, e.name
			FROM attendances a JOIN team_events e ON e.event_id = a.event_id
			WHERE a.athlete_id IN (SELECT value FROM json_each(?1))
			ORDER BY a.athlete_id, e.event_date DESC, a.event_id DESC`,
		)
		.bind(idsJson(athleteIds));
}

/**
 * Every Tour de Paris day, as `TourEventRow`: what numbers the days for the
 * tour badges (feature 021 FR-011).
 */
export function listTourEventsStatement(db: D1Database) {
	return db.prepare(
		`SELECT event_id, event_date FROM team_events
		WHERE kind = 'tour_de_paris'
		ORDER BY event_date, event_id`,
	);
}

/**
 * The `tour_de_paris` events on the tour's dates with their stage and whether
 * `viewer` is recorded at each (`TourDayRow`, feature 051). `stagesOf` keeps the
 * lowest `event_id` of a date.
 */
export function tourDaysStatement(
	db: D1Database,
	tour: Tour,
	viewer: string | null = null,
) {
	return db
		.prepare(
			`SELECT e.event_id, e.event_date, e.stage_town, e.stage_km,
				EXISTS (SELECT 1 FROM attendances a
					WHERE a.event_id = e.event_id AND a.athlete_id = ?3) AS attended
			FROM team_events e
			WHERE e.kind = 'tour_de_paris' AND e.event_date BETWEEN ?1 AND ?2
			ORDER BY e.event_date, e.event_id`,
		)
		.bind(tour.first, tour.last, viewer);
}

/**
 * The season's `tour_de_paris` events with whether anything is recorded at
 * each (attendance or a participation report): what the daily step plans the
 * tour's days from (`PlanEvent`, feature 051 research R8).
 */
export function listTourPlanEventsStatement(
	db: D1Database,
	seasonStart: string,
) {
	return db
		.prepare(
			`SELECT e.event_id, e.event_date,
				(EXISTS (SELECT 1 FROM attendances a WHERE a.event_id = e.event_id)
					OR EXISTS (SELECT 1 FROM participation_reports p
						WHERE p.event_id = e.event_id)) AS recorded
			FROM team_events e
			WHERE e.kind = 'tour_de_paris' AND e.event_date >= ?
			ORDER BY e.event_date, e.event_id`,
		)
		.bind(seasonStart);
}

export interface TourEventRow {
	event_id: number;
	event_date: string;
}

export function toTourEvent(row: TourEventRow): TourEvent {
	return { eventId: row.event_id, date: row.event_date };
}

/**
 * The riders recorded at a tour day from `seasonStart` on: whose tour badges
 * a change to the tour days can renumber (feature 021 FR-012).
 */
export function listTourRidersStatement(db: D1Database, seasonStart: string) {
	return db
		.prepare(
			`SELECT CAST(athlete_id AS TEXT) AS athlete_id FROM (
				SELECT DISTINCT a.athlete_id
				FROM attendances a JOIN team_events e ON e.event_id = a.event_id
				WHERE e.kind = 'tour_de_paris' AND e.event_date >= ?1) t
			ORDER BY t.athlete_id`,
		)
		.bind(seasonStart);
}

/** A `TeamEventRecordRow`. */
export function readTeamEventStatement(db: D1Database, eventId: number) {
	return db
		.prepare(
			`SELECT e.event_id, e.kind, e.event_date, e.name, e.stage_town,
				e.stage_km, e.changed_at, o.first_name AS changed_by_name
			FROM team_events e ${CHANGED_BY}
			WHERE e.event_id = ?`,
		)
		.bind(eventId);
}

/**
 * The season's events, newest first, with their attendee count
 * (`TeamEventListRow`). An event after the deadline stays listed (feature
 * 014 FR-010).
 */
export function listTeamEventsStatement(db: D1Database, seasonStart: string) {
	return db
		.prepare(
			`SELECT e.event_id, e.kind, e.event_date, e.name, e.stage_town,
				e.stage_km, e.changed_at, o.first_name AS changed_by_name,
				(SELECT COUNT(*) FROM attendances a WHERE a.event_id = e.event_id)
					AS attendees
			FROM team_events e ${CHANGED_BY}
			WHERE e.event_date >= ?
			ORDER BY e.event_date DESC, e.event_id DESC`,
		)
		.bind(seasonStart);
}

/** `athlete_id` of every attendee, ascending. */
export function listEventAttendeesStatement(db: D1Database, eventId: number) {
	return db
		.prepare(
			"SELECT CAST(athlete_id AS TEXT) AS athlete_id FROM attendances WHERE event_id = ? ORDER BY attendances.athlete_id",
		)
		.bind(eventId);
}

/** `athlete_id, status` of those of `athleteIds` that are stored. */
export function riderStatusesStatement(db: D1Database, athleteIds: string[]) {
	return db
		.prepare(
			`SELECT CAST(athlete_id AS TEXT) AS athlete_id, status FROM riders
			WHERE athlete_id IN (SELECT value FROM json_each(?1))`,
		)
		.bind(idsJson(athleteIds));
}

/** `by` is the organiser, null when no organiser made the change. */
export function insertTeamEventStatement(
	db: D1Database,
	event: TeamEventFields,
	by: string | null,
	now: number,
) {
	return db
		.prepare(
			`INSERT INTO team_events (kind, event_date, name, changed_by, changed_at)
			VALUES (?, ?, ?, ?, ?)
			RETURNING event_id`,
		)
		.bind(event.kind, event.date, event.name, by, now);
}

export function updateTeamEventStatement(
	db: D1Database,
	eventId: number,
	event: TeamEventFields,
	by: string | null,
	now: number,
) {
	return db
		.prepare(
			`UPDATE team_events SET kind = ?, event_date = ?, name = ?,
				changed_by = ?, changed_at = ?
			WHERE event_id = ?`,
		)
		.bind(event.kind, event.date, event.name, by, now, eventId);
}

/** A tour day's stage; `null` clears one (feature 051). */
export function setStageStatement(
	db: D1Database,
	eventId: number,
	town: string | null,
	km: number | null,
	by: string | null,
	now: number,
) {
	return db
		.prepare(
			`UPDATE team_events SET stage_town = ?, stage_km = ?,
				changed_by = ?, changed_at = ?
			WHERE event_id = ?`,
		)
		.bind(town, km, by, now, eventId);
}

/** The event's attendances go by cascade. */
export function deleteTeamEventStatement(db: D1Database, eventId: number) {
	return db.prepare("DELETE FROM team_events WHERE event_id = ?").bind(eventId);
}

/**
 * Recording a rider twice changes nothing (Story 3 scenario 4), so a row keeps
 * its first recorder. `by` is the organiser, null when no organiser recorded it.
 */
export function insertAttendancesStatement(
	db: D1Database,
	eventId: number,
	athleteIds: string[],
	by: string | null,
	now: number,
) {
	return db
		.prepare(
			`INSERT INTO attendances (event_id, athlete_id, changed_by, changed_at)
			SELECT ?1, value, ?3, ?4 FROM json_each(?2) WHERE true
			ON CONFLICT DO NOTHING`,
		)
		.bind(eventId, idsJson(athleteIds), by, now);
}

export function deleteAttendancesStatement(
	db: D1Database,
	eventId: number,
	athleteIds: string[],
) {
	return db
		.prepare(
			`DELETE FROM attendances WHERE event_id = ?1
			AND athlete_id IN (SELECT value FROM json_each(?2))`,
		)
		.bind(eventId, idsJson(athleteIds));
}
