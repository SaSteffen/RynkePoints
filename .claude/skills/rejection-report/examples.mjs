#!/usr/bin/env node
// Example rides behind the rejection report, for the chat only: rider first
// name, ride title, figures and Strava link per rejected ride. This names riders,
// so its output never goes on the page, into a file in the repo or the artifact.
//
//   node .claude/skills/rejection-report/examples.mjs (--local | --remote) [--team <id>] [--reason <code>] [--limit <n>]
//
// Per team and reason, the rides sorted longest first; then the rejected rides
// of 50 km or more, and the rides with no distance at all. SELECT only.
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const WRANGLER = join(ROOT, "node_modules", ".bin", "wrangler");
const SEASON_REASONS = ["outside_window", "before_window", "after_deadline"];
const TEAMS = ["hamburg", "europe"];

const argv = process.argv.slice(2);
const arg = (name) => {
	const at = argv.indexOf(name);
	return at === -1 ? undefined : argv[at + 1];
};
const where = argv.includes("--remote") ? "--remote" : "--local";
const teams = arg("--team") ? [arg("--team")] : TEAMS;
const onlyReason = arg("--reason");
const limit = Number(arg("--limit") ?? 5);

function select(team, sql) {
	const out = execFileSync(
		WRANGLER,
		["d1", "execute", "DB", "--env", team, where, "--json", "--yes", "--command", sql],
		{ cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 256 * 1024 * 1024 },
	);
	return JSON.parse(out.slice(Math.max(0, out.search(/^[[{]/m))))[0].results;
}

const hm = (s) =>
	s == null ? "?" : `${Math.floor(s / 3600)}h${String(Math.round((s % 3600) / 60)).padStart(2, "0")}`;
const line = (r) =>
	[
		r.start_date_local.slice(0, 10),
		r.first_name,
		JSON.stringify(r.name ?? ""),
		`${(r.distance_m / 1000).toFixed(1)} km`,
		`moving ${hm(r.moving_time_s)}`,
		`elapsed ${hm(r.elapsed_time_s)}`,
		r.moving_time_s ? `${((r.distance_m * 3.6) / r.moving_time_s).toFixed(1)} km/h` : "",
		`${Math.round(r.elevation_gain_m)} m up`,
		r.sport_type + (r.is_virtual ? " (virtual)" : "") + (r.is_trainer ? " trainer" : ""),
		r.is_private ? "private" : "",
		`[${r.reasons.join(", ")}]`,
		`https://www.strava.com/activities/${r.strava_activity_id}`,
	]
		.filter(Boolean)
		.join(" | ");

for (const team of teams) {
	const rows = select(
		team,
		`SELECT a.*, r.reasons, r.is_virtual, ri.first_name
		 FROM ride_results r JOIN activities a USING (strava_activity_id)
		 JOIN riders ri ON ri.athlete_id = r.athlete_id`,
	)
		.map((r) => ({
			...r,
			reasons: JSON.parse(r.reasons).filter((c) => !SEASON_REASONS.includes(c)),
		}))
		.filter((r) => r.reasons.length > 0)
		.sort((a, b) => b.distance_m - a.distance_m);
	console.log(`\n=== ${team}`);
	const codes = [...new Set(rows.flatMap((r) => r.reasons))];
	for (const code of codes.filter((c) => !onlyReason || c === onlyReason)) {
		const hit = rows.filter((r) => r.reasons.includes(code));
		console.log(`\n-- ${code}: ${hit.length} rides, longest first`);
		for (const r of hit.slice(0, limit)) console.log(line(r));
	}
	if (onlyReason) continue;
	console.log("\n-- rejected rides of 50 km or more");
	for (const r of rows.filter((r) => r.distance_m >= 50_000)) console.log(line(r));
	console.log("\n-- rejected rides with no distance");
	for (const r of rows.filter((r) => r.distance_m === 0)) console.log(line(r));
}
