import { describe, expect, it } from "vitest";
import type { CountingWindow } from "../../src/rynke/rules";
import {
	stagesOf,
	type Tour,
	type TourDayRow,
	tourOf,
} from "../../src/rynke/tour";

// The tour and its stages (feature 051 data-model.md, FR-014c–FR-021): derived
// from the team settings and the tour days, never stored.

const window: CountingWindow = {
	seasonStart: "2026-09-01",
	windowStart: "2026-09-01",
	deadline: "2027-06-30",
};
const tour: Tour = {
	first: "2027-07-03",
	last: "2027-07-10",
	startTown: "Hamburg",
};
const TOWNS: [string, number][] = [
	["Bremen", 120],
	["Osnabrück", 180],
	["Arnheim", 131],
	["Antwerpen", 190],
	["Lille", 140],
	["Compiègne", 160],
	["Paris", 283],
	["Paris", 40],
];

function days(
	set: (i: number) => Partial<TourDayRow> = () => ({}),
): TourDayRow[] {
	return TOWNS.map(([town, km], i) => ({
		event_id: 100 + i,
		event_date: `2027-07-${String(3 + i).padStart(2, "0")}`,
		stage_town: town,
		stage_km: km,
		attended: 0,
		...set(i),
	}));
}

describe("tourOf", () => {
	it("reads the three settings", () => {
		expect(
			tourOf({
				TOUR_START_DATE: "2027-07-03",
				TOUR_END_DATE: "2027-07-10",
				TOUR_START_TOWN: "Hamburg",
			}),
		).toEqual(tour);
	});

	it("is null without a tour", () => {
		expect(
			tourOf({ TOUR_START_DATE: "", TOUR_END_DATE: "", TOUR_START_TOWN: "" }),
		).toBeNull();
	});
});

describe("stagesOf", () => {
	it("gives one stage per date, named from the towns", () => {
		const view = stagesOf(tour, days(), "2027-07-01", window);
		expect(view.stages.map((s) => [s.day, s.date, s.name, s.km])).toEqual([
			[1, "2027-07-03", "Hamburg – Bremen", 120],
			[2, "2027-07-04", "Bremen – Osnabrück", 180],
			[3, "2027-07-05", "Osnabrück – Arnheim", 131],
			[4, "2027-07-06", "Arnheim – Antwerpen", 190],
			[5, "2027-07-07", "Antwerpen – Lille", 140],
			[6, "2027-07-08", "Lille – Compiègne", 160],
			[7, "2027-07-09", "Compiègne – Paris", 283],
			[8, "2027-07-10", "Paris", 40],
		]);
		expect(view.stages.map((s) => s.eventId)).toEqual([
			100, 101, 102, 103, 104, 105, 106, 107,
		]);
		expect(view.startTown).toBe("Hamburg");
		expect(view.totalKm).toBe(1244);
	});

	it("names a day without a town null and starts the next from the nearest earlier town", () => {
		const view = stagesOf(
			tour,
			days((i) => (i === 1 ? { stage_town: null } : {})),
			"2027-07-01",
			window,
		);
		expect(view.stages[1]?.name).toBeNull();
		expect(view.stages[2]?.name).toBe("Bremen – Arnheim");
	});

	it("leaves a date without a tour day with no event and no name", () => {
		const view = stagesOf(
			tour,
			days().filter((d) => d.event_date !== "2027-07-05"),
			"2027-07-01",
			window,
		);
		expect(view.stages).toHaveLength(8);
		expect(view.stages[2]).toMatchObject({
			day: 3,
			date: "2027-07-05",
			eventId: null,
			name: null,
			km: null,
		});
		expect(view.totalKm).toBeNull();
	});

	it("takes the lowest event of a date as its tour day", () => {
		const rows = days();
		rows.push({
			event_id: 99,
			event_date: "2027-07-03",
			stage_town: "Stade",
			stage_km: 50,
			attended: 0,
		});
		const view = stagesOf(tour, rows, "2027-07-01", window);
		expect(view.stages[0]).toMatchObject({
			eventId: 99,
			name: "Hamburg – Stade",
		});
	});

	it("is before the tour until its first day", () => {
		const view = stagesOf(tour, days(), "2027-07-02", window);
		expect(view.phase).toBe("before");
		expect(view.stages.every((s) => !s.done && !s.today)).toBe(true);
		expect(view.doneKm).toBe(0);
	});

	it("is during the tour, with days before today done", () => {
		const view = stagesOf(tour, days(), "2027-07-05", window);
		expect(view.phase).toBe("during");
		expect(view.stages.map((s) => s.done)).toEqual([
			true,
			true,
			false,
			false,
			false,
			false,
			false,
			false,
		]);
		expect(view.stages[2]?.today).toBe(true);
		expect(view.doneKm).toBe(300);
		expect(stagesOf(tour, days(), "2027-07-10", window).phase).toBe("during");
	});

	it("is after the tour from the day after the last", () => {
		const view = stagesOf(tour, days(), "2027-07-11", window);
		expect(view.phase).toBe("after");
		expect(view.stages.every((s) => s.done)).toBe(true);
		expect(view.doneKm).toBe(1244);
	});

	it("has no km figures while a stage has no km", () => {
		const view = stagesOf(
			tour,
			days((i) => (i === 4 ? { stage_km: null } : {})),
			"2027-07-05",
			window,
		);
		expect(view.totalKm).toBeNull();
		expect(view.doneKm).toBeNull();
	});

	it("shows from a week before the first day, not before the day after the deadline, to the season end", () => {
		const shows = (today: string, t = tour) =>
			stagesOf(t, days(), today, window).shows;
		expect(shows("2027-06-30")).toBe(false);
		expect(shows("2027-07-01")).toBe(true);
		expect(shows("2027-08-31")).toBe(true);
		expect(shows("2027-09-01")).toBe(false);
		const late = { ...tour, first: "2027-07-20", last: "2027-07-27" };
		expect(shows("2027-07-12", late)).toBe(false);
		expect(shows("2027-07-13", late)).toBe(true);
	});

	it("marks the days the viewer is recorded at", () => {
		const view = stagesOf(
			tour,
			days((i) => ({ attended: i < 2 ? 1 : 0 })),
			"2027-07-05",
			window,
		);
		expect(view.stages.map((s) => s.attendedByViewer)).toEqual([
			true,
			true,
			false,
			false,
			false,
			false,
			false,
			false,
		]);
	});
});
