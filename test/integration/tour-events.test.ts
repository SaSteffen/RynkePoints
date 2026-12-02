import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { CATALOGS } from "../../src/i18n/catalogs";
import { handleFetch } from "../../src/index";
import {
	makeCtx,
	ORIGIN,
	request,
	resetDb,
	seedRider,
	sessionCookie,
	type TestCtx,
} from "../support/ctx";
import { ATHLETE_A, ATHLETE_B, ATHLETE_C } from "../support/fixtures";

// Organisers record the Tour de Paris (feature 021 US1, FR-001–FR-004): tour
// days take attendance and reports, show no Rynke and earn none; the app makes
// them itself and organisers can't (feature 051 FR-023). The test season starts
// on 2026-09-01 and ends on 2027-08-31; the deadline is moved to 2026-09-30
// here, the tour runs 4 and 5 October from Hamburg, and the clock says
// 2026-10-06. Synthetic riders and events only.

const DEADLINE = "2026-09-30";
const TOUR_DAY = "2026-10-04";
const ORGANISER = ATHLETE_C;
const ANNA = ATHLETE_A;
const BEN = ATHLETE_B;
const { de } = CATALOGS;

const ctx: TestCtx = {
	...makeCtx(),
	env: {
		...env,
		QUALIFICATION_DEADLINE: DEADLINE,
		TOUR_START_DATE: TOUR_DAY,
		TOUR_END_DATE: "2026-10-05",
		TOUR_START_TOWN: "Hamburg",
	},
};

async function post(
	path: string,
	form: Record<string, string>,
	athleteId = ORGANISER,
): Promise<Response> {
	return handleFetch(
		request(path, { form, cookies: await sessionCookie(ctx, athleteId) }),
		ctx,
	);
}

async function page(path: string, athleteId: string): Promise<string> {
	const res = await handleFetch(
		request(path, { cookies: await sessionCookie(ctx, athleteId) }),
		ctx,
	);
	expect(res.status).toBe(200);
	return res.text();
}

/** The organiser's attendance ticks for `athleteIds`, none shown ticked. */
async function recordAttendance(
	eventId: number,
	athleteIds: string[],
): Promise<Response> {
	const form = new FormData();
	for (const id of athleteIds) {
		form.append("attend", String(id));
		form.append("shown", `${id}:0`);
	}
	const cookies = Object.entries(await sessionCookie(ctx, ORGANISER))
		.map(([k, v]) => `${k}=${v}`)
		.join("; ");
	return handleFetch(
		new Request(`${ORIGIN}/organiser/events/${eventId}/attendance`, {
			method: "POST",
			body: form,
			headers: { Origin: ORIGIN, Cookie: cookies },
		}),
		ctx,
	);
}

async function eventIds(kind: string): Promise<number[]> {
	const { results } = await env.DB.prepare(
		"SELECT event_id FROM team_events WHERE kind = ? ORDER BY event_id",
	)
		.bind(kind)
		.all<{ event_id: number }>();
	return results.map((r) => r.event_id);
}

async function balance(athleteId: string) {
	return env.DB.prepare(
		`SELECT training_rynke, team_rynke, qualified, team_event_breakdown
		FROM rynke_balances WHERE athlete_id = ?`,
	)
		.bind(athleteId)
		.first<{
			training_rynke: number;
			team_rynke: number;
			qualified: number;
			team_event_breakdown: string;
		}>();
}

/** The card of `eventId` on the Termine tab. */
function cardOf(html: string, eventId: number): string {
	return (
		html.match(
			new RegExp(
				`<li class="event-card[^"]*" id="event-${eventId}">[\\s\\S]*?</li>`,
			),
		)?.[0] ?? ""
	);
}

beforeEach(async () => {
	await resetDb();
	await seedRider(ctx, { athleteId: ORGANISER, organiser: true });
	await seedRider(ctx, { athleteId: ANNA, firstName: "Anna" });
	await seedRider(ctx, { athleteId: BEN, firstName: "Ben" });
});

/** A tour day as the daily step makes it, with its stage; returns its id. */
async function createTourDay(date = TOUR_DAY, town = "Bremen") {
	const eventId = await env.DB.prepare(
		"INSERT INTO team_events (kind, event_date, name, stage_town, stage_km) VALUES ('tour_de_paris', ?, NULL, ?, 120) RETURNING event_id",
	)
		.bind(date, town)
		.first<number>("event_id");
	if (eventId === null) throw new Error("no event_id returned");
	return eventId;
}

describe("Tour de Paris days", () => {
	it("offers no tour day to make in the organiser's form, and says the app makes them", async () => {
		const html = await page("/organiser", ORGANISER);
		expect(html).not.toContain('<option value="tour_de_paris">');
		expect(html).toContain(de["organiser.kind.tourDays"]);
	});

	it("refuses to make one, with a tour day's date or any other (FR-023)", async () => {
		for (const date of [TOUR_DAY, "2027-09-01"]) {
			const res = await post("/organiser/events", {
				kind: "tour_de_paris",
				date,
				name: "",
			});
			expect(res.headers.get("Location")).toBe("/organiser?error=tour_day");
		}
		expect(await eventIds("tour_de_paris")).toEqual([]);
	});

	it("refuses other kinds after the deadline (FR-003)", async () => {
		const res = await post("/organiser/events", {
			kind: "team_training",
			date: TOUR_DAY,
			name: "",
		});
		expect(res.headers.get("Location")).toBe("/organiser?error=outside_window");
		expect(await eventIds("team_training")).toEqual([]);
	});

	it("records attendance that earns no Rynke and no qualification (FR-002)", async () => {
		const eventId = await createTourDay();
		const res = await recordAttendance(eventId, [ANNA, BEN]);
		expect(res.status).toBe(303);
		const { results } = await env.DB.prepare(
			"SELECT CAST(athlete_id AS TEXT) AS athlete_id FROM attendances WHERE event_id = ? ORDER BY attendances.athlete_id",
		)
			.bind(eventId)
			.all<{ athlete_id: string }>();
		expect(results.map((r) => r.athlete_id)).toEqual([ANNA, BEN]);
		for (const athleteId of [ANNA, BEN]) {
			const stored = await balance(athleteId);
			expect(stored).toMatchObject({
				training_rynke: 0,
				team_rynke: 0,
				qualified: 0,
			});
			const kinds = JSON.parse(stored?.team_event_breakdown ?? "[]") as {
				kind: string;
				attended: number;
			}[];
			expect(kinds.map((k) => k.kind)).not.toContain("tour_de_paris");
			expect(kinds.every((k) => k.attended === 0)).toBe(true);
		}
	});

	it("lists the tour day on the Termine tab with no amount (FR-004)", async () => {
		const eventId = await createTourDay();
		const card = cardOf(await page("/events", ANNA), eventId);
		expect(card).toContain(de["rynke.source.tour_de_paris"]);
		expect(card).toContain("Hamburg – Bremen");
		expect(card).not.toContain("event-amounts");
		expect(card).not.toContain("+0");
		// Taken place, no report yet: "Ich war dabei" (feature 019).
		expect(card).toContain(de["events.report"]);
		expect(card).toContain(`action="/events/${eventId}/report"`);
	});

	it("takes a rider's report and shows it to the organiser (FR-003, feature 019)", async () => {
		const eventId = await createTourDay();
		const res = await post(`/events/${eventId}/report`, {}, ANNA);
		expect(res.status).toBe(303);
		expect(res.headers.get("Location")).toBe(`/events#event-${eventId}`);
		const reported = await env.DB.prepare(
			"SELECT CAST(athlete_id AS TEXT) AS athlete_id FROM participation_reports WHERE event_id = ?",
		)
			.bind(eventId)
			.all<{ athlete_id: string }>();
		expect(reported.results.map((r) => r.athlete_id)).toEqual([ANNA]);
		// The open request appears on the organiser's list.
		const html = await page("/organiser", ORGANISER);
		expect(html).toContain(de["organiser.events.open"].replace("{count}", "1"));
	});
});
