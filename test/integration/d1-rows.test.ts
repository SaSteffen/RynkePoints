import { createScheduledController, env } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getRider } from "../../src/db/riders";
import { handleFetch, handleScheduled } from "../../src/index";
import { evaluateChange } from "../../src/rynke/apply";
import { toActivityRecord } from "../../src/strava/activity";
import type { RecheckRiderMessage } from "../../src/work/messages";
import { recheckRider } from "../../src/work/recheck-rider";
import { recheckRun } from "../../src/work/recheck-run";
import { teamBadgeNews } from "../../src/work/team-badge-news";
import {
	makeCtx,
	request,
	resetDb,
	seedRider,
	sessionCookie,
} from "../support/ctx";
import { countRows } from "../support/d1-rows";
import { type FakeStrava, installFakeStrava } from "../support/fake-strava";
import { makeStravaActivity, NOW } from "../support/fixtures";
import { activityRecord } from "../support/rynke";

// The database rows each use reads with a full-season team (feature 030 SC-001,
// SC-003, research R12): this is what keeps the app in D1's free daily limit.
// Local SQLite's counts may differ a little from production's. Synthetic riders.

const ctx = makeCtx();
const FIRST = 700_000;
/** The `n`th test rider's athlete ID. */
const id = (n = 0) => String(FIRST + n);
const RIDERS = 40;
const ORGANISER = id();
const RIDER = id(7);

/** 40 riders with `rides` rides, 20 runs and 10 swims each, and 20 events. */
async function seedTeam(rides: number): Promise<void> {
	await resetDb();
	const db = env.DB;
	for (let i = 0; i < RIDERS; i++) {
		await seedRider(ctx, {
			athleteId: id(i),
			firstName: `Rider${i}`,
			organiser: i === 0,
		});
	}
	await db
		.prepare("UPDATE riders SET onboarded_at = ?1, organiser_onboarded_at = ?1")
		.bind(NOW)
		.run();
	// Over the same months, whatever their number: two rides a day at 300.
	const perDay = rides / 150;
	await db
		.prepare(
			`INSERT INTO activities (strava_activity_id, athlete_id, sport_type,
				start_date, start_date_local, timezone, distance_m, moving_time_s,
				elevation_gain_m, is_private, refreshed_at)
			WITH RECURSIVE n(x) AS (SELECT 0 UNION ALL SELECT x + 1 FROM n WHERE x < ?1 - 1)
			SELECT r.athlete_id * 1000 + x, r.athlete_id, 'Ride',
				date('2026-01-10', '+' || (x * 17 / (10 * ?2)) || ' day')
					|| (CASE x % 2 WHEN 0 THEN 'T08:00:00Z' ELSE 'T16:00:00Z' END),
				date('2026-01-10', '+' || (x * 17 / (10 * ?2)) || ' day')
					|| (CASE x % 2 WHEN 0 THEN 'T09:00:00Z' ELSE 'T17:00:00Z' END),
				'Europe/Berlin', 40000, 5400, 300, 0, 1
			FROM riders r, n`,
		)
		.bind(rides, perDay)
		.run();
	await db
		.prepare(
			`INSERT INTO runs (strava_activity_id, athlete_id, start_date,
				start_date_local, distance_m, is_private, refreshed_at)
			WITH RECURSIVE n(x) AS (SELECT 0 UNION ALL SELECT x + 1 FROM n WHERE x < 19)
			SELECT r.athlete_id * 2000 + x, r.athlete_id,
				date('2026-02-01', '+' || (x * 9) || ' day') || 'T17:00:00Z',
				date('2026-02-01', '+' || (x * 9) || ' day') || 'T18:00:00Z',
				8000, 0, 1
			FROM riders r, n`,
		)
		.run();
	await db
		.prepare(
			`INSERT INTO swims (strava_activity_id, athlete_id, start_date,
				start_date_local, distance_m, is_private, refreshed_at)
			WITH RECURSIVE n(x) AS (SELECT 0 UNION ALL SELECT x + 1 FROM n WHERE x < 9)
			SELECT r.athlete_id * 3000 + x, r.athlete_id,
				date('2026-02-03', '+' || (x * 20) || ' day') || 'T17:00:00Z',
				date('2026-02-03', '+' || (x * 20) || ' day') || 'T18:00:00Z',
				1500, 0, 1
			FROM riders r, n`,
		)
		.run();
	for (let e = 0; e < 20; e++) {
		const month = String(2 + (e % 8)).padStart(2, "0");
		const eventId = await db
			.prepare(
				"INSERT INTO team_events (kind, event_date, name) VALUES ('team_training', ?, NULL) RETURNING event_id",
			)
			.bind(`2026-${month}-${String(5 + e).padStart(2, "0")}`)
			.first<number>("event_id");
		await db
			.prepare(
				"INSERT INTO attendances (event_id, athlete_id) SELECT ?, athlete_id FROM riders WHERE athlete_id % 4 <> 0",
			)
			.bind(eventId)
			.run();
	}
	for (let i = 0; i < RIDERS; i++) {
		await evaluateChange(ctx, id(i), { kind: "none" });
	}
}

interface Uses {
	start: number;
	team: number;
	badges: number;
	organiserRiders: number;
	newRide: number;
	dailyJob: number;
	/** The rider's own badges, whose rows the Badges page also reads. */
	ownBadges: number;
}

/** The rows of a page's second view, once a first has marked what it marks. */
async function pageRows(path: string, athleteId: string): Promise<number> {
	const { ctx: counted, counter } = countRows(ctx);
	const cookies = await sessionCookie(ctx, athleteId);
	await (await handleFetch(request(path, { cookies }), ctx)).arrayBuffer();
	await Promise.all(ctx.pending);
	counter.reset();
	const response = await handleFetch(request(path, { cookies }), counted);
	expect(response.status).toBeLessThan(400);
	await response.arrayBuffer();
	await Promise.all(ctx.pending);
	return counter.read();
}

async function measure(): Promise<Uses> {
	// Badges first: once they're revealed, the start page works out the team's.
	const badges = await pageRows("/me/badges", RIDER);
	const uses = {
		start: await pageRows("/", RIDER),
		team: await pageRows("/team", RIDER),
		badges,
		organiserRiders: await pageRows("/organiser/riders", ORGANISER),
	};
	const ownBadges = await env.DB.prepare(
		"SELECT count(*) AS n FROM rider_badges WHERE athlete_id = ?",
	)
		.bind(RIDER)
		.first<number>("n");
	const { ctx: counted, counter } = countRows(ctx);
	counter.reset();
	await evaluateChange(counted, RIDER, {
		kind: "upsert",
		records: [
			activityRecord("999000111", {
				athlete_id: RIDER,
				start_date: "2026-09-29T08:00:00Z",
				start_date_local: "2026-09-29T09:00:00Z",
			}),
		],
	});
	await teamBadgeNews(counted, []);
	await Promise.all(ctx.pending);
	const newRide = counter.read();
	counter.reset();
	await handleScheduled(
		createScheduledController({
			scheduledTime: new Date(NOW * 1000),
			cron: "17 3 * * *",
		}),
		counted,
	);
	await Promise.all(ctx.pending);
	return {
		...uses,
		newRide,
		dailyJob: counter.read(),
		ownBadges: ownBadges ?? 0,
	};
}

describe("rows read with a full-season team (feature 030)", () => {
	it("stays within the limits at 150 rides, and hardly grows at 300", async () => {
		await seedTeam(150);
		const season = await measure();
		expect(season.start).toBeLessThanOrEqual(400);
		expect(season.team).toBeLessThanOrEqual(500);
		// Ride stats SC-006: a ride figure adds one row per rider and its
		// consent checks, never their rides.
		const byKm = await pageRows("/team?by=km&period=week", RIDER);
		// Against the page as it reads now: the daily job in `measure` has made
		// the tour's days since (feature 051), which the page reads too.
		const team = await pageRows("/team", RIDER);
		// Per rider: the rider, the two consent checks and the summary row.
		expect(byKm - team).toBeLessThanOrEqual(4 * RIDERS + 5);
		// Organiser graphs SC-009: from the rider's row, not their rides.
		expect(season.badges).toBeLessThanOrEqual(500);
		expect(season.organiserRiders).toBeLessThanOrEqual(1000);
		expect(season.newRide).toBeLessThanOrEqual(1500);
		// The usage estimate in the spec, against D1's 5 million a day (SC-002).
		const daily =
			80 * (season.start + season.team) +
			40 * season.badges +
			10 * season.organiserRiders +
			24 * season.newRide +
			season.dailyJob;
		expect(daily).toBeLessThan(0.05 * 5_000_000);

		await seedTeam(300);
		const doubled = await measure();
		expect(doubled.start).toBeLessThan(season.start * 1.1);
		expect(doubled.team).toBeLessThan(season.team * 1.1);
		expect(await pageRows("/team?by=km", RIDER)).toBeLessThan(
			(season.team + 4 * RIDERS + 5) * 1.1,
		);
		expect(doubled.organiserRiders).toBeLessThan(season.organiserRiders * 1.1);
		// More rides earn the rider more badges: three rows each, and no more.
		expect(doubled.badges - season.badges).toBeLessThanOrEqual(
			3 * (doubled.ownBadges - season.ownBadges) + 5,
		);
		// This one reads the one rider's own rides, and must (research R13).
		expect(doubled.newRide - season.newRide).toBeLessThanOrEqual(5 * 150);
	}, 300_000);

	it("costs no more than before while no rider has a row (research R11)", async () => {
		await seedTeam(150);
		await env.DB.prepare("DELETE FROM rider_summaries").run();
		// Once the rider's badges are revealed, or the start page would answer
		// without working out the team's.
		const badges = await pageRows("/me/badges", RIDER);
		const start = await pageRows("/", RIDER);
		const team = await pageRows("/team", RIDER);
		// Without the graphs and the sessions, which "before" didn't have.
		const env0 = ctx.env;
		ctx.env = { ...env0, ORGANISER_PROGRESS_GRAPH: "off", RIDE_FIGURES: "off" };
		const organiserRiders = await pageRows("/organiser/riders", ORGANISER);
		ctx.env = env0;
		// The spec's "Today" column, measured before this feature.
		expect(start).toBeLessThanOrEqual(45_396);
		expect(team).toBeLessThanOrEqual(20_793);
		expect(badges).toBeLessThanOrEqual(46_280);
		expect(organiserRiders).toBeLessThanOrEqual(21_152);
	}, 300_000);

	it("keeps team reads as cheap until the daily job has run (organiser graphs SC-010)", async () => {
		await seedTeam(150);
		const uses = async () => {
			const start = await pageRows("/", RIDER);
			const team = await pageRows("/team", RIDER);
			const env0 = ctx.env;
			ctx.env = {
				...env0,
				ORGANISER_PROGRESS_GRAPH: "off",
				RIDE_FIGURES: "off",
			};
			const organiserTable = await pageRows("/organiser/riders", ORGANISER);
			ctx.env = env0;
			return { start, team, organiserTable };
		};
		await pageRows("/me/badges", RIDER);
		const current = await uses();
		const withGraphs = await pageRows("/organiser/riders", ORGANISER);
		// As right after the migration: rows of version 1, with these two the
		// only ones who have agreed to daily figures so far.
		await env.DB.prepare(
			"UPDATE rider_summaries SET version = 1, virtual_days = '[]', own_days = '[]'",
		).run();
		await env.DB.prepare(
			"UPDATE consent_records SET version = 2 WHERE athlete_id NOT IN (?, ?)",
		)
			.bind(ORGANISER, RIDER)
			.run();
		const atVersionOne = await uses();
		expect(atVersionOne.start).toBeLessThan(current.start * 1.1);
		expect(atVersionOne.team).toBeLessThan(current.team * 1.1);
		expect(atVersionOne.organiserTable).toBeLessThan(
			current.organiserTable * 1.1,
		);
		// The graphs and the sessions add those two up until the job has run,
		// and nobody else (ride stats research R1).
		expect(await pageRows("/organiser/riders", ORGANISER)).toBeLessThanOrEqual(
			withGraphs + 2 * 2 * 500,
		);
	}, 300_000);

	it("adds fewer than 1,000 rows for the graphs, and no round trip (SC-008)", async () => {
		await seedTeam(150);
		const withGraphs = await pageRows("/organiser/riders", ORGANISER);
		const env0 = ctx.env;
		ctx.env = { ...env0, ORGANISER_PROGRESS_GRAPH: "off" };
		const without = await pageRows("/organiser/riders", ORGANISER);
		ctx.env = env0;
		expect(withGraphs - without).toBeLessThan(1000);
		expect(withGraphs - without).toBeGreaterThan(0);
	}, 300_000);
});

// The ride edit re-check stays within the free plan's rows written (feature
// 036 FR-019, SC-005): a day in which nothing changed writes one row per check,
// its rider's stamp, plus one per run, the day's count. The check's Strava
// request updates the app's one rate-limit row, as every read does.
describe("rows written by the ride edit re-check (feature 036)", () => {
	const RUN_AT = Date.UTC(2026, 9, 6, 10, 58, 0) / 1000;
	let fake: FakeStrava;

	beforeEach(async () => {
		await resetDb();
		fake = installFakeStrava();
	});
	afterEach(() => fake.restore());

	async function team(n: number): Promise<void> {
		for (let i = 0; i < n; i++) {
			const athleteId = id(i);
			const runCtx = makeCtx({ now: RUN_AT });
			fake.addAthlete({ id: athleteId });
			await seedRider(runCtx, { athleteId });
			const ride = makeStravaActivity({
				id: `${athleteId}0`,
				athlete: { id: athleteId },
				start_date: "2026-10-04T07:30:00Z",
			});
			fake.addActivity(athleteId, ride);
			const record = toActivityRecord(ride, athleteId, RUN_AT);
			if (record) {
				await evaluateChange(runCtx, athleteId, {
					kind: "upsert",
					records: [record],
				});
			}
		}
	}

	it("writes n + 1 rows for a run of n checks", async () => {
		await team(10);
		const { ctx: counted, counter } = countRows(makeCtx({ now: RUN_AT }));
		const sent = await recheckRun(counted);
		expect(sent).toBeGreaterThan(1);
		expect(counter.written()).toBe(sent + 1);
	});

	it("writes no rider row for a check in which nothing changed", async () => {
		await team(1);
		const runCtx = makeCtx({ now: RUN_AT });
		await recheckRun(runCtx);
		const [message] = runCtx.queue.sent;
		const rider = await getRider(env.DB, id());
		if (!message || !rider) throw new Error("no check sent");
		const { ctx: counted, counter } = countRows(makeCtx({ now: RUN_AT + 60 }));
		await recheckRider(message.body as RecheckRiderMessage, rider, counted, {
			attempts: 1,
			isLastAttempt: false,
		});
		expect(fake.callsTo("activities")).toHaveLength(1);
		// The rate-limit row and the call's count (feature 047), no rider row.
		expect(
			counter
				.statements()
				.filter((sql) => /^\s*(INSERT|UPDATE|DELETE)/i.test(sql))
				.sort(),
		).toEqual([
			expect.stringMatching(/^INSERT INTO strava_calls_daily/),
			expect.stringMatching(/^INSERT INTO strava_seen_daily/),
			expect.stringMatching(/^UPDATE strava_rate_limit/),
		]);
		expect(counter.written()).toBe(3);
	});
});
