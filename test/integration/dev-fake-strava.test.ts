import { createMessageBatch, env } from "cloudflare:test";
import {
	afterEach,
	beforeEach,
	describe,
	expect,
	it,
	type MockInstance,
	vi,
} from "vitest";
import { answerStrava } from "../../dev/fake-strava/api";
import { encodeAccess } from "../../dev/fake-strava/tokens";
import { forgetAccessKeys } from "../../dev/sandbox-access";
import {
	type DevEnv,
	devFetch,
	devQueue,
	removeStravaInterceptor,
} from "../../dev/worker";
import { BADGES } from "../../src/badges/catalog";
import { CONSENT_VERSION } from "../../src/consent";
import { escapeHtml } from "../../src/http/html";
import { clearSessionCookie } from "../../src/http/session";
import { de } from "../../src/i18n/messages/de";
import { compareIds, parseStravaJson } from "../../src/strava/id";
import { EUROPE_SAMPLES } from "../../teams/europe/samples";
import { SAMPLE_RIDERS } from "../../teams/hamburg/samples";
import {
	type AccessKeys,
	accessKeys,
	accessToken,
	sandboxEnv,
	sandboxRequest,
	serveCerts,
} from "../support/access";
import {
	cookiePair,
	makeCtx,
	resetDb,
	sessionCookie,
	type TestCtx,
	tableCounts,
} from "../support/ctx";
import { NOW } from "../support/fixtures";

// Fake mode end to end (specs/006-local-frontend-dev research R10): the first
// request seeds the sample riders through the app's real connect flow, the
// queue imports and evaluates their rides, and /me shows what the app's rules
// make of them. Nothing reaches the network: test/setup.ts's deny-all fetch
// stays underneath the dev entry's interceptor and fails the test otherwise.

const LOCAL = "http://localhost:8789";
const TINA = "990004";
const ALL_SCOPES = ["read", "activity:read", "activity:read_all"];

let ctx: TestCtx;
/** The day the fake clock pretends, `clock` sets it; null: the tests' today. */
let pretended: string | null = null;
let logs: string[];
let logSpy: MockInstance<typeof console.log>;

function devCtx(): TestCtx {
	const devEnv: DevEnv = { ...env, RYNKE_FAKE_STRAVA: "local-only" };
	return { ...makeCtx(), env: devEnv };
}

function rider(athleteId: string) {
	const found = SAMPLE_RIDERS.find((r) => r.athleteId === athleteId);
	if (!found) throw new Error(`no sample rider ${athleteId}`);
	return found;
}

function get(path: string, cookies: Record<string, string> = {}) {
	const cookie = Object.entries(cookies)
		.map(([k, v]) => `${k}=${v}`)
		.join("; ");
	return devFetch(
		new Request(path.startsWith("http") ? path : `${LOCAL}${path}`, {
			headers: cookie ? { Cookie: cookie } : {},
		}),
		ctx,
	);
}

function post(path: string, form: [string, string][]) {
	return devFetch(
		new Request(`${LOCAL}${path}`, {
			method: "POST",
			headers: {
				Origin: LOCAL,
				"Content-Type": "application/x-www-form-urlencoded",
			},
			body: new URLSearchParams(form).toString(),
		}),
		ctx,
	);
}

/**
 * Runs the queued messages through the dev entry until none are ready.
 * Delayed ones (a 429 defers the import) stay queued, unprocessed.
 */
async function drain() {
	for (let round = 0; round < 50; round++) {
		const ready = ctx.queue.sent.filter((m) => m.delaySeconds === undefined);
		if (ready.length === 0) return;
		const delayed = ctx.queue.sent.filter((m) => m.delaySeconds !== undefined);
		ctx.queue.sent.splice(0, ctx.queue.sent.length, ...delayed);
		const batch = createMessageBatch(
			"rynke-points-work",
			ready.map((m, i) => ({
				id: `m${round}-${i}`,
				timestamp: new Date(NOW * 1000),
				attempts: 1,
				body: m.body,
			})),
		);
		await devQueue(batch, ctx);
	}
	throw new Error("the queue didn't drain in 50 rounds");
}

async function rateLimitRow() {
	return env.DB.prepare("SELECT * FROM strava_rate_limit").first();
}

async function count(sql: string, ...params: unknown[]): Promise<number> {
	return (
		(await env.DB.prepare(sql)
			.bind(...params)
			.first<number>("n")) ?? 0
	);
}

/** The Overview, Rides and the badges, which split the old `/me` (feature 011). */
async function mePage(athleteId: string): Promise<string> {
	// Signed on the pretended day, so the session isn't months old on it.
	const at = pretended;
	const signer =
		at === null
			? ctx
			: { ...ctx, now: () => Date.parse(`${at}T12:00:00Z`) / 1000 };
	const cookies = await sessionCookie(signer, athleteId);
	let page = "";
	for (const path of ["/me", "/me/rides", "/me/badges"]) {
		const res = await get(path, cookies);
		expect(res.status).toBe(200);
		page += await res.text();
	}
	return page;
}

beforeEach(async () => {
	await resetDb();
	pretended = null;
	// No fake tables: the first request seeds.
	await env.DB.batch([
		env.DB.prepare("DROP TABLE IF EXISTS fake_strava_activities"),
		env.DB.prepare("DROP TABLE IF EXISTS fake_strava_seed"),
		env.DB.prepare("DROP TABLE IF EXISTS fake_dev_clock"),
	]);
	logs = [];
	logSpy = vi.spyOn(console, "log").mockImplementation((...args: unknown[]) => {
		logs.push(args.join(" "));
	});
	ctx = devCtx();
});

afterEach(async () => {
	// Background work (a refusal's withdrawal) still talks to the fake.
	await Promise.allSettled(ctx.pending);
	logSpy.mockRestore();
	removeStravaInterceptor();
	// No token, code or secret ever reaches a log line.
	for (const line of logs) {
		expect(line).not.toMatch(/fake-(access|refresh|code)\./);
	}
});

describe("seeding (FR-005, FR-012)", () => {
	// The first seed of the file does all the sample data; it takes well under a
	// second locally but has run past the default 5 s on a slow CI runner.
	it("connects the sample riders and shows Tina TrainingDone's rides", async () => {
		const before = await rateLimitRow();
		const index = await get("/_dev/");
		expect(index.status).toBe(200);
		expect(await index.text()).toContain("Tina TrainingDone");

		expect(
			await count(
				"SELECT COUNT(*) AS n FROM riders WHERE athlete_id = ?",
				TINA,
			),
		).toBe(1);
		expect(
			await count(
				"SELECT COUNT(*) AS n FROM consent_records WHERE athlete_id = ?",
				TINA,
			),
		).toBe(1);
		expect(
			await count(
				"SELECT COUNT(*) AS n FROM fake_strava_activities WHERE athlete_id = ?",
				TINA,
			),
		).toBe(rider(TINA).rides.length);

		await drain();
		const page = await mePage(TINA);
		expect(page).toContain('<figure class="gauge gauge-reached">');
		expect(page).toContain("Dir fehlen noch:");
		expect(page.match(/<li class="ride-card /g)).toHaveLength(20);

		// FR-006, SC-002: fake answers never touch the request budget.
		expect(await rateLimitRow()).toEqual(before);
	}, 30_000);
});

// Each test here seeds every sample rider, which takes close to the default
// 5 s on CI's runners; they timed out there now and then.
describe("seeding again", { timeout: 20_000 }, () => {
	const fakeRides = () =>
		count("SELECT COUNT(*) AS n FROM fake_strava_activities");
	const allRides = SAMPLE_RIDERS.reduce((n, r) => n + r.rides.length, 0);

	it("leaves a database seeded from the current sample data alone", async () => {
		await get("/_dev/");
		await env.DB.prepare("DELETE FROM fake_strava_activities").run();
		await get("/_dev/");
		expect(await fakeRides()).toBe(0);
	});

	it("seeds again when the database holds older sample data", async () => {
		await get("/_dev/");
		// As seeded by older samples: only Tina TrainingDone had rides.
		await env.DB.batch([
			env.DB.prepare(
				"DELETE FROM fake_strava_activities WHERE athlete_id <> ?",
			).bind(TINA),
			env.DB.prepare("UPDATE fake_strava_seed SET fingerprint = 'older'"),
		]);
		await get("/_dev/");
		expect(await fakeRides()).toBe(allRides);
	});
});

describe("another team's samples (026 FR-050)", { timeout: 20_000 }, () => {
	it("seeds the riders of the context's team", async () => {
		// Team Europe isn't in TEAMS yet; only its id matters here.
		const base = devCtx();
		ctx = {
			...base,
			env: { ...base.env, TEAM_ID: "europe" },
			team: { ...base.team, id: "europe" },
		};
		const index = await get("/_dev/");
		expect(index.status).toBe(200);
		const page = await index.text();
		expect(page).toContain(escapeHtml("Tuuli TrainingDone"));
		expect(page).not.toContain("Tina TrainingDone");
		const { results } = await env.DB.prepare(
			"SELECT CAST(athlete_id AS TEXT) AS athlete_id FROM riders ORDER BY riders.athlete_id",
		).all<{ athlete_id: string }>();
		expect(results.map((r) => r.athlete_id)).toEqual(
			EUROPE_SAMPLES.riders
				.filter((r) => r.clubMember || r.guest)
				.map((r) => r.athleteId)
				.sort(compareIds),
		);
		expect(
			await count("SELECT COUNT(*) AS n FROM riders WHERE organiser = 1"),
		).toBe(2);
	});

	it("gives Europe's riders rides in November and December again (040 FR-020)", () => {
		const dates = EUROPE_SAMPLES.riders.flatMap((r) =>
			r.rides.flatMap((ride) =>
				ride.onDate === undefined ? [] : [ride.onDate],
			),
		);
		expect(dates.some((d) => d.startsWith("11-"))).toBe(true);
		expect(dates.some((d) => d.startsWith("12-"))).toBe(true);
		expect(dates).toContain("12-24");
	});
});

describe("connect flow (FR-008)", () => {
	async function startConnect() {
		const res = await post("/connect", [["consent", String(CONSENT_VERSION)]]);
		expect(res.status).toBe(302);
		const location = res.headers.get("Location") ?? "";
		expect(location).toMatch(/^\/_dev\/strava\/oauth\/authorize\?/);
		const query = new URL(location, LOCAL).searchParams;
		expect(query.get("client_id")).toBe(env.STRAVA_CLIENT_ID);
		expect(query.get("redirect_uri")).toBe(`${LOCAL}/auth/callback`);
		const stateCookie = cookiePair(res.headers.get("Set-Cookie") ?? "");
		return { location, query, stateCookie };
	}

	function decide(query: URLSearchParams, extra: [string, string][]) {
		return post("/_dev/strava/oauth/authorize", [
			["redirect_uri", query.get("redirect_uri") ?? ""],
			["state", query.get("state") ?? ""],
			...extra,
		]);
	}

	it("signs in through the stand-in screen", async () => {
		const { location, query, stateCookie } = await startConnect();

		const screen = await get(location);
		expect(screen.status).toBe(200);
		expect(await screen.text()).toContain("Tina TrainingDone");

		const wrongClient = new URL(location, LOCAL);
		wrongClient.searchParams.set("client_id", "424242");
		expect((await get(wrongClient.href)).status).toBe(400);

		const authorized = await decide(query, [
			["athlete", String(TINA)],
			...ALL_SCOPES.map((s): [string, string] => ["scope", s]),
			["action", "authorize"],
		]);
		expect(authorized.status).toBe(302);
		const callback = new URL(authorized.headers.get("Location") ?? "");
		expect(`${callback.origin}${callback.pathname}`).toBe(
			`${LOCAL}/auth/callback`,
		);
		expect(callback.searchParams.get("state")).toBe(query.get("state"));
		expect(callback.searchParams.get("code")).toMatch(/^fake-code\.990004\./);
		expect(callback.searchParams.get("scope")).toBe(ALL_SCOPES.join(","));

		const landed = await get(callback.href, stateCookie);
		expect(landed.status).toBe(302);
		expect(landed.headers.get("Location")).toBe("/me");
		expect(landed.headers.getSetCookie().join("\n")).toMatch(/rp_session=\w/);
	});

	it("cancels like Strava does", async () => {
		const { query } = await startConnect();
		const cancelled = await decide(query, [
			["athlete", String(TINA)],
			["action", "cancel"],
		]);
		expect(cancelled.status).toBe(302);
		const callback = new URL(cancelled.headers.get("Location") ?? "");
		expect(callback.searchParams.get("error")).toBe("access_denied");
		expect(callback.searchParams.get("state")).toBe(query.get("state"));
		expect(callback.searchParams.has("code")).toBe(false);
	});
});

describe("requests the fake has no answer for (FR-010)", () => {
	it("answers 404 and logs them", async () => {
		await get("/health");
		const res = await fetch("https://www.strava.com/api/v3/segments/1");
		expect(res.status).toBe(404);
		expect(logs).toContain("[fake-strava] UNANSWERED GET /api/v3/segments/1");
	});
});

describe("every badge at /_dev/badges (013)", () => {
	it("shows every personal and team badge earned, with its large view", async () => {
		const res = await get("/_dev/badges");
		expect(res.status).toBe(200);
		const page = await res.text();
		expect(page).toContain(
			'<section id="badges-personal" class="badge-group badge-group-personal"',
		);
		expect(page).toContain(
			'<section id="badges-team" class="badge-group badge-group-team"',
		);
		for (const badge of BADGES) {
			expect(page, badge.id).toContain(`<div popover id="badge-${badge.id}"`);
		}
		expect(page).not.toContain('<li class="badge-card badge-card-empty"');
	});
});

// Seeding every sample rider again, as above.
describe("sample riders in every state (US2)", { timeout: 20_000 }, () => {
	const IDA = "990001";
	const NORA = "990002";
	const FIONA = "990003";
	const VERA = "990005";
	const REX = "990006";
	const PAULA = "990007";
	const OLLI = "990008";
	const REMY = "990009";
	const NOAH = "990010";
	const OLGA = "990011";

	async function seeded() {
		expect((await get("/_dev/")).status).toBe(200);
		await drain();
	}

	/** Sets the fake clock, then runs the evaluations it queued. */
	async function clock(field: [string, string]) {
		const res = await post("/_dev/clock", [field]);
		expect(res.status).toBe(303);
		pretended = field[0] === "day" ? field[1] : null;
		await drain();
	}

	async function riderRow(athleteId: string) {
		return env.DB.prepare(
			"SELECT status, import_status, scope_read_all FROM riders WHERE athlete_id = ?",
		)
			.bind(athleteId)
			.first<{
				status: string;
				import_status: string;
				scope_read_all: number;
			}>();
	}

	async function balance(athleteId: string) {
		return env.DB.prepare(
			"SELECT training_rynke, training_without_virtual FROM rynke_balances WHERE athlete_id = ?",
		)
			.bind(athleteId)
			.first<{ training_rynke: number; training_without_virtual: number }>();
	}

	/** Connect as `athleteId` through /_dev/ and the stand-in screen. */
	async function connectAs(athleteId: string, scopes: string[]) {
		const started = await post("/_dev/connect", [
			["athleteId", String(athleteId)],
		]);
		expect(started.status).toBe(303);
		const location = new URL(started.headers.get("Location") ?? "", LOCAL);
		expect(location.pathname).toBe("/_dev/strava/oauth/authorize");
		expect(location.searchParams.get("athlete")).toBe(String(athleteId));
		const stateCookie = cookiePair(started.headers.get("Set-Cookie") ?? "");
		const decided = await post("/_dev/strava/oauth/authorize", [
			["redirect_uri", location.searchParams.get("redirect_uri") ?? ""],
			["state", location.searchParams.get("state") ?? ""],
			["athlete", String(athleteId)],
			...scopes.map((s): [string, string] => ["scope", s]),
			["action", "authorize"],
		]);
		return get(decided.headers.get("Location") ?? "", stateCookie);
	}

	it("stores every club member and the guest, nobody else", async () => {
		await seeded();
		const { results } = await env.DB.prepare(
			"SELECT CAST(athlete_id AS TEXT) AS athlete_id FROM riders ORDER BY riders.athlete_id",
		).all<{ athlete_id: string }>();
		expect(results.map((r) => r.athlete_id)).toEqual(
			SAMPLE_RIDERS.filter((r) => r.athleteId !== NOAH)
				.map((r) => r.athleteId)
				.sort(compareIds),
		);
	});

	it("has a team of about 40, some not agreed to daily figures (029 FR-032)", async () => {
		await seeded();
		const listed = await count(
			"SELECT COUNT(*) AS n FROM riders WHERE status = 'connected'",
		);
		expect(listed).toBeGreaterThanOrEqual(35);
		expect(SAMPLE_RIDERS.length).toBeGreaterThanOrEqual(40);
		const held = await count(
			"SELECT COUNT(*) AS n FROM riders r WHERE NOT EXISTS (SELECT 1 FROM consent_records c WHERE c.athlete_id = r.athlete_id AND c.version >= 3) AND EXISTS (SELECT 1 FROM consent_records c WHERE c.athlete_id = r.athlete_id AND c.version = 2)",
		);
		expect(held).toBeGreaterThanOrEqual(3);
		// The edge cases are still there.
		expect(
			await count("SELECT COUNT(*) AS n FROM riders WHERE athlete_id = 990001"),
		).toBe(1);
		const virtual = await count(
			"SELECT COUNT(*) AS n FROM ride_results WHERE is_virtual = 1 AND athlete_id >= 990020",
		);
		expect(virtual).toBeGreaterThan(50);
	});

	it("flags only Alex Admin as an administrator, and seeds synthetic usage (025 R12)", async () => {
		await seeded();
		const { results } = await env.DB.prepare(
			"SELECT first_name, organiser FROM riders WHERE administrator = 1",
		).all();
		expect(results).toEqual([{ first_name: "Alex Admin", organiser: 0 }]);
		const { results: levels } = await env.DB.prepare(
			`SELECT allowance, used * 100 / limit_value AS percent FROM usage_daily
			WHERE allowance LIKE 'cf%' ORDER BY day DESC, allowance LIMIT 5`,
		).all<{ allowance: string; percent: number }>();
		const percents = levels.map((row) => row.percent);
		expect(percents.some((p) => p >= 95)).toBe(true);
		expect(percents.some((p) => p >= 80 && p < 95)).toBe(true);
		expect(percents.some((p) => p < 80)).toBe(true);
	});

	it("flags Tina TrainingDone and Olga Organiser as the organisers (004 research R10)", async () => {
		await seeded();
		const { results } = await env.DB.prepare(
			"SELECT CAST(athlete_id AS TEXT) AS athlete_id FROM riders WHERE organiser = 1 ORDER BY riders.athlete_id",
		).all<{ athlete_id: string }>();
		expect(results.map((r) => r.athlete_id)).toEqual([TINA, OLGA]);
		const res = await get("/organiser", await sessionCookie(ctx, OLGA));
		expect(res.status).toBe(200);
	});

	it("keeps Ida Importing's import waiting", async () => {
		await seeded();
		expect((await riderRow(IDA))?.import_status).toBe("pending");
		// Her first page backs off in the Strava work table (feature 024 R3).
		const row = await env.DB.prepare(
			"SELECT kind, not_before FROM strava_work WHERE athlete_id = ?",
		)
			.bind(IDA)
			.first<{ kind: string; not_before: number }>();
		expect(row?.kind).toBe("import-page");
		expect(row?.not_before).toBeGreaterThan(ctx.now());
	});

	it("makes Remy Reconnect reconnect", async () => {
		await seeded();
		expect((await riderRow(REMY))?.status).toBe("needs_reconnect");
	});

	it("shows Nora NoRides without rides", async () => {
		await seeded();
		const page = await mePage(NORA);
		expect(page).toContain("Noch keine Fahrten in dieser Saison.");
		expect(page).not.toContain('class="waiting"');
	});

	it("shows Ida Importing the waiting state (015 US1)", async () => {
		await seeded();
		const page = await mePage(IDA);
		expect(page).toContain('<section class="waiting" role="status"');
		expect(page).not.toContain('<section id="rides">');
	});

	it("leaves Fiona FarAway far from both targets", async () => {
		await seeded();
		expect((await balance(FIONA))?.training_rynke).toBeLessThan(50);
	});

	// Feature 021: pretending a day before, in and after the tour, which lies
	// after the tests' today (6 October 2026); Fiona rides every tour day.
	it("gives each rider their own tour days, up to a pretended day (021)", async () => {
		await seeded();
		const tourBadge = async (athleteId: string, day: number) =>
			(await mePage(athleteId)).includes(
				`<div popover id="badge-tour-de-paris-${day}"`,
			);

		await clock(["day", "2027-07-01"]);
		expect(await (await get("/_dev/")).text()).toContain(
			"The app pretends today is 2027-07-01.",
		);
		expect(await tourBadge(FIONA, 1)).toBe(false);

		await clock(["day", "2027-07-05"]);
		expect(await tourBadge(FIONA, 3)).toBe(true);
		expect(await tourBadge(FIONA, 4)).toBe(false);

		await clock(["day", "2027-07-20"]);
		expect(await tourBadge(FIONA, 8)).toBe(true);
		// Olga rode the first two days, Vera the first five: only those.
		expect(await tourBadge(OLGA, 2)).toBe(true);
		expect(await tourBadge(OLGA, 3)).toBe(false);
		expect(await tourBadge(VERA, 5)).toBe(true);
		expect(await tourBadge(VERA, 6)).toBe(false);
	});

	it("sends /_dev to /_dev/", async () => {
		const res = await get("/_dev");
		expect(res.status).toBe(308);
		expect(res.headers.get("Location")).toBe("/_dev/");
	});

	it("refuses a clock day that isn't a date", async () => {
		const res = await post("/_dev/clock", [["day", "July"]]);
		expect(res.status).toBe(400);
	});

	it("gets Vera Virtual to the target only with virtual rides", async () => {
		await seeded();
		const row = await balance(VERA);
		expect(row?.training_rynke).toBeGreaterThanOrEqual(250);
		expect(row?.training_without_virtual).toBeLessThan(167);
		const page = await mePage(VERA);
		expect(page).toContain('<figure class="gauge gauge-reached">');
		expect(page).toContain("Trainingsrynke draußen");
	});

	it("gives Rex Rejected a ride for every reason not to count", async () => {
		await seeded();
		const { results } = await env.DB.prepare(
			"SELECT reasons FROM ride_results WHERE athlete_id = ? AND counts = 0",
		)
			.bind(REX)
			.all<{ reasons: string }>();
		const reasons = new Set(results.flatMap((r) => JSON.parse(r.reasons)));
		for (const reason of [
			"too_slow",
			"too_fast",
			"pause",
			"climbing_rate",
			"manual",
			"flagged",
			"excluded_sport_type",
			"overlap",
		]) {
			expect(reasons).toContain(reason);
		}
		// Each ride breaks only its own rule.
		for (const r of results) expect(JSON.parse(r.reasons)).toHaveLength(1);
		// Runs never reach the rides (src/strava/activity.ts), only `runs`.
		expect(
			await count(
				"SELECT COUNT(*) AS n FROM activities WHERE athlete_id = ? AND sport_type = 'Run'",
				REX,
			),
		).toBe(0);
		expect(rider(REX).rides.some((r) => r.sportType === "Run")).toBe(true);
	});

	it("gives Paula Paging more rides than one page", async () => {
		await seeded();
		expect(
			await count(
				"SELECT COUNT(*) AS n FROM activities WHERE athlete_id = ?",
				PAULA,
			),
		).toBe(45);
		// The list opens with the newest 20; the rest load on scrolling (018).
		expect((await mePage(PAULA)).match(/<li class="ride-card /g)).toHaveLength(
			20,
		);
	});

	it("enters Paula Paging's team events, one that doesn't count", async () => {
		await seeded();
		const list = (await mePage(PAULA)).split('class="rynke-events">')[1] ?? "";
		const items = list.slice(0, list.indexOf("</ul>"));
		expect(items.match(/<li/g)).toHaveLength(4);
		expect(items.match(/event-not-counting/g)).toHaveLength(1);
		expect(items).toContain("Sample cornering");
	});

	it("gives Bea Badges earlier and later badges in a category and a full one (013)", async () => {
		await seeded();
		const { results } = await env.DB.prepare(
			"SELECT badge_id FROM rider_badges WHERE athlete_id = ? ORDER BY badge_id",
		)
			.bind(990012)
			.all<{ badge_id: string }>();
		expect(results.map((r) => r.badge_id)).toEqual(
			expect.arrayContaining([
				"distance-100",
				"distance-500",
				"elevation-1000",
				"elevation-5000",
				"technique-1",
				"technique-2",
				"team-events-1",
			]),
		);
		const page = await mePage("990012");
		expect(page).toContain('<section class="badges"');
		expect(page).toContain('data-category="technique"');
		const personal = (await mePage("990002")).match(
			/<section id="badges-personal" class="badge-group badge-group-personal"[\s\S]*?<\/section>/,
		)?.[0];
		expect(personal).not.toContain('<li class="badge-card" ');
	});

	it("shows Nick NearlyThere just short and Carla Complete done (013)", async () => {
		await seeded();
		const badgesOf = async (athleteId: string) => {
			const { results } = await env.DB.prepare(
				"SELECT badge_id FROM rider_badges WHERE athlete_id = ?",
			)
				.bind(athleteId)
				.all<{ badge_id: string }>();
			return results.map((r) => r.badge_id).sort();
		};
		expect(await badgesOf("990013")).toEqual(["training-rynke-1"]);
		const nick = await mePage("990013");
		expect(nick).toContain("Noch 1 km");
		expect(nick).toContain("Noch 10 m");

		// Every badge of the riding and team-event categories; of part C's
		// only ride length up to her 200 km rides.
		const complete = BADGES.filter(
			(b) =>
				[
					"distance",
					"elevation",
					"team_events",
					"technique",
					"training_rynke",
				].includes(b.category) ||
				(b.category === "ride_length" && b.threshold <= 200),
		).map((b) => b.id);
		// A 200 km ride every day with 1,000 m: three stage days in a row, and
		// September's climbing past 8,848 m (part F).
		complete.push("surprise-stage-rider", "surprise-everesting");
		expect(await badgesOf("990014")).toEqual(complete.sort());
		const carla = await mePage("990014");
		const personal =
			carla.match(
				/<section id="badges-personal" class="badge-group badge-group-personal"[\s\S]*?<\/section>/,
			)?.[0] ?? "";
		expect(personal.match(/<li class="badge-card"/g)).toHaveLength(7);
		// Running twice, virtual, swimming twice, the four winter months and
		// the tour, which Carla doesn't ride.
		expect(
			personal.match(/<li class="badge-card badge-card-empty"/g),
		).toHaveLength(10);
	});

	it("counts only Rudi Runner's outdoor runs (013 US3)", async () => {
		await seeded();
		const { results } = await env.DB.prepare(
			"SELECT distance_m FROM runs WHERE athlete_id = ? ORDER BY distance_m",
		)
			.bind(990015)
			.all<{ distance_m: number }>();
		expect(results.map((r) => r.distance_m)).toEqual([4600, 7800]);
		expect(
			await count(
				"SELECT COUNT(*) AS n FROM rider_badges WHERE athlete_id = ? AND badge_id IN ('run-length-5', 'running-10')",
				990015,
			),
		).toBe(2);
		const page = await mePage("990015");
		expect(page).toContain('data-category="run_length"');
		expect(page).toContain("Ab 10\u00a0km");
	});

	it("gives Wanda Winter the part C badges (013 US5)", async () => {
		await seeded();
		// 5 January: November, December and the turn of the year are behind
		// her, her January and February rides still to come.
		await clock(["day", "2027-01-05"]);
		const { results } = await env.DB.prepare(
			"SELECT badge_id FROM rider_badges WHERE athlete_id = ? ORDER BY badge_id",
		)
			.bind(990016)
			.all<{ badge_id: string }>();
		const ids = results.map((r) => r.badge_id);
		expect(ids).toEqual(
			expect.arrayContaining([
				"ride-length-50",
				"ride-length-100",
				"virtual-rides-50",
				"winter-november-1",
				"winter-december-1",
				"winter-january-1",
				"swim-length-500",
				"swim-length-1000",
				"surprise-christmas-eve",
				"surprise-new-year",
				"surprise-night-owl",
				"surprise-early-bird",
				"surprise-rest-day",
			]),
		);
		expect(ids).not.toContain("surprise-christmas");
		// Her February rides lie after the pretended day: nothing for them yet.
		for (const id of ["winter-february-1", "winter-february-5"]) {
			expect(ids).not.toContain(id);
		}
		expect(ids).not.toContain("swim-length-1900");
		expect(
			await count(
				"SELECT COUNT(*) AS n FROM swims WHERE athlete_id = ?",
				990016,
			),
		).toBe(2);
		const page = await mePage("990016");
		expect(page).toContain('data-category="winter_february"');
		// February counts nothing before its days; November and December are
		// over, so their cards show no bar.
		expect(page).toContain("Noch 1\u00a0Tag");
	});

	it("gives Fritz Festtag the part F surprises whose days have passed (013 US8)", async () => {
		await seeded();
		// After Easter and May, before the summer solstice.
		await clock(["day", "2027-06-01"]);
		const { results } = await env.DB.prepare(
			"SELECT badge_id, earned_on FROM rider_badges WHERE athlete_id = ? AND badge_id LIKE 'surprise-%' ORDER BY badge_id",
		)
			.bind(990017)
			.all<{ badge_id: string; earned_on: string }>();
		const earned = new Map(results.map((r) => [r.badge_id, r.earned_on]));
		// In the 2026/27 season Easter Monday is 29 March 2027.
		expect(earned.get("surprise-easter")).toBe("2027-03-29");
		expect(earned.get("surprise-pi-day")).toBe("2027-03-14");
		expect(earned.get("surprise-everesting")).toBe("2027-05-09");
		for (const id of [
			"surprise-stage-rider",
			"surprise-triathlon",
			"surprise-festive-500",
		]) {
			expect(earned.has(id)).toBe(true);
		}
		// The December solstice alone earns it; the summer one is still to come.
		expect(earned.get("surprise-solstice")).toBe("2026-12-21");
		const page = await mePage("990017");
		expect(page).toContain(escapeHtml(de["badges.surprise.easter.for"]));
		expect(page).toContain(escapeHtml(de["badges.surprise.solstice.for"]));
	});

	it("shows every sample rider the team's badges and progress (013 US4)", async () => {
		await seeded();
		for (const athleteId of ["990002", "990012"]) {
			const res = await get("/me/badges", await sessionCookie(ctx, athleteId));
			expect(res.status).toBe(200);
			const page = await res.text();
			expect(page).toContain(
				'<section id="badges-team" class="badge-group badge-group-team"',
			);
			expect(page).toContain('popovertarget="badge-big-training-5"');
			expect(page).toContain('popovertarget="badge-attendances-25"');
		}
	});

	it("enters the shared team events, recorded by Tina TrainingDone (014)", async () => {
		await seeded();
		const { results } = await env.DB.prepare(
			`SELECT e.name, CAST(e.changed_by AS TEXT) AS changed_by, COUNT(a.athlete_id) AS riders
			FROM team_events e JOIN attendances a ON a.event_id = e.event_id
			WHERE e.name IN ('Sample team ride', 'Sample training weekend')
			GROUP BY e.event_id ORDER BY e.name`,
		).all<{ name: string; changed_by: number; riders: number }>();
		expect(results).toEqual([
			{ name: "Sample team ride", changed_by: TINA, riders: 4 },
			{ name: "Sample training weekend", changed_by: TINA, riders: 2 },
		]);
		const res = await get("/organiser", await sessionCookie(ctx, OLGA));
		expect(await res.text()).toContain("Sample team ride");
	});

	it("hides Olli OptionalDenied's private rides", async () => {
		await seeded();
		expect((await riderRow(OLLI))?.scope_read_all).toBe(0);
		expect(rider(OLLI).rides.some((r) => r.private)).toBe(true);
		expect(
			await count(
				"SELECT COUNT(*) AS n FROM activities WHERE athlete_id = ? AND is_private = 1",
				OLLI,
			),
		).toBe(0);
		expect(
			await count(
				"SELECT COUNT(*) AS n FROM activities WHERE athlete_id = ?",
				OLLI,
			),
		).toBe(rider(OLLI).rides.filter((r) => !r.private).length);
	});

	it("turns Noah NotMember away", async () => {
		await seeded();
		const landed = await connectAs(NOAH, ALL_SCOPES);
		expect(landed.headers.get("Location")).toBe("/notice/not-member");
		expect(await riderRow(NOAH)).toBeNull();
	});

	it("refuses a grant without a required scope, like Strava's real one", async () => {
		await seeded();
		const landed = await connectAs(NOAH, ["read"]);
		expect(landed.headers.get("Location")).toBe("/notice/denied");
	});

	it("resets to the sample data (FR-013)", async () => {
		await seeded();
		const first = await tableCounts();
		const fakeRides = await count(
			"SELECT COUNT(*) AS n FROM fake_strava_activities",
		);

		await env.DB.prepare(
			`DELETE FROM fake_strava_activities WHERE id =
				(SELECT MIN(id) FROM fake_strava_activities WHERE athlete_id = ?)`,
		)
			.bind(TINA)
			.run();
		await env.DB.prepare("DELETE FROM riders WHERE athlete_id = ?")
			.bind(FIONA)
			.run();

		const reset = await post("/_dev/reset", []);
		expect(reset.status).toBe(303);
		expect(reset.headers.get("Location")).toBe("/_dev/");
		expect(reset.headers.get("Set-Cookie")).toBe(clearSessionCookie());
		await drain();
		expect(await tableCounts()).toEqual(first);
		expect(
			await count("SELECT COUNT(*) AS n FROM fake_strava_activities"),
		).toBe(fakeRides);
	});
});

describe("simulated Strava events (US3)", () => {
	const FIONA = "990003";
	const OLLI = "990008";

	async function event(fields: [string, string][]) {
		const res = await post("/_dev/events", fields);
		expect(res.status).toBe(303);
		const location = new URL(res.headers.get("Location") ?? "", LOCAL);
		// Back to the rider's own page (027 FR-051).
		const athleteId = fields.find(([name]) => name === "athleteId")?.[1];
		expect(location.pathname).toBe(`/_dev/riders/${athleteId}`);
		// The flash names the webhook's answer: the body passed its checks.
		expect(location.searchParams.get("flash")).toMatch(/answered 200/);
		await drain();
	}

	async function training(athleteId: string): Promise<number> {
		return count(
			"SELECT training_rynke AS n FROM rynke_balances WHERE athlete_id = ?",
			athleteId,
		);
	}

	async function newestFake(athleteId: string): Promise<string> {
		const id = await env.DB.prepare(
			"SELECT CAST(MAX(id) AS TEXT) AS id FROM fake_strava_activities WHERE athlete_id = ?",
		)
			.bind(athleteId)
			.first<string>("id");
		return id ?? "";
	}

	async function stored(activityId: string): Promise<number> {
		return count(
			"SELECT COUNT(*) AS n FROM activities WHERE strava_activity_id = ?",
			activityId,
		);
	}

	beforeEach(async () => {
		expect((await get("/_dev/")).status).toBe(200);
		await drain();
	});

	it("creates, repeats, updates and deletes a ride", async () => {
		const before = await training(FIONA);
		await event([
			["athleteId", String(FIONA)],
			["action", "create"],
			["date", "2026-10-05"],
			["time", "09:00"],
			["sportType", "Ride"],
			["distanceKm", "120"],
			["elevationM", "600"],
			["movingMin", "240"],
			["elapsedMin", "250"],
		]);
		const id = await newestFake(FIONA);
		expect(await stored(id)).toBe(1);
		const created = await training(FIONA);
		expect(created).toBeGreaterThan(before);

		// US3 scenario 3, Principle II: the same event twice changes nothing.
		const counts = await tableCounts();
		await event([
			["athleteId", String(FIONA)],
			["action", "repeat"],
		]);
		expect(await tableCounts()).toEqual(counts);
		expect(await training(FIONA)).toBe(created);

		await event([
			["athleteId", String(FIONA)],
			["action", "update"],
			["activityId", String(id)],
			["distanceKm", "60"],
		]);
		expect(await training(FIONA)).toBeLessThan(created);

		await event([
			["athleteId", String(FIONA)],
			["action", "delete"],
			["activityId", String(id)],
		]);
		expect(await stored(id)).toBe(0);
		expect(
			await count(
				"SELECT COUNT(*) AS n FROM fake_strava_activities WHERE id = ?",
				id,
			),
		).toBe(0);
	});

	it("reports a rename as a title change (008 research R9)", async () => {
		const id = await newestFake(FIONA);
		const res = await post("/_dev/events", [
			["athleteId", String(FIONA)],
			["action", "update"],
			["activityId", String(id)],
			["name", "Synthetic renamed"],
		]);
		expect(res.status).toBe(303);
		// The webhook turns `updates` into its keys: only the title changed.
		const events = ctx.queue.sent
			.map((m) => m.body)
			.filter((body) => body.kind === "activity-event");
		expect(events).toEqual([
			{
				kind: "activity-event",
				athleteId: FIONA,
				activityId: id,
				aspect: "update",
				changed: ["title"],
				route: "plain",
			},
		]);
		await drain();
		expect(await mePage(FIONA)).toContain(
			'<span class="ride-name">Synthetic renamed</span>',
		);
	});

	// Feature 036 research R11: a crop on Strava sends no event; the ride edit
	// re-check, run by hand, takes it over.
	it("changes a ride without an event, and the re-check takes it over", async () => {
		const id = await count(
			`SELECT a.strava_activity_id AS n FROM activities a
			JOIN ride_results r USING (strava_activity_id)
			WHERE a.athlete_id = ? AND r.counts = 1
			ORDER BY a.start_date DESC LIMIT 1`,
			FIONA,
		);
		const before = await training(FIONA);
		ctx.queue.sent.length = 0;
		const res = await post("/_dev/events", [
			["athleteId", String(FIONA)],
			["action", "update"],
			["silent", "1"],
			["activityId", String(id)],
			["distanceKm", "300"],
		]);
		expect(res.status).toBe(303);
		expect(
			new URL(res.headers.get("Location") ?? "", LOCAL).searchParams.get(
				"flash",
			),
		).toMatch(/without an event/);
		expect(ctx.queue.sent).toEqual([]);
		expect(await training(FIONA)).toBe(before);

		const run = await post("/_dev/recheck", []);
		expect(run.status).toBe(303);
		expect(
			new URL(run.headers.get("Location") ?? "", LOCAL).searchParams.get(
				"flash",
			),
		).toMatch(/Sent \d+ ride re-checks/);
		const checks = ctx.queue.sent.filter(
			(m) => m.body.kind === "recheck-rider",
		);
		expect(checks.length).toBeGreaterThan(0);
		expect(checks.every((m) => m.delaySeconds === undefined)).toBe(true);
		await drain();
		expect(
			await count(
				"SELECT distance_m AS n FROM activities WHERE strava_activity_id = ?",
				id,
			),
		).toBe(300_000);
		// Far too fast now: the verdict and the Rynke followed.
		expect(await training(FIONA)).toBeLessThan(before);
		// Pressed again, it checks again and nothing changes.
		const after = await training(FIONA);
		ctx.queue.sent.length = 0;
		await post("/_dev/recheck", []);
		await drain();
		expect(await training(FIONA)).toBe(after);
	});

	it("lists newest first without `after`, oldest first with it (036 R3)", async () => {
		const { results } = await ctx.env.DB.prepare(
			`SELECT json_extract(body, '$.start_date') AS d FROM fake_strava_activities
			WHERE athlete_id = ? ORDER BY d, id`,
		)
			.bind(FIONA)
			.all<{ d: string }>();
		const dates = results.map((r) => r.d);
		const token = encodeAccess({
			athleteId: FIONA,
			scopes: ALL_SCOPES,
			expiresAt: NOW + 3600,
		});
		const answer = async (query: string) => {
			const res = await answerStrava(
				new Request(
					`https://www.strava.com/api/v3/athlete/activities?${query}`,
					{
						headers: { Authorization: `Bearer ${token}` },
					},
				),
				ctx.env,
				ctx.env.DB,
				NOW,
			);
			return ((await res.json()) as { start_date: string }[]).map(
				(a) => a.start_date,
			);
		};
		expect(dates.length).toBeGreaterThan(2);
		expect(await answer("page=1&per_page=200")).toEqual([...dates].reverse());
		expect(await answer("page=1&per_page=2")).toEqual(
			[...dates].reverse().slice(0, 2),
		);
		expect(await answer("after=0&page=1&per_page=2")).toEqual(
			dates.slice(0, 2),
		);
	});

	it("drops a ride turned private for a rider without activity:read_all", async () => {
		const id =
			(await env.DB.prepare(
				`SELECT CAST(MIN(a.strava_activity_id) AS TEXT) AS id FROM activities a
				WHERE a.athlete_id = ? AND a.is_private = 0`,
			)
				.bind(OLLI)
				.first<string>("id")) ?? "";
		expect(await stored(id)).toBe(1);
		await event([
			["athleteId", String(OLLI)],
			["action", "update"],
			["activityId", String(id)],
			["private", "true"],
		]);
		expect(await stored(id)).toBe(0);
	});

	it("syncs a backlog that comes in about one a minute, with the line (024 US4)", async () => {
		const before = await training(FIONA);
		await event([
			["athleteId", String(FIONA)],
			["action", "backlog"],
			["count", "12"],
		]);
		const cookies = await sessionCookie(ctx, FIONA);
		const line = async () => {
			const res = await get("/me/fetching", cookies);
			return ((await res.json()) as { text: string | null }).text;
		};
		// Every ride's first fetch failed: all twelve wait, backing off.
		expect(await line()).toBe("0 von 12 Aktivitäten geholt");

		// Each wake a little later brings the next one in.
		for (let turn = 1; turn <= 12; turn++) {
			const later = { ...devCtx(), now: () => NOW + 120 * turn };
			const batch = createMessageBatch("rynke-points-work", [
				{
					id: `turn-${turn}`,
					timestamp: new Date(later.now() * 1000),
					attempts: 1,
					body: { kind: "strava-turn" },
				},
			]);
			await devQueue(batch, later);
			if (turn === 1) expect(await line()).toBe("1 von 12 Aktivitäten geholt");
		}
		expect(await line()).toBeNull();
		expect(await training(FIONA)).toBeGreaterThan(before);
	});

	it("deletes everything of a rider who revokes access", async () => {
		await event([
			["athleteId", String(FIONA)],
			["action", "deauthorize"],
		]);
		for (const table of [
			"riders",
			"strava_credentials",
			"activities",
			"consent_records",
			"ride_results",
			"rynke_balances",
		]) {
			expect(
				await count(
					`SELECT COUNT(*) AS n FROM ${table} WHERE athlete_id = ?`,
					FIONA,
				),
			).toBe(0);
		}
	});
});

// The daily cron's work on a button, locally and in a sandbox, which has no
// cron (027 research R9, FR-032, FR-036): never the hourly usage run.
describe("the daily work on demand (027)", () => {
	let access: AccessKeys;

	beforeEach(async () => {
		expect((await get("/_dev/")).status).toBe(200);
		await drain();
		access = await accessKeys();
	});
	afterEach(() => {
		forgetAccessKeys();
	});

	const usageRows = () =>
		count(
			"SELECT (SELECT COUNT(*) FROM usage_daily) + (SELECT COUNT(*) FROM usage_team_daily) + (SELECT COUNT(*) FROM usage_alerts) AS n",
		);

	async function expectDailyWork(res: Response) {
		expect(res.status).toBe(303);
		const location = new URL(res.headers.get("Location") ?? "", LOCAL);
		expect(location.pathname).toBe("/_dev/");
		expect(location.searchParams.get("flash")).toMatch(/daily work/);
		// Guests' clubs are never checked (feature 041 FR-006).
		const connected = await count(
			"SELECT COUNT(*) AS n FROM riders WHERE status = 'connected' AND guest = 0",
		);
		const checks = ctx.queue.sent.filter(
			(m) => (m.body as { kind?: string }).kind === "check-membership",
		);
		expect(checks).toHaveLength(connected);
		expect(await usageRows()).toBe(0);
	}

	it("runs the daily cron's work in local fake mode", async () => {
		await env.DB.batch([
			env.DB.prepare("DELETE FROM usage_daily"),
			env.DB.prepare("DELETE FROM usage_team_daily"),
			env.DB.prepare("DELETE FROM usage_alerts"),
		]);
		ctx.queue.sent.length = 0;
		await expectDailyWork(await post("/_dev/scheduled", []));
	});

	it("runs it in a sandbox too", async () => {
		await env.DB.batch([
			env.DB.prepare("DELETE FROM usage_daily"),
			env.DB.prepare("DELETE FROM usage_team_daily"),
			env.DB.prepare("DELETE FROM usage_alerts"),
		]);
		// The dev entry wraps test/setup.ts's spy; answer the certs there.
		removeStravaInterceptor();
		serveCerts(access);
		ctx = { ...ctx, env: sandboxEnv() };
		ctx.queue.sent.length = 0;
		const res = await devFetch(
			sandboxRequest(await accessToken(access), {
				path: "/_dev/scheduled",
				init: { method: "POST" },
			}),
			ctx,
		);
		await expectDailyWork(res);
	});

	it("is a button on the overview", async () => {
		const page = await (await get("/_dev/")).text();
		expect(page).toContain('<form method="post" action="/_dev/scheduled">');
		expect(page).toContain("Run the daily work");
		// The ride edit re-check's hourly run, on demand too (036 FR-024).
		expect(page).toContain('<form method="post" action="/_dev/recheck">');
	});
});

// One page per sample rider holds the event forms; the overview reads no
// rides (027 research R9a, FR-051).
describe("the overview and a rider's page (027 FR-051)", () => {
	let prepare: MockInstance<D1Database["prepare"]>;

	beforeEach(async () => {
		expect((await get("/_dev/")).status).toBe(200);
		await drain();
		prepare = vi.spyOn(env.DB, "prepare");
	});
	afterEach(() => {
		prepare.mockRestore();
	});

	function ridesQueried() {
		return prepare.mock.calls.filter(([sql]) =>
			sql.includes("fake_strava_activities"),
		);
	}

	it("lists the sample riders with a link to each, reading no rides", async () => {
		const res = await get("/_dev/");
		expect(res.status).toBe(200);
		const page = await res.text();
		expect(ridesQueried()).toEqual([]);
		for (const r of SAMPLE_RIDERS) {
			expect(page).toContain(`href="/_dev/riders/${r.athleteId}"`);
		}
		expect(page).toContain("Connect as");
		expect(page).not.toContain("Send create");
		expect(page).not.toContain('name="activityId"');
	});

	it("shows a rider's forms with only their rides", async () => {
		const res = await get(`/_dev/riders/${TINA}`);
		expect(res.status).toBe(200);
		const page = await res.text();
		expect(ridesQueried()).toHaveLength(1);
		for (const button of [
			"Send create",
			"Send update",
			"Send delete",
			"Send creates",
		]) {
			expect(page).toContain(button);
		}
		const shown = new Set(
			[...page.matchAll(/<option value="(\d+)">/g)].map(([, id]) => id),
		);
		const { results } = await env.DB.prepare(
			"SELECT CAST(id AS TEXT) AS id FROM fake_strava_activities WHERE athlete_id = ?",
		)
			.bind(TINA)
			.all<{ id: string }>();
		expect(shown).toEqual(new Set(results.map((r) => r.id)));
		expect(page).toContain(`value="${TINA}"`);
		expect(page).toContain('href="/_dev/"');
	});

	it("says a sample rider who isn't stored has no events", async () => {
		const noah = SAMPLE_RIDERS.find((r) => !r.clubMember);
		if (!noah) throw new Error("no sample rider outside the club");
		const res = await get(`/_dev/riders/${noah.athleteId}`);
		expect(res.status).toBe(200);
		const page = await res.text();
		expect(page).toContain("not stored");
		expect(page).not.toContain("Send create");
	});

	it.each(["123", "abc", ""])(
		"answers 404 for the rider %j",
		async (athleteId) => {
			expect((await get(`/_dev/riders/${athleteId}`)).status).toBe(404);
		},
	);
});

describe("links to Strava (008 research R9)", () => {
	beforeEach(async () => {
		expect((await get("/_dev/")).status).toBe(200);
		await drain();
	});

	async function fakeRides(athleteId: string) {
		const { results } = await env.DB.prepare(
			"SELECT CAST(id AS TEXT) AS id, json_extract(body, '$.name') AS name FROM fake_strava_activities WHERE athlete_id = ?",
		)
			.bind(athleteId)
			.all<{ id: string; name: string }>();
		return new Map(results.map((r) => [r.id, r.name]));
	}

	it("sends the rider page's links to the stand-in, never to Strava", async () => {
		const page = await mePage(TINA);
		expect(page).not.toContain("https://www.strava.com/activities/");
		const hrefs = [
			...page.matchAll(/<a class="tap strava-activity" href="([^"]*)">/g),
		].map(([, href]) => href ?? "");
		expect(hrefs.length).toBeGreaterThan(0);
		const ids = await fakeRides(TINA);
		for (const href of hrefs) {
			const id = href.match(/^\/_dev\/strava\/activities\/(\d+)$/)?.[1] ?? "";
			expect(ids.has(id)).toBe(true);
		}
	});

	it("sends the organisers' profile links to the sample rider's page, never to Strava", async () => {
		const res = await get(
			"/organiser/riders?group=all",
			await sessionCookie(ctx, TINA),
		);
		expect(res.status).toBe(200);
		const page = await res.text();
		expect(page).not.toContain("https://www.strava.com/athletes/");
		expect(page).toContain(
			`<a class="strava-name" href="/_dev/riders/${TINA}"`,
		);
	});

	it("shows the fake ride on the stand-in page", async () => {
		const [first] = await fakeRides(TINA);
		if (!first) throw new Error("Tina has no fake rides");
		const [id, name] = first;
		const res = await get(`/_dev/strava/activities/${id}`);
		expect(res.status).toBe(200);
		expect(await res.text()).toContain(name);
		expect((await get("/_dev/strava/activities/1")).status).toBe(404);
	});
});

// `pnpm dev` with every team runs them behind the local gateway (feature 026
// release 3): the stand-in screen sends the rider back through the gateway's
// return address, and simulated events go to the gateway's webhook.
describe("behind the local gateway", { timeout: 20_000 }, () => {
	const GATEWAY = "http://localhost:8791";
	const GATEWAY_WEBHOOK = `${GATEWAY}/strava/webhook/fake-gateway-token`;

	beforeEach(() => {
		ctx = {
			...ctx,
			env: {
				...ctx.env,
				STRAVA_RETURN_VIA: GATEWAY,
				RYNKE_FAKE_GATEWAY: GATEWAY_WEBHOOK,
			} as DevEnv,
		};
	});

	async function startConnect() {
		const res = await post("/connect", [["consent", String(CONSENT_VERSION)]]);
		const query = new URL(res.headers.get("Location") ?? "", LOCAL)
			.searchParams;
		return query;
	}

	it("sends the rider back through the gateway, for this team only", async () => {
		const query = await startConnect();
		expect(query.get("redirect_uri")).toBe(`${GATEWAY}/auth/return/hamburg`);
		const authorized = await post("/_dev/strava/oauth/authorize", [
			["redirect_uri", query.get("redirect_uri") ?? ""],
			["state", query.get("state") ?? ""],
			["athlete", String(TINA)],
			["action", "authorize"],
		]);
		expect(authorized.status).toBe(302);
		const back = new URL(authorized.headers.get("Location") ?? "");
		expect(`${back.origin}${back.pathname}`).toBe(
			`${GATEWAY}/auth/return/hamburg`,
		);
		const elsewhere = await post("/_dev/strava/oauth/authorize", [
			["redirect_uri", `${GATEWAY}/auth/return/europe`],
			["state", query.get("state") ?? ""],
			["athlete", String(TINA)],
			["action", "authorize"],
		]);
		expect(elsewhere.status).toBe(400);
	});

	it("posts simulated events to the gateway's webhook", async () => {
		expect((await get("/_dev/")).status).toBe(200);
		await drain();
		// The dev entry wraps test/setup.ts's spy; answer the gateway there.
		removeStravaInterceptor();
		const posted: { url: string; body: string }[] = [];
		vi.mocked(globalThis.fetch).mockImplementation(async (input, init) => {
			const req = new Request(input, init);
			if (req.url !== GATEWAY_WEBHOOK) throw new Error(`unexpected ${req.url}`);
			posted.push({ url: req.url, body: await req.text() });
			return new Response("ok");
		});
		const res = await post("/_dev/events", [
			["action", "create"],
			["athleteId", String(TINA)],
		]);
		const flash = new URL(
			res.headers.get("Location") ?? "",
			LOCAL,
		).searchParams.get("flash");
		expect(flash).toMatch(/answered 200/);
		expect(posted).toHaveLength(1);
		// Numbers with every digit, as Strava sends them (feature 042).
		expect(
			parseStravaJson(posted[0]?.body ?? "{}", ["object_id", "owner_id"]),
		).toMatchObject({
			object_type: "activity",
			aspect_type: "create",
			owner_id: TINA,
		});
		expect(posted[0]?.body).toContain(`"owner_id":${TINA}`);
		// The gateway forwards it back later; the webhook wasn't called in-process.
		expect(
			ctx.queue.sent.filter(
				(m) => (m.body as { kind?: string }).kind === "activity-event",
			),
		).toEqual([]);
	});
});
