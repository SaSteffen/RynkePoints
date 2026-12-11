import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readStravaUsage } from "../../src/db/rate-limit";
import { stravaFetch } from "../../src/strava/result";
import { makeCtx, resetDb } from "../support/ctx";
import { countTrips } from "../support/d1-trips";

// This team's own Strava requests (feature 025 FR-010, research R1): counted in
// the one UPDATE each response already causes.

const DAY = 86_400;
const NOW = 20_000 * DAY + 3_000; // 00:50 UTC, in the window from 00:45.

function answer(headers: Record<string, string>) {
	vi.mocked(globalThis.fetch).mockImplementation(
		async () => new Response("{}", { headers }),
	);
}

const WITH_USAGE = {
	"X-ReadRateLimit-Usage": "12,300",
	"X-ReadRateLimit-Limit": "300,3000",
	"X-RateLimit-Usage": "15,400",
	"X-RateLimit-Limit": "600,6000",
};

const ENDPOINT = "GET /athlete/clubs";

const call = (now: number, method?: string) =>
	stravaFetch(makeCtx({ now }), ENDPOINT, "https://www.strava.com/api/v3/x", {
		method,
	});

beforeEach(resetDb);

describe("recordRateLimitHeaders counting", () => {
	it("adds a GET to both own counts, and anything else only to all", async () => {
		answer(WITH_USAGE);
		await call(NOW);
		await call(NOW, "POST");
		expect(await readStravaUsage(env.DB)).toMatchObject({
			ownRead15m: 1,
			ownAll15m: 2,
			ownReadDaily: 1,
			ownAllDaily: 2,
		});
	});

	it("adds nothing for a response without usage headers", async () => {
		answer({});
		await call(NOW);
		expect(await readStravaUsage(env.DB)).toMatchObject({
			ownAll15m: 0,
			ownAllDaily: 0,
			observedAt: 0,
		});
	});

	it("restarts the 15-minute counts in a new window, not the daily ones", async () => {
		answer(WITH_USAGE);
		await call(NOW);
		await call(NOW + 900);
		expect(await readStravaUsage(env.DB)).toMatchObject({
			ownAll15m: 1,
			ownAllDaily: 2,
		});
	});

	it("restarts everything on a new day", async () => {
		answer(WITH_USAGE);
		await call(NOW);
		answer({ ...WITH_USAGE, "X-ReadRateLimit-Usage": "2,2" });
		await call(NOW + DAY);
		expect(await readStravaUsage(env.DB)).toMatchObject({
			ownAll15m: 1,
			ownAllDaily: 1,
			ownReadDaily: 1,
			peakRead15m: 2,
		});
	});

	it("keeps the day's highest 15-minute usage", async () => {
		answer(WITH_USAGE);
		await call(NOW);
		answer({ ...WITH_USAGE, "X-ReadRateLimit-Usage": "3,301" });
		await call(NOW + 900);
		expect(await readStravaUsage(env.DB)).toMatchObject({
			read15m: 3,
			peakRead15m: 12,
			peakAll15m: 15,
		});
	});

	it("causes one UPDATE per response, in one batch with the call's count", async () => {
		answer(WITH_USAGE);
		const { ctx, counter } = countTrips(makeCtx({ now: NOW }));
		await stravaFetch(ctx, ENDPOINT, "https://www.strava.com/api/v3/x", {});
		// No read of the row first: the UPDATE and the call's count (feature
		// 047) go in one batch, one round trip.
		expect(counter.calls()).toBe(1);
		expect(counter.trips()).toBe(1);
	});

	it("keeps the current counts and the limits of a pair the answer lacks", async () => {
		answer(WITH_USAGE);
		await call(NOW);
		answer({ "X-RateLimit-Usage": "16,401" });
		await call(NOW + 60);
		expect(await readStravaUsage(env.DB)).toMatchObject({
			observedAt: NOW + 60,
			read15m: 12,
			readDaily: 300,
			all15m: 16,
			allDaily: 401,
			limitRead15m: 300,
			limitReadDaily: 3000,
			limitAll15m: 600,
			limitAllDaily: 6000,
			peakRead15m: 12,
			peakAll15m: 16,
		});
	});

	it("records the usage when only counting the call fails", async () => {
		answer(WITH_USAGE);
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		const ctx = makeCtx({ now: NOW });
		const db = ctx.env.DB;
		const broken = new Proxy(db, {
			get(target, prop) {
				if (prop === "prepare") {
					return (sql: string) => {
						if (sql.includes("strava_calls_daily")) throw new Error("D1 down");
						return target.prepare(sql);
					};
				}
				const value = Reflect.get(target, prop, target);
				return typeof value === "function" ? value.bind(target) : value;
			},
		});
		await stravaFetch(
			{ ...ctx, env: { ...ctx.env, DB: broken } },
			ENDPOINT,
			"https://www.strava.com/api/v3/x",
			{},
		);
		expect(await readStravaUsage(env.DB)).toMatchObject({
			observedAt: NOW,
			read15m: 12,
			ownAll15m: 1,
		});
		expect(warn.mock.calls.map((c) => String(c[0]))).toEqual([
			`Strava ${ENDPOINT}: could not count the call`,
		]);
		warn.mockRestore();
	});

	it("doesn't lose the response when the write fails", async () => {
		answer(WITH_USAGE);
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		const ctx = makeCtx({ now: NOW });
		const broken = {
			...ctx,
			env: {
				...ctx.env,
				DB: {
					prepare() {
						throw new Error("D1 down");
					},
				} as unknown as D1Database,
			},
		};
		const res = await stravaFetch(
			broken,
			ENDPOINT,
			"https://www.strava.com/api/v3/x",
			{},
		);
		expect(res).toBeInstanceOf(Response);
		expect(warn).toHaveBeenCalled();
	});
});
