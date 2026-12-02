import { describe, expect, it } from "vitest";
import type { CountingWindow } from "../../src/rynke/rules";
import { type PlanEvent, type Tour, tourDayPlan } from "../../src/rynke/tour";

// What the daily step does to the season's Tour de Paris events (feature 051
// research R8): one tour day per tour date, no more, and nothing recorded is
// ever touched.

const window: CountingWindow = {
	seasonStart: "2026-09-01",
	windowStart: "2026-09-01",
	deadline: "2027-06-30",
};
const tour: Tour = {
	first: "2027-07-03",
	last: "2027-07-05",
	startTown: "Hamburg",
};
const event = (id: number, date: string, recorded = false): PlanEvent => ({
	event_id: id,
	event_date: date,
	recorded,
});

describe("tourDayPlan", () => {
	it("creates a tour day for each date without one", () => {
		expect(tourDayPlan(tour, [], window)).toEqual({
			create: ["2027-07-03", "2027-07-04", "2027-07-05"],
			delete: [],
		});
		expect(tourDayPlan(tour, [event(1, "2027-07-04")], window).create).toEqual([
			"2027-07-03",
			"2027-07-05",
		]);
	});

	it("creates nothing for tour dates outside the season", () => {
		const past: Tour = { ...tour, first: "2026-07-03", last: "2026-07-05" };
		expect(tourDayPlan(past, [], window).create).toEqual([]);
		const straddling: Tour = {
			...tour,
			first: "2027-08-30",
			last: "2027-09-02",
		};
		expect(tourDayPlan(straddling, [], window).create).toEqual([
			"2027-08-30",
			"2027-08-31",
		]);
	});

	it("changes nothing when every date has its day", () => {
		const events = [
			event(1, "2027-07-03"),
			event(2, "2027-07-04"),
			event(3, "2027-07-05"),
		];
		expect(tourDayPlan(tour, events, window)).toEqual({
			create: [],
			delete: [],
		});
	});

	it("deletes an unrecorded event outside the dates", () => {
		expect(
			tourDayPlan(
				tour,
				[
					event(1, "2027-07-03"),
					event(2, "2027-07-04"),
					event(3, "2027-07-05"),
					event(4, "2027-07-20"),
				],
				window,
			).delete,
		).toEqual([4]);
	});

	it("keeps the lowest event of a date as the day and deletes an unrecorded second one", () => {
		const plan = tourDayPlan(
			tour,
			[
				event(1, "2027-07-03"),
				event(2, "2027-07-04"),
				event(3, "2027-07-05"),
				event(7, "2027-07-04"),
			],
			window,
		);
		expect(plan.delete).toEqual([7]);
		expect(plan.create).toEqual([]);
	});

	it("keeps an event with records, off the dates or a second one", () => {
		const plan = tourDayPlan(
			tour,
			[
				event(1, "2027-07-03"),
				event(2, "2027-07-04"),
				event(3, "2027-07-05"),
				event(4, "2027-07-20", true),
				event(7, "2027-07-04", true),
			],
			window,
		);
		expect(plan).toEqual({ create: [], delete: [] });
	});

	it("keeps a recorded event as the day of its date and creates no second", () => {
		expect(
			tourDayPlan(tour, [event(4, "2027-07-04", true)], window).create,
		).toEqual(["2027-07-03", "2027-07-05"]);
	});

	it("leaves earlier seasons alone", () => {
		expect(
			tourDayPlan(
				tour,
				[event(1, "2026-07-04"), event(2, "2025-07-04")],
				window,
			).delete,
		).toEqual([]);
	});

	it("creates nothing for a team without a tour and deletes only unrecorded events", () => {
		expect(
			tourDayPlan(
				null,
				[event(1, "2027-07-04"), event(2, "2027-07-05", true)],
				window,
			),
		).toEqual({ create: [], delete: [1] });
	});
});
