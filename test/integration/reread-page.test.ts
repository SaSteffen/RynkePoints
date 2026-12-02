import {
	createExecutionContext,
	createMessageBatch,
	env,
	getQueueResult,
} from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { seasonStartEpoch } from "../../src/config";
import { listActivityIdsMissingFigures } from "../../src/db/activities";
import { getRider } from "../../src/db/riders";
import { handleQueue } from "../../src/index";
import { applyAndEvaluate } from "../../src/rynke/apply";
import { countingWindow } from "../../src/rynke/rules";
import {
	type ActivityRecord,
	toActivityRecord,
} from "../../src/strava/activity";
import { compareIds } from "../../src/strava/id";
import type { RereadPageMessage } from "../../src/work/messages";
import { rereadPage } from "../../src/work/reread-page";
import {
	makeCtx,
	resetDb,
	seedRider,
	type TestCtx,
	tableCounts,
} from "../support/ctx";
import { type FakeStrava, installFakeStrava } from "../support/fake-strava";
import {
	ATHLETE_A,
	ATHLETE_B,
	makeStravaActivity,
	NOW,
	type StravaActivityFixture,
} from "../support/fixtures";
import { balanceRow, expectConsistent, resultRows } from "../support/rynke";
import { CURRENT_RULES } from "../support/team-rules";

// The one-time re-read of stored activities (research R20).

const SEASON_START = seasonStartEpoch(env.SEASON_START_DATE);
const FIRST: RereadPageMessage = {
	kind: "reread-page",
	athleteId: ATHLETE_A,
	page: 1,
	after: SEASON_START,
};
const ATTEMPT = { attempts: 1, isLastAttempt: false };

let fake: FakeStrava;
let ctx: TestCtx;

beforeEach(async () => {
	await resetDb();
	fake = installFakeStrava();
	ctx = makeCtx();
});

afterEach(() => {
	vi.restoreAllMocks();
	fake.restore();
});

/** One activity per hour from `start` on, added to the fake. */
function addActivities(
	count: number,
	start: number,
	overrides: (i: number) => Record<string, unknown> = () => ({}),
): StravaActivityFixture[] {
	const added: StravaActivityFixture[] = [];
	for (let i = 0; i < count; i++) {
		const startDate = new Date((start + i * 3600) * 1000).toISOString();
		const activity = makeStravaActivity({
			start_date: startDate,
			start_date_local: startDate,
			...overrides(i),
		});
		fake.addActivity(ATHLETE_A, activity);
		added.push(activity);
	}
	return added;
}

/** A row as migration 0002 leaves it: every new figure `NULL`. */
async function seedUnknownFigures(
	activityIds: string[],
	athleteId = ATHLETE_A,
): Promise<void> {
	if (activityIds.length === 0) return;
	await env.DB.batch(
		activityIds.map((id) =>
			env.DB.prepare(
				`INSERT INTO activities (strava_activity_id, athlete_id, sport_type,
					start_date, start_date_local, timezone, distance_m, moving_time_s,
					elevation_gain_m, is_private, refreshed_at)
				VALUES (?, ?, 'Ride', '2026-03-01T07:00:00Z', '2026-03-01T08:00:00Z',
					'(GMT+01:00) Europe/Berlin', 1000, 600, 10, 0, ?)`,
			).bind(id, athleteId, NOW - 86400),
		),
	);
}

/** A row as migration 0003 leaves it: the 0002 figures set, the flag `NULL`. */
async function seedUnknownFlag(activityIds: string[]): Promise<void> {
	await env.DB.batch(
		activityIds.map((id) =>
			env.DB.prepare(
				`INSERT INTO activities (strava_activity_id, athlete_id, sport_type,
					start_date, start_date_local, timezone, distance_m, moving_time_s,
					elevation_gain_m, is_private, refreshed_at, elapsed_time_s,
					is_manual, is_trainer)
				VALUES (?, ?, 'Ride', '2026-03-01T07:00:00Z', '2026-03-01T08:00:00Z',
					'(GMT+01:00) Europe/Berlin', 1000, 600, 10, 0, ?, 700, 0, 0)`,
			).bind(id, ATHLETE_A, NOW - 86400),
		),
	);
}

/** Delivers one message through the Worker's queue handler. */
async function deliver(body: unknown) {
	const batch = createMessageBatch("rynke-points-work", [
		{ id: "m1", timestamp: new Date(NOW * 1000), attempts: 1, body },
	]);
	await handleQueue(batch, ctx);
	return getQueueResult(batch, createExecutionContext());
}

/** Delivers `first` and every message it leads to, in order. */
async function drain(first: unknown, inspect: () => Promise<void>) {
	const queued: unknown[] = [first];
	while (queued.length > 0) {
		const sentBefore = ctx.queue.sent.length;
		const result = await deliver(queued.shift());
		expect(result.explicitAcks).toEqual(["m1"]);
		await inspect();
		queued.push(...ctx.queue.sent.slice(sentBefore).map((m) => m.body));
	}
}

async function importStatus() {
	return (await getRider(env.DB, ATHLETE_A))?.importStatus;
}

async function rider() {
	const r = await getRider(env.DB, ATHLETE_A);
	if (!r) throw new Error("rider not seeded");
	return r;
}

function refetch(activityId: string, athleteId = ATHLETE_A) {
	return {
		kind: "activity-event",
		athleteId,
		activityId,
		aspect: "update",
		changed: [],
	};
}

describe("reread-page", () => {
	it("re-reads the season page by page and fills every row", async () => {
		fake.addAthlete({ id: ATHLETE_A });
		await seedRider(ctx, { importStatus: "done", figuresVersion: 0 });
		const added = addActivities(450, SEASON_START + 86400, (i) => ({
			elapsed_time: 6000 + i,
			trainer: i % 3 === 0,
		}));
		await seedUnknownFigures(added.map((a) => a.id));

		const statuses: (string | undefined)[] = [];
		await drain(FIRST, async () => {
			statuses.push(await importStatus());
		});

		// Each page after the newest start listed, one second earlier (review
		// L-21).
		const second = SEASON_START + 86400 + 199 * 3600 - 1;
		const third = SEASON_START + 86400 + 398 * 3600 - 1;
		const calls = fake.callsTo("activities");
		expect(
			calls.map((c) => [
				c.url.searchParams.get("after"),
				c.url.searchParams.get("page"),
				c.url.searchParams.get("per_page"),
			]),
		).toEqual([
			[String(SEASON_START), "1", "200"],
			[String(second), "1", "200"],
			[String(third), "1", "200"],
		]);
		expect(ctx.queue.sent.map((m) => m.body)).toEqual([
			{ ...FIRST, after: second },
			{ ...FIRST, after: third },
		]);
		expect(statuses).toEqual(["done", "done", "done"]);
		expect(await listActivityIdsMissingFigures(env.DB, ATHLETE_A)).toEqual([]);
		expect((await tableCounts()).activities).toBe(450);
		const { results } = await env.DB.prepare(
			`SELECT elapsed_time_s, is_manual, is_trainer FROM activities
			WHERE strava_activity_id = ?`,
		)
			.bind(added[3]?.id)
			.all();
		expect(results).toEqual([
			{ elapsed_time_s: 6003, is_manual: 0, is_trainer: 1 },
		]);
	});

	it("fills Strava's flag on rows stored before 0003", async () => {
		fake.addAthlete({ id: ATHLETE_A });
		await seedRider(ctx, { importStatus: "done", figuresVersion: 1 });
		const added = addActivities(3, SEASON_START + 86400, (i) => ({
			flagged: i === 1,
		}));
		await seedUnknownFlag(added.map((a) => a.id));

		await drain(FIRST, async () => {});

		expect(await listActivityIdsMissingFigures(env.DB, ATHLETE_A)).toEqual([]);
		const { results } = await env.DB.prepare(
			"SELECT is_flagged FROM activities ORDER BY start_date",
		).all();
		expect(results).toEqual([
			{ is_flagged: 0 },
			{ is_flagged: 1 },
			{ is_flagged: 0 },
		]);
	});

	/**
	 * Rows as stored before 0007 and evaluated: every figure as on Strava, the
	 * name `NULL`.
	 */
	async function seedUnnamed(activities: StravaActivityFixture[]) {
		const records = activities.map((a): ActivityRecord => {
			const record = toActivityRecord(a, ATHLETE_A, NOW - 86400);
			if (!record) throw new Error("fixture is not a cycling activity");
			return { ...record, name: null };
		});
		await applyAndEvaluate(
			env.DB,
			ATHLETE_A,
			{ kind: "upsert", records },
			CURRENT_RULES,
			countingWindow(env),
			NOW - 86400,
		);
	}

	async function names() {
		const { results } = await env.DB.prepare(
			"SELECT name FROM activities ORDER BY start_date",
		).all<{ name: string | null }>();
		return results.map((r) => r.name);
	}

	/** The Rynke of the rider's rides and balance, without when they were computed. */
	async function rynke() {
		return {
			results: (await resultRows()).map(
				({ activity_refreshed_at: _, ...result }) => result,
			),
			balance: { ...(await balanceRow()), computed_at: null },
		};
	}

	it("fills the names of rows stored before 0007 from the list (008 FR-006)", async () => {
		fake.addAthlete({ id: ATHLETE_A });
		await seedRider(ctx, { importStatus: "done", figuresVersion: 2 });
		const added = addActivities(3, SEASON_START + 86400, (i) => ({
			name: `Synthetic loop ${i + 1}`,
		}));
		await seedUnnamed(added);
		const before = await rynke();
		expect(before.results).toHaveLength(3);
		expect(await names()).toEqual([null, null, null]);

		await drain(FIRST, async () => {});

		expect(await names()).toEqual([
			"Synthetic loop 1",
			"Synthetic loop 2",
			"Synthetic loop 3",
		]);
		// SC-003: the list only, no request per ride.
		expect(fake.callsTo("activities")).toHaveLength(1);
		expect(fake.callsTo("activity")).toEqual([]);
		// Story 3 scenario 3: the re-read moves no Rynke.
		expect(await rynke()).toEqual(before);
	});

	it("never refetches a ride for its name (008 research R3)", async () => {
		fake.addAthlete({ id: ATHLETE_A });
		await seedRider(ctx, { importStatus: "done", figuresVersion: 2 });
		const added = addActivities(1, SEASON_START + 86400, () => ({
			name: "   ",
		}));
		await seedUnnamed(added);

		await drain(FIRST, async () => {});

		expect(await names()).toEqual([null]);
		expect(fake.callsTo("activity")).toEqual([]);
	});

	it("re-evaluates the re-read rows", async () => {
		fake.addAthlete({ id: ATHLETE_A });
		await seedRider(ctx, { importStatus: "done", figuresVersion: 1 });
		const added = addActivities(3, SEASON_START + 86400, (i) => ({
			flagged: i === 1,
		}));
		await seedUnknownFlag(added.map((a) => a.id));

		await deliver(FIRST);

		const rows = await resultRows();
		expect(rows.map((r) => r.strava_activity_id)).toEqual(
			added.map((a) => a.id),
		);
		expect(rows[1]).toMatchObject({ counts: 0, reasons: '["flagged"]' });
		expect(rows.every((r) => r.unknown_figures === "[]")).toBe(true);
		expect(await balanceRow()).not.toBeNull();
		await expectConsistent();
	});

	it("refetches a row whose summary omits Strava's flag", async () => {
		fake.addAthlete({ id: ATHLETE_A });
		await seedRider(ctx, { figuresVersion: 1 });
		const [filled, omitsFlag] = addActivities(2, SEASON_START + 86400);
		if (!filled || !omitsFlag) throw new Error("activities not added");
		delete omitsFlag.flagged;
		fake.addActivity(ATHLETE_A, omitsFlag);
		await seedUnknownFlag([filled.id, omitsFlag.id]);

		await deliver(FIRST);

		expect(ctx.queue.sent.map((m) => m.body)).toEqual([refetch(omitsFlag.id)]);
	});

	it("never touches the import status", async () => {
		fake.addAthlete({ id: ATHLETE_A });
		await seedRider(ctx, { importStatus: "running", figuresVersion: 0 });
		addActivities(3, SEASON_START + 86400);
		await deliver(FIRST);
		expect(await importStatus()).toBe("running");
	});

	it("stores no private activities without read_all", async () => {
		// The stored grant decides, even if Strava returns more (FR-007).
		fake.addAthlete({ id: ATHLETE_A });
		await seedRider(ctx, { scopeReadAll: false, figuresVersion: 0 });
		addActivities(4, SEASON_START + 86400, (i) => ({ private: i % 2 === 0 }));
		await deliver(FIRST);
		const { results } = await env.DB.prepare(
			"SELECT is_private FROM activities",
		).all<{ is_private: number }>();
		expect(results).toEqual([{ is_private: 0 }, { is_private: 0 }]);
	});

	it("refetches rows still missing a figure after the last page", async () => {
		fake.addAthlete({ id: ATHLETE_A });
		fake.addAthlete({ id: ATHLETE_B });
		await seedRider(ctx, { figuresVersion: 0 });
		await seedRider(ctx, { athleteId: ATHLETE_B, figuresVersion: 0 });
		const [filled, omitsManual] = addActivities(2, SEASON_START + 86400);
		if (!filled || !omitsManual) throw new Error("activities not added");
		delete omitsManual.manual;
		fake.addActivity(ATHLETE_A, omitsManual);
		const gone = "7400001";
		const otherRider = "7400002";
		await seedUnknownFigures([filled.id, omitsManual.id, gone]);
		await seedUnknownFigures([otherRider], ATHLETE_B);

		await deliver(FIRST);

		expect(ctx.queue.sent.map((m) => m.body)).toEqual(
			[omitsManual.id, gone].sort(compareIds).map((id) => refetch(id)),
		);
		expect(
			await listActivityIdsMissingFigures(env.DB, ATHLETE_A),
		).not.toContain(filled.id);
	});

	it("deletes a leftover row Strava no longer has", async () => {
		fake.addAthlete({ id: ATHLETE_A });
		await seedRider(ctx, { figuresVersion: 0 });
		const gone = "7400001";
		await seedUnknownFigures([gone]);

		await drain(FIRST, async () => {});

		expect(fake.callsTo("activity")).toHaveLength(1);
		expect((await tableCounts()).activities).toBe(0);
	});

	it("sends the refetches in batches of 100", async () => {
		fake.addAthlete({ id: ATHLETE_A });
		await seedRider(ctx, { figuresVersion: 0 });
		const ids = Array.from({ length: 150 }, (_, i) => String(7_500_001 + i));
		await seedUnknownFigures(ids);
		const sendBatch = vi.spyOn(ctx.queue, "sendBatch");

		await rereadPage(FIRST, await rider(), ctx, ATTEMPT);

		expect(sendBatch.mock.calls.map(([batch]) => [...batch].length)).toEqual([
			100, 50,
		]);
		expect(ctx.queue.sent.map((m) => m.body)).toEqual(
			ids.map((id) => refetch(id)),
		);
	});

	it("defers without calling Strava when the budget is exhausted", async () => {
		fake.addAthlete({ id: ATHLETE_A });
		await seedRider(ctx, { figuresVersion: 0 });
		await seedUnknownFigures(["7400001"]);
		await env.DB.prepare(
			"UPDATE strava_rate_limit SET observed_at = ?, read_15m = 100 WHERE id = 1",
		)
			.bind(NOW)
			.run();
		const result = await rereadPage(FIRST, await rider(), ctx, ATTEMPT);
		expect(result).toMatchObject({ kind: "budget" });
		expect(fake.calls).toEqual([]);
		expect(ctx.queue.sent).toEqual([]);
	});

	it("reports transient on a Strava 5xx and changes nothing", async () => {
		fake.addAthlete({ id: ATHLETE_A });
		await seedRider(ctx, { figuresVersion: 0 });
		addActivities(2, SEASON_START + 86400);
		await seedUnknownFigures(["7400001"]);
		fake.failNext("activities", { status: 503 });
		const result = await rereadPage(FIRST, await rider(), ctx, ATTEMPT);
		expect(result).toMatchObject({ kind: "transient" });
		expect(ctx.queue.sent).toEqual([]);
		expect((await tableCounts()).activities).toBe(1);
	});
});
