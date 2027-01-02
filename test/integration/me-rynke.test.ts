import { env } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { RIDE_PAGE_SQL } from "../../src/db/rider-view";
import { artUrl } from "../../src/http/art";
import { CATALOGS, type Locale } from "../../src/i18n/catalogs";
import { handleFetch } from "../../src/index";
import type { ReasonCode } from "../../src/rynke/rides";
import type { TeamEventSum } from "../../src/rynke/team-events";
import { hamburg } from "../../teams/hamburg/team";
import {
	makeCtx,
	request,
	resetDb,
	seedRider,
	tableCounts,
} from "../support/ctx";
import { type FakeStrava, installFakeStrava } from "../support/fake-strava";
import { ATHLETE_A, ATHLETE_B } from "../support/fixtures";
import {
	rideCards,
	riderPage,
	type SeedRide,
	seedBalance,
	seedRide,
	seedRides,
} from "../support/rider-view";
import {
	attendanceRows,
	attendRaw,
	insertEvent,
	snapshot,
} from "../support/rynke";
import { CURRENT_RULES } from "../support/team-rules";

// The Rynke sections of /me (feature 005 contracts/rider-page.md), one test per
// scenario of the spec's User Stories 1 to 6. German text, as messages.md quotes it.

const ctx = makeCtx();
let fake: FakeStrava;

beforeEach(async () => {
	await resetDb();
	fake = installFakeStrava();
	ctx.queue.sent.length = 0;
	await seedRider(ctx, { athleteId: ATHLETE_A });
});

afterEach(() => fake.restore());

/** The inner HTML of the first `<section>` whose opening tag matches `attr`. */
function section(page: string, attr: string): string | null {
	const pattern = new RegExp(
		`<section[^>]*${attr}[^>]*>([\\s\\S]*?)</section>`,
	);
	return page.match(pattern)?.[1] ?? null;
}

function text(fragment: string): string {
	return fragment
		.replace(/<[^>]*>/g, " ")
		.replace(/\s+/g, " ")
		.trim();
}

/** Each ride card's date, distance, status, Training Rynke and elevation. */
function mainRows(page: string): string[][] {
	return rideCards(page).map((card) => card.cells);
}

async function summary(athleteId = ATHLETE_A): Promise<string> {
	const { html } = await riderPage(ctx, athleteId);
	const found = section(html, 'class="rynke-summary verdict card"');
	if (found === null) throw new Error("no summary section");
	return text(found);
}

describe("GET /me Rynke summary (US1)", () => {
	it("S1-1: shows what is missing of both targets", async () => {
		await seedBalance(ATHLETE_A, {
			distanceRynke: 12,
			trainingRynke: 12,
			trainingMissing: 238,
			trainingWithoutVirtual: 12,
			virtualShareMissing: 155,
		});
		const shown = await summary();
		expect(shown).toContain("Du liegst hinter dem Plan. Dir fehlen noch:");
		// The gauges carry the figures (issue: wording review).
		expect(shown).not.toContain("von 250");
		expect(shown).toContain("238 Trainingsrynke");
		expect(shown).toContain("25 Teamrynke");
		expect(shown).not.toContain("Qualifiziert für Paris");
	});

	it("S1-2: says the rider is in, without a line for virtual rides", async () => {
		await seedBalance(ATHLETE_A, {
			trainingRynke: 262,
			trainingMissing: 0,
			teamRynke: 25,
			teamMissing: 0,
			trainingWithoutVirtual: 262,
			virtualShareMissing: 0,
			qualified: true,
		});
		const { html } = await riderPage(ctx, ATHLETE_A);
		const shown = text(
			section(html, 'class="rynke-summary verdict card"') ?? "",
		);
		expect(shown).toBe(
			"Stichtag · 30.06.2027 Noch 267 Tage ⏳ Plan übererfüllt: Trainingsziel erreicht. Qualifiziert für Paris! 🗼",
		);
		expect(html).toContain(
			`src="${artUrl("/illustrations/status_in_fun.svg")}"`,
		);
		expect(html).not.toContain('class="rynke-missing"');
	});

	it("S1-3: names what is missing without virtual rides", async () => {
		await seedBalance(ATHLETE_A, {
			trainingRynke: 262,
			trainingMissing: 0,
			teamRynke: 25,
			teamMissing: 0,
			trainingWithoutVirtual: 160,
			virtualShareMissing: 7,
		});
		await seedRide(ATHLETE_A, {
			id: "8100001",
			sport_type: "VirtualRide",
			result: { counts: true, distanceRynke: 102, isVirtual: true },
		});
		const shown = await summary();
		expect(shown).toContain("7 Trainingsrynke draußen");
		expect(shown).not.toContain("Qualifiziert für Paris");
	});

	it("S1-4: names only the missing Team Rynke", async () => {
		await seedBalance(ATHLETE_A, {
			trainingRynke: 400,
			trainingMissing: 0,
			teamRynke: 20,
			teamMissing: 5,
			trainingWithoutVirtual: 400,
			virtualShareMissing: 0,
		});
		const { html } = await riderPage(ctx, ATHLETE_A);
		const missing = html.match(
			/<ul class="rynke-missing">([\s\S]*?)<\/ul>/,
		)?.[1];
		expect(
			[
				...(missing ?? "").matchAll(
					/<li><span class="chip">([\s\S]*?)<\/span><\/li>/g,
				),
			].map((m) => text(m[1] ?? "")),
		).toEqual(["5 Teamrynke"]);
		expect(text(html)).toContain("400 von 250");
	});

	it("S1-9: shows only the waiting state before the first evaluation (015 US1)", async () => {
		await seedRide(ATHLETE_A, { id: "8100001" });
		for (const path of ["/me", "/me/rides"]) {
			const { html } = await riderPage(ctx, ATHLETE_A, path);
			expect(html).toContain('<section class="waiting" role="status"');
			expect(section(html, 'class="notice" role="status"')).toBeNull();
			expect(html).not.toContain('class="rynke-summary verdict card"');
			expect(html).not.toContain("von 250");
			expect(html).not.toMatch(/qualifiziert/i);
			expect(section(html, 'id="rides"')).toBeNull();
		}
	});

	it("015 US1 #5: shows zero Rynke and no rides once the balance exists", async () => {
		await seedBalance(ATHLETE_A);
		const { html } = await riderPage(ctx, ATHLETE_A);
		expect(html).toContain('class="rynke-summary verdict card"');
		expect(html).not.toContain('class="waiting"');
		const rides = (await riderPage(ctx, ATHLETE_A, "/me/rides")).html;
		expect(rides).toContain("<p>Noch keine Fahrten in dieser Saison.</p>");
	});
});

/**
 * Every table's row count but the Overview's seen totals: remembering what
 * the rider saw is the pages' one write (feature 012 FR-007).
 */
async function readOnlyCounts() {
	const { rynke_seen: _seen, ...counts } = await tableCounts();
	return counts;
}

/** Each gauge's classes, caption text, bar and legend items. */
async function gauges(athleteId = ATHLETE_A) {
	const { html } = await riderPage(ctx, athleteId);
	return [
		// A gauge a tour step points at carries its `id` (feature 020).
		// The progress charts' figures (feature 009) are no gauges.
		...html.matchAll(/<figure class="(gauge[^"]*)"[^>]*>([\s\S]*?)<\/figure>/g),
	].map(([, classes, inner = ""]) => ({
		classes,
		caption: text(
			inner.match(/<figcaption>([\s\S]*?)<\/figcaption>/)?.[1] ?? "",
		),
		bar: inner.match(/<div class="gauge-bar"[^>]*>[\s\S]*?<\/div>/)?.[0] ?? "",
		legend: [...inner.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) =>
			text(m[1] ?? ""),
		),
	}));
}

describe("GET /me gauges (US2)", () => {
	it("S2-1: captions each gauge with its figures and percentage", async () => {
		await seedBalance(ATHLETE_A, {
			distanceRynke: 12,
			trainingRynke: 12,
			trainingMissing: 238,
			trainingWithoutVirtual: 12,
			virtualShareMissing: 155,
		});
		const [training, team, elevation, ...rest] = await gauges();
		expect(training?.caption).toBe("Trainingsrynke: 12 von 250 · 4 %");
		expect(team?.caption).toBe("Teamrynke: 0 von 25 · 0 %");
		expect(elevation?.caption).toBe(
			"Höhenmeter: 0 m von 1.000 m, noch 1.000 m bis +5 Trainingsrynke",
		);
		expect(rest).toEqual([]);
		expect(training?.classes).toBe("gauge");
		expect(training?.bar).toContain(
			'<span class="gauge-part gauge-part-1" style="width:4.80%"></span>',
		);
		expect(team?.bar).toContain('<span class="gauge-fill" style="width:0%">');
		expect(team?.legend).toEqual([]);
	});

	it("S2-2: is not reached one Rynke short", async () => {
		await seedBalance(ATHLETE_A, {
			distanceRynke: 249,
			trainingRynke: 249,
			trainingMissing: 1,
		});
		const [training] = await gauges();
		expect(training?.caption).toBe("Trainingsrynke: 249 von 250 · 99 %");
		expect(training?.classes).toBe("gauge");
	});

	it("S2-3: is reached above the target", async () => {
		await seedBalance(ATHLETE_A, {
			distanceRynke: 200,
			elevationRynke: 62,
			trainingRynke: 262,
			trainingMissing: 0,
		});
		const [training] = await gauges();
		expect(training?.caption).toBe("Trainingsrynke: 262 von 250 · 100 %");
		expect(training?.classes).toBe("gauge gauge-reached");
	});

	it("S2-4: fills the share without virtual rides", async () => {
		await seedBalance(ATHLETE_A, {
			distanceRynke: 262,
			trainingRynke: 262,
			trainingMissing: 0,
			trainingWithoutVirtual: 160,
			virtualShareMissing: 7,
		});
		await seedRide(ATHLETE_A, {
			id: "8100001",
			sport_type: "VirtualRide",
			result: { counts: true, distanceRynke: 102, isVirtual: true },
		});
		const shown = await gauges();
		expect(shown).toHaveLength(4);
		expect(shown[2]?.caption).toBe(
			"Trainingsrynke draußen: 160 von 167 · 95 %",
		);
	});

	it("S2-5: shows the metres towards the next elevation step", async () => {
		await seedBalance(ATHLETE_A, {
			elevationDm: 12400,
			elevationRynke: 5,
			elevationToNextStepDm: 7600,
			trainingRynke: 5,
			trainingMissing: 245,
		});
		const elevation = (await gauges()).at(-1);
		expect(elevation?.caption).toBe(
			"Höhenmeter: 240 m von 1.000 m, noch 760 m bis +5 Trainingsrynke",
		);
		expect(elevation?.bar).toContain('style="width:24%"');
		// The coin stands for the word (issue #92).
		const { html } = await riderPage(ctx, ATHLETE_A);
		expect(html).toMatch(
			/bis <span class="gauge-step">\+5<svg class="coin coin-mini"[^>]*>.*?<\/svg><span class="visually-hidden">Trainingsrynke<\/span><\/span><\/span><\/figcaption>/,
		);
	});

	it("S2-8: shows every gauge reached for a rider who is in", async () => {
		await seedBalance(ATHLETE_A, {
			distanceRynke: 262,
			trainingRynke: 262,
			trainingMissing: 0,
			teamRynke: 25,
			teamMissing: 0,
			trainingWithoutVirtual: 262,
			virtualShareMissing: 0,
			qualified: true,
		});
		const [training, team] = await gauges();
		expect(training?.classes).toBe("gauge gauge-reached");
		expect(team?.classes).toBe("gauge gauge-reached");
		expect(team?.caption).toBe("Teamrynke: 25 von 25 · 100 %");
		expect(await summary()).toContain("Qualifiziert für Paris");
	});

	it("S2-9: tells everything in text, beside a hidden bar", async () => {
		await seedBalance(ATHLETE_A, {
			distanceRynke: 70,
			elevationRynke: 30,
			trainingRynke: 100,
			trainingMissing: 150,
		});
		const shown = await gauges();
		for (const gauge of shown) {
			expect(gauge.bar).toMatch(/^<div class="gauge-bar" aria-hidden="true">/);
		}
		const [training] = shown;
		expect(training?.legend).toEqual(["Distanz: 70", "Höhenmeter: 30"]);
		expect(training?.bar).toContain(
			'class="gauge-part gauge-part-1" style="width:28.00%"',
		);
		expect(training?.bar).toContain(
			'class="gauge-part gauge-part-2" style="width:12.00%"',
		);
	});

	it("places the gauges right after the summary", async () => {
		await seedBalance(ATHLETE_A);
		const { html } = await riderPage(ctx, ATHLETE_A);
		const order = [
			'<section id="rynke" class="rynke-summary verdict card">',
			'<section class="rynke-gauges">',
			'<section class="rynke-breakdown card card-outlined">',
		].map((marker) => html.indexOf(marker));
		expect(order.every((i) => i >= 0)).toBe(true);
		expect([...order].sort((x, y) => x - y)).toEqual(order);
		expect(text(section(html, 'class="rynke-gauges"') ?? "")).toMatch(
			/^Dein Fortschritt /,
		);
	});

	it("has no gauges before the first evaluation", async () => {
		const { html } = await riderPage(ctx, ATHLETE_A);
		expect(html).not.toContain('class="rynke-gauges"');
	});

	it("has no gauges for an unknown rules version (FR-013)", async () => {
		await seedBalance(ATHLETE_A, { trainingRynke: 12, rulesVersion: 99 });
		const { html } = await riderPage(ctx, ATHLETE_A);
		expect(html).toContain('class="rynke-summary verdict card"');
		expect(html).not.toContain('class="rynke-gauges"');
	});
});

/** The breakdown's rows: `[source and what it counted, Training, Team]`. */
async function breakdown(athleteId = ATHLETE_A): Promise<string[][]> {
	const { html } = await riderPage(ctx, athleteId);
	const found = section(html, 'class="rynke-breakdown card card-outlined"');
	if (found === null) throw new Error("no breakdown section");
	return [
		...found.matchAll(
			/<tr><th scope="row">([\s\S]*?)<\/th><td>([^<]*)<\/td><td>([^<]*)<\/td><\/tr>/g,
		),
	].map(([, source = "", training = "", team = ""]) => [
		text(source),
		training,
		team,
	]);
}

describe("GET /me breakdown (US3a)", () => {
	it("S3-1: shows distance, elevation and each kind of team event", async () => {
		await seedBalance(ATHLETE_A, {
			distanceRynke: 7,
			elevationDm: 12400,
			elevationRynke: 5,
			elevationToNextStepDm: 7600,
			trainingRynke: 12,
			trainingMissing: 238,
			trainingWithoutVirtual: 12,
			virtualShareMissing: 155,
		});
		expect(await breakdown()).toEqual([
			["Distanz", "7", ""],
			["Höhenmeter 1.240 m", "5", ""],
			["Teamtraining 0× dabei", "0", "0"],
			["Tag Trainingswochenende 0× dabei", "0", "0"],
			["Techniktraining 0× dabei", "0", "0"],
		]);
		const { html } = await riderPage(ctx, ATHLETE_A);
		const head = html.match(
			/<table class="breakdown-table">\n<thead>([\s\S]*?)<\/thead>/,
		)?.[1];
		// The coins head the columns; their names are there for screen readers.
		expect(head).toMatch(
			/<th scope="col"><svg class="coin coin-mini"[^>]*>.*?<\/svg><span class="visually-hidden">Trainingsrynke<\/span><\/th><th scope="col"><svg class="coin coin-mini coin-team"[^>]*>.*?<\/svg><span class="visually-hidden">Teamrynke<\/span><\/th>/,
		);
	});

	it("S3-4: gives 15 Training Rynke for 3000 m", async () => {
		await seedBalance(ATHLETE_A, {
			elevationDm: 30000,
			elevationRynke: 15,
			elevationToNextStepDm: 10000,
			trainingRynke: 15,
			trainingMissing: 235,
		});
		expect((await breakdown())[1]).toEqual(["Höhenmeter 3.000 m", "15", ""]);
	});

	it("S3-5: shows 0 everywhere for a rider without rides", async () => {
		await seedBalance(ATHLETE_A);
		expect(await breakdown()).toEqual([
			["Distanz", "0", ""],
			["Höhenmeter 0 m", "0", ""],
			["Teamtraining 0× dabei", "0", "0"],
			["Tag Trainingswochenende 0× dabei", "0", "0"],
			["Techniktraining 0× dabei", "0", "0"],
		]);
		const { html } = await riderPage(ctx, ATHLETE_A);
		expect(
			text(section(html, 'class="rynke-breakdown card card-outlined"') ?? ""),
		).toContain(
			"Deine Teamtermine Für dich ist noch kein Teamtermin eingetragen.",
		);
		expect(html).not.toContain('class="rynke-events"');
	});

	it("shows the elevation for an unknown rules version (FR-013)", async () => {
		await seedBalance(ATHLETE_A, {
			elevationDm: 12400,
			elevationRynke: 5,
			elevationToNextStepDm: 7600,
			rulesVersion: 99,
		});
		expect((await breakdown())[1]).toEqual(["Höhenmeter 1.240 m", "5", ""]);
	});

	it("follows the gauges, or the summary without them", async () => {
		await seedBalance(ATHLETE_A);
		const { html } = await riderPage(ctx, ATHLETE_A);
		const order = [
			'<section class="rynke-gauges">',
			'<section class="rynke-breakdown card card-outlined">',
		].map((marker) => html.indexOf(marker));
		expect(order.every((i) => i >= 0)).toBe(true);
		expect([...order].sort((x, y) => x - y)).toEqual(order);
		expect(
			text(section(html, 'class="rynke-breakdown card card-outlined"') ?? ""),
		).toMatch(/^Woher deine Rynke kommen /);

		await seedBalance(ATHLETE_A, { rulesVersion: 99 });
		const unknown = (await riderPage(ctx, ATHLETE_A)).html;
		const summaryEnd = unknown.indexOf(
			"</section>",
			unknown.indexOf('<section id="rynke"'),
		);
		const breakdownStart = unknown.indexOf(
			'<section class="rynke-breakdown card card-outlined">',
		);
		expect(summaryEnd).toBeGreaterThan(0);
		expect(
			unknown.slice(summaryEnd + "</section>".length, breakdownStart),
		).toMatch(/^\s*$/);
	});

	it("has no breakdown before the first evaluation", async () => {
		const { html } = await riderPage(ctx, ATHLETE_A);
		expect(html).not.toContain(
			'<section class="rynke-breakdown card card-outlined">',
		);
	});
});

/** Stored per-kind sums in `TEAM_EVENT_KINDS` order: `[attended, team, training]`. */
function kindSums(
	teamTraining: [number, number, number],
	weekendDay: [number, number, number],
	technique: [number, number, number],
): TeamEventSum[] {
	return (
		[
			["team_training", teamTraining],
			["training_weekend_day", weekendDay],
			["technique_training", technique],
		] as const
	).map(([kind, [attended, team, training]]) => ({
		kind,
		attended,
		team,
		training,
	}));
}

/** The event list's items: classes and text. */
async function events(athleteId = ATHLETE_A, acceptLanguage?: string) {
	const { html } = await riderPage(ctx, athleteId, "/me", acceptLanguage);
	const list = html.match(/<ul class="rynke-events">([\s\S]*?)<\/ul>/)?.[1];
	return [
		...(list ?? "").matchAll(/<li( class="[^"]*")?>([\s\S]*?)<\/li>/g),
	].map(([, classes, inner = ""]) => ({
		classes: classes ?? "",
		text: text(inner),
	}));
}

describe("GET /me team events (US3b)", () => {
	it("S3-2: shows each kind's count and Rynke", async () => {
		await seedBalance(ATHLETE_A, {
			teamRynke: 7,
			teamMissing: 18,
			trainingRynke: 15,
			trainingMissing: 235,
			trainingWithoutVirtual: 15,
			virtualShareMissing: 152,
			teamEvents: kindSums([2, 2, 10], [0, 0, 0], [1, 5, 5]),
		});
		expect((await breakdown()).slice(2)).toEqual([
			["Teamtraining 2× dabei", "10", "2"],
			["Tag Trainingswochenende 0× dabei", "0", "0"],
			["Techniktraining 1× dabei", "5", "5"],
		]);
	});

	it("S3-3: lists the rider's events with date, kind and name, newest first", async () => {
		await seedBalance(ATHLETE_A);
		await seedRider(ctx, { athleteId: ATHLETE_B });
		const teamTraining = await insertEvent("team_training", "2026-09-08");
		const named = await insertEvent(
			"team_training",
			"2026-09-12",
			"Ausfahrt Nord",
		);
		const technique = await insertEvent(
			"technique_training",
			"2026-09-22",
			"Kurven <links> & rechts",
		);
		const otherRider = await insertEvent("training_weekend_day", "2026-09-24");
		await attendRaw(teamTraining, [ATHLETE_A]);
		await attendRaw(named, [ATHLETE_A, ATHLETE_B]);
		await attendRaw(technique, [ATHLETE_A]);
		await attendRaw(otherRider, [ATHLETE_B]);

		expect(await events()).toEqual([
			{
				classes: "",
				text: "22.09.2026 · Techniktraining · Kurven &lt;links&gt; &amp; rechts",
			},
			{ classes: "", text: "12.09.2026 · Teamtraining · Ausfahrt Nord" },
			{ classes: "", text: "08.09.2026 · Teamtraining" },
		]);
		const { html } = await riderPage(ctx, ATHLETE_A);
		expect(html).toContain("Kurven &lt;links&gt; &amp; rechts");
		expect(
			text(section(html, 'class="rynke-breakdown card card-outlined"') ?? ""),
		).toContain("Deine Teamtermine");
		expect(html).not.toContain("noch kein Teamtermin");
	});

	it("FR-033: marks an event outside the counting window as not counting", async () => {
		// The configured deadline lies past both events, so the season start
		// stands in; the deadline is covered by rider-view.test.ts.
		await seedBalance(ATHLETE_A);
		await attendRaw(await insertEvent("technique_training", "2026-08-20"), [
			ATHLETE_A,
		]);
		await attendRaw(await insertEvent("team_training", "2026-09-01"), [
			ATHLETE_A,
		]);
		expect(await events()).toEqual([
			{ classes: "", text: "01.09.2026 · Teamtraining" },
			{
				classes: ' class="event-not-counting"',
				text: "20.08.2026 · Techniktraining · zählt nicht: außerhalb des Wertungszeitraums",
			},
		]);
	});

	it("S2-6: divides the Training gauge by distance, elevation and kind", async () => {
		await seedBalance(ATHLETE_A, {
			distanceRynke: 70,
			elevationRynke: 30,
			trainingRynke: 200,
			trainingMissing: 50,
			teamRynke: 40,
			teamMissing: 0,
			teamEvents: kindSums([10, 10, 50], [4, 20, 40], [2, 10, 10]),
		});
		const [training, team] = await gauges();
		expect(training?.caption).toBe("Trainingsrynke: 200 von 250 · 80 %");
		expect(training?.legend).toEqual([
			"Distanz: 70",
			"Höhenmeter: 30",
			"Teamtraining: 50",
			"Tag Trainingswochenende: 40",
			"Techniktraining: 10",
		]);
		for (const [n, width] of [
			[1, "28.00"],
			[2, "12.00"],
			[3, "20.00"],
			[4, "16.00"],
			[5, "4.00"],
		] as const) {
			expect(training?.bar).toContain(
				`class="gauge-part gauge-part-${n}" style="width:${width}%"`,
			);
		}
		expect(team?.legend).toEqual([
			"Teamtraining: 10",
			"Tag Trainingswochenende: 20",
			"Techniktraining: 10",
		]);
		expect(team?.bar).toContain(
			'class="gauge-part gauge-part-4" style="width:50.00%"',
		);
	});

	it("keeps each source's colour when other parts are 0", async () => {
		await seedBalance(ATHLETE_A, {
			trainingRynke: 5,
			teamRynke: 5,
			teamEvents: kindSums([0, 0, 0], [0, 0, 0], [1, 5, 5]),
		});
		const [training, team] = await gauges();
		for (const [gauge, width] of [
			[training, "2.00"],
			[team, "20.00"],
		] as const) {
			expect(gauge?.bar).toBe(
				`<div class="gauge-bar" aria-hidden="true"><span class="gauge-part gauge-part-5" style="width:${width}%"></span></div>`,
			);
			expect(gauge?.legend).toEqual(["Techniktraining: 5"]);
		}
	});

	it("FR-061: names kinds and events in English", async () => {
		await seedBalance(ATHLETE_A, {
			teamRynke: 5,
			trainingRynke: 10,
			teamEvents: kindSums([0, 0, 0], [1, 5, 10], [0, 0, 0]),
		});
		await attendRaw(await insertEvent("training_weekend_day", "2026-05-09"), [
			ATHLETE_A,
		]);
		const { html } = await riderPage(ctx, ATHLETE_A, "/me", "en");
		const shown = text(
			section(html, 'class="rynke-breakdown card card-outlined"') ?? "",
		);
		expect(shown).toContain("Training-weekend day attended 1× 10 5");
		expect(shown).toContain(
			"Your team events 09/05/2026 · Training-weekend day",
		);
	});

	it("shows no kind rows for a balance stored before team events (R5)", async () => {
		await seedBalance(ATHLETE_A, { teamEvents: [], rulesVersion: 1 });
		expect((await breakdown()).map(([source]) => source)).toEqual([
			"Distanz",
			"Höhenmeter 0 m",
		]);
	});
});

/** Each ride card: its reason lines and its text below the figures. */
async function details(athleteId = ATHLETE_A, acceptLanguage?: string) {
	const { html } = await riderPage(ctx, athleteId, "/me/rides", acceptLanguage);
	return rideCards(html).map(({ html: inner }) => ({
		reasons: [
			...(
				inner.match(/<ul class="ride-reasons">([\s\S]*?)<\/ul>/)?.[1] ?? ""
			).matchAll(/<li>([\s\S]*?)<\/li>/g),
		].map((m) => text(m[1] ?? "")),
		steps: [
			...(
				inner.match(
					/<details class="ride-fix">[\s\S]*?<ol>([\s\S]*?)<\/ol>/,
				)?.[1] ?? ""
			).matchAll(/<li>([\s\S]*?)<\/li>/g),
		].map((m) => text(m[1] ?? "")),
		all: text(inner.slice(inner.indexOf("</dl>"))),
	}));
}

const FIX_HINT =
	"Du kannst die Fahrt auf Strava korrigieren oder dich an die Orga wenden.";

describe("GET /me/rides ride reasons (US4)", () => {
	beforeEach(() => seedBalance(ATHLETE_A));

	async function seedOverlap() {
		await seedRide(ATHLETE_A, {
			id: "8100001",
			start_date: "2026-10-06T08:00:00Z",
			distance_m: 80000,
			result: { counts: true, distanceRynke: 8 },
		});
		await seedRide(ATHLETE_A, {
			id: "8100002",
			start_date: "2026-10-06T08:01:00Z",
			distance_m: 78000,
			result: {
				counts: false,
				reasons: ["overlap"],
				overlapsActivityId: "8100001",
			},
		});
	}

	async function seedPause() {
		await seedRide(ATHLETE_A, {
			id: "8100003",
			distance_m: 100000,
			moving_time_s: 14400,
			elapsed_time_s: 39600,
			result: { counts: false, reasons: ["pause"] },
		});
	}

	it("S4-1: names the ride that counted instead", async () => {
		await seedOverlap();
		const [overlap] = await details();
		expect(overlap?.reasons).toEqual([
			"Doppelt aufgezeichnet: Deine Fahrt vom 06.10.2026, 08:00 Uhr, 80,0 km zählt stattdessen.",
		]);
	});

	it("S4-2: gives the paused against the moving time", async () => {
		await seedPause();
		const [pause] = await details();
		expect(pause?.reasons).toEqual([
			"Zu lange Pause: 7 h 0 min Pause bei 4 h 0 min Bewegungszeit; mehr Pause als Bewegung ist nicht erlaubt. Ab 60 km darf die Pause bis zum 1,5-Fachen der Bewegungszeit dauern, wenn die Fahrt in Bewegung im Schnitt mindestens 20 km/h hat; je 100 Höhenmeter zählen dabei wie 1 km.",
		]);
	});

	it("S4-3: lists both reasons of a slow manual entry", async () => {
		await seedRide(ATHLETE_A, {
			id: "8100004",
			distance_m: 15000,
			moving_time_s: 7200,
			is_manual: 1,
			result: { counts: false, reasons: ["manual", "too_slow"] },
		});
		const [manual] = await details();
		expect(manual?.reasons).toEqual([
			"Manuell auf Strava eingetragen.",
			"Zu langsam: 7,5 km/h im Schnitt, mindestens 10 km/h sind nötig.",
		]);
	});

	it("S4-4: explains every remaining reason with its figure and limit", async () => {
		// Newest first, one day apart; the ride before the season start is last.
		const rides: Omit<SeedRide, "id">[] = [
			{ is_flagged: 1, result: { counts: false, reasons: ["flagged"] } },
			{
				distance_m: 45010,
				moving_time_s: 3600,
				result: { counts: false, reasons: ["too_fast"] },
			},
			{
				elevation_gain_m: 1500.4,
				moving_time_s: 3600,
				result: { counts: false, reasons: ["climbing_rate"] },
			},
			{
				sport_type: "EBikeRide",
				result: { counts: false, reasons: ["excluded_sport_type"] },
			},
			{
				start_date: "2026-08-20T08:00:00Z",
				result: { counts: false, reasons: ["outside_window"] },
			},
			// After the season start, so past the deadline, under any rules version.
			{
				result: {
					counts: false,
					reasons: ["outside_window"],
					rulesVersion: 99,
				},
			},
		];
		for (const [i, seeded] of rides.entries()) {
			await seedRide(ATHLETE_A, {
				id: String(8100010 + i),
				start_date: `2026-09-${30 - i}T08:00:00Z`,
				...seeded,
			});
		}
		expect((await details()).map((d) => d.reasons)).toEqual([
			[
				"Strava hat die Fahrt markiert. Wenn du anderer Meinung bist, kläre das bitte mit Strava.",
			],
			[
				"Zu schnell für eine Radfahrt: 45,1 km/h im Schnitt, höchstens 45 km/h sind erlaubt.",
			],
			[
				"Zu viele Höhenmeter für die Zeit: 1.501 m/h bergauf, höchstens 1.500 m/h sind erlaubt.",
			],
			["E-Bike-Fahrt zählt nicht für Rynke."],
			["Nach dem Stichtag am 30.06.2027."],
			["Vor dem Saisonstart am 01.09.2026."],
		]);
	});

	it("S4-5: marks a counting virtual ride", async () => {
		await seedRide(ATHLETE_A, {
			id: "8100020",
			sport_type: "VirtualRide",
			result: { counts: true, distanceRynke: 4, isVirtual: true },
		});
		const [virtual] = await details();
		expect(virtual?.all).toContain("· virtuell");
		expect(virtual?.reasons).toEqual([]);
	});

	it("S4-6: says a ride with an unknown figure may still change", async () => {
		await seedRide(ATHLETE_A, {
			id: "8100021",
			elapsed_time_s: null,
			result: {
				counts: true,
				distanceRynke: 4,
				unknownFigures: ["elapsed_time"],
			},
		});
		const [unknown] = await details();
		expect(unknown?.all).toContain(
			"Die Gesamtzeit mit Pausen fehlt noch, deshalb ist die Pausenregel noch nicht geprüft. Das Ergebnis kann sich noch ändern.",
		);
	});

	it("S4-7: offers the fix hint once, only for what the rider can fix", async () => {
		await seedOverlap();
		await seedPause();
		await seedRide(ATHLETE_A, {
			id: "8100030",
			start_date: "2026-04-01T08:00:00Z",
			is_manual: 1,
			result: { counts: false, reasons: ["manual", "pause"] },
		});
		await seedRide(ATHLETE_A, {
			id: "8100031",
			start_date: "2026-03-01T08:00:00Z",
			is_flagged: 1,
			result: { counts: false, reasons: ["flagged"] },
		});
		const hints = (await details()).map(
			(d) => d.all.split(FIX_HINT).length - 1,
		);
		// Newest first: overlap, counted ride, pause, manual + pause, flagged.
		expect(hints).toEqual([0, 0, 1, 1, 0]);
	});

	// Feature 036 contracts/ride-card.md: crop, then wait for the re-check; no
	// new title (#274). A manual entry alone keeps its few minutes.
	it("folds the steps for its reasons under the fix hint", async () => {
		await seedPause();
		await seedRide(ATHLETE_A, {
			id: "8100032",
			start_date: "2026-04-01T08:00:00Z",
			is_manual: 1,
			result: { counts: false, reasons: ["manual"] },
		});
		await seedRide(ATHLETE_A, {
			id: "8100033",
			start_date: "2026-03-01T08:00:00Z",
			is_flagged: 1,
			result: { counts: false, reasons: ["flagged"] },
		});
		await seedRide(ATHLETE_A, {
			id: "8100034",
			start_date: "2026-02-01T08:00:00Z",
			is_manual: 1,
			result: { counts: false, reasons: ["manual", "too_slow"] },
		});
		const crop =
			"Korrigiere die Fahrt auf Strava: Schneide ab, was nicht dazugehört, etwa die lange Pause, eine Strecke mit Bahn oder Auto oder eine Aufzeichnung, die nach der Fahrt weiterlief.";
		const recheck =
			"Danach musst du nichts weiter tun. Die App schaut regelmäßig bei Strava nach und übernimmt die Änderung von selbst, meist nach ein paar Stunden, spätestens nach 24 Stunden. Tut sich dann nichts, wende dich an die Orga.";
		const manual =
			"Hast du die Fahrt aufgezeichnet, lade die Aufzeichnung auf Strava hoch und lösche den manuellen Eintrag.";
		const wait =
			"Nach ein paar Minuten ist die Fahrt hier neu bewertet. Ändert sich nichts, wende dich an die Orga.";
		// Newest first: pause, manual, flagged, manual and too slow.
		expect((await details()).map((d) => d.steps)).toEqual([
			[crop, recheck],
			[manual, wait],
			[],
			[crop, manual, recheck],
		]);
	});

	// SC-008: no step and no hint mentions the ride's title, in any language.
	it.each<[Locale, RegExp]>([
		["de", /titel/i],
		["en", /title/i],
		["da", /titel/i],
		["nb", /tittel/i],
		["sv", /titel/i],
		["fi", /otsik/i],
		["is", /titil|titli/i],
		["fr", /titre/i],
		["nl", /titel/i],
		["lt", /pavadinim/i],
	])("never asks for a new title in %s", async (lang, title) => {
		await seedPause();
		const [card] = await details(ATHLETE_A, lang);
		expect(card?.steps).toHaveLength(2);
		for (const step of card?.steps ?? []) expect(step).not.toMatch(title);
		const catalog = CATALOGS[lang];
		for (const [id, value] of Object.entries(catalog)) {
			if (id.startsWith("rynke.ride.fix") && typeof value === "string") {
				expect(value, id).not.toMatch(title);
			}
		}
	});

	it("explains an unknown code in general words", async () => {
		await seedRide(ATHLETE_A, {
			id: "8100040",
			result: { counts: false, reasons: ["new_rule" as ReasonCode] },
		});
		const { status } = await riderPage(ctx, ATHLETE_A);
		expect(status).toBe(200);
		const [unknown] = await details();
		expect(unknown?.reasons).toEqual([
			"Zählt nach den aktuellen Regeln nicht.",
		]);
	});

	it("FR-061: explains the reasons in English", async () => {
		await seedOverlap();
		await seedPause();
		const [overlap, , pause] = await details(ATHLETE_A, "en");
		expect(overlap?.reasons).toEqual([
			"Recorded twice: your ride of 06/10/2026, 08:00, 80.0 km counts instead.",
		]);
		expect(pause?.reasons).toEqual([
			"Paused too long: 7 h 0 min paused for 4 h 0 min moving time; pausing longer than moving is not allowed. From 60 km, a ride may pause up to 1.5 times its moving time if it averages at least 20 km/h while moving; every 100 m climbed counts as 1 km.",
		]);
	});
});

describe("GET /me/rides ride cards (US1, 011 US2)", () => {
	beforeEach(() => seedBalance(ATHLETE_A));

	it("S1-6: shows a counting ride's Rynke and metres", async () => {
		await seedRide(ATHLETE_A, {
			id: "8100001",
			start_date: "2026-10-06T08:00:00Z",
			distance_m: 79000,
			elevation_gain_m: 1240,
			result: { counts: true, distanceRynke: 7, elevationDm: 12400 },
		});
		const { html } = await riderPage(ctx, ATHLETE_A, "/me/rides");
		const [card, ...more] = rideCards(html);
		expect(more).toEqual([]);
		expect(card?.status).toBe("ride-counting");
		expect(card?.cells).toEqual([
			"06.10.2026",
			"79,0 km",
			"zählt 🪙",
			"7",
			"1.240 m",
		]);
		// No elevation Rynke per ride, anywhere (FR-040).
		expect(card?.meta).toBe("Radfahrt · 1.240 m");
		expect(
			text(card?.html.match(/<p class="ride-strava">[\s\S]*?<\/p>/)?.[0] ?? ""),
		).toBe("View on Strava");
		// Nothing to explain: no disclosure.
		expect(card?.why).toBeNull();
		expect(html).toContain('<ol class="ride-list">');
		expect(html).not.toContain("<table");
	});

	it("shows a counting ride under 10 km without the coin (020 FR-011)", async () => {
		await seedRide(ATHLETE_A, {
			id: "8100001",
			start_date: "2026-10-06T08:00:00Z",
			distance_m: 7400,
			elevation_gain_m: 40,
			result: { counts: true, distanceRynke: 0, elevationDm: 400 },
		});
		const { html } = await riderPage(ctx, ATHLETE_A, "/me/rides");
		const [card] = rideCards(html);
		expect(card?.status).toBe("ride-counting");
		expect(card?.cells).toEqual(["06.10.2026", "7,4 km", "zählt", "0", "40 m"]);
	});

	it("S1-7: shows a ride that doesn't count with nothing, reasons open", async () => {
		await seedRide(ATHLETE_A, {
			id: "8100001",
			start_date: "2026-10-05T08:00:00Z",
			distance_m: 30000,
			result: { counts: false, reasons: ["too_slow"] },
		});
		const { html } = await riderPage(ctx, ATHLETE_A, "/me/rides");
		const [card] = rideCards(html);
		expect(card?.status).toBe("ride-not-counting");
		expect(card?.cells).toEqual([
			"05.10.2026",
			"30,0 km",
			"zählt nicht",
			"0",
			"0 m",
		]);
		expect(card?.open).toBe(true);
		expect(card?.why).toContain('<summary class="tap">Warum?</summary>');
	});

	it("S1-8: shows a ride without a result as being evaluated", async () => {
		await seedRide(ATHLETE_A, {
			id: "8100001",
			start_date: "2026-10-04T08:00:00Z",
			distance_m: 40000,
		});
		const { html } = await riderPage(ctx, ATHLETE_A, "/me/rides");
		const [card] = rideCards(html);
		expect(card?.status).toBe("ride-pending");
		expect(card?.cells).toEqual([
			"04.10.2026",
			"40,0 km",
			"Wird ausgewertet",
			"–",
			"–",
		]);
		expect(card?.open).toBe(false);
	});

	it("keeps a counting ride's explanation closed (clarification Q5)", async () => {
		await seedRide(ATHLETE_A, {
			id: "8100001",
			result: {
				counts: true,
				distanceRynke: 4,
				unknownFigures: ["elapsed_time"],
			},
		});
		const { html } = await riderPage(ctx, ATHLETE_A, "/me/rides");
		const [card] = rideCards(html);
		expect(card?.why).toMatch(/^<details class="ride-why"><summary/);
		expect(card?.open).toBe(false);
	});

	it("marks a virtual ride in its meta line", async () => {
		await seedRide(ATHLETE_A, {
			id: "8100001",
			sport_type: "VirtualRide",
			elevation_gain_m: 300,
			result: {
				counts: true,
				distanceRynke: 4,
				elevationDm: 3000,
				isVirtual: true,
			},
		});
		const { html } = await riderPage(ctx, ATHLETE_A, "/me/rides");
		expect(rideCards(html)[0]?.meta).toBe("Virtuelle Fahrt · 300 m · virtuell");
	});

	it("labels the figures", async () => {
		await seedRide(ATHLETE_A, { id: "8100001" });
		const { html } = await riderPage(ctx, ATHLETE_A, "/me/rides");
		expect(rideCards(html)[0]?.labels).toEqual([
			"Distanz",
			"Trainingsrynke",
			"Gezählte Höhenmeter",
		]);
	});
});

describe("GET /me/rides paging (US5)", () => {
	beforeEach(() => seedBalance(ATHLETE_A));

	/** The ride list's rows, the season's total and the link to the newest. */
	async function pager(path: string) {
		const { html } = await riderPage(ctx, ATHLETE_A, path);
		const rides = section(html, 'id="rides"') ?? "";
		return {
			html,
			rows: mainRows(html),
			total: text(
				rides.match(/<p class="rides-total">([\s\S]*?)<\/p>/)?.[1] ?? "",
			),
			newest:
				rides.match(/<p class="rides-newest"><a [^>]*href="([^"]*)"/)?.[1] ??
				null,
		};
	}

	// One ride a day from 2026-10-06 back, so ride n (1 = newest) is dated
	// 2026-10-06 minus n - 1 days.
	const DAY_1 = "06.10.2026";
	const DAY_21 = "16.09.2026";
	const DAY_41 = "27.08.2026";
	const DAY_45 = "23.08.2026";

	it("S5-1: shows the 20 newest and the season's total", async () => {
		await seedRides(ATHLETE_A, 45, "2026-10-06");
		const page = await pager("/me/rides");
		expect(page.rows).toHaveLength(20);
		expect(page.rows[0]?.[0]).toBe(DAY_1);
		expect(page.total).toBe("45 Fahrten in dieser Saison");
		expect(page.newest).toBeNull();
		expect(page.html).not.toContain("pager");
	});

	it("S5-2: pages through the older rides", async () => {
		await seedRides(ATHLETE_A, 45, "2026-10-06");

		const second = await pager("/me/rides?page=2");
		expect(second.rows).toHaveLength(20);
		expect(second.rows[0]?.[0]).toBe(DAY_21);
		expect(second.newest).toBe("/me/rides");

		const third = await pager("/me/rides?page=3");
		expect(third.rows.map((row) => row[0])).toEqual([
			DAY_41,
			"26.08.2026",
			"25.08.2026",
			"24.08.2026",
			DAY_45,
		]);
		expect(third.newest).toBe("/me/rides");
	});

	it("S5-3: shows no total and no continuous list for 20 rides", async () => {
		await seedRides(ATHLETE_A, 20, "2026-10-06");
		const page = await pager("/me/rides");
		expect(page.rows).toHaveLength(20);
		expect(page.html).not.toContain('class="rides-total"');
		expect(page.html).not.toContain("data-lazy");
	});

	it("S5-5: names a ride on page 1 that a ride on page 3 overlaps", async () => {
		await seedRides(ATHLETE_A, 44, "2026-10-06");
		await seedRide(ATHLETE_A, {
			id: "8100001",
			start_date: "2026-08-01T09:30:00Z",
			result: {
				counts: false,
				reasons: ["overlap"],
				overlapsActivityId: "8000001",
			},
		});
		const { html } = await riderPage(ctx, ATHLETE_A, "/me/rides?page=3");
		expect(text(html)).toContain(
			`Doppelt aufgezeichnet: Deine Fahrt vom ${DAY_1}, 08:00 Uhr, 40,0 km zählt stattdessen.`,
		);
	});

	it("shows the last page for a page past the end", async () => {
		await seedRides(ATHLETE_A, 45, "2026-10-06");
		const page = await pager("/me/rides?page=99");
		expect(page.rows).toHaveLength(5);
		expect(page.rows[0]?.[0]).toBe(DAY_41);
	});

	it("shows page 1 for a page that isn't a number", async () => {
		await seedRides(ATHLETE_A, 45, "2026-10-06");
		const page = await pager("/me/rides?page=abc");
		expect(page.rows[0]?.[0]).toBe(DAY_1);
		expect(page.newest).toBeNull();
	});

	it("SC-005: pages through 500 rides by the rider's index", async () => {
		await seedRides(ATHLETE_A, 500, "2026-10-06");
		for (const path of ["/me/rides", "/me/rides?page=25"]) {
			const page = await pager(path);
			expect(page.rows).toHaveLength(20);
		}
		expect((await pager("/me/rides?page=25")).total).toBe(
			"500 Fahrten in dieser Saison",
		);

		const { results } = await env.DB.prepare(
			`EXPLAIN QUERY PLAN ${RIDE_PAGE_SQL}`,
		)
			.bind(ATHLETE_A, 25)
			.all<{ detail: string }>();
		const plan = results.map((row) => row.detail);
		expect(plan.some((step) => step.includes("activities_by_rider"))).toBe(
			true,
		);
		// The outer table is `a`, the joined one `c`: no step reads a whole table.
		expect(
			plan.filter(
				(step) =>
					/^SCAN (a|c|activities)\b/.test(step) && !step.includes("USING"),
			),
		).toEqual([]);
	});

	/** The `href` and text of every link to Strava, and the card count. */
	async function stravaLinks(path: string, acceptLanguage?: string) {
		const { html } = await riderPage(ctx, ATHLETE_A, path, acceptLanguage);
		return {
			details: rideCards(html).length,
			links: [
				...html.matchAll(
					/<a class="tap strava-activity" href="([^"]*)">([\s\S]*?)<\/a>/g,
				),
			].map(([, href, label]) => ({ href, text: text(label ?? "") })),
		};
	}

	/** Seeded by `seedRides`, ride n (1 = newest) has ID 8_000_000 + n. */
	const hrefs = (from: number, to: number) =>
		Array.from(
			{ length: to - from + 1 },
			(_, i) => `https://www.strava.com/activities/${8_000_000 + from + i}`,
		);

	it("SC-001: links every ride on pages 1 and 3 to Strava (008 FR-009)", async () => {
		await seedRides(ATHLETE_A, 45, "2026-10-06");
		for (const [path, expected] of [
			["/me/rides?page=1", hrefs(1, 20)],
			["/me/rides?page=3", hrefs(41, 45)],
		] as const) {
			const page = await stravaLinks(path);
			expect(page.links.map((link) => link.href)).toEqual(expected);
			expect(page.links).toHaveLength(page.details);
			expect(new Set(page.links.map((link) => link.text))).toEqual(
				new Set(["View on Strava"]),
			);
		}
		const english = await stravaLinks("/me/rides?page=1", "en");
		expect(english.links.map((link) => link.href)).toEqual(hrefs(1, 20));
		expect(new Set(english.links.map((link) => link.text))).toEqual(
			new Set(["View on Strava"]),
		);
	});

	it("links a private ride like any other (008 FR-011, S1-3)", async () => {
		await seedRide(ATHLETE_A, { id: "8900201", is_private: 1 });
		const page = await stravaLinks("/me/rides");
		expect(page.links.map((link) => link.href)).toEqual([
			"https://www.strava.com/activities/8900201",
		]);
	});
});

/**
 * The text of the Overview's notice and of the rules row in Settings, where
 * they moved (issue #92); the notice is `null` when absent.
 */
async function rulesAndNotice(athleteId = ATHLETE_A, acceptLanguage?: string) {
	const { html } = await riderPage(ctx, athleteId, "/me", acceptLanguage);
	const settings = (
		await riderPage(ctx, athleteId, "/me/settings", acceptLanguage)
	).html;
	const notice = section(html, 'class="notice" role="status"');
	const rules =
		settings.match(/<li id="settings-rules">([\s\S]*?)<\/li>/)?.[1] ?? null;
	return {
		html,
		settings,
		rulesRow: rules,
		notice: notice === null ? null : text(notice),
		rules: rules === null ? null : text(rules),
	};
}

/** The version in effect, and a newer one a stale balance can't carry yet. */
const VERSION = CURRENT_RULES.version;
const NEXT = VERSION + 1;

const UPDATING = "Seit dem 02.01.2027 gelten neue Regeln.";

describe("GET /me rules and notices (US6)", () => {
	it("S6-1: names the rules version, the window and the handout", async () => {
		await seedBalance(ATHLETE_A);
		const { html, rulesRow, notice, rules } = await rulesAndNotice();
		expect(rules).toContain(
			`Regel-Version ${VERSION}, gültig seit dem 02.01.2027.`,
		);
		expect(rules).toContain(
			"Es zählt alles vom 01.09.2026 bis zum 30.06.2027.",
		);
		const link = rulesRow?.match(/<a class="tap" href="([^"]*)">([^<]*)<\/a>/);
		expect(link?.[1]).toBe(artUrl(hamburg.rulesHandout.path));
		expect(link?.[2]).toBe("Die Regeln als PDF");
		expect(notice).toBeNull();
		expect(html).not.toContain("gelten neue Regeln");
	});

	it("S6-2: says the numbers are being updated to other rules", async () => {
		await seedBalance(ATHLETE_A, {
			rulesVersion: NEXT,
			rulesEffectiveDate: "2026-11-01",
		});
		const { html, notice, rules } = await rulesAndNotice();
		expect(notice).toContain(UPDATING);
		expect(notice).toContain(
			`bis dahin siehst du sie nach Regel-Version ${NEXT}.`,
		);
		expect(rules).toContain(
			`Regel-Version ${NEXT}, gültig seit dem 01.11.2026.`,
		);
		// NEXT isn't in RULES_HISTORY: no targets, no gauges (FR-013).
		expect(html).not.toContain('class="rynke-gauges"');
		expect(html).not.toContain("von 250");
	});

	it("S6-3: drops the notice once re-evaluated under the version in effect", async () => {
		await seedBalance(ATHLETE_A, { rulesVersion: NEXT });
		expect((await rulesAndNotice()).notice).toContain(UPDATING);
		await seedBalance(ATHLETE_A);
		const { notice, rules } = await rulesAndNotice();
		expect(notice).toBeNull();
		expect(rules).toContain(`Regel-Version ${VERSION}`);
	});

	it("S6-4: says nothing about a running import (015 FR-002)", async () => {
		await seedRider(ctx, { athleteId: ATHLETE_B, importStatus: "running" });
		const before = await rulesAndNotice(ATHLETE_B);
		expect(before.notice).toBeNull();
		expect(before.rules).toContain(`Regel-Version ${VERSION}`);
		expect(before.html).toContain('<section class="waiting" role="status"');

		await seedBalance(ATHLETE_B, { trainingRynke: 12, trainingMissing: 238 });
		const after = await rulesAndNotice(ATHLETE_B);
		expect(after.notice).toBeNull();
		expect(after.html).toContain('class="rynke-summary verdict card"');
		expect(after.html).not.toContain("importiert");
	});

	it("S6-5: says in English that the handout is in German", async () => {
		await seedBalance(ATHLETE_A);
		const { rules } = await rulesAndNotice(ATHLETE_A, "en");
		expect(rules).toContain(`Rules version ${VERSION}, in effect since`);
		expect(rules).toContain("in German");
	});

	it("S6-6: starts no evaluation however often it is opened", async () => {
		await seedBalance(ATHLETE_A, { rulesVersion: NEXT });
		for (let i = 0; i < 3; i++) {
			expect((await rulesAndNotice()).notice).toContain(UPDATING);
		}
		expect(ctx.queue.sent).toEqual([]);
		expect(fake.calls).toEqual([]);
	});
});

describe("GET /me isolation and access (US1)", () => {
	it("S1-10: shows each rider only their own figures", async () => {
		await seedRider(ctx, { athleteId: ATHLETE_B });
		await seedBalance(ATHLETE_A, { trainingRynke: 111, trainingMissing: 139 });
		await seedBalance(ATHLETE_B, { trainingRynke: 222, trainingMissing: 28 });
		await seedRide(ATHLETE_A, {
			id: "8100001",
			distance_m: 51000,
			result: { counts: true, distanceRynke: 5 },
		});
		await seedRide(ATHLETE_B, {
			id: "8200001",
			distance_m: 93000,
			result: { counts: true, distanceRynke: 9 },
		});

		const shown = async (athleteId: string) =>
			text(
				(await riderPage(ctx, athleteId)).html +
					(await riderPage(ctx, athleteId, "/me/rides")).html,
			);

		const a = await shown(ATHLETE_A);
		expect(a).toContain("111 von 250");
		expect(a).toContain("51,0 km");
		expect(a).not.toContain("222 von");
		expect(a).not.toContain("93,0 km");

		const b = await shown(ATHLETE_B);
		expect(b).toContain("222 von 250");
		expect(b).toContain("93,0 km");
		expect(b).not.toContain("111 von");
		expect(b).not.toContain("51,0 km");
	});

	it("S1-11: sends a signed-out visitor to the start page", async () => {
		const res = await handleFetch(request("/me"), ctx);
		expect(res.status).toBe(302);
		expect(res.headers.get("Location")).toBe("/");
	});

	it("SC-004: only reads", async () => {
		await seedBalance(ATHLETE_A, { trainingRynke: 12, trainingMissing: 238 });
		await seedRide(ATHLETE_A, {
			id: "8100001",
			result: { counts: true, distanceRynke: 4 },
		});
		await seedRide(ATHLETE_A, { id: "8100002" });
		const counts = await readOnlyCounts();
		const rows = await snapshot(ATHLETE_A);

		expect((await riderPage(ctx, ATHLETE_A)).status).toBe(200);

		expect(await readOnlyCounts()).toEqual(counts);
		expect(await snapshot(ATHLETE_A)).toEqual(rows);
		expect(ctx.queue.sent).toEqual([]);
		expect(fake.calls).toEqual([]);
	});

	it("SC-004: only reads, with attendance", async () => {
		await seedBalance(ATHLETE_A, {
			teamRynke: 1,
			trainingRynke: 5,
			teamEvents: kindSums([1, 1, 5], [0, 0, 0], [0, 0, 0]),
		});
		await attendRaw(await insertEvent("team_training", "2026-05-12"), [
			ATHLETE_A,
		]);
		const counts = await readOnlyCounts();
		const attendance = await attendanceRows();
		const rows = await snapshot(ATHLETE_A);

		expect((await riderPage(ctx, ATHLETE_A)).status).toBe(200);

		expect(await readOnlyCounts()).toEqual(counts);
		expect(await attendanceRows()).toEqual(attendance);
		expect(await snapshot(ATHLETE_A)).toEqual(rows);
		expect(ctx.queue.sent).toEqual([]);
		expect(fake.calls).toEqual([]);
	});

	it("SC-004: paging only reads", async () => {
		await seedBalance(ATHLETE_A);
		await seedRides(ATHLETE_A, 45, "2026-10-06");
		const counts = await readOnlyCounts();
		const rows = await snapshot(ATHLETE_A);

		for (const path of [
			"/me",
			"/me/rides",
			"/me/rides?page=2",
			"/me/rides?page=3",
		]) {
			expect((await riderPage(ctx, ATHLETE_A, path)).status).toBe(200);
		}

		expect(await readOnlyCounts()).toEqual(counts);
		expect(await snapshot(ATHLETE_A)).toEqual(rows);
		expect(ctx.queue.sent).toEqual([]);
		expect(fake.calls).toEqual([]);
	});

	it("places the sections after the greeting, without rides or consent", async () => {
		await seedBalance(ATHLETE_A);
		await seedRide(ATHLETE_A, { id: "8100001" });
		const { html } = await riderPage(ctx, ATHLETE_A);
		const order = [
			'<p class="greeting">',
			'<section id="rynke" class="rynke-summary verdict card">',
			'<section class="rynke-breakdown card card-outlined">',
		].map((marker) => html.indexOf(marker));
		expect(order.every((i) => i >= 0)).toBe(true);
		expect([...order].sort((x, y) => x - y)).toEqual(order);
		expect(html).not.toContain('<section id="rides">');
		expect(html).not.toContain("<h2>Deine Zustimmung</h2>");
	});
});
