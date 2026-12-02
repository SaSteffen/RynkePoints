import { CONSENT_VERSION } from "../../src/consent";
import type { Ctx } from "../../src/ctx";
import { insertReportStatement } from "../../src/db/participation";
import {
	sourceSuccessStatement,
	type UsageRecord,
	upsertCpuDayStatement,
	upsertUsageStatement,
} from "../../src/db/usage";
import { handleFetch } from "../../src/index";
import { countingWindow } from "../../src/rynke/rules";
import { teamEventChange } from "../../src/rynke/team-event-change";
import { TEAMS } from "../../src/teams";
import {
	ATHLETE_CAPACITY,
	CLOUDFLARE_ALLOWANCES,
	CLOUDFLARE_LIMITS,
	type CloudflareAllowance,
	daysBefore,
	type RecordedAllowance,
	utcDay,
} from "../../src/usage/allowances";
import { seasonOf } from "../../src/usage/cpu";
import { SHARED } from "../../src/usage/split";
import { syncTourDays } from "../../src/work/scheduled";
import { samplesFor } from "./sample-sets";
import {
	eventDay,
	recipeDay,
	recipeToActivity,
	type SampleRider,
} from "./samples";
import {
	clearActivities,
	ensureTable,
	insertActivities,
	markSeeded,
} from "./store";
import { encodeCode } from "./tokens";

// Resets fake mode and seeds the sample riders (specs/006-local-frontend-dev
// research R6, data-model.md). Riders get into the app only through its own
// connect flow, and their rides only through its own import, so every number
// on /me comes from the app's rules (FR-012).

/** `name=value` of a `Set-Cookie` header. */
function cookieOf(setCookie: string): string {
	return setCookie.split(";")[0] ?? "";
}

/**
 * Connects `rider` the way a browser would: the consent form, then Strava's
 * redirect back with a code for the rider's scopes. Throws if the app doesn't
 * end on `/me`.
 */
export async function connectThroughApp(
	ctx: Ctx,
	origin: string,
	rider: SampleRider,
): Promise<void> {
	const connect = await handleFetch(
		new Request(`${origin}/connect`, {
			method: "POST",
			headers: {
				Origin: origin,
				"Content-Type": "application/x-www-form-urlencoded",
			},
			body: `consent=${CONSENT_VERSION}`,
		}),
		ctx,
	);
	const authorize = connect.headers.get("Location") ?? "";
	const state = URL.canParse(authorize)
		? new URL(authorize).searchParams.get("state")
		: null;
	const stateCookie = connect.headers.getSetCookie().map(cookieOf).join("; ");
	if (!state || !stateCookie) {
		throw new Error(
			`Seeding ${rider.firstName} (${rider.athleteId}): POST /connect answered ${connect.status}`,
		);
	}

	const scopes = rider.scopes.split(",");
	const query = new URLSearchParams({
		state,
		code: encodeCode({ athleteId: rider.athleteId, scopes }),
		scope: rider.scopes,
	});
	const callback = await handleFetch(
		new Request(`${origin}/auth/callback?${query}`, {
			headers: { Cookie: stateCookie },
		}),
		ctx,
	);
	const landed = callback.headers.get("Location");
	// A new rider has no rides yet, so lands on their own page.
	if (landed !== "/me") {
		throw new Error(
			`Seeding ${rider.firstName} (${rider.athleteId}): the callback answered ${callback.status} to ${landed}`,
		);
	}
}

/**
 * Names team `teamId`'s sample data, so a database seeded from older samples
 * is seeded again (`seededWith`).
 */
export async function sampleFingerprint(teamId: string): Promise<string> {
	const { riders, teamEvents } = samplesFor(teamId);
	const digest = await crypto.subtle.digest(
		"SHA-256",
		new TextEncoder().encode(JSON.stringify([riders, teamEvents])),
	);
	return [...new Uint8Array(digest)]
		.map((b) => b.toString(16).padStart(2, "0"))
		.join("");
}

/**
 * Deletes every rider, team event and fake activity, resets the request
 * budget, then stores the recipes of `ctx.team`'s sample riders, connects
 * every club member and enters
 * their team events, then the shared ones. `seedDay` is the Europe/Berlin day
 * (`YYYY-MM-DD`) of the seeding; the recipes count back from `recipeDay`'s day.
 * Only a seeding that finishes is
 * recorded, so one that fails is tried again.
 */
export async function seed(
	ctx: Ctx,
	origin: string,
	seedDay: string,
): Promise<void> {
	const db = ctx.env.DB;
	const { riders, teamEvents, organiser } = samplesFor(ctx.team.id);
	await ensureTable(db);
	await markSeeded(db, null);
	await db.batch([
		// Everything rider-owned cascades.
		db.prepare("DELETE FROM riders"),
		db.prepare("DELETE FROM team_events"),
		// The values migrations/0001_init.sql starts with.
		db.prepare(
			`UPDATE strava_rate_limit SET observed_at = 0, read_15m = 0,
				read_daily = 0, all_15m = 0, all_daily = 0, limit_read_15m = 100,
				limit_read_daily = 1000, limit_all_15m = 200, limit_all_daily = 2000,
				own_read_15m = 0, own_all_15m = 0, own_read_daily = 0,
				own_all_daily = 0, peak_read_15m = 0, peak_all_15m = 0
			WHERE id = 1`,
		),
		db.prepare("DELETE FROM usage_daily"),
		db.prepare("DELETE FROM usage_cpu_daily"),
		db.prepare("DELETE FROM usage_source_state"),
		db.prepare("DELETE FROM usage_alerts"),
		db.prepare("DELETE FROM blocked_athletes"),
		db.prepare("DELETE FROM guests"),
		db.prepare("DELETE FROM removal_log"),
	]);
	await clearActivities(db);
	const day = recipeDay(seedDay, countingWindow(ctx.env));

	await insertActivities(
		db,
		riders.flatMap((rider) =>
			rider.rides.map((recipe) => ({
				athleteId: rider.athleteId,
				body: recipeToActivity(recipe, day, ctx.env.SEASON_START_DATE, "0"),
			})),
		),
	);

	// The maintainer lists guests by hand; the seed does it for the sample
	// guest, who then connects like a member (feature 041 research R13).
	for (const rider of riders.filter((r) => r.guest)) {
		await db
			.prepare("INSERT INTO guests (athlete_id) VALUES (?)")
			.bind(rider.athleteId)
			.run();
	}
	// Non-members would only be turned away; their state is reached through
	// "Connect as" (research R6).
	const connected = riders.filter((r) => r.clubMember || r.guest);
	// Sample riders are this team's alone, so the seed connects them without
	// the gateway: asking the other teams (feature 044) would wait on teams
	// that may be seeding themselves.
	const alone: Ctx = { ...ctx, env: { ...ctx.env, STRAVA_RETURN_VIA: "" } };
	for (const rider of connected) {
		await connectThroughApp(alone, origin, rider);
		// `/connect` only takes the current version (feature 029 research R11).
		if (rider.consentVersion !== undefined) {
			await db.batch([
				db
					.prepare("DELETE FROM consent_records WHERE athlete_id = ?")
					.bind(rider.athleteId),
				db
					.prepare(
						"INSERT INTO consent_records (athlete_id, version, accepted_at) VALUES (?, ?, 1)",
					)
					.bind(rider.athleteId, rider.consentVersion),
			]);
		}
	}
	// Entered as an organiser would, with the change record (feature 014), once
	// the organiser's rider row exists.
	for (const rider of connected) {
		for (const recipe of rider.events ?? []) {
			const { eventId } = await teamEventChange(ctx, {
				kind: "create-event",
				event: {
					kind: recipe.kind,
					date: eventDay(recipe, day, ctx.env.SEASON_START_DATE),
					name: recipe.name,
				},
				by: organiser,
			});
			if (eventId === null) throw new Error("No event ID");
			await teamEventChange(ctx, {
				kind: "add-attendance",
				eventId,
				athleteIds: [rider.athleteId],
				by: organiser,
			});
		}
	}
	// The tour's days are the app's own: the daily step makes them, then the
	// recipes below set their stages as an administrator would (feature 051).
	await syncTourDays(ctx);
	for (const recipe of teamEvents) {
		const date = eventDay(recipe, day, ctx.env.SEASON_START_DATE);
		const eventId =
			recipe.kind === "tour_de_paris"
				? await tourDayOn(db, date)
				: (
						await teamEventChange(ctx, {
							kind: "create-event",
							event: { kind: recipe.kind, date, name: recipe.name },
							by: organiser,
						})
					).eventId;
		if (eventId === null) throw new Error("No event ID");
		if (recipe.stageTown !== undefined || recipe.stageKm !== undefined) {
			await teamEventChange(ctx, {
				kind: "set-stage",
				eventId,
				town: recipe.stageTown ?? null,
				km: recipe.stageKm ?? null,
				by: organiser,
			});
		}
		if (recipe.attendees.length > 0) {
			await teamEventChange(ctx, {
				kind: "add-attendance",
				eventId,
				athleteIds: [...recipe.attendees],
				by: organiser,
			});
		}
		// Reported by the riders themselves (feature 019), an hour apart.
		const reports = recipe.reports ?? [];
		if (reports.length > 0) {
			await db.batch(
				reports.map((athleteId, i) =>
					insertReportStatement(db, eventId, athleteId, ctx.now() - 3600 * i),
				),
			);
		}
	}
	// The app never sets the flag; the maintainer does it in D1 (004 FR-004).
	for (const rider of riders.filter((r) => r.organiser)) {
		await db
			.prepare("UPDATE riders SET organiser = 1 WHERE athlete_id = ?")
			.bind(rider.athleteId)
			.run();
	}
	for (const rider of riders.filter((r) => r.administrator)) {
		await db
			.prepare("UPDATE riders SET administrator = 1 WHERE athlete_id = ?")
			.bind(rider.athleteId)
			.run();
	}
	await seedUsage(ctx);
	await markSeeded(db, await sampleFingerprint(ctx.team.id));
}

/** The tour day on `date`, made by the daily step; null when there is none. */
function tourDayOn(db: D1Database, date: string): Promise<number | null> {
	return db
		.prepare(
			"SELECT MIN(event_id) AS event_id FROM team_events WHERE kind = 'tour_de_paris' AND event_date = ?",
		)
		.bind(date)
		.first<number>("event_id");
}

/** Today's share of Cloudflare's limits: one figure at each level (025 T016). */
const SAMPLE_SHARES: Record<CloudflareAllowance, number> = {
	cf_worker_requests: 0.4,
	cf_queue_operations: 0.85,
	cf_d1_rows_read: 0.97,
	cf_d1_rows_written: 0.12,
	cf_d1_storage_bytes: 0.03,
};

/** The one day of the sample history without a record, shown as a gap. */
const SAMPLE_GAP_DAYS_AGO = 12;
const SAMPLE_HISTORY_DAYS = 60;

/**
 * 60 days of synthetic usage with one empty day, and Cloudflare as answering
 * (research R12). The rate-limit row stays what the sample imports really caused,
 * so the budget works as ever and the live Strava figures are real ones.
 */
async function seedUsage(ctx: Ctx): Promise<void> {
	const db = ctx.env.DB;
	const now = ctx.now();
	const today = utcDay(now);
	const statements: D1PreparedStatement[] = [sourceSuccessStatement(db, now)];
	for (let ago = 0; ago < SAMPLE_HISTORY_DAYS; ago++) {
		if (ago === SAMPLE_GAP_DAYS_AGO) continue;
		const day = daysBefore(today, ago);
		// A gentle, repeatable wave, never a figure from real use.
		const wave = 0.75 + 0.25 * Math.sin(ago / 3);
		const record = (
			allowance: RecordedAllowance,
			used: number,
			limit: number,
			team: boolean,
		): UsageRecord => ({
			day,
			allowance,
			used: Math.round(used),
			limit,
			teamUsed: team ? Math.round(used * 0.9) : null,
			peak15m: team ? Math.round(used / 12) : null,
			recordedAt: now,
		});
		statements.push(
			upsertUsageStatement(
				db,
				ctx.env,
				record("strava_read_daily", 400 * wave, 1000, true),
			),
			upsertUsageStatement(
				db,
				ctx.env,
				record("strava_all_daily", 450 * wave, 2000, true),
			),
			upsertUsageStatement(
				db,
				ctx.env,
				record("riders_connected", 30 + 10 * wave, ATHLETE_CAPACITY, true),
			),
		);
		for (const allowance of CLOUDFLARE_ALLOWANCES) {
			const limit = CLOUDFLARE_LIMITS[allowance];
			const share = SAMPLE_SHARES[allowance] * (ago === 0 ? 1 : wave * 0.7);
			statements.push(
				upsertUsageStatement(
					db,
					ctx.env,
					record(allowance, limit * share, limit, false),
				),
			);
		}
	}
	await db.batch(statements);
	await seedCpu(ctx);
}

/** The gateway has no record in the week three weeks back: a gap. */
const SAMPLE_CPU_GAP_WEEKS_AGO = 3;

/**
 * Synthetic CPU days for every owner from the season's start to today
 * (feature 049 research R9): medians as a gentle, repeatable wave well under
 * the limit, never a figure from real use.
 */
async function seedCpu(ctx: Ctx): Promise<void> {
	const db = ctx.env.DB;
	const now = ctx.now();
	const today = utcDay(now);
	const first = seasonOf(today).from;
	const gapDay = daysBefore(today, 7 * SAMPLE_CPU_GAP_WEEKS_AGO);
	// The Monday of `day`'s week.
	const monday = (day: string) => {
		const at = new Date(`${day}T00:00:00Z`);
		return daysBefore(day, (at.getUTCDay() + 6) % 7);
	};
	const gapWeek = monday(gapDay);
	const owners = [...TEAMS.map((team) => team.id), SHARED];
	const statements: D1PreparedStatement[] = [];
	for (let ago = 0; ; ago++) {
		const day = daysBefore(today, ago);
		if (day < first) break;
		owners.forEach((owner, n) => {
			if (owner === SHARED && monday(day) === gapWeek) return;
			const base = owner === SHARED ? 400 : 1000 + 400 * n;
			const p50Us = Math.round(base + base * 0.4 * (1 + Math.sin(ago / 5 + n)));
			statements.push(
				upsertCpuDayStatement(
					db,
					{
						day,
						owner,
						runs: 1500 + 40 * n + ((ago * 37) % 300),
						cutOff: 0,
						p99Us: p50Us * 4,
						p50Us,
					},
					now,
				),
			);
		});
	}
	if (statements.length > 0) await db.batch(statements);
}
