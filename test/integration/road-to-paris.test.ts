import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { escapeHtml } from "../../src/http/html";
import { QUOTES_TOUR } from "../../teams/hamburg/phrases.de";
import { makeCtx, resetDb, seedRider } from "../support/ctx";
import { riderPage, seedBalance } from "../support/rider-view";
import { attendRaw } from "../support/rynke";

// The Road to Paris card on the Team page (feature 051 US4, FR-015–FR-022):
// Hamburg's tour runs 3 to 10 July 2027 from Hamburg. The eight tour days are
// written straight into D1 with their stages, so the card doesn't depend on
// the daily step or the admin form. Synthetic riders only.

const at = (date: string) =>
	makeCtx({ now: Date.parse(`${date}T10:00:00Z`) / 1000 });

const RIDER = "932001";
const OTHER = "932002";

const STAGES: [string, number][] = [
	["Bremen", 120],
	["Osnabrück", 180],
	["Arnheim", 131],
	["Antwerpen", 190],
	["Lille", 140],
	["Compiègne", 160],
	["Paris", 283],
	["Paris", 40],
];

/** The text of a fragment: tags gone, spaces collapsed. */
const plain = (fragment: string) =>
	fragment
		.replace(/<[^>]*>/g, " ")
		.replace(/&#39;/g, "'")
		.replace(/\s+/g, " ")
		.trim();

function cardOf(page: string): string {
	const start = page.indexOf('<section class="card rtp"');
	if (start < 0) return "";
	return page.slice(start, page.indexOf("</section>", start) + 10);
}

/** The eight tour days' event ids, 3 to 10 July. */
async function seedTourDays(
	set: (i: number) => { town?: string | null; km?: number | null } = () => ({}),
): Promise<number[]> {
	const ids: number[] = [];
	for (const [i, [town, km]] of STAGES.entries()) {
		const own = set(i);
		const id = await env.DB.prepare(
			"INSERT INTO team_events (kind, event_date, name, stage_town, stage_km) VALUES ('tour_de_paris', ?, NULL, ?, ?) RETURNING event_id",
		)
			.bind(
				`2027-07-${String(3 + i).padStart(2, "0")}`,
				"town" in own ? own.town : town,
				"km" in own ? own.km : km,
			)
			.first<number>("event_id");
		if (id === null) throw new Error("no event_id returned");
		ids.push(id);
	}
	return ids;
}

beforeEach(async () => {
	await resetDb();
	for (const [id, name] of [
		[RIDER, "Ottilie"],
		[OTHER, "Waltraud"],
	] as const) {
		await seedRider(at("2027-07-05"), { athleteId: id, firstName: name });
	}
});

describe("the Road to Paris card (051 US4)", () => {
	it("is not there on the deadline day", async () => {
		await seedTourDays();
		const { html } = await riderPage(at("2027-06-30"), RIDER, "/team");
		expect(cardOf(html)).toBe("");
	});

	it("opens the page the day after the deadline, above everything else, in both views", async () => {
		await seedTourDays();
		for (const path of ["/team", "/team?kind=team"]) {
			const { html } = await riderPage(at("2027-07-01"), RIDER, path);
			const card = cardOf(html);
			expect(card, path).not.toBe("");
			const at0 = html.indexOf('<section class="card rtp"');
			expect(at0, path).toBeLessThan(
				html.indexOf('<section class="team-total'),
			);
			expect(at0, path).toBeLessThan(html.indexOf('class="kind-switch"'));
			const text = plain(card);
			expect(text, path).toContain("Auf nach Paris");
			expect(text, path).toContain("Start 03.07.");
			expect(text, path).toContain("1.244 km bis zum Velodrom");
			expect(text, path).toContain("8 Etappen 03.–10.07.");
			expect(text, path).toContain("in 2 Tagen geht's los");
			expect(card.match(/rtp-check empty/g), path).toHaveLength(8);
			expect(card).not.toContain("rtp-stage done");
		}
	});

	it("follows the tour: the coin after stage 2, stage 3 today", async () => {
		await seedTourDays();
		const { html } = await riderPage(at("2027-07-05"), RIDER, "/team");
		const card = cardOf(html);
		const text = plain(card);
		expect(text).toContain("Auf dem Weg nach Paris");
		expect(text).toContain("300 km gefahren");
		expect(text).toContain("944 km noch bis zum Velodrom");
		expect(text).toContain("Tag 3 von 8 heute 131 km");
		expect(card.match(/<li class="rtp-stage done">/g)).toHaveLength(2);
		expect(card.match(/<li class="rtp-stage today">/g)).toHaveLength(1);
		// The coin's label on the road.
		expect(card).toMatch(/<g class="peloton-you">.*?300.km<\/text>/s);
		const today = card.slice(card.indexOf('<li class="rtp-stage today">'));
		expect(plain(today.slice(0, today.indexOf("</li>")))).toContain(
			"Tag 3 heute Osnabrück – Arnheim 05.07. 131 km",
		);
	});

	it("names the stages from the towns, a city stage by its town alone", async () => {
		await seedTourDays();
		const { html } = await riderPage(at("2027-07-05"), RIDER, "/team");
		const names = [
			...cardOf(html).matchAll(/<span class="rtp-name">([^<]*)</g),
		].map((m) => m[1]);
		expect(names).toEqual([
			"Hamburg – Bremen",
			"Bremen – Osnabrück",
			"Osnabrück – Arnheim",
			"Arnheim – Antwerpen",
			"Antwerpen – Lille",
			"Lille – Compiègne",
			"Compiègne – Paris",
			"Paris",
		]);
		expect(plain(cardOf(html))).toContain("Paris 10.07. 40 km");
	});

	it("says it has arrived from the day after the last stage", async () => {
		await seedTourDays();
		const { html } = await riderPage(at("2027-07-11"), RIDER, "/team");
		const text = plain(cardOf(html));
		expect(text).toContain("Angekommen in Paris");
		expect(text).toContain("1.244 km bis zum Velodrom");
		expect(text).toContain("10.07. angekommen");
		expect(cardOf(html).match(/rtp-stage done/g)).toHaveLength(8);
	});

	it("stays to the season end and is gone the day after", async () => {
		await seedTourDays();
		const last = await riderPage(at("2027-08-31"), RIDER, "/team");
		expect(cardOf(last.html)).not.toBe("");
		const next = await riderPage(at("2027-09-01"), RIDER, "/team");
		expect(cardOf(next.html)).toBe("");
	});

	it("leaves every km figure out while a stage has no km, and shows – for it", async () => {
		await seedTourDays((i) => (i === 4 ? { km: null } : {}));
		const { html } = await riderPage(at("2027-07-05"), RIDER, "/team");
		const card = cardOf(html);
		const text = plain(card);
		expect(text).not.toContain("gefahren");
		expect(text).not.toContain("bis zum Velodrom");
		expect(text).toContain("Tag 3 von 8");
		expect(card).toContain('<span class="rtp-km muted">–</span>');
		expect(card).not.toMatch(/<g class="peloton-you">/);
		expect(card).toContain('aria-label="Von Hamburg zum Velodrom"');
	});

	it("names a stage without a town after its day", async () => {
		await seedTourDays((i) => (i === 1 ? { town: null } : {}));
		const { html } = await riderPage(at("2027-07-05"), RIDER, "/team");
		expect(plain(cardOf(html))).toContain("Tag 2 Etappe 2 04.07.");
	});

	it("counts the days the viewer is recorded at, with a link to the tour badges", async () => {
		const ids = await seedTourDays();
		await attendRaw(ids[0] as number, [RIDER]);
		await attendRaw(ids[1] as number, [RIDER]);
		const { html } = await riderPage(at("2027-07-05"), RIDER, "/team");
		const own = html.match(/<p class="rtp-you">.*?<\/p>/s)?.[0] ?? "";
		expect(plain(own)).toBe(
			"Du warst an 2 Tagen dabei: 300 km. Deine Tour-Abzeichen",
		);
		expect(own).toContain('href="/me/badges#badge-card-tour_de_paris"');
		// Another rider, recorded at none, gets no line (FR-021).
		const other = await riderPage(at("2027-07-05"), OTHER, "/team");
		expect(cardOf(other.html)).not.toContain("rtp-you");
	});

	it("leaves the km out of the viewer's line while a stage has none", async () => {
		const ids = await seedTourDays((i) => (i === 6 ? { km: null } : {}));
		await attendRaw(ids[0] as number, [RIDER]);
		const { html } = await riderPage(at("2027-07-05"), RIDER, "/team");
		const own = html.match(/<p class="rtp-you">.*?<\/p>/s)?.[0] ?? "";
		expect(plain(own)).toBe("Du warst an 1 Tag dabei. Deine Tour-Abzeichen");
	});

	it("points to Termine before the tour", async () => {
		await seedTourDays();
		const { html } = await riderPage(at("2027-07-01"), RIDER, "/team");
		const own = html.match(/<p class="rtp-you">.*?<\/p>/s)?.[0] ?? "";
		expect(plain(own)).toBe(
			"Sag im Tab Termine Bescheid, an welchen Tagen du mitfährst.",
		);
		expect(own).toContain('<a href="/events">Termine</a>');
	});

	it("names no rider and no count of riders (FR-020)", async () => {
		const ids = await seedTourDays();
		await attendRaw(ids[0] as number, [RIDER, OTHER]);
		const { html } = await riderPage(at("2027-07-05"), RIDER, "/team");
		const text = plain(cardOf(html));
		expect(text).not.toContain("Waltraud");
		expect(text).not.toMatch(/Rider/);
	});

	it("is not there for a team without a tour", async () => {
		await seedTourDays();
		const ctx = at("2027-07-05");
		const noTour = {
			...ctx,
			env: {
				...ctx.env,
				TOUR_START_DATE: "",
				TOUR_END_DATE: "",
				TOUR_START_TOWN: "",
			},
		};
		const { html } = await riderPage(noTour, RIDER, "/team");
		expect(cardOf(html)).toBe("");
	});
});

describe("the quote monkey around the tour (051 US6)", () => {
	const quoteOf = (html: string) =>
		html.match(
			/<blockquote class="quote[^"]*"[^>]*>\s*<p>([\s\S]*?)<\/p>/,
		)?.[1] ?? null;
	const tourQuotes = QUOTES_TOUR.map(escapeHtml);

	beforeEach(async () => {
		await seedTourDays();
		await seedBalance(RIDER, { trainingRynke: 20, teamRynke: 0 });
	});

	it("says a tour quote on a tour day", async () => {
		const { html } = await riderPage(at("2027-07-05"), RIDER, "/team");
		expect(tourQuotes).toContain(quoteOf(html));
	});

	it("says a tour quote on the first and the last day", async () => {
		for (const day of ["2027-07-03", "2027-07-10"]) {
			const { html } = await riderPage(at(day), RIDER, "/team");
			expect(tourQuotes, day).toContain(quoteOf(html));
		}
	});

	it("says the usual quotes the day before and after the tour, an on-track one then", async () => {
		for (const day of ["2027-07-02", "2027-07-11"]) {
			const { html } = await riderPage(at(day), RIDER, "/team");
			const quote = quoteOf(html);
			expect(quote, day).not.toBeNull();
			expect(tourQuotes, day).not.toContain(quote);
			expect(html, day).not.toContain("quote-tour");
		}
		const after = await riderPage(at("2027-07-11"), RIDER, "/team");
		expect(after.html).toContain("quote-on-track");
		expect(after.html).not.toContain("quote-push");
	});

	it("says no tour quote to a team without a tour", async () => {
		const ctx = at("2027-07-05");
		const noTour = {
			...ctx,
			env: {
				...ctx.env,
				TOUR_START_DATE: "",
				TOUR_END_DATE: "",
				TOUR_START_TOWN: "",
			},
		};
		const { html } = await riderPage(noTour, RIDER, "/team");
		expect(tourQuotes).not.toContain(quoteOf(html));
	});
});
