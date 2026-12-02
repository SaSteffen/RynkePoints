import { beforeEach, describe, expect, it } from "vitest";
import { escapeHtml } from "../../src/http/html";
import { CATALOGS } from "../../src/i18n/catalogs";
import { makeCtx, resetDb, seedRider } from "../support/ctx";
import { riderPage, seedBalance, seedRide } from "../support/rider-view";

// The Team tab after the qualification deadline (feature 051 US3, FR-010–
// FR-012): the Rynke parts wait under a note as before the window opens, the
// team total keeps its figure as at the deadline, and the km chart and ranking
// run to today. The test season's deadline is 30 June 2027. Synthetic riders
// only.

const { de } = CATALOGS;

const at = (date: string) =>
	makeCtx({ now: Date.parse(`${date}T10:00:00Z`) / 1000 });
const after = at("2027-07-02");
const onDeadline = at("2027-06-30");

const VIEWER = "931001";
const OTHER = "931002";

const NOTE = `<p class="before-window-note">${escapeHtml(de["team.afterDeadline"]).replace("{date}", "30.06.2027")}</p>`;
const FADED =
	'<div class="before-window"><div class="before-window-card" inert aria-hidden="true">';

function sectionOf(page: string, open: string, close: string): string {
	const start = page.indexOf(open);
	if (start < 0) return "";
	return page.slice(start, page.indexOf(close, start) + close.length);
}

/** The `href` and `aria-current` of each link of "Rank by". */
function rankBy(page: string) {
	return [
		...sectionOf(page, '<nav class="list-scope rank-by"', "</nav>").matchAll(
			/<a [^>]*href="([^"]*)"([^>]*)>/g,
		),
	].map((m) => ({
		href: m[1],
		current: (m[2] ?? "").includes('aria-current="true"'),
	}));
}

beforeEach(async () => {
	await resetDb();
	for (const [id, name, rynke, km] of [
		[VIEWER, "Ottilie", 120, 40],
		[OTHER, "Waltraud", 80, 30],
	] as const) {
		await seedRider(after, { athleteId: id, firstName: name });
		await seedBalance(id, { trainingRynke: rynke, teamRynke: 10 });
		await seedRide(id, {
			id: `${id}1`,
			start_date: "2027-06-20T07:00:00Z",
			start_date_local: "2027-06-20T09:00:00Z",
			distance_m: 50_000,
			result: { counts: true, distanceRynke: 5, elevationDm: 0 },
		});
		// After the deadline: in the km figures, never in Rynke.
		await seedRide(id, {
			id: `${id}2`,
			start_date: "2027-07-01T07:00:00Z",
			start_date_local: "2027-07-01T09:00:00Z",
			distance_m: km * 1000,
			result: {
				counts: false,
				reasons: ["after_deadline"],
				distanceRynke: 0,
				elevationDm: 0,
			},
		});
	}
});

describe("GET /team after the deadline (051 US3)", () => {
	it("keeps the team total and says it is as at the deadline", async () => {
		const { html } = await riderPage(after, VIEWER, "/team");
		const total = sectionOf(html, '<section class="team-total', "</section>");
		expect(total).toContain('<span class="rynke-amount">200</span>');
		expect(total).toContain(
			`<p class="team-total-week">${escapeHtml(de["team.total.afterDeadline"]).replace("{date}", "30.06.2027")}</p>`,
		);
		expect(total).not.toContain("before-window");
	});

	it("puts the peloton under the note", async () => {
		const { html } = await riderPage(after, VIEWER, "/team");
		expect(html).toContain(`${FADED}<figure class="peloton`);
		expect(html).toContain(NOTE);
	});

	it("draws the team's km week by week to today, the ride after the deadline in", async () => {
		const { html } = await riderPage(after, VIEWER, "/team");
		const chart = sectionOf(html, '<figure class="team-chart', "</figure>");
		expect(chart).toContain(escapeHtml(de["team.ride.chart.heading"]));
		expect(chart).not.toContain("before-window");
		expect(html.match(/<figure class="team-chart/g)).toHaveLength(1);
		const rows = [
			...chart.matchAll(
				/<tr><td>([^<]*)<\/td><td>([^<]*)<\/td><td>([^<]*)<\/td><\/tr>/g,
			),
		].map((m) => [m[1], m[2]]);
		// Season start to today: 100 km by 20 June, 170 km with 1 July's.
		expect(rows.at(-1)).toEqual(["02.07.2027", "170,0"]);
	});

	it("opens the ranking on km, counting the rides after the deadline", async () => {
		const { html } = await riderPage(after, VIEWER, "/team");
		expect(rankBy(html)[0]).toEqual({ href: "/team?by=rynke", current: false });
		const board = sectionOf(html, '<section class="leaderboard', "</section>");
		expect(board).not.toContain("before-window");
		expect(board).toContain("90,0");
	});

	it("fades the Rynke ranking's place card and list under the note", async () => {
		const { html } = await riderPage(after, VIEWER, "/team?by=rynke");
		const place = sectionOf(html, '<div class="before-window">', "</section>");
		expect(place).toContain('<section class="my-place');
		const board = sectionOf(html, '<section class="leaderboard', "</section>");
		expect(board).toContain('<div class="before-window">');
		expect(board).toContain(NOTE);
	});

	it("fades the Team view's ranking and chart under the note (FR-011)", async () => {
		const { html } = await riderPage(after, VIEWER, "/team?kind=team");
		expect(html).toContain(`${FADED}<section class="leaderboard`);
		expect(html).toContain(`${FADED}<figure class="team-chart`);
		expect(html).toContain(NOTE);
	});

	it("is as before on the deadline day (FR-029)", async () => {
		const { html } = await riderPage(onDeadline, VIEWER, "/team");
		expect(html).not.toContain("before-window");
		expect(html).not.toContain(
			escapeHtml(de["team.total.afterDeadline"]).split("{date}")[0] ?? "",
		);
		expect(rankBy(html)[0]).toEqual({ href: "/team", current: true });
		const { html: team } = await riderPage(
			onDeadline,
			VIEWER,
			"/team?kind=team",
		);
		expect(team).not.toContain("before-window");
	});
});
