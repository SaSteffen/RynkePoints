import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { upsertActivity } from "../../src/db/activities";
import { CATALOGS } from "../../src/i18n/catalogs";
import { evaluateChange } from "../../src/rynke/apply";
import { figuresOf, periodOf } from "../../src/rynke/ride-figures";
import { countingWindow } from "../../src/rynke/rules";
import { parseRides } from "../../src/rynke/summary";
import { dayNumber } from "../../src/rynke/weeks";
import type { ActivityRecord } from "../../src/strava/activity";
import { teamFor } from "../../src/teams";
import { makeCtx, resetDb, seedRider } from "../support/ctx";
import { ATHLETE_A, ATHLETE_B } from "../support/fixtures";
import { rideCards, riderPage } from "../support/rider-view";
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

const { de } = CATALOGS;
const deDate = (date: string) => date.split("-").reverse().join(".");

/** The status box of `/me`, its text only. */
const box = (page: string) =>
	(page.match(/<section id="rynke"[\s\S]*?<\/section>/)?.[0] ?? "")
		.replace(/<[^>]+>/g, " ")
		.replace(/\s+/g, " ");

describe(`${team.id}'s You page after the deadline (051 US2)`, () => {
	beforeEach(async () => {
		await resetDb();
		await seedRider(ctx, { athleteId: ATHLETE_A, firstName: "Kim" });
		await evaluateChange(ctx, ATHLETE_A, {
			kind: "upsert",
			records: [
				ride("1", window.deadline, 60),
				ride("2", "2027-07-02", 50),
				// Too slow as well: a plain ride that doesn't count (FR-003).
				ride("3", "2027-07-01", 50, {
					moving_time_s: 36000,
					elapsed_time_s: 36000,
				}),
			],
		});
	});

	async function keep(qualified: number) {
		await env.DB.prepare(
			"INSERT INTO deadline_results (athlete_id, deadline, qualified, training_rynke, team_rynke) VALUES (?, ?, ?, 0, 0)",
		)
			.bind(ATHLETE_A, window.deadline, qualified)
			.run();
	}

	it("lists a ride after the deadline orange, with dashes and the reason open (FR-001, FR-002)", async () => {
		const { html } = await riderPage(ctx, ATHLETE_A, "/me/rides", "de");
		const cards = rideCards(html);
		expect(cards.map((card) => card.status)).toEqual([
			"ride-no-longer",
			"ride-not-counting",
			"ride-counting",
		]);
		const newest = cards[0];
		expect(newest?.cells).toEqual([
			"02.07.2027",
			"50,0 km",
			de["rynke.ride.noLonger"],
			"–",
			"–",
		]);
		expect(newest?.open).toBe(true);
		expect(newest?.why).toContain(
			de["rynke.reason.after_deadline"].replace(
				"{date}",
				deDate(window.deadline),
			),
		);
		// With another reason: red, and the deadline's own line (FR-003).
		expect(cards[1]?.why).toContain(
			de["rynke.reason.outside_window.afterDeadline"].replace(
				"{date}",
				deDate(window.deadline),
			),
		);
	});

	it("says qualifying ended and the goal was reached (FR-007)", async () => {
		await keep(1);
		const text = box((await riderPage(ctx, ATHLETE_A, "/me", "de")).html);
		expect(text).toContain(
			de["rynke.deadline.ended"].replace("{date}", deDate(window.deadline)),
		);
		expect(text).toContain(de["rynke.deadline.reached"]);
		expect(text).toContain(
			de["rynke.deadline.badgesUntil"].replace("{date}", "31.08.2027"),
		);
	});

	it("says the goal wasn't reached, without what was missing or the pace (FR-007)", async () => {
		await keep(0);
		const text = box((await riderPage(ctx, ATHLETE_A, "/me", "de")).html);
		expect(text).toContain(de["rynke.deadline.notReached"]);
		for (const key of [
			"rynke.verdict.missing",
			"rynke.deadline.daysLeft",
			"rynke.status.push",
			"rynke.status.onTrack",
		] as const) {
			expect(text).not.toContain(de[key]);
		}
	});

	it("leaves the goal out without a kept result (FR-008)", async () => {
		const text = box((await riderPage(ctx, ATHLETE_A, "/me", "de")).html);
		expect(text).toContain(
			de["rynke.deadline.ended"].replace("{date}", deDate(window.deadline)),
		);
		expect(text).not.toContain(de["rynke.deadline.reached"]);
		expect(text).not.toContain(de["rynke.deadline.notReached"]);
	});

	it("titles the gauges as at the deadline and ends the season chart on it (FR-009)", async () => {
		const { html } = await riderPage(ctx, ATHLETE_A, "/me", "de");
		expect(html).toContain(`<h2>${de["rynke.gauges.atDeadline"]}</h2>`);
		const data = JSON.parse(
			html.match(
				/<script type="application\/json" id="progress-data">([\s\S]*?)<\/script>/,
			)?.[1] ?? "{}",
		) as { axisDays: number; lastIndex: number; seasonStart: string };
		// The deadline is the axis's last day, and the line stops there.
		const toDeadline = dayNumber(window.deadline) - dayNumber(data.seasonStart);
		expect(data.axisDays).toBe(toDeadline);
		expect(data.lastIndex).toBe(toDeadline);
	});

	it("is as before on the deadline day", async () => {
		const onDeadline = makeCtx({
			now: Date.parse(`${window.deadline}T12:00:00Z`) / 1000,
		});
		const { html } = await riderPage(onDeadline, ATHLETE_A, "/me", "de");
		expect(box(html)).toContain(
			de["rynke.deadline.date"].replace("{date}", deDate(window.deadline)),
		);
		expect(html).toContain(`<h2>${de["rynke.gauges.heading"]}</h2>`);
	});
});
