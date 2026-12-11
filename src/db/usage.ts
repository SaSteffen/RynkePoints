import { teamId } from "../config";
import {
	type CallAllowance,
	CLOUDFLARE_ALLOWANCES,
	type CloudflareAllowance,
	type RecordedAllowance,
} from "../usage/allowances";
import type { DayKind } from "../usage/attention";
import type { CpuDay } from "../usage/cpu";

// The daily usage records and the sources' state (feature 025 data-model.md).
// They hold no rider identifiers and have no relation to `riders` (FR-017).

export interface UsageRecord {
	day: string;
	allowance: RecordedAllowance;
	used: number;
	limit: number;
	teamUsed: number | null;
	peak15m: number | null;
	recordedAt: number;
}

interface UsageRow {
	day: string;
	allowance: RecordedAllowance;
	used: number;
	limit_value: number;
	team_used: number | null;
	peak_15m: number | null;
	recorded_at: number;
}

function toRecord(row: UsageRow): UsageRecord {
	return {
		day: row.day,
		allowance: row.allowance,
		used: row.used,
		limit: row.limit_value,
		teamUsed: row.team_used,
		peak15m: row.peak_15m,
		recordedAt: row.recorded_at,
	};
}

/** Today's value: an upsert by day and allowance, so a repeat can't double-count. */
export function upsertUsageStatement(
	db: D1Database,
	env: Pick<Env, "TEAM_ID">,
	record: UsageRecord,
): D1PreparedStatement {
	return db
		.prepare(
			`INSERT INTO usage_daily (day, allowance, team, used, limit_value,
				team_used, peak_15m, recorded_at)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?)
			ON CONFLICT (day, allowance) DO UPDATE SET team = excluded.team,
				used = excluded.used, limit_value = excluded.limit_value,
				team_used = excluded.team_used, peak_15m = excluded.peak_15m,
				recorded_at = excluded.recorded_at`,
		)
		.bind(
			record.day,
			record.allowance,
			teamId(env),
			record.used,
			record.limit,
			record.teamUsed,
			record.peak15m,
			record.recordedAt,
		);
}

/**
 * A past day's value as Cloudflare now reports it. An existing record keeps the
 * limit it was recorded with (spec edge case).
 */
export function correctPastUsageStatement(
	db: D1Database,
	env: Pick<Env, "TEAM_ID">,
	record: UsageRecord,
): D1PreparedStatement {
	return db
		.prepare(
			`INSERT INTO usage_daily (day, allowance, team, used, limit_value,
				team_used, peak_15m, recorded_at)
			VALUES (?, ?, ?, ?, ?, ?, NULL, ?)
			ON CONFLICT (day, allowance) DO UPDATE SET used = excluded.used,
				team_used = excluded.team_used, recorded_at = excluded.recorded_at`,
		)
		.bind(
			record.day,
			record.allowance,
			teamId(env),
			record.used,
			record.limit,
			record.teamUsed,
			record.recordedAt,
		);
}

/** `cloudflare`, or `team:<id>` for another team's export (feature 026). */
export type UsageSource = "cloudflare" | "cloudflare-cpu" | `team:${string}`;

export function sourceSuccessStatement(
	db: D1Database,
	now: number,
	source: UsageSource = "cloudflare",
): D1PreparedStatement {
	return db
		.prepare(
			`INSERT INTO usage_source_state (source, last_success_at)
			VALUES (?2, ?1)
			ON CONFLICT (source) DO UPDATE SET last_success_at = ?1`,
		)
		.bind(now, source);
}

export function sourceFailureStatement(
	db: D1Database,
	now: number,
	source: UsageSource = "cloudflare",
): D1PreparedStatement {
	return db
		.prepare(
			`INSERT INTO usage_source_state (source, last_failure_at)
			VALUES (?2, ?1)
			ON CONFLICT (source) DO UPDATE SET last_failure_at = ?1`,
		)
		.bind(now, source);
}

export interface SourceState {
	lastSuccessAt: number | null;
	lastFailureAt: number | null;
}

/** Every source's state, by source. */
export async function readSourceStates(
	db: D1Database,
): Promise<Map<string, SourceState>> {
	const { results } = await db.prepare("SELECT * FROM usage_source_state").all<{
		source: string;
		last_success_at: number | null;
		last_failure_at: number | null;
	}>();
	return new Map(
		results.map((row) => [
			row.source,
			{
				lastSuccessAt: row.last_success_at,
				lastFailureAt: row.last_failure_at,
			},
		]),
	);
}

// Other teams' own counts (feature 026 contracts/usage-exchange.md).

/** This team's recorded own counts of the exchanged allowances, before today. */
export function ownCountsStatement(
	db: D1Database,
	since: string,
	today: string,
): D1PreparedStatement {
	return db
		.prepare(
			`SELECT day, allowance, team_used FROM usage_daily
			WHERE day >= ? AND day < ? AND team_used IS NOT NULL
				AND allowance IN ('strava_read_daily', 'strava_all_daily', 'riders_connected')
			ORDER BY day, allowance`,
		)
		.bind(since, today);
}

export interface TeamCountRecord {
	day: string;
	allowance: RecordedAllowance | CallAllowance;
	team: string;
	used: number;
	recordedAt: number;
}

/** A team's count as its export gave it; a later pull replaces it. */
export function upsertTeamCountStatement(
	db: D1Database,
	record: TeamCountRecord,
): D1PreparedStatement {
	return db
		.prepare(
			`INSERT INTO usage_team_daily (day, allowance, team, used, recorded_at)
			VALUES (?, ?, ?, ?, ?)
			ON CONFLICT (day, allowance, team) DO UPDATE SET used = excluded.used,
				recorded_at = excluded.recorded_at`,
		)
		.bind(
			record.day,
			record.allowance,
			record.team,
			record.used,
			record.recordedAt,
		);
}

/** Every team's counts from `since` on, oldest first. */
export function teamCountsStatement(
	db: D1Database,
	since: string,
): D1PreparedStatement {
	return db
		.prepare("SELECT * FROM usage_team_daily WHERE day >= ? ORDER BY day")
		.bind(since);
}

/**
 * The other teams' Strava call totals from `since` on, as `teamCountsStatement`
 * reads them (feature 047).
 */
export function teamCallCountsStatement(
	db: D1Database,
	since: string,
): D1PreparedStatement {
	return db
		.prepare(
			`SELECT * FROM usage_team_daily
			WHERE day >= ? AND allowance IN ('strava_calls', 'strava_seen')
			ORDER BY day`,
		)
		.bind(since);
}

/**
 * A team's first day with a Strava call total from `since` on; null for none.
 * One team at a time, so SQLite stops at the first row it finds.
 */
export function teamFirstCallDayStatement(
	db: D1Database,
	team: string,
	since: string,
): D1PreparedStatement {
	return db
		.prepare(
			`SELECT MIN(day) AS day FROM usage_team_daily
			WHERE day >= ? AND allowance = 'strava_calls' AND team = ?`,
		)
		.bind(since, team);
}

/** The rows of `teamCountsStatement`. */
export function teamCountRecords(rows: readonly unknown[]): TeamCountRecord[] {
	return (
		rows as {
			day: string;
			allowance: TeamCountRecord["allowance"];
			team: string;
			used: number;
			recorded_at: number;
		}[]
	).map((row) => ({
		day: row.day,
		allowance: row.allowance,
		team: row.team,
		used: row.used,
		recordedAt: row.recorded_at,
	}));
}

/** A team's newest stored count of connected riders; no row for none. */
export function teamConnectedStatement(
	db: D1Database,
	team: string,
): D1PreparedStatement {
	return db
		.prepare(
			`SELECT used FROM usage_team_daily
			WHERE allowance = 'riders_connected' AND team = ?
			ORDER BY day DESC LIMIT 1`,
		)
		.bind(team);
}

/** Each team's newest day stored, and its newest count of connected riders. */
export async function latestTeamCounts(
	db: D1Database,
): Promise<Map<string, { lastDay: string; connected: number | null }>> {
	const results = await db.batch([
		db.prepare(
			"SELECT team, MAX(day) AS day FROM usage_team_daily GROUP BY team",
		),
		db.prepare(
			`SELECT t.team, t.used FROM usage_team_daily t
			WHERE t.allowance = 'riders_connected' AND t.day = (
				SELECT MAX(day) FROM usage_team_daily
				WHERE team = t.team AND allowance = 'riders_connected')`,
		),
	]);
	const latest = new Map<
		string,
		{ lastDay: string; connected: number | null }
	>();
	for (const row of (results[0]?.results ?? []) as {
		team: string;
		day: string;
	}[]) {
		latest.set(row.team, { lastDay: row.day, connected: null });
	}
	for (const row of (results[1]?.results ?? []) as {
		team: string;
		used: number;
	}[]) {
		const entry = latest.get(row.team);
		if (entry) entry.connected = row.used;
	}
	return latest;
}

/**
 * What the view shows of Cloudflare: each allowance's latest record, and whether
 * the source's last attempt failed or never happened (FR-011).
 */
export async function readCloudflareFigures(db: D1Database): Promise<{
	latest: Map<CloudflareAllowance, UsageRecord>;
	available: boolean;
}> {
	const results = await db.batch([
		db.prepare(
			"SELECT last_success_at, last_failure_at FROM usage_source_state WHERE source = 'cloudflare'",
		),
		...CLOUDFLARE_ALLOWANCES.map((allowance) =>
			db
				.prepare(
					"SELECT * FROM usage_daily WHERE allowance = ? ORDER BY day DESC LIMIT 1",
				)
				.bind(allowance),
		),
	]);
	const state = results[0]?.results[0] as
		| { last_success_at: number | null; last_failure_at: number | null }
		| undefined;
	const latest = new Map<CloudflareAllowance, UsageRecord>();
	for (const result of results.slice(1)) {
		const row = result.results[0] as UsageRow | undefined;
		if (row) latest.set(row.allowance as CloudflareAllowance, toRecord(row));
	}
	const success = state?.last_success_at ?? null;
	const failure = state?.last_failure_at ?? null;
	return {
		latest,
		available: success !== null && (failure === null || success > failure),
	};
}

/** Every allowance's records from `since` on, oldest first, for the page's batch. */
export function usageHistoryStatement(
	db: D1Database,
	since: string,
): D1PreparedStatement {
	return db
		.prepare("SELECT * FROM usage_daily WHERE day >= ? ORDER BY day")
		.bind(since);
}

/** The rows of `usageHistoryStatement`. */
export function usageRecords(rows: readonly unknown[]): UsageRecord[] {
	return (rows as UsageRow[]).map(toRecord);
}

/** Days before `firstKept` go; newer ones stay (FR-015). */
export async function pruneUsageHistory(
	db: D1Database,
	firstKept: string,
): Promise<void> {
	await db.batch([
		db.prepare("DELETE FROM usage_daily WHERE day < ?").bind(firstKept),
		db.prepare("DELETE FROM usage_team_daily WHERE day < ?").bind(firstKept),
		db.prepare("DELETE FROM usage_cpu_daily WHERE day < ?").bind(firstKept),
	]);
}

// The Workers' CPU time (User Story 6, FR-041).

/** An owner's day as Cloudflare now reports it; a later recording replaces it. */
export function upsertCpuDayStatement(
	db: D1Database,
	record: CpuDay,
	now: number,
): D1PreparedStatement {
	return db
		.prepare(
			`INSERT INTO usage_cpu_daily (day, owner, runs, cut_off, cpu_p99_us,
				cpu_p50_us, recorded_at)
			VALUES (?, ?, ?, ?, ?, ?, ?)
			ON CONFLICT (day, owner) DO UPDATE SET runs = excluded.runs,
				cut_off = excluded.cut_off, cpu_p99_us = excluded.cpu_p99_us,
				cpu_p50_us = excluded.cpu_p50_us, recorded_at = excluded.recorded_at`,
		)
		.bind(
			record.day,
			record.owner,
			record.runs,
			record.cutOff,
			record.p99Us,
			record.p50Us,
			now,
		);
}

/** Every owner's days from `since` on, newest first (FR-042). */
export async function readCpuDays(
	db: D1Database,
	since: string,
): Promise<CpuDay[]> {
	const { results } = await db
		.prepare(
			`SELECT day, owner, runs, cut_off, cpu_p99_us, cpu_p50_us FROM usage_cpu_daily
			WHERE day >= ? ORDER BY day DESC`,
		)
		.bind(since)
		.all<{
			day: string;
			owner: string;
			runs: number;
			cut_off: number;
			cpu_p99_us: number;
			cpu_p50_us: number | null;
		}>();
	return results.map((row) => ({
		day: row.day,
		owner: row.owner,
		runs: row.runs,
		cutOff: row.cut_off,
		p99Us: row.cpu_p99_us,
		p50Us: row.cpu_p50_us,
	}));
}

// Alert state (research R5, contracts/alerts.md).

/** What an alert is about: an allowance, or runs cut off for CPU (FR-044). */
export type AlertSubject = RecordedAllowance | typeof CPU_ALERT;

/** The alert subject of Workers' runs cut off (User Story 6). */
export const CPU_ALERT = "cpu_cut_off";

export function fireAlertStatement(
	db: D1Database,
	allowance: AlertSubject,
	period: string,
	level: number,
	now: number,
): D1PreparedStatement {
	return db
		.prepare(
			`INSERT OR IGNORE INTO usage_alerts (allowance, period, level, fired_at)
			VALUES (?, ?, ?, ?)`,
		)
		.bind(allowance, period, level, now);
}

/** An open-ended allowance fell below `level`, so a later rise notifies again. */
export function clearOpenAlertStatement(
	db: D1Database,
	allowance: RecordedAllowance,
	level: number,
): D1PreparedStatement {
	return db
		.prepare(
			"DELETE FROM usage_alerts WHERE allowance = ? AND period = 'open' AND level = ?",
		)
		.bind(allowance, level);
}

/** Daily rows before `firstKept` go; `open` rows stay until the value falls. */
export async function pruneUsageAlerts(
	db: D1Database,
	firstKept: string,
): Promise<void> {
	await db
		.prepare("DELETE FROM usage_alerts WHERE period <> 'open' AND period < ?")
		.bind(firstKept)
		.run();
}

export interface CurrentAlert {
	allowance: AlertSubject;
	level: number;
	used: number | null;
	limit_value: number | null;
}

/**
 * The newest alert `athleteId` would receive, fired since `since`: nothing for a
 * rider who isn't an administrator, or with their switch off
 * (contracts/alerts.md). The rows come with today's value for its percentage.
 */
export function currentAlertStatement(
	db: D1Database,
	athleteId: string,
	since: number,
	today: string,
): D1PreparedStatement {
	return db
		.prepare(
			`SELECT a.allowance, a.level, d.used, d.limit_value
			FROM riders r
			JOIN usage_alerts a ON a.fired_at >= ?2
			LEFT JOIN usage_daily d ON d.allowance = a.allowance AND d.day = ?3
			WHERE r.athlete_id = ?1 AND (r.administrator = 1 OR r.guest = 1)
				AND r.admin_alerts = 1
			ORDER BY a.fired_at DESC, a.level DESC
			LIMIT 1`,
		)
		.bind(athleteId, since, today);
}

// Day warnings an administrator marked as seen (feature 050 data-model.md).
// Unlike the records above they name the administrator, so they go with the
// rider (ON DELETE CASCADE) and with the Admin role (`setRole`).

/** A dismissed reason of a day warning (feature 050). */
export interface Dismissal {
	kind: DayKind;
	day: string;
	reason: string;
}

/** The viewer's dismissals from `since` on (feature 050). */
export async function readDismissals(
	db: D1Database,
	athleteId: string,
	since: string,
): Promise<Dismissal[]> {
	const { results } = await db
		.prepare(
			"SELECT kind, day, reason FROM usage_dismissals WHERE athlete_id = ? AND day >= ?",
		)
		.bind(athleteId, since)
		.all<Dismissal>();
	return results;
}

/** Keeps each reason as dismissed; a second time changes nothing (feature 050). */
export async function addDismissals(
	db: D1Database,
	athleteId: string,
	kind: DayKind,
	day: string,
	reasons: readonly string[],
): Promise<void> {
	if (reasons.length === 0) return;
	const insert = db.prepare(
		"INSERT OR IGNORE INTO usage_dismissals (athlete_id, kind, day, reason) VALUES (?, ?, ?, ?)",
	);
	await db.batch(
		reasons.map((reason) => insert.bind(athleteId, kind, day, reason)),
	);
}

/** Dismissals for days before `firstKept` go: the list no longer shows them (feature 050). */
export async function pruneDismissals(
	db: D1Database,
	firstKept: string,
): Promise<void> {
	await db
		.prepare("DELETE FROM usage_dismissals WHERE day < ?")
		.bind(firstKept)
		.run();
}

/** Drops an administrator's dismissals, for `setRole`'s batch (feature 050). */
export function deleteDismissalsStatement(
	db: D1Database,
	athleteId: string,
): D1PreparedStatement {
	return db
		.prepare("DELETE FROM usage_dismissals WHERE athlete_id = ?")
		.bind(athleteId);
}
