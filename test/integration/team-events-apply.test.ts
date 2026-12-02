import { env } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { upsertActivity } from "../../src/db/activities";
import { insertReportStatement } from "../../src/db/participation";
import { readRynke } from "../../src/db/rynke";
import { applyAndEvaluate } from "../../src/rynke/apply";
import { countingWindow, type RynkeRules } from "../../src/rynke/rules";
import {
	applyTeamEventChange,
	type TeamEventChange,
	TeamEventRefused,
	teamEventChange,
} from "../../src/rynke/team-event-change";
import { TEAM_EVENT_KINDS } from "../../src/rynke/team-events";
import {
	makeCtx,
	resetDb,
	seedRider,
	type TestCtx,
	tableCounts,
} from "../support/ctx";
import { type FakeStrava, installFakeStrava } from "../support/fake-strava";
import { ATHLETE_A, ATHLETE_B, ATHLETE_C, NOW } from "../support/fixtures";
import {
	activityRecord,
	attendanceRows,
	attendRaw,
	expectConsistent,
	insertEvent,
	resultRows,
	snapshot,
} from "../support/rynke";
import { CURRENT_RULES, rulesForVersion } from "../support/team-rules";

// Team-event changes store the change and every affected rider's balance in
// one batch (FR-014b, research R21, contracts/ride-evaluation.md "A team-event
// change"). `expectConsistent` checks data-model.md's invariants after every
// successful step. Synthetic riders and events only.

const db = env.DB;
const ATHLETE_D = "900004";
const UNKNOWN = "900999";
const NAME = "Synthetic team ride";

let fake: FakeStrava;
let ctx: TestCtx;

function change(c: TeamEventChange, now = NOW, window = countingWindow(env)) {
	return applyTeamEventChange(db, c, CURRENT_RULES, window, now);
}

function evaluate(athleteId: string, rules: RynkeRules = CURRENT_RULES) {
	return applyAndEvaluate(
		db,
		athleteId,
		{ kind: "none" },
		rules,
		countingWindow(env),
		NOW,
	);
}

/** A and B connected with one counting 40 km ride each, C needs a reconnect. */
async function seed() {
	await seedRider(ctx, { athleteId: ATHLETE_A });
	await seedRider(ctx, { athleteId: ATHLETE_B });
	await seedRider(ctx, { athleteId: ATHLETE_C, status: "needs_reconnect" });
	await upsertActivity(db, activityRecord("1"));
	await upsertActivity(db, activityRecord("2", { athlete_id: ATHLETE_B }));
	await evaluate(ATHLETE_A);
	await evaluate(ATHLETE_B);
}

async function balance(athleteId: string) {
	const { balance } = await readRynke(db, athleteId);
	if (!balance) throw new Error(`no balance for ${athleteId}`);
	return balance;
}

async function snapshots() {
	return {
		a: await snapshot(ATHLETE_A),
		b: await snapshot(ATHLETE_B),
		attendances: await attendanceRows(),
	};
}

async function refusal(promise: Promise<unknown>) {
	const error = await promise.then(
		() => null,
		(e: unknown) => e,
	);
	expect(error).toBeInstanceOf(TeamEventRefused);
	return (error as TeamEventRefused).code;
}

beforeEach(async () => {
	await resetDb();
	fake = installFakeStrava();
	ctx = makeCtx();
	await seed();
});

afterEach(() => {
	// No change here contacts Strava.
	expect(fake.calls).toEqual([]);
	fake.restore();
});

describe("create-event", () => {
	it("stores the event and writes no balance", async () => {
		const before = await snapshots();
		const result = await change({
			kind: "create-event",
			event: { kind: "team_training", date: "2026-09-02", name: NAME },
		});
		expect(result.affected).toEqual([]);
		expect(result.eventId).toBeGreaterThan(0);
		expect(
			await db
				.prepare(
					"SELECT kind, event_date, name FROM team_events WHERE event_id = ?",
				)
				.bind(result.eventId)
				.first(),
		).toEqual({ kind: "team_training", event_date: "2026-09-02", name: NAME });
		expect(await snapshots()).toEqual(before);
	});

	it("stores an event without a name", async () => {
		const { eventId } = await change({
			kind: "create-event",
			event: { kind: "technique_training", date: "2026-09-02", name: null },
		});
		expect(
			await db
				.prepare("SELECT name FROM team_events WHERE event_id = ?")
				.bind(eventId)
				.first("name"),
		).toBeNull();
	});

	it.each([
		["unknown_kind", { kind: "ride", date: "2026-09-02", name: null }],
		["invalid_date", { kind: "team_training", date: "2026-5-1", name: null }],
		["invalid_date", { kind: "team_training", date: "2026-02-30", name: null }],
		["invalid_name", { kind: "team_training", date: "2026-09-02", name: "" }],
		[
			"invalid_name",
			{ kind: "team_training", date: "2026-09-02", name: "x".repeat(101) },
		],
	])("is refused with %s for %j", async (code, event) => {
		const before = await tableCounts();
		expect(await refusal(change({ kind: "create-event", event }))).toBe(code);
		expect(await tableCounts()).toEqual(before);
	});
});

describe("add-attendance", () => {
	it("adds the event's Rynke to every listed rider and changes no ride result", async () => {
		const eventId = await insertEvent("team_training", "2026-09-02");
		const before = {
			a: await balance(ATHLETE_A),
			b: await balance(ATHLETE_B),
			results: [await resultRows(ATHLETE_A), await resultRows(ATHLETE_B)],
		};

		const result = await change(
			{ kind: "add-attendance", eventId, athleteIds: [ATHLETE_B, ATHLETE_A] },
			NOW + 60,
		);

		expect(result).toMatchObject({
			eventId: null,
			affected: [ATHLETE_A, ATHLETE_B],
			rose: [ATHLETE_A, ATHLETE_B],
		});
		for (const [athleteId, was] of [
			[ATHLETE_A, before.a],
			[ATHLETE_B, before.b],
		] as const) {
			expect(await balance(athleteId)).toMatchObject({
				teamRynke: was.teamRynke + 1,
				trainingRynke: was.trainingRynke + 5,
				computedAt: NOW + 60,
			});
			await expectConsistent(athleteId);
		}
		expect([await resultRows(ATHLETE_A), await resultRows(ATHLETE_B)]).toEqual(
			before.results,
		);
	});

	it("US3-4: adding a rider who already attends writes nothing", async () => {
		const eventId = await insertEvent("team_training", "2026-09-02");
		await change({ kind: "add-attendance", eventId, athleteIds: [ATHLETE_A] });
		const before = await snapshots();

		const result = await change(
			{ kind: "add-attendance", eventId, athleteIds: [ATHLETE_A] },
			NOW + 3600,
		);

		expect(result.affected).toEqual([]);
		expect(await snapshots()).toEqual(before);
	});

	it.each([
		["a needs_reconnect rider", ATHLETE_C],
		["an unknown rider", UNKNOWN],
	])("refuses %s and writes nothing for the others", async (_case, other) => {
		const eventId = await insertEvent("team_training", "2026-09-02");
		const before = await snapshots();
		expect(
			await refusal(
				change({
					kind: "add-attendance",
					eventId,
					athleteIds: [ATHLETE_A, other],
				}),
			),
		).toBe("rider_not_connected");
		expect(await snapshots()).toEqual(before);
	});

	it("counts an event dated before the rider connected (FR-006a)", async () => {
		const eventId = await insertEvent("team_training", "2026-09-15");
		const connectedAt = await db
			.prepare("SELECT connected_at FROM riders WHERE athlete_id = ?")
			.bind(ATHLETE_A)
			.first<number>("connected_at");
		expect(Date.UTC(2026, 8, 15) / 1000).toBeLessThan(connectedAt as number);

		await change({ kind: "add-attendance", eventId, athleteIds: [ATHLETE_A] });

		expect((await balance(ATHLETE_A)).teamRynke).toBe(1);
		await expectConsistent(ATHLETE_A);
	});
});

describe("update-event", () => {
	async function attended() {
		const eventId = await insertEvent("team_training", "2026-09-02", NAME);
		await change({
			kind: "add-attendance",
			eventId,
			athleteIds: [ATHLETE_A, ATHLETE_B],
		});
		return eventId;
	}

	it("a new kind re-evaluates every attendee", async () => {
		const eventId = await attended();
		const riding = (await balance(ATHLETE_A)).trainingRynke - 5;

		const result = await change({
			kind: "update-event",
			eventId,
			event: { kind: "technique_training", date: "2026-09-02", name: NAME },
		});

		expect(result).toMatchObject({
			eventId: null,
			affected: [ATHLETE_A, ATHLETE_B],
			rose: [ATHLETE_A, ATHLETE_B],
		});
		expect(await balance(ATHLETE_A)).toMatchObject({
			teamRynke: 5,
			trainingRynke: riding + 5,
		});
		await expectConsistent(ATHLETE_A);
		await expectConsistent(ATHLETE_B);
	});

	it("a new name affects no one and writes no balance", async () => {
		const eventId = await attended();
		const before = await snapshots();

		const result = await change(
			{
				kind: "update-event",
				eventId,
				event: { kind: "team_training", date: "2026-09-02", name: "Renamed" },
			},
			NOW + 60,
		);

		expect(result.affected).toEqual([]);
		expect(await snapshots()).toEqual(before);
		expect(
			await db
				.prepare("SELECT name FROM team_events WHERE event_id = ?")
				.bind(eventId)
				.first("name"),
		).toBe("Renamed");
	});

	it("moving the event before the season start takes its Rynke away, moving it back restores them", async () => {
		const eventId = await attended();
		const withEvent = await balance(ATHLETE_A);
		const move = (date: string) =>
			change({
				kind: "update-event",
				eventId,
				event: { kind: "team_training", date, name: NAME },
			});

		await move("2026-08-31");
		expect(await balance(ATHLETE_A)).toMatchObject({
			teamRynke: 0,
			trainingRynke: withEvent.trainingRynke - 5,
		});
		await expectConsistent(ATHLETE_A);

		await move("2026-09-02");
		expect(await balance(ATHLETE_A)).toMatchObject({
			teamRynke: 1,
			trainingRynke: withEvent.trainingRynke,
		});
		await expectConsistent(ATHLETE_A);
	});

	it("moving the event past the deadline takes its Rynke away", async () => {
		const window = { ...countingWindow(env), deadline: "2026-09-30" };
		const eventId = await insertEvent("team_training", "2026-09-30");
		await change(
			{ kind: "add-attendance", eventId, athleteIds: [ATHLETE_A] },
			NOW,
			window,
		);
		expect((await balance(ATHLETE_A)).teamRynke).toBe(1);

		await change(
			{
				kind: "update-event",
				eventId,
				event: { kind: "team_training", date: "2026-10-01", name: null },
			},
			NOW,
			window,
		);

		expect((await balance(ATHLETE_A)).teamRynke).toBe(0);
		await expectConsistent(ATHLETE_A, CURRENT_RULES, window);
	});

	it("is refused for invalid input", async () => {
		const eventId = await attended();
		expect(
			await refusal(
				change({
					kind: "update-event",
					eventId,
					event: { kind: "ride", date: "2026-09-02", name: NAME },
				}),
			),
		).toBe("unknown_kind");
	});
});

describe("remove-attendance", () => {
	it("takes the event's Rynke from the rider; removing again writes nothing", async () => {
		const eventId = await insertEvent("team_training", "2026-09-02");
		await change({
			kind: "add-attendance",
			eventId,
			athleteIds: [ATHLETE_A, ATHLETE_B],
		});
		const withEvent = await balance(ATHLETE_A);
		const other = await snapshot(ATHLETE_B);

		const result = await change({
			kind: "remove-attendance",
			eventId,
			athleteIds: [ATHLETE_A],
		});

		expect(result).toMatchObject({
			eventId: null,
			affected: [ATHLETE_A],
			rose: [],
		});
		expect(await balance(ATHLETE_A)).toMatchObject({
			teamRynke: 0,
			trainingRynke: withEvent.trainingRynke - 5,
		});
		expect(await snapshot(ATHLETE_B)).toEqual(other);
		await expectConsistent(ATHLETE_A);

		const before = await snapshots();
		const again = await change(
			{ kind: "remove-attendance", eventId, athleteIds: [ATHLETE_A] },
			NOW + 60,
		);
		expect(again.affected).toEqual([]);
		expect(await snapshots()).toEqual(before);
	});

	it("can end a rider's qualification", async () => {
		await seedRider(ctx, { athleteId: ATHLETE_D });
		// 9 rides of 250 km in 9 h on separate days: 9 × 25 = 225 Training.
		for (let i = 0; i < 9; i++) {
			await upsertActivity(
				db,
				activityRecord(String(400 + i), {
					athlete_id: ATHLETE_D,
					start_date: new Date(Date.UTC(2026, 8, 1 + i, 8)).toISOString(),
					distance_m: 250000,
					moving_time_s: 9 * 3600,
					elapsed_time_s: 9 * 3600,
					elevation_gain_m: 0,
				}),
			);
		}
		// 5 technique trainings: 25 Team, 25 Training, 250 in all.
		const events: number[] = [];
		for (let i = 0; i < 5; i++) {
			const eventId = await insertEvent(
				"technique_training",
				`2026-09-1${i + 1}`,
			);
			events.push(eventId);
			await change({
				kind: "add-attendance",
				eventId,
				athleteIds: [ATHLETE_D],
			});
		}
		expect(await balance(ATHLETE_D)).toMatchObject({
			trainingRynke: 250,
			teamRynke: 25,
			qualified: true,
		});

		await change({
			kind: "remove-attendance",
			eventId: events[0] as number,
			athleteIds: [ATHLETE_D],
		});

		expect(await balance(ATHLETE_D)).toMatchObject({
			teamRynke: 20,
			teamMissing: 5,
			qualified: false,
		});
		await expectConsistent(ATHLETE_D);
	});
});

describe("delete-event", () => {
	it("re-evaluates every attendee and removes the event's attendances", async () => {
		const eventId = await insertEvent("training_weekend_day", "2026-09-26");
		const kept = await insertEvent("team_training", "2026-09-02");
		await change({
			kind: "add-attendance",
			eventId,
			athleteIds: [ATHLETE_A, ATHLETE_B],
		});
		await change({
			kind: "add-attendance",
			eventId: kept,
			athleteIds: [ATHLETE_A],
		});
		const before = await balance(ATHLETE_A);

		const result = await change({ kind: "delete-event", eventId });

		expect(result).toMatchObject({
			eventId: null,
			affected: [ATHLETE_A, ATHLETE_B],
			rose: [],
		});
		expect(await attendanceRows()).toEqual([
			{ event_id: kept, athlete_id: ATHLETE_A },
		]);
		expect(await balance(ATHLETE_A)).toMatchObject({
			teamRynke: before.teamRynke - 5,
			trainingRynke: before.trainingRynke - 10,
		});
		expect((await balance(ATHLETE_B)).teamRynke).toBe(0);
		await expectConsistent(ATHLETE_A);
		await expectConsistent(ATHLETE_B);
	});
});

describe("a missing event", () => {
	it.each<TeamEventChange>([
		{
			kind: "update-event",
			eventId: 4242,
			event: { kind: "team_training", date: "2026-09-02", name: null },
		},
		{ kind: "delete-event", eventId: 4242 },
		{ kind: "add-attendance", eventId: 4242, athleteIds: [ATHLETE_A] },
		{ kind: "remove-attendance", eventId: 4242, athleteIds: [ATHLETE_A] },
	])("refuses $kind with event_missing", async (c) => {
		const before = { counts: await tableCounts(), rows: await snapshots() };
		expect(await refusal(change(c))).toBe("event_missing");
		expect({ counts: await tableCounts(), rows: await snapshots() }).toEqual(
			before,
		);
	});
});

describe("scenarios for rider D (one ride of 60 km, 2.5 h and 1000 m)", () => {
	beforeEach(async () => {
		await seedRider(ctx, { athleteId: ATHLETE_D });
		await upsertActivity(
			db,
			activityRecord("500", {
				athlete_id: ATHLETE_D,
				distance_m: 60000,
				moving_time_s: 2.5 * 3600,
				elapsed_time_s: 2.5 * 3600,
				elevation_gain_m: 1000,
			}),
		);
		await evaluate(ATHLETE_D);
	});

	it("US3-6: without attendance, 0 Team and 11 Training Rynke", async () => {
		const b = await balance(ATHLETE_D);
		expect(b).toMatchObject({ teamRynke: 0, trainingRynke: 11 });
		expect(b.teamEvents).toEqual(
			TEAM_EVENT_KINDS.map((kind) => ({
				kind,
				attended: 0,
				team: 0,
				training: 0,
			})),
		);
		await expectConsistent(ATHLETE_D);
	});

	it("US3-5: with a team training, 1 Team and 16 Training Rynke", async () => {
		const eventId = await insertEvent("team_training", "2026-09-01");
		await change({ kind: "add-attendance", eventId, athleteIds: [ATHLETE_D] });
		expect(await balance(ATHLETE_D)).toMatchObject({
			teamRynke: 1,
			trainingRynke: 16,
		});
		await expectConsistent(ATHLETE_D);
	});

	it("S4-9: the breakdown lists every kind, the training weekend with 0", async () => {
		for (const [kind, date] of [
			["team_training", "2026-09-01"],
			["team_training", "2026-09-08"],
			["technique_training", "2026-09-15"],
		] as const) {
			const eventId = await insertEvent(kind, date);
			await change({
				kind: "add-attendance",
				eventId,
				athleteIds: [ATHLETE_D],
			});
		}
		expect((await balance(ATHLETE_D)).teamEvents).toEqual([
			{ kind: "team_training", attended: 2, team: 2, training: 10 },
			{ kind: "training_weekend_day", attended: 0, team: 0, training: 0 },
			{ kind: "technique_training", attended: 1, team: 5, training: 5 },
		]);
		await expectConsistent(ATHLETE_D);
	});
});

describe("order independence (SC-003)", () => {
	/** Balances without `computed_at`, and every ride result. */
	async function state() {
		const out: unknown[] = [];
		for (const athleteId of [ATHLETE_A, ATHLETE_B]) {
			const { computedAt: _computedAt, ...fields } = await balance(athleteId);
			out.push(fields, await resultRows(athleteId));
		}
		return out;
	}

	it("gives the same balances for the same final attendance", async () => {
		let eventId = await insertEvent("team_training", "2026-09-02");
		await change({
			kind: "add-attendance",
			eventId,
			athleteIds: [ATHLETE_A, ATHLETE_B],
		});
		await change({
			kind: "remove-attendance",
			eventId,
			athleteIds: [ATHLETE_B],
		});
		await change({ kind: "add-attendance", eventId, athleteIds: [ATHLETE_B] });
		const first = await state();

		await resetDb();
		await seed();
		eventId = await insertEvent("team_training", "2026-09-02");
		await change({ kind: "add-attendance", eventId, athleteIds: [ATHLETE_B] });
		await change({ kind: "add-attendance", eventId, athleteIds: [ATHLETE_B] });
		await change({ kind: "add-attendance", eventId, athleteIds: [ATHLETE_A] });

		expect(await state()).toEqual(first);
	});
});

describe("stale rows", () => {
	it("an affected rider evaluated under version 1 gets every row at the current version", async () => {
		await upsertActivity(
			db,
			activityRecord("3", { start_date: "2026-09-03T08:00:00Z" }),
		);
		await evaluate(ATHLETE_A, rulesForVersion(1) as RynkeRules);
		expect((await resultRows()).map((r) => r.rules_version)).toEqual([1, 1]);

		const eventId = await insertEvent("team_training", "2026-09-02");
		await change({ kind: "add-attendance", eventId, athleteIds: [ATHLETE_A] });

		expect((await resultRows()).map((r) => r.rules_version)).toEqual([
			CURRENT_RULES.version,
			CURRENT_RULES.version,
		]);
		expect((await balance(ATHLETE_A)).rulesVersion).toBe(CURRENT_RULES.version);
		await expectConsistent(ATHLETE_A);
	});
});

describe("many attendees", () => {
	it("deletes an event of ten riders with three rides each in one batch", async () => {
		const riders = Array.from({ length: 10 }, (_, i) => String(900_101 + i));
		for (const [r, athleteId] of riders.entries()) {
			await seedRider(ctx, { athleteId });
			for (let d = 0; d < 3; d++) {
				await upsertActivity(
					db,
					activityRecord(String(10000 + r * 10 + d), {
						athlete_id: athleteId,
						start_date: new Date(Date.UTC(2026, 4, 1 + d, 8)).toISOString(),
					}),
				);
			}
		}
		const eventId = await insertEvent("training_weekend_day", "2026-09-26");
		await change({ kind: "add-attendance", eventId, athleteIds: riders });
		for (const athleteId of riders) {
			expect((await balance(athleteId)).teamRynke).toBe(5);
		}

		const batch = env.DB.batch.bind(env.DB);
		let batches = 0;
		const counting = new Proxy(db, {
			get(target, prop) {
				if (prop === "batch") {
					return (statements: D1PreparedStatement[]) => {
						batches++;
						return batch(statements);
					};
				}
				const value = Reflect.get(target, prop);
				return typeof value === "function" ? value.bind(target) : value;
			},
		});
		const result = await applyTeamEventChange(
			counting,
			{ kind: "delete-event", eventId },
			CURRENT_RULES,
			countingWindow(env),
			NOW,
		);

		expect(result.affected).toEqual(riders);
		// One read of the event, one of the riders, one write.
		expect(batches).toBe(3);
		for (const athleteId of riders) {
			expect((await balance(athleteId)).teamRynke).toBe(0);
			await expectConsistent(athleteId);
		}
	});
});

describe("teamEventChange", () => {
	function evaluations() {
		return ctx.queue.sent.map((m) => m.body);
	}

	it("sends one evaluate-rider per affected rider, ascending, after its batch", async () => {
		const eventId = await insertEvent("team_training", "2026-09-02");
		const result = await teamEventChange(ctx, {
			kind: "add-attendance",
			eventId,
			athleteIds: [ATHLETE_B, ATHLETE_A],
		});
		expect(result.affected).toEqual([ATHLETE_A, ATHLETE_B]);
		expect(evaluations()).toEqual([
			{ kind: "evaluate-rider", athleteId: ATHLETE_A },
			{ kind: "evaluate-rider", athleteId: ATHLETE_B },
		]);
		expect((await balance(ATHLETE_A)).teamRynke).toBe(1);
	});

	it("sends nothing for a create, a new name or a refusal", async () => {
		const { eventId } = await teamEventChange(ctx, {
			kind: "create-event",
			event: { kind: "team_training", date: "2026-09-02", name: null },
		});
		await attendRaw(eventId as number, [ATHLETE_A]);
		await teamEventChange(ctx, {
			kind: "update-event",
			eventId: eventId as number,
			event: { kind: "team_training", date: "2026-09-02", name: NAME },
		});
		expect(
			await refusal(
				teamEventChange(ctx, {
					kind: "add-attendance",
					eventId: eventId as number,
					athleteIds: [ATHLETE_C],
				}),
			),
		).toBe("rider_not_connected");
		expect(evaluations()).toEqual([]);
	});
});

describe("participation reports (feature 019 research R3)", () => {
	async function reportedBy(eventId: number): Promise<string[]> {
		const { results } = await db
			.prepare(
				"SELECT CAST(athlete_id AS TEXT) AS athlete_id FROM participation_reports WHERE event_id = ? ORDER BY participation_reports.athlete_id",
			)
			.bind(eventId)
			.all<{ athlete_id: string }>();
		return results.map((r) => r.athlete_id);
	}

	async function report(eventId: number, athleteIds: string[]) {
		await db.batch(
			athleteIds.map((id) => insertReportStatement(db, eventId, id, NOW)),
		);
	}

	it("add-attendance deletes the reports of the riders it records, and only theirs", async () => {
		const eventId = await insertEvent("team_training", "2026-09-02");
		await report(eventId, [ATHLETE_A, ATHLETE_B]);
		await change({ kind: "add-attendance", eventId, athleteIds: [ATHLETE_A] });
		expect(await reportedBy(eventId)).toEqual([ATHLETE_B]);
	});

	it("add-attendance deletes the report of a rider already attending", async () => {
		const eventId = await insertEvent("team_training", "2026-09-02");
		await attendRaw(eventId, [ATHLETE_A]);
		await report(eventId, [ATHLETE_A]);
		const result = await change({
			kind: "add-attendance",
			eventId,
			athleteIds: [ATHLETE_A],
		});
		expect(result.affected).toEqual([]);
		expect(await reportedBy(eventId)).toEqual([]);
	});

	it("remove-attendance recreates no report", async () => {
		const eventId = await insertEvent("team_training", "2026-09-02");
		await report(eventId, [ATHLETE_A]);
		await change({ kind: "add-attendance", eventId, athleteIds: [ATHLETE_A] });
		await change({
			kind: "remove-attendance",
			eventId,
			athleteIds: [ATHLETE_A],
		});
		expect(await reportedBy(eventId)).toEqual([]);
	});

	it("delete-event deletes the event's reports", async () => {
		const eventId = await insertEvent("team_training", "2026-09-02");
		await report(eventId, [ATHLETE_A, ATHLETE_B]);
		await change({ kind: "delete-event", eventId });
		expect(await reportedBy(eventId)).toEqual([]);
	});
});

describe("tour days (feature 051 FR-013–FR-014b, FR-023)", () => {
	const day = (eventId: number | null) =>
		db
			.prepare(
				"SELECT kind, event_date, stage_town, stage_km, changed_by FROM team_events WHERE event_id = ?",
			)
			.bind(eventId)
			.first();

	it("create-event, update-event and delete-event refuse a Tour de Paris event", async () => {
		const tour = await insertEvent("tour_de_paris", "2027-07-03");
		const training = await insertEvent("team_training", "2026-09-02");
		const before = await tableCounts();
		expect(
			await refusal(
				change({
					kind: "create-event",
					event: { kind: "tour_de_paris", date: "2027-07-03", name: null },
				}),
			),
		).toBe("tour_day");
		expect(
			await refusal(
				change({
					kind: "update-event",
					eventId: tour,
					event: { kind: "tour_de_paris", date: "2027-07-04", name: null },
				}),
			),
		).toBe("tour_day");
		expect(
			await refusal(
				change({
					kind: "update-event",
					eventId: training,
					event: { kind: "tour_de_paris", date: "2026-09-02", name: null },
				}),
			),
		).toBe("tour_day");
		expect(await refusal(change({ kind: "delete-event", eventId: tour }))).toBe(
			"tour_day",
		);
		expect(await tableCounts()).toEqual(before);
	});

	it("create-tour-day inserts a Tour de Paris event with no name and no stage", async () => {
		const { eventId } = await change({
			kind: "create-tour-day",
			date: "2027-07-03",
		});
		expect(await day(eventId)).toEqual({
			kind: "tour_de_paris",
			event_date: "2027-07-03",
			stage_town: null,
			stage_km: null,
			changed_by: null,
		});
		expect(
			await refusal(change({ kind: "create-tour-day", date: "2027-7-3" })),
		).toBe("invalid_date");
	});

	it("delete-tour-day deletes a tour day and refuses an event that isn't one", async () => {
		const { eventId } = await change({
			kind: "create-tour-day",
			date: "2027-07-03",
		});
		await change({ kind: "delete-tour-day", eventId: eventId as number });
		expect(await day(eventId)).toBeNull();
		const training = await insertEvent("team_training", "2026-09-02");
		expect(
			await refusal(change({ kind: "delete-tour-day", eventId: training })),
		).toBe("tour_day");
		expect(
			await refusal(change({ kind: "delete-tour-day", eventId: 999_999 })),
		).toBe("event_missing");
	});

	it("set-stage sets town and km, trims the town and writes the change record", async () => {
		const { eventId } = await change({
			kind: "create-tour-day",
			date: "2027-07-03",
		});
		const before = await snapshots();
		const result = await change({
			kind: "set-stage",
			eventId: eventId as number,
			town: "  Bremen ",
			km: 120,
			by: ATHLETE_C,
		});
		expect(result).toEqual({
			eventId: null,
			affected: [],
			rose: [],
			earned: [],
		});
		expect(await day(eventId)).toMatchObject({
			stage_town: "Bremen",
			stage_km: 120,
			changed_by: Number(ATHLETE_C),
		});
		// Nobody is re-evaluated.
		expect(await snapshots()).toEqual(before);
	});

	it("set-stage clears each field with null", async () => {
		const { eventId } = await change({
			kind: "create-tour-day",
			date: "2027-07-03",
		});
		await change({
			kind: "set-stage",
			eventId: eventId as number,
			town: "Bremen",
			km: 120,
		});
		await change({
			kind: "set-stage",
			eventId: eventId as number,
			town: null,
			km: null,
		});
		expect(await day(eventId)).toMatchObject({
			stage_town: null,
			stage_km: null,
		});
	});

	it.each([
		["a town of 61 characters", { town: "x".repeat(61), km: 100 }],
		["a blank town", { town: "   ", km: 100 }],
		["a km of 0", { town: "Bremen", km: 0 }],
		["a negative km", { town: "Bremen", km: -5 }],
		["a km that isn't whole", { town: "Bremen", km: 12.5 }],
	])("set-stage refuses %s", async (_, fields) => {
		const { eventId } = await change({
			kind: "create-tour-day",
			date: "2027-07-03",
		});
		const before = await day(eventId);
		expect(
			await refusal(
				change({ kind: "set-stage", eventId: eventId as number, ...fields }),
			),
		).toBe("invalid_stage");
		expect(await day(eventId)).toEqual(before);
	});

	it("set-stage refuses an event that isn't a tour day, and a missing one", async () => {
		const training = await insertEvent("team_training", "2026-09-02");
		expect(
			await refusal(
				change({ kind: "set-stage", eventId: training, town: "Bremen", km: 1 }),
			),
		).toBe("tour_day");
		expect(
			await refusal(
				change({ kind: "set-stage", eventId: 999_999, town: "Bremen", km: 1 }),
			),
		).toBe("event_missing");
	});
});
