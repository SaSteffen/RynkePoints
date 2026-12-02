import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { escapeHtml } from "../../src/http/html";
import { CATALOGS } from "../../src/i18n/catalogs";
import { createI18n } from "../../src/i18n/i18n";
import { handleFetch } from "../../src/index";
import { syncTourDays } from "../../src/work/scheduled";
import { europe } from "../../teams/europe/team";
import {
	makeCtx,
	request,
	resetDb,
	seedRider,
	sessionCookie,
	type TestCtx,
} from "../support/ctx";
import { ATHLETE_A, ATHLETE_B, ATHLETE_C } from "../support/fixtures";
import { riderPage, seedBalance } from "../support/rider-view";
import { attendRaw, insertEvent } from "../support/rynke";

// The tour's days and their stages (feature 051 US5, FR-013–FR-014d, FR-023,
// FR-024, contracts/tour-day-page.md): the daily step makes one Tour de Paris
// day per tour date (3 to 10 July 2027), organisers can't make, move or delete
// one, only an administrator sets a stage's town and km. The clock is
// 2026-10-06 unless a test says. Synthetic riders only.

const { de } = CATALOGS;
const ctx = makeCtx();
// After the tour, when attendance can be recorded.
const later = makeCtx({ now: Date.parse("2027-07-12T10:00:00Z") / 1000 });
const ADMIN = ATHLETE_C;
const ORGANISER = "900004";
const RIDER = ATHLETE_A;
const NO_CONSENT = ATHLETE_B;

interface Day {
	event_id: number;
	event_date: string;
	stage_town: string | null;
	stage_km: number | null;
}

async function tourDays(): Promise<Day[]> {
	const { results } = await env.DB.prepare(
		`SELECT event_id, event_date, stage_town, stage_km FROM team_events
		WHERE kind = 'tour_de_paris' ORDER BY event_date, event_id`,
	).all<Day>();
	return results;
}

async function post(
	path: string,
	form: Record<string, string>,
	athleteId: string | null = ADMIN,
	origin?: string | null,
): Promise<Response> {
	return handleFetch(
		request(path, {
			form,
			origin,
			cookies: athleteId ? await sessionCookie(ctx, athleteId) : undefined,
		}),
		ctx,
	);
}

async function page(path: string, athleteId = ADMIN, c: TestCtx = ctx) {
	const res = await handleFetch(
		request(path, { cookies: await sessionCookie(c, athleteId) }),
		c,
	);
	return { status: res.status, html: await res.text() };
}

/** The plain text of a fragment: tags gone, spaces collapsed. */
const plain = (fragment: string) =>
	fragment
		.replace(/<[^>]*>/g, " ")
		.replace(/&#39;/g, "'")
		.replace(/\s+/g, " ")
		.trim();

beforeEach(async () => {
	await resetDb();
	await seedRider(ctx, {
		athleteId: ADMIN,
		administrator: true,
		organiser: true,
	});
	await seedRider(ctx, { athleteId: ORGANISER, organiser: true });
	await seedRider(ctx, { athleteId: RIDER });
	await seedRider(ctx, { athleteId: NO_CONSENT, consentVersion: null });
});

describe("the daily step", () => {
	it("makes one tour day per tour date, and a second run changes nothing", async () => {
		await syncTourDays(ctx);
		const first = await tourDays();
		expect(first.map((d) => d.event_date)).toEqual([
			"2027-07-03",
			"2027-07-04",
			"2027-07-05",
			"2027-07-06",
			"2027-07-07",
			"2027-07-08",
			"2027-07-09",
			"2027-07-10",
		]);
		await syncTourDays(ctx);
		expect(await tourDays()).toEqual(first);
	});

	it("removes an unrecorded tour day that isn't one, and keeps one with records", async () => {
		await syncTourDays(ctx);
		const stray = await insertEvent("tour_de_paris", "2027-07-20");
		const recorded = await insertEvent("tour_de_paris", "2027-07-21");
		await attendRaw(recorded, [RIDER]);
		const second = await insertEvent("tour_de_paris", "2027-07-04");
		await syncTourDays(ctx);
		const ids = (await tourDays()).map((d) => d.event_id);
		expect(ids).not.toContain(stray);
		expect(ids).not.toContain(second);
		expect(ids).toContain(recorded);
		expect(ids).toHaveLength(9);
	});

	it("makes none for a team without a tour", async () => {
		const noTour = {
			...ctx,
			env: {
				...ctx.env,
				TOUR_START_DATE: "",
				TOUR_END_DATE: "",
				TOUR_START_TOWN: "",
			},
		};
		await syncTourDays(noTour);
		expect(await tourDays()).toEqual([]);
	});

	it("lists the days on the Termine tab with the stage's name", async () => {
		await syncTourDays(ctx);
		const [first, second] = await tourDays();
		await env.DB.batch([
			env.DB.prepare(
				"UPDATE team_events SET stage_town = 'Bremen', stage_km = 120 WHERE event_id = ?",
			).bind(first?.event_id),
		]);
		const { html } = await page("/events", RIDER);
		expect(html).toContain(`id="event-${first?.event_id}"`);
		expect(html.match(/class="event-card card/g)).toHaveLength(8);
		const card = html.match(
			new RegExp(
				`<li class="event-card[^"]*" id="event-${first?.event_id}">[\\s\\S]*?</li>`,
			),
		)?.[0];
		expect(card).toContain("Hamburg – Bremen");
		const other = html.match(
			new RegExp(
				`<li class="event-card[^"]*" id="event-${second?.event_id}">[\\s\\S]*?</li>`,
			),
		)?.[0];
		expect(other).toContain("Etappe 2");
	});

	it("runs the heading's date to the season end once the deadline has passed", async () => {
		await syncTourDays(ctx);
		const i18n = createI18n("de", CATALOGS);
		const before = (await page("/events", RIDER)).html;
		expect(before).toContain(
			i18n.t("events.until", { date: i18n.formatDate("2027-06-30T00:00:00Z") }),
		);
		const after = (await page("/events", RIDER, later)).html;
		expect(after).toContain(
			i18n.t("events.until", { date: i18n.formatDate("2027-08-31T00:00:00Z") }),
		);
	});
});

describe("a rider's own events", () => {
	it("list a tour day by its stage's name", async () => {
		await syncTourDays(ctx);
		await env.DB.prepare(
			"UPDATE team_events SET stage_town = 'Bremen', stage_km = 120 WHERE event_date = '2027-07-03'",
		).run();
		const [first] = await tourDays();
		await attendRaw(first?.event_id as number, [RIDER]);
		await seedBalance(RIDER, { trainingRynke: 10, teamRynke: 0 });
		const { html } = await riderPage(ctx, RIDER, "/me");
		expect(plain(html)).toContain(
			"03.07.2027 · Tour de Paris · Hamburg – Bremen",
		);
	});
});

describe("the organiser's forms", () => {
	it("offers no Tour de Paris to make and says the app makes the days", async () => {
		const training = await insertEvent("team_training", "2026-09-20");
		for (const path of ["/organiser", `/organiser/events/${training}`]) {
			const { html } = await page(path, ORGANISER);
			expect(html, path).not.toContain('<option value="tour_de_paris">');
			expect(html, path).toContain(de["organiser.kind.tourDays"]);
		}
	});

	it("refuses to make, move or delete a tour day, whatever the form sent", async () => {
		await syncTourDays(ctx);
		const [day] = await tourDays();
		const id = day?.event_id as number;
		const made = await post(
			"/organiser/events",
			{
				kind: "tour_de_paris",
				date: "2027-07-03",
				name: "",
			},
			ORGANISER,
		);
		expect(made.headers.get("Location")).toBe("/organiser?error=tour_day");
		const moved = await post(
			`/organiser/events/${id}`,
			{
				kind: "team_training",
				date: "2026-09-20",
				name: "",
			},
			ORGANISER,
		);
		expect(moved.headers.get("Location")).toBe(
			`/organiser/events/${id}?error=tour_day`,
		);
		const deleted = await post(`/organiser/events/${id}/delete`, {}, ORGANISER);
		expect(deleted.headers.get("Location")).toBe("/organiser?error=tour_day");
		expect(await tourDays()).toHaveLength(8);
	});
});

describe("GET /organiser/events/{id} of a tour day", () => {
	async function dayTwo(): Promise<number> {
		await syncTourDays(ctx);
		await env.DB.prepare(
			"UPDATE team_events SET stage_town = 'Bremen', stage_km = 120 WHERE event_date = '2027-07-03'",
		).run();
		await env.DB.prepare(
			"UPDATE team_events SET stage_town = 'Osnabrück', stage_km = 180 WHERE event_date = '2027-07-04'",
		).run();
		return (await tourDays())[1]?.event_id as number;
	}

	it("gives an administrator the facts as text, the stage fields and no delete", async () => {
		const id = await dayTwo();
		const { status, html } = await page(
			`/organiser/events/${id}`,
			ADMIN,
			later,
		);
		expect(status).toBe(200);
		expect(html).toContain("<h2>Etappe 2 · Tour de Paris</h2>");
		expect(html).toContain('class="tour-day-facts"');
		expect(html).toContain("04.07.2027");
		expect(html).toContain(de["organiser.tourDay.lock"]);
		expect(html).toContain(`action="/organiser/events/${id}/stage"`);
		expect(html).toContain('name="town"');
		expect(html).toContain('value="Osnabrück"');
		expect(html).toContain('name="km"');
		expect(html).toContain('value="180"');
		expect(html).toContain(
			escapeHtml(
				de["organiser.stage.startAfter"]
					.replace("{town}", "Bremen")
					.replace("{n}", "1"),
			),
		);
		const preview = html.match(/<div class="leg-preview">[\s\S]*?<\/div>/)?.[0];
		expect(plain(preview ?? "")).toContain("Bremen – Osnabrück · 180 km");
		expect(html).not.toContain('name="kind"');
		expect(html).not.toContain('name="date"');
		expect(html).not.toContain('class="organiser-confirm"');
		expect(html).not.toContain(`action="/organiser/events/${id}/delete"`);
		// The attendance checklist stays.
		expect(html).toContain(`action="/organiser/events/${id}/attendance"`);
	});

	it("gives an organiser who isn't an administrator the stage without fields", async () => {
		const id = await dayTwo();
		const { html } = await page(`/organiser/events/${id}`, ORGANISER);
		expect(html).toContain("<h2>Etappe 2 · Tour de Paris</h2>");
		expect(html).toContain("Bremen – Osnabrück");
		expect(html).toContain("180");
		expect(html).toContain(de["organiser.stage.readonly"]);
		expect(html).not.toContain('name="town"');
		expect(html).not.toContain('/stage"');
		expect(html).not.toContain('class="organiser-confirm"');
	});

	it("names the stage's start and the finish on the last day, and a city tour", async () => {
		await syncTourDays(ctx);
		await env.DB.prepare(
			"UPDATE team_events SET stage_town = 'Paris', stage_km = 283 WHERE event_date = '2027-07-09'",
		).run();
		await env.DB.prepare(
			"UPDATE team_events SET stage_town = 'Paris', stage_km = 40 WHERE event_date = '2027-07-10'",
		).run();
		const last = (await tourDays())[7]?.event_id as number;
		const { html } = await page(`/organiser/events/${last}`);
		expect(html).toContain(escapeHtml(de["organiser.stage.finish"]));
		const preview = html.match(/<div class="leg-preview">[\s\S]*?<\/div>/)?.[0];
		expect(plain(preview ?? "")).toContain("Paris · 40 km");
		expect(plain(preview ?? "")).toContain(
			de["organiser.stage.previewCity"].replace("{town}", "Paris"),
		);
	});

	it("shows an old Tour de Paris event off the dates as facts, with its attendance", async () => {
		await syncTourDays(ctx);
		const old = await insertEvent("tour_de_paris", "2027-07-11");
		await attendRaw(old, [RIDER]);
		await syncTourDays(ctx);
		const { html } = await page(`/organiser/events/${old}`, ADMIN, later);
		expect(html).toContain("<h2>Tour de Paris</h2>");
		expect(html).not.toContain('name="town"');
		expect(html).not.toContain('name="kind"');
		expect(html).not.toContain('class="organiser-confirm"');
		expect(html).toContain(`action="/organiser/events/${old}/attendance"`);
	});
});

describe("POST /organiser/events/{id}/stage", () => {
	async function target(): Promise<{ id: number; path: string }> {
		await syncTourDays(ctx);
		const id = (await tourDays())[2]?.event_id as number;
		return { id, path: `/organiser/events/${id}/stage` };
	}

	it("refuses a request from another origin, a visitor, a rider without consent and a rider who isn't an organiser", async () => {
		const { path } = await target();
		const form = { town: "Arnheim", km: "131" };
		expect((await post(path, form, ADMIN, "https://evil.test")).status).toBe(
			403,
		);
		expect((await post(path, form, null)).status).toBe(403);
		expect((await post(path, form, NO_CONSENT)).status).toBe(403);
		expect((await post(path, form, RIDER)).status).toBe(403);
		expect((await tourDays())[2]).toMatchObject({ stage_town: null });
	});

	it("refuses an organiser who isn't an administrator", async () => {
		const { path } = await target();
		const res = await post(path, { town: "Arnheim", km: "131" }, ORGANISER);
		expect(res.status).toBe(403);
		expect((await tourDays())[2]).toMatchObject({ stage_town: null });
	});

	it("sends a missing event back to the list", async () => {
		const res = await post("/organiser/events/999999/stage", {
			town: "A",
			km: "1",
		});
		expect(res.headers.get("Location")).toBe("/organiser?error=event_missing");
	});

	it("refuses an event that isn't a tour day", async () => {
		const training = await insertEvent("team_training", "2026-09-20");
		const path = `/organiser/events/${training}`;
		const res = await post(`${path}/stage`, { town: "Arnheim", km: "131" });
		expect(res.headers.get("Location")).toBe(`${path}?error=tour_day`);
	});

	it.each([
		["a town of 61 characters", { town: "x".repeat(61), km: "100" }],
		["a km of 0", { town: "Arnheim", km: "0" }],
		["a km that isn't a whole number", { town: "Arnheim", km: "12.5" }],
		["a negative km", { town: "Arnheim", km: "-5" }],
		["a km in words", { town: "Arnheim", km: "viel" }],
	])("refuses %s", async (_, form) => {
		const { id, path } = await target();
		const res = await post(path, form);
		expect(res.headers.get("Location")).toBe(
			`/organiser/events/${id}?error=invalid_stage`,
		);
		expect((await tourDays())[2]).toMatchObject({
			stage_town: null,
			stage_km: null,
		});
	});

	it("saves the town and km and goes back to the page", async () => {
		const { id, path } = await target();
		const res = await post(path, { town: "  Arnheim ", km: "131" });
		expect(res.status).toBe(303);
		expect(res.headers.get("Location")).toBe(
			`/organiser/events/${id}?done=saved`,
		);
		expect((await tourDays())[2]).toMatchObject({
			stage_town: "Arnheim",
			stage_km: 131,
		});
		const row = await env.DB.prepare(
			"SELECT CAST(changed_by AS TEXT) AS by FROM team_events WHERE event_id = ?",
		)
			.bind(id)
			.first<{ by: string }>();
		expect(row?.by).toBe(ADMIN);
	});

	it("clears a field left empty", async () => {
		const { path } = await target();
		await post(path, { town: "Arnheim", km: "131" });
		await post(path, { town: "", km: "" });
		expect((await tourDays())[2]).toMatchObject({
			stage_town: null,
			stage_km: null,
		});
	});
});

describe("another team's tour (051 US5 scenario 8)", () => {
	it("gives a team with the three settings and the Tour de Paris tour days, the card and the admin fields in its language", async () => {
		const tourTeam = {
			...europe,
			eventKinds: [...europe.eventKinds, "tour_de_paris" as const],
		};
		const day = Date.parse("2027-07-05T10:00:00Z") / 1000;
		const other: TestCtx = {
			...makeCtx({ now: day, team: tourTeam }),
		};
		other.env = {
			...env,
			TOUR_START_DATE: "2027-07-03",
			TOUR_END_DATE: "2027-07-05",
			TOUR_START_TOWN: "Lyon",
		};
		await syncTourDays(other);
		expect(await tourDays()).toHaveLength(3);
		const id = (await tourDays())[1]?.event_id as number;
		const { html } = await page(`/organiser/events/${id}`, ADMIN, other);
		expect(html).toContain("Stage 2 · Tour de Paris");
		expect(html).toContain('name="town"');
		const team = await riderPage(other, RIDER, "/team", "en");
		expect(plain(team.html)).toContain("On the road to Paris");
		expect(team.html).toContain("Stage 2");
	});
});
