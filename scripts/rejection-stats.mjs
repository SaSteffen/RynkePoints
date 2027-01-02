#!/usr/bin/env node
// Aggregates why rides don't count, per team, for the `rejection-report` skill.
// Reads each team's stored rides and results (SELECT only, through Wrangler's
// login) and prints one JSON document of counts, shares and margins to the
// rule limits. No rider ID, name or ride name leaves this script: riders only
// appear as counts. Not imported by src/, not run by CI; a manual maintainer
// task, like `pnpm strava:review --remote`.
//
//   node scripts/rejection-stats.mjs [--team <id>] (--local [--persist-to <dir>] | --remote)
//
// --remote is the team's production database, read only. --local is Wrangler's
// default local state; --persist-to names another, e.g. the synthetic riders of
// `pnpm dev` in .wrangler/fake-state-<id>.
import { execFileSync } from "node:child_process";
import { registerHooks } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const WRANGLER = join(ROOT, "node_modules", ".bin", "wrangler");

/** Bands of percent over a limit: label, above, up to and including. */
const BUCKETS = [
	["0–5%", -1, 5],
	["5–10%", 5, 10],
	["10–25%", 10, 25],
	["25–50%", 25, 50],
	["50–100%", 50, 100],
	["100–200%", 100, 200],
	["over 200%", 200, Number.POSITIVE_INFINITY],
];

/** A ride this long is a real ride, not a trip to the shop (metres). */
const LONG_RIDE_M = 50_000;

/** The reasons that only place a ride in or out of the season and window. */
const SEASON_REASONS = ["outside_window", "before_window", "after_deadline"];

function refuse(line) {
	console.error(line);
	process.exit(2);
}

/** `wrangler d1 execute DB` on the team's database; the rows of its answer. */
function select(team, where, sql, persistTo) {
	const out = execFileSync(
		WRANGLER,
		[
			"d1",
			"execute",
			"DB",
			"--env",
			team,
			where,
			"--json",
			"--yes",
			"--command",
			sql,
			...(persistTo ? ["--persist-to", persistTo] : []),
		],
		{
			cwd: ROOT,
			encoding: "utf8",
			stdio: ["ignore", "pipe", "pipe"],
			maxBuffer: 256 * 1024 * 1024,
		},
	);
	return JSON.parse(out.slice(Math.max(0, out.search(/^[[{]/m))))[0].results;
}

const count = (items, key) => {
	const out = {};
	for (const item of items) out[key(item)] = (out[key(item)] ?? 0) + 1;
	return out;
};

const quantile = (sorted, q) =>
	sorted.length === 0
		? null
		: round(sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]);

const medianKm = (rides) => {
	const km = rides.map((r) => r.ride.distanceM / 1000).sort((a, b) => a - b);
	if (km.length === 0) return null;
	const mid = km.length >> 1;
	return round(km.length % 2 ? km[mid] : (km[mid - 1] + km[mid]) / 2);
};
const round = (n) => Math.round(n * 100) / 100;
const percent = (part, whole) => Math.round((part / whole) * 1000) / 10;

async function main() {
	const argv = process.argv.slice(2);
	registerHooks({
		resolve(specifier, context, next) {
			return specifier.startsWith(".") && !/\.(ts|mjs|js|json)$/.test(specifier)
				? next(`${specifier}.ts`, context)
				: next(specifier, context);
		},
	});
	const { TEAMS } = await import("../src/teams/index.ts");
	const { currentRules, maxSpeedKmhFor, minSpeedKmhFor, rulesForVersion } =
		await import("../src/rynke/rules.ts");
	const { rideFromRow } = await import("../src/rynke/rides.ts");

	const ids = TEAMS.map((t) => t.id);
	const teamAt = argv.indexOf("--team");
	const wanted = teamAt === -1 ? ids : [argv[teamAt + 1]];
	if (wanted.some((id) => !ids.includes(id))) {
		refuse(`--team takes one of: ${ids.join(", ")}`);
	}
	const local = argv.includes("--local");
	if (local === argv.includes("--remote")) {
		refuse("Name exactly one of --local and --remote.");
	}
	const where = local ? "--local" : "--remote";
	const persistAt = argv.indexOf("--persist-to");
	if (persistAt !== -1 && !local) refuse("--persist-to goes with --local.");

	const teams = {};
	for (const id of wanted) {
		const team = TEAMS.find((t) => t.id === id);
		const rows = select(
			id,
			where,
			`SELECT a.*, r.athlete_id AS rider, r.counts, r.reasons AS reasons,
				r.is_virtual, r.rules_version
			 FROM ride_results r JOIN activities a USING (strava_activity_id)`,
			persistAt === -1 ? undefined : argv[persistAt + 1],
		);
		const current = currentRules(team.rules);
		const rides = rows.map((row) => {
			const reasons = JSON.parse(row.reasons);
			const rules = rulesForVersion(team.rules, row.rules_version) ?? current;
			return {
				ride: rideFromRow(row),
				rider: row.rider,
				counts: row.counts === 1,
				// The reasons a rule gives, without the season's and window's.
				reasons: reasons.filter((c) => !SEASON_REASONS.includes(c)),
				outsideSeason: reasons.includes("outside_window"),
				seasonOnly: reasons.some((c) => SEASON_REASONS.includes(c)),
				virtual: row.is_virtual === 1,
				rules,
				version: row.rules_version,
				month: row.start_date_local.slice(0, 7),
			};
		});

		// Every ride in the season is judged by the rules, also one before the
		// window opens or after the deadline: it still lists the rules it breaks.
		const judged = rides.filter((r) => !r.outsideSeason);
		const rejected = judged.filter((r) => r.reasons.length > 0);

		const byReason = {};
		for (const code of new Set(rejected.flatMap((r) => r.reasons))) {
			const hit = rejected.filter((r) => r.reasons.includes(code));
			const perRider = Object.values(count(hit, (r) => r.rider));
			byReason[code] = {
				rides: hit.length,
				percentOfJudgedRides: percent(hit.length, judged.length),
				onlyThisReason: hit.filter((r) => r.reasons.length === 1).length,
				riders: perRider.length,
				// How much of this reason one single rider accounts for.
				topRiderPercent: percent(Math.max(...perRider), hit.length),
				km: Math.round(hit.reduce((s, r) => s + r.ride.distanceM, 0) / 1000),
				// Ride length: are these short trips or real rides?
				kmMedian: medianKm(hit),
				longRides: hit.filter((r) => r.ride.distanceM >= LONG_RIDE_M).length,
				// No distance at all, e.g. an indoor session without a sensor.
				noDistance: hit.filter((r) => r.ride.distanceM === 0).length,
				virtual: hit.filter((r) => r.virtual).length,
				bySportType: count(hit, (r) => r.ride.sportType),
				byMonth: count(hit, (r) => r.month),
				// Rides per affected rider, most first: how spread a reason is.
				ridesPerRider: perRider.sort((x, y) => y - x),
				margin: marginOf(code, hit, { maxSpeedKmhFor, minSpeedKmhFor }),
			};
		}

		const months = {};
		for (const [month, all] of Object.entries(
			Object.groupBy(judged, (r) => r.month),
		)) {
			months[month] = {
				judged: all.length,
				rejected: all.filter((r) => r.reasons.length > 0).length,
			};
		}

		teams[id] = {
			rulesVersion: current.version,
			rules: {
				minSpeedKmh: current.minSpeedKmh,
				maxSpeedKmh: current.maxSpeedKmh,
				virtualMaxSpeedKmh: current.virtualMaxSpeedKmh ?? null,
				virtualMinSpeedKmh: current.virtualMinSpeedKmh ?? null,
				maxClimbMPerH: current.maxClimbMPerH,
				maxPausedShare: current.maxPausedShare,
				longRidePause: current.longRidePause ?? null,
				minRideKm: current.minRideKm ?? null,
				excludedSportTypes: current.excludedSportTypes,
			},
			storedRides: rides.length,
			firstRide:
				rides
					.map((r) => r.ride.startLocal)
					.sort()[0]
					?.slice(0, 10) ?? null,
			lastRide:
				rides
					.map((r) => r.ride.startLocal)
					.sort()
					.at(-1)
					?.slice(0, 10) ?? null,
			riders: new Set(rides.map((r) => r.rider)).size,
			outsideSeason: rides.length - judged.length,
			// Before the window opens or after the deadline: no Rynke, rules still apply.
			seasonOnlyRides: judged.filter((r) => r.seasonOnly).length,
			judgedRides: judged.length,
			rejectedRides: rejected.length,
			rejectionPercent: judged.length
				? percent(rejected.length, judged.length)
				: null,
			ridersWithARejection: new Set(rejected.map((r) => r.rider)).size,
			// The median length of a ride that breaks no rule, to set the
			// rejected ones against.
			passingKmMedian: medianKm(judged.filter((r) => r.reasons.length === 0)),
			// Rejected rides of LONG_RIDE_M or more: real rides that don't count.
			longRejectedRides: rejected.filter((r) => r.ride.distanceM >= LONG_RIDE_M)
				.length,
			rejectedByNumberOfReasons: count(rejected, (r) => r.reasons.length),
			byReason,
			byMonth: months,
			rejectedByRulesVersion: count(rejected, (r) => r.version),
			// A ride whose figure Strava didn't send passes that rule unchecked.
			unknownElapsedTime: judged.filter((r) => r.ride.elapsedS === null).length,
		};
	}
	console.log(
		JSON.stringify(
			{
				generated: new Date().toISOString().slice(0, 10),
				source: where.slice(2),
				teams,
			},
			null,
			2,
		),
	);
}

/**
 * How far past its limit each rejected ride is, in percent of the limit, for
 * the reasons a number decides. Rides just past the limit are the ones a
 * slightly different rule would let in.
 */
function marginOf(code, hit, { maxSpeedKmhFor, minSpeedKmhFor }) {
	const measures = {
		too_fast: (r) =>
			(r.ride.distanceM * 3.6) /
			r.ride.movingS /
			maxSpeedKmhFor(r.rules, r.virtual),
		too_slow: (r) =>
			minSpeedKmhFor(r.rules, r.virtual) /
			((r.ride.distanceM * 3.6) / r.ride.movingS),
		climbing_rate: (r) =>
			(r.ride.elevationM * 3600) / r.ride.movingS / r.rules.maxClimbMPerH,
		pause: (r) =>
			r.ride.elapsedS === null || r.ride.movingS === 0
				? Number.POSITIVE_INFINITY
				: (r.ride.elapsedS - r.ride.movingS) /
					r.ride.movingS /
					(r.rules.maxPausedShare.num / r.rules.maxPausedShare.den),
		too_short: (r) => (r.rules.minRideKm * 1000) / r.ride.distanceM,
	};
	const measure = measures[code];
	if (!measure) return null;
	const over = hit
		.map((r) => (measure(r) - 1) * 100)
		.filter(Number.isFinite)
		.sort((a, b) => a - b);
	return {
		measured: over.length,
		within5Percent: over.filter((v) => v <= 5).length,
		within10Percent: over.filter((v) => v <= 10).length,
		within25Percent: over.filter((v) => v <= 25).length,
		// Rides per band of percent over the limit, for a histogram.
		buckets: Object.fromEntries(
			BUCKETS.map(([label, low, high]) => [
				label,
				over.filter((v) => v > low && v <= high).length,
			]),
		),
		overLimitPercentP10: quantile(over, 0.1),
		overLimitPercentMedian: quantile(over, 0.5),
		overLimitPercentP90: quantile(over, 0.9),
	};
}

await main();
