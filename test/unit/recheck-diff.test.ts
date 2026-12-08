import { describe, expect, it } from "vitest";
import {
	differences,
	earliestStart,
	gone,
	type KeptActivities,
	newestFirst,
	type StoredActivities,
} from "../../src/recheck/diff";
import type {
	ActivityRecord,
	RunRecord,
	SwimRecord,
} from "../../src/strava/activity";

// Which listed activities a re-check takes over (feature 036 research R7,
// FR-003 to FR-007): new ones and those that differ in a kept figure; the
// refresh time alone is no difference, and a missing figure keeps the stored
// one. Which stored activities are gone from Strava (FR-006a): those missing
// from the list that start more than four days after its earliest entry, or
// any when the list is shorter than a page and so holds every activity. Which
// lists are newest first (FR-026): within four days, for hidden start times
// and lists sorted by local time.

const ATHLETE = "900001";
const LISTED_AT = 2_000_000_000;
const STORED_AT = 1_900_000_000;

function ride(id: string, o: Partial<ActivityRecord> = {}): ActivityRecord {
	return {
		strava_activity_id: id,
		athlete_id: ATHLETE,
		sport_type: "Ride",
		start_date: "2026-10-05T07:30:00Z",
		start_date_local: "2026-10-05T09:30:00Z",
		timezone: "(GMT+01:00) Europe/Berlin",
		distance_m: 42195,
		moving_time_s: 5400,
		elapsed_time_s: 6000,
		elevation_gain_m: 312,
		is_manual: 0,
		is_trainer: 0,
		is_flagged: 0,
		is_private: 0,
		refreshed_at: LISTED_AT,
		name: "Synthetic ride",
		...o,
	};
}

function run(id: string, o: Partial<RunRecord> = {}): RunRecord {
	return {
		strava_activity_id: id,
		athlete_id: ATHLETE,
		start_date: "2026-10-04T07:30:00Z",
		start_date_local: "2026-10-04T09:30:00Z",
		distance_m: 10000,
		is_private: 0,
		refreshed_at: LISTED_AT,
		...o,
	};
}

const swim = (id: string, o: Partial<SwimRecord> = {}): SwimRecord =>
	run(id, { distance_m: 1500, ...o });

function listed(o: Partial<KeptActivities> = {}): KeptActivities {
	return { records: [], runs: [], swims: [], ...o };
}

function stored(
	rides: ActivityRecord[] = [],
	runs: RunRecord[] = [],
	swims: SwimRecord[] = [],
): StoredActivities {
	const byId = <T extends { strava_activity_id: string }>(rows: T[]) =>
		new Map(
			rows.map((r) => [
				r.strava_activity_id,
				{ ...r, refreshed_at: STORED_AT },
			]),
		);
	return { rides: byId(rides), runs: byId(runs), swims: byId(swims) };
}

describe("differences", () => {
	it("is empty for identical lists, whatever the refresh times", () => {
		const result = differences(
			listed({ records: [ride("1")], runs: [run("2")], swims: [swim("3")] }),
			stored([ride("1")], [run("2")], [swim("3")]),
		);
		expect(result).toEqual(listed());
	});

	it.each<[string, Partial<ActivityRecord>]>([
		["distance", { distance_m: 30000 }],
		["moving time", { moving_time_s: 4000 }],
		["elapsed time", { elapsed_time_s: 5500 }],
		["start", { start_date: "2026-10-05T08:00:00Z" }],
		["local start", { start_date_local: "2026-10-05T10:00:00Z" }],
		["elevation", { elevation_gain_m: 100 }],
		["sport type", { sport_type: "GravelRide" }],
		["privacy", { is_private: 1 }],
		["manual flag", { is_manual: 1 }],
		["trainer flag", { is_trainer: 1 }],
		["Strava's flag", { is_flagged: 1 }],
		["name", { name: "Renamed" }],
	])("takes a ride whose %s changed", (_label, change) => {
		const changed = ride("1", change);
		expect(
			differences(listed({ records: [changed] }), stored([ride("1")])),
		).toEqual(listed({ records: [changed] }));
	});

	it("takes a run or swim whose distance changed", () => {
		const longer = run("2", { distance_m: 12000 });
		const shorter = swim("3", { distance_m: 1000 });
		expect(
			differences(
				listed({ runs: [longer], swims: [shorter] }),
				stored([], [run("2")], [swim("3")]),
			),
		).toEqual(listed({ runs: [longer], swims: [shorter] }));
	});

	it("takes an activity that isn't stored", () => {
		expect(
			differences(
				listed({ records: [ride("1")], runs: [run("2")], swims: [swim("3")] }),
				stored(),
			),
		).toEqual(
			listed({ records: [ride("1")], runs: [run("2")], swims: [swim("3")] }),
		);
	});

	it("takes an activity that moved between ride, run and swim", () => {
		expect(
			differences(
				listed({ records: [ride("1")], runs: [run("2")], swims: [swim("3")] }),
				stored([ride("3")], [run("1")], [swim("2")]),
			),
		).toEqual(
			listed({ records: [ride("1")], runs: [run("2")], swims: [swim("3")] }),
		);
	});

	it("keeps a stored figure the list lacks, and that alone is no difference", () => {
		const lacking = ride("1", {
			elapsed_time_s: null,
			is_manual: null,
			is_trainer: null,
			is_flagged: null,
			name: null,
		});
		expect(
			differences(listed({ records: [lacking] }), stored([ride("1")])),
		).toEqual(listed());
	});

	it("fills a stored figure the list lacks into a ride that changed", () => {
		const changed = ride("1", { distance_m: 30000, elapsed_time_s: null });
		expect(
			differences(listed({ records: [changed] }), stored([ride("1")])),
		).toEqual(listed({ records: [{ ...changed, elapsed_time_s: 6000 }] }));
	});

	it("takes nothing for a stored activity missing from the list", () => {
		const result = differences(
			listed(),
			stored([ride("1")], [run("2")], [swim("3")]),
		);
		expect(result).toEqual(listed());
	});
});

describe("gone", () => {
	// Four days before the fixtures' runs and swims (4 October) and more before
	// their rides (5 October).
	const OLDEST = "2026-09-29T07:30:00Z";
	const on = (day: string) => ({
		start_date: `2026-10-${day}T07:30:00Z`,
		start_date_local: `2026-10-${day}T09:30:00Z`,
	});

	it("names the stored rides, runs and swims the list lacks after its oldest entry", () => {
		expect(
			gone(
				listed({ records: [ride("1")] }),
				stored([ride("1"), ride("4")], [run("2")], [swim("3")]),
				OLDEST,
				false,
			),
		).toEqual(["4", "2", "3"]);
	});

	it("leaves what starts up to four days after the earliest entry of a full list", () => {
		expect(
			gone(
				listed(),
				stored([
					ride("1", { start_date: "2026-10-03T07:30:00Z" }),
					ride("2", on("01")),
					ride("3", { start_date: "2026-09-28T07:30:00Z" }),
				]),
				OLDEST,
				false,
			),
		).toEqual([]);
	});

	it("judges what starts just over four days after it", () => {
		expect(
			gone(
				listed(),
				stored([ride("1", { start_date: "2026-10-03T07:30:01Z" })]),
				OLDEST,
				false,
			),
		).toEqual(["1"]);
	});

	it("judges every stored activity when the list is shorter than a page", () => {
		expect(
			gone(
				listed({ records: [ride("1")] }),
				stored([
					ride("1"),
					ride("2", on("01")),
					ride("3", { start_date: "2026-09-30T07:30:00Z" }),
				]),
				OLDEST,
				true,
			),
		).toEqual(["2", "3"]);
	});

	it("keeps an activity listed as another kind", () => {
		expect(
			gone(
				listed({ records: [ride("1")], runs: [run("2")], swims: [swim("3")] }),
				stored([ride("3")], [run("1")], [swim("2")]),
				OLDEST,
				true,
			),
		).toEqual([]);
	});

	it("judges nothing for an empty list", () => {
		expect(gone(listed(), stored([ride("1")]), undefined, true)).toEqual([]);
	});
});

describe("newestFirst", () => {
	it("trusts a list newest first, equal starts included", () => {
		expect(
			newestFirst([
				"2026-10-05T07:30:00Z",
				"2026-10-05T07:30:00Z",
				"2026-10-01T07:30:00Z",
			]),
		).toBe(true);
		expect(newestFirst([])).toBe(true);
	});

	// Strava lists a ride with a hidden start time at midnight + 1 s, sorted by
	// its real start: an evening ride before that morning's ride.
	it("trusts a hidden start time listed before an earlier ride that day", () => {
		expect(
			newestFirst([
				"2026-10-03T00:00:01Z",
				"2026-10-03T06:00:00Z",
				"2026-10-02T16:00:00Z",
			]),
		).toBe(true);
	});

	// A list sorted by local time: 10:30 on Helsinki time (UTC+3) listed before
	// 09:00 on Lisbon time (UTC+1), which started later in UTC.
	it("trusts a list sorted by local time across time zones", () => {
		expect(
			newestFirst(["2026-10-03T07:30:00Z", "2026-10-03T08:00:00Z"]),
		).toBe(true);
	});

	it("refuses a list that strays by more than four days", () => {
		expect(
			newestFirst(["2026-09-20T07:30:00Z", "2026-10-03T07:30:00Z"]),
		).toBe(false);
		// Against any earlier entry, not only the one before.
		expect(
			newestFirst([
				"2026-09-28T07:30:00Z",
				"2026-10-01T07:30:00Z",
				"2026-10-03T07:30:00Z",
			]),
		).toBe(false);
	});

	it("refuses a list with a start it can't read", () => {
		expect(newestFirst(["2026-10-05T07:30:00Z", ""])).toBe(false);
	});
});

describe("earliestStart", () => {
	it("finds the earliest start in any order", () => {
		expect(
			earliestStart([
				"2026-10-03T00:00:01Z",
				"2026-10-03T06:00:00Z",
				"2026-10-02T16:00:00Z",
				"2026-10-02T18:00:00Z",
			]),
		).toBe("2026-10-02T16:00:00Z");
	});

	it("finds none in an empty list", () => {
		expect(earliestStart([])).toBeUndefined();
	});
});
