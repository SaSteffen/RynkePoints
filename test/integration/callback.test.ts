import { env } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { seasonStartEpoch } from "../../src/config";
import { CONSENT_VERSION, CONSENT_VERSIONS } from "../../src/consent";
import { signValue } from "../../src/crypto/sign";
import { upsertActivity } from "../../src/db/activities";
import { getCurrentConsent } from "../../src/db/consents";
import { getCredentials, getRider } from "../../src/db/riders";
import { escapeHtml } from "../../src/http/html";
import { signingContext } from "../../src/http/session";
import { CATALOGS } from "../../src/i18n/catalogs";
import { handleFetch } from "../../src/index";
import { toActivityRecord } from "../../src/strava/activity";
import {
	approve,
	callback,
	EXTRA_SCOPE,
	SCOPES_ALL,
	SCOPES_SHARED,
	setCookies,
} from "../support/callback";
import {
	makeCtx,
	request,
	resetDb,
	seedRider,
	sessionCookie,
	type TestCtx,
	tableCounts,
} from "../support/ctx";
import { type FakeStrava, installFakeStrava } from "../support/fake-strava";
import {
	ATHLETE_A,
	ATHLETE_B,
	EXTRA_CLUB,
	makeStravaActivity,
	NOW,
	OTHER_CLUB,
} from "../support/fixtures";

let fake: FakeStrava;
let ctx: TestCtx;

beforeEach(async () => {
	await resetDb();
	fake = installFakeStrava();
	ctx = makeCtx();
});

afterEach(() => fake.restore());

// The import lists from a day before the season start (review L-16).
const LIST_AFTER = seasonStartEpoch(env.SEASON_START_DATE) - 86_400;

async function seedExistingRider(
	options: Parameters<typeof seedRider>[1] = {},
) {
	fake.addAthlete({ id: ATHLETE_A });
	await seedRider(ctx, options);
	await upsertActivity(
		env.DB,
		toActivityRecord(makeStravaActivity(), ATHLETE_A, NOW) ?? fail(),
	);
}

function fail(): never {
	throw new Error("fixture is not a cycling activity");
}

async function expectNoRows() {
	const counts = await tableCounts();
	expect(counts).toMatchObject({
		riders: 0,
		strava_credentials: 0,
		activities: 0,
		consent_records: 0,
		failed_work: 0,
	});
}

function expectNotice(res: Response, id: string) {
	expect(res.status).toBe(303);
	expect(res.headers.get("Location")).toBe(`/notice/${id}`);
}

describe("GET /auth/callback refusals", () => {
	it("sends a missing state to /notice/expired", async () => {
		const res = await callback(ctx, {
			params: { code: "c", scope: SCOPES_ALL },
			cookieState: null,
		});
		expectNotice(res, "expired");
		await expectNoRows();
		expect(fake.calls).toEqual([]);
	});

	it("sends a mismatched state to /notice/expired", async () => {
		const res = await callback(ctx, {
			params: { code: "c", scope: SCOPES_ALL },
			cookieState: "another-state",
		});
		expectNotice(res, "expired");
		await expectNoRows();
	});

	it("sends access_denied to /notice/denied", async () => {
		const res = await callback(ctx, { params: { error: "access_denied" } });
		expectNotice(res, "denied");
		await expectNoRows();
		expect(fake.calls).toEqual([]);
	});

	it.each([
		["activity:read", "read"],
		["read", "activity:read"],
	])(
		"refuses a grant without %s, revoking nothing (041 FR-009)",
		async (_missing, granted) => {
			const res = await approve(ctx, fake, ATHLETE_A, granted);
			expectNotice(res, "denied");
			expect(fake.revocations).toEqual([]);
			await expectNoRows();
		},
	);

	it("deletes an existing rider who signs in without activity:read", async () => {
		await seedExistingRider();
		const res = await approve(ctx, fake, ATHLETE_A, "read", {
			...(await sessionCookie(ctx, ATHLETE_A)),
		});
		expectNotice(res, "denied-deleted");
		expect(fake.revocations).toEqual([]);
		await expectNoRows();
		expect(setCookies(res).rp_session).toMatch(/^rp_session=; .*Max-Age=0/);
	});

	it("leaves an existing rider untouched on access_denied", async () => {
		await seedExistingRider();
		const before = await tableCounts();
		const res = await callback(ctx, { params: { error: "access_denied" } });
		expectNotice(res, "denied");
		expect(await tableCounts()).toEqual(before);
		expect(fake.revocations).toEqual([]);
	});
});

describe("GET /auth/callback token exchange", () => {
	it("sends a 403 to /notice/team-full", async () => {
		fake.failNext("token", { status: 403 });
		const res = await approve(ctx, fake, ATHLETE_A);
		expectNotice(res, "team-full");
		await expectNoRows();
	});

	it("sends a 500 to /notice/failed", async () => {
		fake.failNext("token", { status: 500 });
		const res = await approve(ctx, fake, ATHLETE_A);
		expectNotice(res, "failed");
		await expectNoRows();
	});

	it("sends an unknown code to /notice/failed", async () => {
		const res = await callback(ctx, {
			params: { code: "never-issued", scope: SCOPES_ALL },
		});
		expectNotice(res, "failed");
		await expectNoRows();
	});
});

describe("GET /auth/callback club check", () => {
	it("refuses a non-member, revoking nothing (041 FR-009)", async () => {
		fake.addAthlete({ id: ATHLETE_A, clubs: [OTHER_CLUB.id] });
		const res = await approve(ctx, fake, ATHLETE_A);
		expectNotice(res, "not-member");
		expect(fake.revocations).toEqual([]);
		await expectNoRows();
	});

	it("lets in a member of a further club", async () => {
		fake.addAthlete({ id: ATHLETE_A, clubs: [EXTRA_CLUB.id] });
		await approve(ctx, fake, ATHLETE_A);
		expect(fake.revocations).toHaveLength(0);
		expect(await getRider(env.DB, ATHLETE_A)).not.toBeNull();
	});

	it("turns a new rider away when Strava is busy, revoking nothing", async () => {
		fake.failNext("clubs", { status: 503 });
		const res = await approve(ctx, fake, ATHLETE_A);
		expectNotice(res, "strava-busy");
		expect(fake.revocations).toEqual([]);
		await expectNoRows();
	});

	// Feature 024 US2: a backlog's background work never turns a sign-in away.
	it("lets a new member in when background work used its share", async () => {
		await env.DB.prepare(
			"UPDATE strava_rate_limit SET observed_at = ?, read_15m = 85, all_15m = 85 WHERE id = 1",
		)
			.bind(NOW)
			.run();
		const res = await approve(ctx, fake, ATHLETE_A);
		expect(res.status).toBe(302);
		expect(res.headers.get("Location")).not.toMatch(/\/notice\//);
		expect(await getRider(env.DB, ATHLETE_A)).not.toBeNull();
	});

	it("shows strava-busy without a token call once the reserve is used up", async () => {
		await env.DB.prepare(
			"UPDATE strava_rate_limit SET observed_at = ?, read_15m = 90, all_15m = 90 WHERE id = 1",
		)
			.bind(NOW)
			.run();
		const res = await approve(ctx, fake, ATHLETE_A);
		expectNotice(res, "strava-busy");
		expect(fake.callsTo("token")).toHaveLength(0);
		await expectNoRows();
	});

	it("deletes an existing rider who left the club", async () => {
		await seedExistingRider();
		const athlete = fake.athletes.get(ATHLETE_A);
		if (athlete) athlete.clubs = [OTHER_CLUB.id];
		const res = await approve(ctx, fake, ATHLETE_A);
		expectNotice(res, "not-member-deleted");
		expect(fake.revocations).toEqual([]);
		await expectNoRows();
		expect(setCookies(res).rp_session).toMatch(/Max-Age=0/);
	});

	it("signs an existing rider in when the club check is inconclusive", async () => {
		await seedExistingRider();
		fake.failNext("clubs", { status: 503 });
		const res = await approve(ctx, fake, ATHLETE_A);
		expect(res.status).toBe(302);
		expect(res.headers.get("Location")).toBe("/me");
		expect(fake.revocations).toEqual([]);
		expect(await tableCounts()).toMatchObject({ riders: 1, activities: 1 });
		// The credentials now hold the token issued by this sign-in.
		expect((await getCredentials(env, ATHLETE_A))?.accessToken).toBe(
			fake.athletes.get(ATHLETE_A)?.accessToken,
		);
	});
});

describe("GET /auth/callback success", () => {
	it("returns the rider to the section in the state cookie (011 R9)", async () => {
		const res = await approve(
			ctx,
			fake,
			ATHLETE_A,
			SCOPES_ALL,
			{},
			{
				next: "/team",
			},
		);
		expect(res.status).toBe(302);
		expect(res.headers.get("Location")).toBe("/team");
		expect(setCookies(res).rp_session).toMatch(
			new RegExp(`^rp_session=${ATHLETE_A}:${ctx.now()}\\.`),
		);
	});

	it("finishes a sign-in started before 011 with a two-part cookie (R9)", async () => {
		const value = await signValue(
			`synthetic-state-old:${CONSENT_VERSION}`,
			ctx.now() + 600,
			ctx.env.SESSION_SIGNING_KEY,
			signingContext(ctx.env, "rp_oauth_state"),
		);
		fake.addAthlete({ id: ATHLETE_A });
		fake.codes.set("synthetic-code-old", ATHLETE_A);
		const res = await callback(ctx, {
			params: {
				code: "synthetic-code-old",
				scope: SCOPES_ALL,
				state: "synthetic-state-old",
			},
			cookieState: null,
			cookies: { rp_oauth_state: value },
		});
		expect(res.status).toBe(302);
		// A new rider has no ride yet, so home is their own page.
		expect(res.headers.get("Location")).toBe("/me");
	});

	it("sends a new rider home to /me before any ride is imported", async () => {
		const res = await approve(
			ctx,
			fake,
			ATHLETE_A,
			SCOPES_ALL,
			{},
			{ next: "/" },
		);
		expect(res.headers.get("Location")).toBe("/me");
	});

	it("sends a rider with an imported ride home to /team (#73)", async () => {
		await seedExistingRider();
		const res = await approve(
			ctx,
			fake,
			ATHLETE_A,
			SCOPES_ALL,
			{},
			{ next: "/" },
		);
		expect(res.headers.get("Location")).toBe("/team");
	});

	it("keeps refusals on their notice whatever next says", async () => {
		const res = await callback(ctx, {
			params: { error: "access_denied" },
			next: "/team",
		});
		expectNotice(res, "denied");
	});

	it("connects a new member with both scopes and starts the import (015 FR-005)", async () => {
		const res = await approve(ctx, fake, ATHLETE_A, SCOPES_ALL);
		expect(res.status).toBe(302);
		expect(res.headers.get("Location")).toBe("/me");
		expect(setCookies(res).rp_session).toMatch(
			new RegExp(`^rp_session=${ATHLETE_A}:${ctx.now()}\\.`),
		);

		const rider = await getRider(env.DB, ATHLETE_A);
		expect(rider).toMatchObject({
			firstName: "Testrider A",
			status: "connected",
			scopeReadAll: true,
			scopes: SCOPES_ALL,
			importStatus: "pending",
			reconnectRequestedAt: null,
			connectedAt: NOW,
		});

		const creds = await env.DB.prepare(
			"SELECT *, CAST(athlete_id AS TEXT) AS athlete_id FROM strava_credentials WHERE athlete_id = ?",
		)
			.bind(ATHLETE_A)
			.first<Record<string, string>>();
		const athlete = fake.athletes.get(ATHLETE_A);
		expect(creds?.access_token_enc).toMatch(/^v1:/);
		expect(creds?.refresh_token_enc).toMatch(/^v1:/);
		expect(JSON.stringify(creds)).not.toContain(athlete?.accessToken);
		expect(JSON.stringify(creds)).not.toContain(athlete?.refreshToken);

		expect(ctx.queue.sent).toEqual([
			{
				body: {
					kind: "import-page",
					athleteId: ATHLETE_A,
					page: 1,
					after: LIST_AFTER,
					startedAt: NOW,
				},
				delaySeconds: undefined,
			},
		]);
	});

	it("clears the OAuth state cookie", async () => {
		const res = await approve(ctx, fake, ATHLETE_A);
		expect(setCookies(res).rp_oauth_state).toMatch(/Max-Age=0/);
	});

	it("connects a new member who unticked private activities", async () => {
		await approve(ctx, fake, ATHLETE_A, SCOPES_SHARED);
		expect(await getRider(env.DB, ATHLETE_A)).toMatchObject({
			scopeReadAll: false,
			scopes: SCOPES_SHARED,
		});
	});

	it("updates a reconnecting rider in place", async () => {
		await seedExistingRider({ scopeReadAll: false, scopes: "read" });
		const later = makeCtx({ now: NOW + 3600 });
		ctx = later;
		const res = await approve(later, fake, ATHLETE_A, SCOPES_SHARED);
		expect(res.status).toBe(302);
		expect(await tableCounts()).toMatchObject({ riders: 1, activities: 1 });
		expect(await getRider(env.DB, ATHLETE_A)).toMatchObject({
			scopes: SCOPES_SHARED,
			scopesUpdatedAt: NOW + 3600,
			connectedAt: NOW,
			membershipCheckedAt: NOW + 3600,
		});
		// Other devices stay signed in: the epoch is kept (issue #314).
		expect(setCookies(res).rp_session).toMatch(
			new RegExp(`^rp_session=${ATHLETE_A}:0\\.`),
		);
	});

	it("reconnects a needs_reconnect rider and re-imports", async () => {
		await seedExistingRider({
			status: "needs_reconnect",
			reconnectRequestedAt: NOW - 3600,
			importStatus: "done",
		});
		const res = await approve(ctx, fake, ATHLETE_A, SCOPES_ALL);
		expect(res.status).toBe(302);
		expect(await getRider(env.DB, ATHLETE_A)).toMatchObject({
			status: "connected",
			reconnectRequestedAt: null,
			importStatus: "pending",
		});
		expect(ctx.queue.sent.map((m) => m.body)).toEqual([
			{
				kind: "import-page",
				athleteId: ATHLETE_A,
				page: 1,
				after: LIST_AFTER,
				startedAt: NOW,
			},
		]);
	});
});

describe("GET /auth/callback consent", () => {
	async function consentRows() {
		const { results } = await env.DB.prepare(
			"SELECT CAST(athlete_id AS TEXT) AS athlete_id, version, accepted_at FROM consent_records",
		).all();
		return results;
	}

	it("stores the consent of a new member", async () => {
		await approve(ctx, fake, ATHLETE_A, SCOPES_ALL);
		expect(await consentRows()).toEqual([
			{ athlete_id: ATHLETE_A, version: CONSENT_VERSION, accepted_at: NOW },
		]);
	});

	it("records revision 3.1 for a returning rider renewing through Strava", async () => {
		await seedExistingRider({ consentVersion: 2 });
		await approve(ctx, fake, ATHLETE_A, SCOPES_ALL, {}, { consentVersion: 3 });
		const { results } = await env.DB.prepare(
			"SELECT version, revision FROM consent_records ORDER BY version",
		).all();
		expect(results).toEqual([
			{ version: 2, revision: 0 },
			{ version: 3, revision: 1 },
		]);
	});

	it("records revision 3.1 for a new member", async () => {
		const res = await approve(ctx, fake, ATHLETE_A, SCOPES_ALL);
		expect(res.headers.get("Location")).toBe("/me");
		expect(await getCurrentConsent(env.DB, ATHLETE_A)).toEqual({
			version: CONSENT_VERSION,
			// Ride stats ranking: new acceptances record revision 3.1.
			revision: 1,
			acceptedAt: NOW,
		});
	});

	it.each([0, 99])(
		"refuses a new athlete with consent version %i, revoking nothing",
		async (consentVersion) => {
			const res = await approve(
				ctx,
				fake,
				ATHLETE_A,
				SCOPES_ALL,
				{},
				{
					consentVersion,
				},
			);
			expectNotice(res, "consent-required");
			expect(setCookies(res).rp_oauth_state).toMatch(/Max-Age=0/);
			expect(fake.revocations).toEqual([]);
			await expectNoRows();
		},
	);

	it("checks the scopes before the consent", async () => {
		const res = await approve(
			ctx,
			fake,
			ATHLETE_A,
			"read",
			{},
			{
				consentVersion: 0,
			},
		);
		expectNotice(res, "denied");
		await expectNoRows();
	});

	it("checks the consent before the club", async () => {
		fake.addAthlete({ id: ATHLETE_A, clubs: [OTHER_CLUB.id] });
		const res = await approve(
			ctx,
			fake,
			ATHLETE_A,
			SCOPES_ALL,
			{},
			{
				consentVersion: 0,
			},
		);
		expectNotice(res, "consent-required");
		expect(fake.callsTo("clubs")).toEqual([]);
		await expectNoRows();
	});

	it("signs in an existing rider who came without a new agreement", async () => {
		await seedExistingRider({ consentVersion: null });
		const res = await approve(
			ctx,
			fake,
			ATHLETE_A,
			SCOPES_ALL,
			{},
			{
				consentVersion: 0,
			},
		);
		expect(res.status).toBe(302);
		expect(res.headers.get("Location")).toBe("/me");
		expect(await consentRows()).toEqual([]);
	});

	it("records the consent of an existing rider without one", async () => {
		await seedExistingRider({ consentVersion: null });
		await approve(ctx, fake, ATHLETE_A);
		expect(await consentRows()).toEqual([
			{ athlete_id: ATHLETE_A, version: CONSENT_VERSION, accepted_at: NOW },
		]);
	});

	it("keeps an existing rider's first acceptance", async () => {
		await seedExistingRider({ consentVersion: CONSENT_VERSION });
		ctx = makeCtx({ now: NOW + 3600 });
		await approve(ctx, fake, ATHLETE_A);
		expect(await consentRows()).toEqual([
			{ athlete_id: ATHLETE_A, version: CONSENT_VERSION, accepted_at: NOW },
		]);
	});
});

describe("GET /auth/callback for a new version that needs a scope (004 US4 scenario 4)", () => {
	beforeEach(() => {
		ctx = makeCtx({
			consentVersions: [
				CONSENT_VERSIONS[0],
				{
					version: 2,
					published: "2026-11-01",
					requiredScopes: ["read", "activity:read", EXTRA_SCOPE],
					changes: ["consent.short.read"],
					revisions: [],
				},
			],
		});
	});

	async function versions() {
		const { results } = await env.DB.prepare(
			"SELECT version FROM consent_records WHERE athlete_id = ? ORDER BY version",
		)
			.bind(ATHLETE_A)
			.all<{ version: number }>();
		return results.map((row) => row.version);
	}

	it("records version 2 and the new scopes of a rider who grants them", async () => {
		await seedExistingRider({ consentVersion: 1 });
		const withExtra = `${SCOPES_ALL},${EXTRA_SCOPE}`;
		const res = await approve(
			ctx,
			fake,
			ATHLETE_A,
			withExtra,
			{},
			{
				consentVersion: 2,
			},
		);
		expect(res.headers.get("Location")).toBe("/me");
		expect(await versions()).toEqual([1, 2]);
		const rider = await getRider(env.DB, ATHLETE_A);
		expect(rider?.scopes).toBe(withExtra);
	});

	it("connects a rider who leaves the new scope out and keeps the gate", async () => {
		await seedExistingRider({ consentVersion: 1 });
		const res = await approve(
			ctx,
			fake,
			ATHLETE_A,
			SCOPES_ALL,
			{},
			{
				consentVersion: 2,
			},
		);
		expect(res.headers.get("Location")).toBe("/me");
		expect(await versions()).toEqual([1, 2]);
		const me = await handleFetch(
			request("/me", { cookies: await sessionCookie(ctx, ATHLETE_A) }),
			ctx,
		);
		const page = await me.text();
		expect(page).toContain(escapeHtml(CATALOGS.de["me.consent.renew.strava"]));
		expect(page).toContain('<form method="post" action="/connect">');
		expect(page).not.toContain('action="/me/consent"');
		expect(page).not.toContain("Hallo Testrider A!");
	});
});

describe("GET /auth/callback responses", () => {
	it("never answers with an HTML body", async () => {
		const responses = [
			await callback(ctx, { params: { code: "c" }, cookieState: null }),
			await callback(ctx, { params: { error: "access_denied" } }),
			await approve(ctx, fake, ATHLETE_A, "read"),
			await approve(ctx, fake, ATHLETE_A),
		];
		for (const res of responses) {
			expect([302, 303]).toContain(res.status);
			expect(res.headers.get("Content-Type")).toBeNull();
			expect(await res.text()).toBe("");
		}
	});
});

describe("GET /auth/callback for a blocked rider (025 FR-030, R7)", () => {
	const block = (athleteId: string) =>
		env.DB.prepare("INSERT INTO blocked_athletes (athlete_id) VALUES (?)")
			.bind(athleteId)
			.run();

	it("refuses with no club request, no revoke and nothing stored", async () => {
		await block(ATHLETE_A);
		const res = await approve(ctx, fake, ATHLETE_A);
		expectNotice(res, "blocked");
		expect(fake.revocations).toEqual([]);
		expect(fake.callsTo("clubs")).toEqual([]);
		await expectNoRows();
		const { results } = await env.DB.prepare(
			"SELECT CAST(athlete_id AS TEXT) AS athlete_id FROM blocked_athletes",
		).all();
		expect(results).toEqual([{ athlete_id: ATHLETE_A }]);
	});

	it("stays blocked after rejoining the club", async () => {
		await block(ATHLETE_A);
		expectNotice(await approve(ctx, fake, ATHLETE_A), "blocked");
		expectNotice(await approve(ctx, fake, ATHLETE_A), "blocked");
		await expectNoRows();
	});

	it("leaves everyone else's flow unchanged", async () => {
		await block(ATHLETE_B);
		const res = await approve(ctx, fake, ATHLETE_A);
		expect(res.status).toBe(302);
		expect(res.headers.get("Location")).toBe("/me");
		expect(fake.revocations).toEqual([]);
	});
});
