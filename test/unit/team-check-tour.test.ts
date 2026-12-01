import { describe, expect, it } from "vitest";
import { parseJsonc, tourProblems } from "../../scripts/team-check.mjs";

// `import.meta.glob` is declared in test/unit/dev-guard.test.ts.
const FILES = import.meta.glob("../../wrangler.jsonc", {
	query: "?raw",
	import: "default",
	eager: true,
});

// The tour is team settings (feature 051 contracts/team-config.md): all three
// vars or none, after the deadline and inside the season, and a team with a
// tour records the Tour de Paris.

const season = {
	SEASON_START_DATE: "2026-09-01",
	QUALIFICATION_START_DATE: "2026-09-01",
	QUALIFICATION_DEADLINE: "2027-06-30",
};
const tour = {
	...season,
	TOUR_START_DATE: "2027-07-03",
	TOUR_END_DATE: "2027-07-10",
	TOUR_START_TOWN: "Hamburg",
};
const none = {
	...season,
	TOUR_START_DATE: "",
	TOUR_END_DATE: "",
	TOUR_START_TOWN: "",
};
const team = { id: "x", eventKinds: ["team_training", "tour_de_paris"] };
const where = "team x: env.x vars: ";

describe("tourProblems", () => {
	it("accepts a tour after the deadline inside the season", () => {
		expect(tourProblems(tour, team)).toEqual([]);
	});

	it("accepts no tour, with or without the Tour de Paris", () => {
		expect(tourProblems(none, team)).toEqual([]);
		expect(tourProblems(none, { id: "x", eventKinds: [] })).toEqual([]);
	});

	it("refuses some set and some empty", () => {
		expect(tourProblems({ ...tour, TOUR_START_TOWN: "" }, team)).toEqual([
			`${where}TOUR_*: set all three or none`,
		]);
	});

	it("refuses a date that isn't one", () => {
		expect(
			tourProblems({ ...tour, TOUR_START_DATE: "2027-07-32" }, team),
		).toEqual([`${where}TOUR_START_DATE: "2027-07-32", not a date`]);
	});

	it("refuses a first day on or before the deadline", () => {
		expect(
			tourProblems({ ...tour, TOUR_START_DATE: "2027-06-30" }, team),
		).toEqual([
			`${where}TOUR_START_DATE: "2027-06-30", not after QUALIFICATION_DEADLINE "2027-06-30"`,
		]);
	});

	it("refuses a last day after the season end", () => {
		expect(
			tourProblems({ ...tour, TOUR_END_DATE: "2027-09-01" }, team),
		).toEqual([
			`${where}TOUR_END_DATE: "2027-09-01", after the season end "2027-08-31"`,
		]);
	});

	it("accepts a last day on the season end", () => {
		expect(
			tourProblems({ ...tour, TOUR_END_DATE: "2027-08-31" }, team),
		).toEqual([]);
	});

	it("refuses a last day before the first", () => {
		expect(
			tourProblems({ ...tour, TOUR_END_DATE: "2027-07-02" }, team),
		).toEqual([
			`${where}TOUR_END_DATE: "2027-07-02", before TOUR_START_DATE "2027-07-03"`,
		]);
	});

	it("refuses a start town over 60 characters or blank", () => {
		expect(
			tourProblems({ ...tour, TOUR_START_TOWN: "x".repeat(61) }, team),
		).toEqual([`${where}TOUR_START_TOWN: 1 to 60 characters`]);
		expect(tourProblems({ ...tour, TOUR_START_TOWN: "  " }, team)).toEqual([
			`${where}TOUR_START_TOWN: 1 to 60 characters`,
		]);
	});

	it("refuses a tour without the Tour de Paris among the event kinds", () => {
		expect(
			tourProblems(tour, { id: "x", eventKinds: ["team_training"] }),
		).toEqual(["team x: eventKinds: a tour, but no Tour de Paris"]);
	});

	it("accepts every block in wrangler.jsonc", () => {
		const wrangler = parseJsonc(Object.values(FILES)[0] ?? "") as {
			env: Record<string, { vars: Record<string, string> }>;
		};
		for (const [name, block] of Object.entries(wrangler.env)) {
			const id = name.replace(/^sandbox-/, "");
			expect(
				tourProblems(block.vars, { id, eventKinds: ["tour_de_paris"] }),
				name,
			).toEqual([]);
		}
	});
});
