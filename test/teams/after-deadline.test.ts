import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { upsertActivity } from "../../src/db/activities";
import { evaluateChange } from "../../src/rynke/apply";
import { figuresOf, periodOf } from "../../src/rynke/ride-figures";
import { countingWindow } from "../../src/rynke/rules";
import { parseRides } from "../../src/rynke/summary";
import type { ActivityRecord } from "../../src/strava/activity";
import { teamFor } from "../../src/teams";
import { makeCtx, resetDb, seedRider } from "../support/ctx";
import { ATHLETE_A, ATHLETE_B } from "../support/fixtures";
import { activityRecord, balanceRow } from "../support/rynke";

// Rides after the deadline (feature 051 US1): they earn no Rynke, but every
// badge about rides and every ride figure counts them, to the season end
// (FR-001, FR-004, FR-005). Every team's deadline is 30 June 2027.

const team = teamFor(env);
const window = countingWindow(env);
const TODAY = "2027-07-03";
const ctx = makeCtx({ now: Date.parse(`${TODAY}T12:00:00Z`) / 1000 });

/** A ride of `km` with 300 m, meeting every rule but the window. */
function ride(
	id: string,
	date: string,
	km: number,
	overrides: Partial<ActivityRecord> = {},
): ActivityRecord {
	return activityRecord(id, {
		start_date: `${date}T07:00:00Z`,
		start_date_local: `${date}T08:00:00Z`,
		distance_m: km * 1000,
		moving_time_s: km * 150,
		elapsed_time_s: km * 150,
		elevation_gain_m: 300,
		...overrides,
	});
}

async function earned(athleteId: string): Promise<Record<string, string>> {
	const { results } = await env.DB.prepare(
		"SELECT badge_id, earned_on FROM rider_badges WHERE athlete_id = ? ORDER BY badge_id",
	)
		.bind(athleteId)
		.all<{ badge_id: string; earned_on: string }>();
	return Object.fromEntries(results.map((r) => [r.badge_id, r.earned_on]));
}

async function reasons(athleteId: string): Promise<Record<string, string>> {
	const { results } = await env.DB.prepare(
		"SELECT CAST(strava_activity_id AS TEXT) AS id, reasons FROM ride_results WHERE athlete_id = ?",
	)
		.bind(athleteId)
		.all<{ id: string; reasons: string }>();
	return Object.fromEntries(results.map((r) => [r.id, r.reasons]));
}

const count = async (table: string, athleteId: string) =>
	(
		await env.DB.prepare(
			`SELECT count(*) AS n FROM ${table} WHERE athlete_id = ?`,
		)
			.bind(athleteId)
			.first<{ n: number }>()
	)?.n;

describe(`${team.id}'s rides after the deadline (051 US1)`, () => {
	beforeEach(async () => {
		await resetDb();
		await seedRider(ctx, { athleteId: ATHLETE_A, firstName: "Kim" });
		await seedRider(ctx, { athleteId: ATHLETE_B, firstName: "Kim" });
		// The deadline day counts for Rynke as any day of the window.
		for (const athleteId of [ATHLETE_A, ATHLETE_B]) {
			const id = athleteId === ATHLETE_A ? "1" : "11";
			await upsertActivity(env.DB, {
				...ride(id, window.deadline, 60),
				athlete_id: athleteId,
			} as ActivityRecord);
			await evaluateChange(ctx, athleteId, { kind: "none" });
		}
		await env.DB.prepare("DELETE FROM badge_rises").run();
		await env.DB.prepare("DELETE FROM rynke_rises").run();
	});

	/** The ride as the webhook brings it: the change itself. */
	async function rideOnSecondJuly() {
		await evaluateChange(ctx, ATHLETE_A, {
			kind: "upsert",
			records: [ride("2", "2027-07-02", 50)],
		});
	}

	it("counts a ride on the deadline day for Rynke", async () => {
		expect(await reasons(ATHLETE_A)).toEqual({ "1": "[]" });
		expect((await balanceRow(ATHLETE_A))?.training_rynke).toBeGreaterThan(0);
	});

	it("earns the distance badge dated 2 July (FR-004)", async () => {
		await rideOnSecondJuly();
		expect(await reasons(ATHLETE_A)).toEqual({
			"1": "[]",
			"2": '["after_deadline"]',
		});
		expect((await earned(ATHLETE_A))["distance-100"]).toBe("2027-07-02");
		expect(await earned(ATHLETE_B)).not.toHaveProperty("distance-100");
	});

	it("moves neither Training Rynke nor its badges (FR-005)", async () => {
		await rideOnSecondJuly();
		const own = await balanceRow(ATHLETE_A);
		const other = await balanceRow(ATHLETE_B);
		expect(own?.training_rynke).toBe(other?.training_rynke);
		expect(own?.team_rynke).toBe(other?.team_rynke);
		const rynkeBadges = (badges: Record<string, string>) =>
			Object.keys(badges).filter((id) => id.startsWith("training-rynke"));
		expect(rynkeBadges(await earned(ATHLETE_A))).toEqual(
			rynkeBadges(await earned(ATHLETE_B)),
		);
	});

	it("counts in the ride figures (FR-001)", async () => {
		await rideOnSecondJuly();
		const summary = (athleteId: string) =>
			env.DB.prepare(
				"SELECT rides, weeks FROM rider_summaries WHERE athlete_id = ?",
			)
				.bind(athleteId)
				.first<{ rides: string; weeks: string }>();
		const row = await summary(ATHLETE_A);
		const rides = parseRides(row?.rides ?? "[]");
		expect(rides.map(([date, distanceM]) => [date, distanceM])).toEqual([
			[window.deadline, 60000],
			["2027-07-02", 50000],
		]);
		// The season's figures, as the Team page and the organisers count them.
		expect(figuresOf(rides, periodOf("season", TODAY, window))).toMatchObject({
			sessions: 2,
			distanceM: 110000,
		});
		// The team's Rynke weeks keep only what earned Rynke.
		expect(row?.weeks).toBe((await summary(ATHLETE_B))?.weeks);
	});

	it("notifies only the new badge (research R14)", async () => {
		await rideOnSecondJuly();
		expect(await count("rynke_rises", ATHLETE_A)).toBe(0);
		expect(await count("badge_rises", ATHLETE_A)).toBe(1);
	});

	it("leaves a too-slow ride after the deadline counting for nothing (FR-003)", async () => {
		await upsertActivity(
			env.DB,
			ride("3", "2027-07-02", 50, {
				moving_time_s: 36000,
				elapsed_time_s: 36000,
			}),
		);
		await evaluateChange(ctx, ATHLETE_A, { kind: "none" });
		expect((await reasons(ATHLETE_A))["3"]).toBe(
			'["after_deadline","too_slow"]',
		);
		expect(await earned(ATHLETE_A)).not.toHaveProperty("distance-100");
	});

	it("leaves 1 September to the next season", async () => {
		const later = makeCtx({
			now: Date.parse("2027-09-02T12:00:00Z") / 1000,
		});
		await upsertActivity(env.DB, ride("4", "2027-09-01", 50));
		await evaluateChange(later, ATHLETE_A, { kind: "none" });
		expect((await reasons(ATHLETE_A))["4"]).toBe('["outside_window"]');
		expect(await earned(ATHLETE_A)).not.toHaveProperty("distance-100");
	});
});
