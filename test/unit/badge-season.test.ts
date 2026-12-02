import { describe, expect, it } from "vitest";
import { badgeWindow } from "../../src/badges/evaluate";
import {
	type CountingWindow,
	inBadgeSeason,
	inCountingWindow,
	lastBadgeDay,
} from "../../src/rynke/rules";

// Badges count to the season end, Rynke to the deadline (feature 051 FR-004,
// FR-005, research R3).

const HAMBURG: CountingWindow = {
	seasonStart: "2026-09-01",
	windowStart: "2026-09-01",
	deadline: "2027-06-30",
};

describe("lastBadgeDay", () => {
	it("is the season end without today", () => {
		expect(lastBadgeDay(HAMBURG)).toBe("2027-08-31");
	});

	it("is today when that is before the season end", () => {
		expect(lastBadgeDay({ ...HAMBURG, today: "2027-07-02" })).toBe(
			"2027-07-02",
		);
		expect(lastBadgeDay({ ...HAMBURG, today: "2027-03-01" })).toBe(
			"2027-03-01",
		);
	});

	it("is the season end once today is after it", () => {
		expect(lastBadgeDay({ ...HAMBURG, today: "2027-09-05" })).toBe(
			"2027-08-31",
		);
	});
});

describe("inBadgeSeason after the deadline", () => {
	const window = badgeWindow(HAMBURG, "2027-08-31");

	it("accepts 2 July and 31 August", () => {
		expect(inBadgeSeason("2027-07-02", window)).toBe(true);
		expect(inBadgeSeason("2027-08-31", window)).toBe(true);
	});

	it("refuses 1 September, the next season", () => {
		expect(inBadgeSeason("2027-09-01", window)).toBe(false);
	});

	it("refuses a day after today", () => {
		expect(
			inBadgeSeason("2027-07-03", badgeWindow(HAMBURG, "2027-07-02")),
		).toBe(false);
	});

	it("leaves Rynke at the deadline", () => {
		expect(inCountingWindow("2027-07-01", window)).toBe(false);
		expect(inCountingWindow("2027-06-30", window)).toBe(true);
	});
});
