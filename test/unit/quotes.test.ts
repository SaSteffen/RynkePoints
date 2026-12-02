import { afterEach, describe, expect, it, vi } from "vitest";
import { COMMON_EN } from "../../src/content/phrases/common.en";
import type { Phrases, Season } from "../../src/content/types";
import { pickQuote, quoteId, seasonOf } from "../../src/http/sections/team";
import {
	HAMBURG_PHRASES,
	QUOTES_ON_TRACK,
	QUOTES_PUSH,
	QUOTES_TOUR,
	SEASON_QUOTES_ON_TRACK,
	SEASON_QUOTES_PUSH,
} from "../../teams/hamburg/phrases.de";

// The Team page's two German quote lists and their season lists (016
// FR-020–FR-025, research R10): pins the committed lists and the season rule.

const SEASONS: Season[] = ["spring", "summer", "autumn", "winter"];
const HAMBURG: Phrases = { locale: "de", set: HAMBURG_PHRASES };

/** A list's quotes for any time of year plus all its season quotes. */
function everyQuote(
	quotes: readonly string[],
	seasons: Record<Season, readonly string[]>,
): string[] {
	return [...quotes, ...SEASONS.flatMap((season) => seasons[season])];
}

describe.each([
	["QUOTES_PUSH", QUOTES_PUSH, SEASON_QUOTES_PUSH],
	["QUOTES_ON_TRACK", QUOTES_ON_TRACK, SEASON_QUOTES_ON_TRACK],
])("%s", (_name, quotes, seasons) => {
	const all = everyQuote(quotes, seasons);

	it("has at least 200 quotes for any time of year", () => {
		expect(quotes.length).toBeGreaterThanOrEqual(200);
	});

	it("has no duplicates, its season quotes included", () => {
		expect(new Set(all).size).toBe(all.length);
	});

	it("has no empty or whitespace-only quote", () => {
		expect(all.filter((quote) => quote.trim() === "")).toEqual([]);
	});

	it("uses no * or / as a gender mark", () => {
		expect(all.filter((quote) => /[*/]in(nen)?\b/.test(quote))).toEqual([]);
	});
});

it("shares no quote between the two lists", () => {
	const push = new Set(everyQuote(QUOTES_PUSH, SEASON_QUOTES_PUSH));
	expect(
		everyQuote(QUOTES_ON_TRACK, SEASON_QUOTES_ON_TRACK).filter((quote) =>
			push.has(quote),
		),
	).toEqual([]);
});

describe("seasonOf", () => {
	it.each([
		["2026-02-28", "winter"],
		["2026-03-01", "spring"],
		["2026-05-31", "spring"],
		["2026-06-01", "summer"],
		["2026-08-31", "summer"],
		["2026-09-01", "autumn"],
		["2026-11-30", "autumn"],
		["2026-12-01", "winter"],
		["2027-01-15", "winter"],
	])("puts %s in %s", (date, season) => {
		expect(seasonOf(date)).toBe(season);
	});
});

describe("pickQuote", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	/** The quotes pickQuote gives for `status` on `date` with random 0 to `tries` − 1. */
	function everyPick(
		status: "push" | "on_track",
		date: string,
		tries: number,
	): string[] {
		const random = vi.spyOn(crypto, "getRandomValues");
		const picks = new Set<string>();
		for (let value = 0; value < tries; value++) {
			random.mockImplementationOnce((array) => {
				if (array instanceof Uint32Array) array[0] = value;
				return array;
			});
			picks.add(pickQuote(HAMBURG, status, date).text);
		}
		return [...picks];
	}

	it.each([
		["push", "2026-07-15", "summer", QUOTES_PUSH, SEASON_QUOTES_PUSH],
		["push", "2027-01-15", "winter", QUOTES_PUSH, SEASON_QUOTES_PUSH],
		[
			"on_track",
			"2026-04-15",
			"spring",
			QUOTES_ON_TRACK,
			SEASON_QUOTES_ON_TRACK,
		],
		[
			"on_track",
			"2026-10-15",
			"autumn",
			QUOTES_ON_TRACK,
			SEASON_QUOTES_ON_TRACK,
		],
	] as const)(
		"gives a %s rider on %s the list and its %s quotes, no other season's (FR-025)",
		(status, date, season, quotes, seasons) => {
			const expected = [...quotes, ...seasons[season]];
			// Twice the expected size, so a larger pool would show its extra quotes.
			expect(everyPick(status, date, 2 * expected.length).sort()).toEqual(
				expected.sort(),
			);
		},
	);
});

describe("quotes around the tour (feature 051 FR-025, FR-026, research R13)", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	/** Every quote pickQuote gives in `phase`, trying every random pick. */
	function picks(
		phrases: Phrases,
		status: "push" | "on_track",
		date: string,
		phase: "usual" | "after" | "tour",
	) {
		const random = vi.spyOn(crypto, "getRandomValues");
		const all = new Map<string, string>();
		for (let value = 0; value < 1200; value++) {
			random.mockImplementationOnce((array) => {
				if (array instanceof Uint32Array) array[0] = value;
				return array;
			});
			const pick = pickQuote(phrases, status, date, new Set(), phase);
			all.set(pick.text, pick.list);
		}
		return all;
	}

	it("gives Hamburg at least four tour quotes of their own, and the common set none", () => {
		expect(HAMBURG_PHRASES.tour.length).toBeGreaterThanOrEqual(4);
		expect(new Set(QUOTES_TOUR).size).toBe(QUOTES_TOUR.length);
		expect(COMMON_EN.tour).toEqual([]);
		const others = new Set([
			...everyQuote(QUOTES_PUSH, SEASON_QUOTES_PUSH),
			...everyQuote(QUOTES_ON_TRACK, SEASON_QUOTES_ON_TRACK),
		]);
		expect(QUOTES_TOUR.filter((q) => others.has(q))).toEqual([]);
	});

	it.each(["push", "on_track"] as const)(
		"says only a tour quote to a %s rider in tour week",
		(status) => {
			const found = picks(HAMBURG, status, "2027-07-05", "tour");
			expect([...found.keys()].sort()).toEqual([...QUOTES_TOUR].sort());
			expect(new Set(found.values())).toEqual(new Set(["tour"]));
		},
	);

	it("says no tour quote on any other day", () => {
		for (const phase of ["usual", "after"] as const) {
			const found = picks(HAMBURG, "on_track", "2027-07-11", phase);
			expect(QUOTES_TOUR.filter((q) => found.has(q))).toEqual([]);
		}
	});

	it.each(["push", "on_track"] as const)(
		"says only the summer quotes to a %s rider after the deadline",
		(status) => {
			const found = picks(HAMBURG, status, "2027-07-11", "after");
			expect([...found.keys()].sort()).toEqual(
				[...SEASON_QUOTES_PUSH.summer, ...SEASON_QUOTES_ON_TRACK.summer].sort(),
			);
			expect(new Set(found.values())).toEqual(new Set(["onTrack"]));
		},
	);

	it("keeps the usual quotes before the deadline", () => {
		const found = picks(HAMBURG, "push", "2027-06-20", "usual");
		expect(new Set(found.values())).toEqual(new Set(["push"]));
	});

	it("keeps a team with a tour but no tour quotes to its usual quotes in tour week", () => {
		const bare: Phrases = {
			locale: "de",
			set: { ...HAMBURG_PHRASES, tour: [] },
		};
		const found = picks(bare, "on_track", "2027-07-05", "tour");
		expect(new Set(found.values())).toEqual(new Set(["onTrack"]));
		expect(QUOTES_ON_TRACK.filter((q) => found.has(q))).toEqual([]);
	});

	it("counts a tour quote as seen like any other, and restarts its list with the last", () => {
		const seen = new Set(QUOTES_TOUR.slice(1).map(quoteId));
		const pick = pickQuote(HAMBURG, "on_track", "2027-07-05", seen, "tour");
		expect(pick.text).toBe(QUOTES_TOUR[0]);
		expect(pick.restart).toEqual(QUOTES_TOUR.map(quoteId));
	});
});

describe("quoteId", () => {
	it("is the 32-bit FNV-1a hash of the UTF-8 text, as 8 hex digits", () => {
		expect(quoteId("")).toBe("811c9dc5");
		expect(quoteId("a")).toBe("e40c292c");
		expect(quoteId("ü")).toMatch(/^[0-9a-f]{8}$/);
	});

	it("gives every quote of both lists its own id (issue #96)", () => {
		const all = [
			...everyQuote(QUOTES_PUSH, SEASON_QUOTES_PUSH),
			...everyQuote(QUOTES_ON_TRACK, SEASON_QUOTES_ON_TRACK),
			...QUOTES_TOUR,
		];
		expect(new Set(all.map(quoteId)).size).toBe(all.length);
	});
});

describe("pickQuote with seen quotes (issue #96)", () => {
	// 15 July: the push list and its summer quotes.
	const POOL = [...QUOTES_PUSH, ...SEASON_QUOTES_PUSH.summer];
	const ids = (quotes: readonly string[]) => new Set(quotes.map(quoteId));

	it("picks only among the quotes not seen yet", () => {
		const unseen = [QUOTES_PUSH[4] ?? "", SEASON_QUOTES_PUSH.summer[0] ?? ""];
		const seen = ids(POOL.filter((quote) => !unseen.includes(quote)));
		for (let i = 0; i < 20; i++) {
			const pick = pickQuote(HAMBURG, "push", "2026-07-15", seen);
			expect(unseen).toContain(pick.text);
			expect(pick.id).toBe(quoteId(pick.text));
			expect(pick.restart).toBeNull();
		}
	});

	it("asks to start over with the last unseen quote", () => {
		const last = QUOTES_PUSH[7] ?? "";
		const pick = pickQuote(
			HAMBURG,
			"push",
			"2026-07-15",
			ids(POOL.filter((quote) => quote !== last)),
		);
		expect(pick.text).toBe(last);
		expect(new Set(pick.restart)).toEqual(ids(POOL));
	});

	it("picks from the whole list when every quote is seen", () => {
		const pick = pickQuote(HAMBURG, "push", "2026-07-15", ids(POOL));
		expect(POOL).toContain(pick.text);
		expect(new Set(pick.restart)).toEqual(ids(POOL));
	});

	it("ignores seen quotes of the other list and other seasons", () => {
		const seen = ids([
			...QUOTES_ON_TRACK,
			...SEASON_QUOTES_PUSH.winter,
			...QUOTES_PUSH.slice(1),
		]);
		const pick = pickQuote(HAMBURG, "push", "2026-07-15", seen);
		expect([QUOTES_PUSH[0], ...SEASON_QUOTES_PUSH.summer]).toContain(pick.text);
	});
});
