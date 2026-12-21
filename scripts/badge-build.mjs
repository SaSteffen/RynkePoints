#!/usr/bin/env node
// Builds the badge files the app shows (feature 013, contracts/badge-assets.md):
//
//   pnpm badge-build                      every badge whose SVG isn't committed
//   pnpm badge-build distance-100 ...     only these, committed or not (a retake)
//
// 1. Checks art/badges/badges.json and prompt.txt; exits 2 on any problem, or
//    on an unknown id, before writing anything.
// 2. Writes public/badges/placeholder-{personal,team}.svg: the frame with the
//    coin's Rynke, shown until a badge has a picture (FR-040a).
//    Every badge and placeholder is one file without the milestone ribbon
//    (FR-040b): the page draws the ribbon over it on the cards and in the
//    large view, and writes the milestone onto it (issue #180).
// 3. Snaps each original in art/badges/originals/ to its colours, in place,
//    as <id>.png (research R7): a fraction of the generator's file size, and
//    what tracing needs. The colours are the coin's plus up to five of the
//    picture's own (pictureColours in scripts/trace.mjs); an original already
//    snapped keeps the ones it has.
//    A run without ids skips a badge whose public/badges/<id>.svg is
//    committed and unchanged in git, so it never rebuilds the finished set.
// 4. Traces it and writes public/badges/<id>.svg: the frame with the picture in
//    its window, placed by the badge's `fit` in badges.json; every finished
//    SVG is placed again by its fit, so changing one needs no tracing. Only a
//    run without ids removes badge SVGs whose original is
//    gone, so a filtered run never deletes another badge.
// 5. Writes src/badges/pictures.ts: every badge with a finished SVG.
// 5b. Builds a team's own takes of badges with another team's motifs from
//    teams/<team>/art/badges/ the same way, into
//    public/teams/<team>/badges/<id>.svg; their ids are <team>/<badge>.
// 6. Builds the Team page's quote monkeys from art/quotes/ the same way
//    (scripts/quote-monkeys.mjs, art/quotes/README.md): public/quotes/<id>.svg
//    and src/http/quote-monkeys.ts. Their ids work like badge ids here.
// 7. Builds Rynke in the page-switch shows from art/shows/ the same way
//    (art/shows/README.md): public/shows/<id>.svg and
//    src/http/show-pictures.ts.
// 8. Updates src/http/art-versions.ts, the pictures' hashes (pnpm art-versions).
//
// Needs ImageMagick and potrace, like pnpm illustrations. Running it again
// without changes changes no file.

import { execFileSync } from "node:child_process";
import {
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	rmSync,
	statSync,
	writeFileSync,
} from "node:fs";
import { basename, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
	frameSvg,
	neutralPlaceholderSvg,
	pictureTransform,
	placeholderSvg,
	placePicture,
} from "./badge-frame.mjs";
import { validateBadges, validateTeamBadges } from "./badge-prompts.mjs";
import { buildPictures, loadMonkeys, loadShows } from "./quote-monkeys.mjs";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const ART = join(ROOT, "art/badges");
const ORIGINALS = join(ART, "originals");
const OUT = join(ROOT, "public/badges");
const LIST = join(ROOT, "src/badges/pictures.ts");
const WARN_BYTES = 100_000;

/** A team's own badge scenes and originals. */
const teamBadgeDir = (team) => join(ROOT, "teams", team, "art/badges");

const fail = (lines) => {
	console.error(lines.join("\n"));
	process.exit(2);
};

// 1. Inputs.
const data = JSON.parse(readFileSync(join(ART, "badges.json"), "utf8"));
const problems = validateBadges(data);
if (!readFileSync(join(ART, "prompt.txt"), "utf8").includes("{{scene}}"))
	problems.push("prompt.txt: no {{scene}}");
const monkeys = loadMonkeys();
const shows = loadShows();
const allProblems = [
	...problems.map((p) => `art/badges: ${p}`),
	...monkeys.problems,
	...shows.problems,
];
if (allProblems.length > 0)
	fail(["The art is not valid:", ...allProblems.map((p) => `  ${p}`)]);
const badges = new Map(data.badges.map((b) => [b.id, b]));

// The teams' own badge scenes and originals, by team (art/badges/README.md),
// in teams/<team>/art/badges/.
const teamArt = new Map();
const teamDirs = readdirSync(join(ROOT, "teams")).filter(
	(f) => !f.startsWith(".") && existsSync(teamBadgeDir(f)),
);
for (const team of teamDirs.sort()) {
	const dir = teamBadgeDir(team);
	const list = JSON.parse(readFileSync(join(dir, "badges.json"), "utf8"));
	const found = validateTeamBadges(list, data);
	if (found.length > 0)
		fail([
			"The art is not valid:",
			...found.map((p) => `  teams/${team}/art/badges: ${p}`),
		]);
	const scenes = new Map(list.badges.map((b) => [b.id, b]));
	const own = new Map();
	let files = [];
	try {
		files = readdirSync(join(dir, "originals"));
	} catch {}
	for (const f of files) {
		if (f.startsWith(".")) continue;
		const id = basename(f, extname(f));
		const where = `teams/${team}/art/badges/originals`;
		if (!scenes.has(id)) fail([`${where}/${f}: no scene for ${id}`]);
		if (own.has(id)) fail([`${where}: two originals for ${id}, keep one`]);
		own.set(id, f);
	}
	teamArt.set(team, { scenes, originals: own });
}

const named = process.argv.slice(2);
const isTeamBadge = (name) => {
	const [team, id] = name.split("/");
	return teamArt.get(team)?.scenes.has(id) ?? false;
};
const unknown = named.filter(
	(id) =>
		!badges.has(id) &&
		!monkeys.ids.has(id) &&
		!shows.ids.has(id) &&
		!isTeamBadge(id),
);
if (unknown.length > 0)
	fail([`Unknown badge, monkey or show id(s): ${unknown.join(", ")}`]);
// The named badges; a run naming only monkeys or shows builds no badge.
const only = named.filter((id) => badges.has(id));
const filtered = named.length > 0;

const originals = new Map();
for (const f of readdirSync(ORIGINALS)) {
	if (f.startsWith(".")) continue;
	const id = basename(f, extname(f));
	if (!badges.has(id))
		fail([`art/badges/originals/${f}: no badge ${id} in badges.json`]);
	if (originals.has(id))
		fail([`art/badges/originals: two originals for ${id}, keep one`]);
	originals.set(id, f);
}

/** Writes only when the content changed, so a rebuild leaves git clean. */
function write(path, content) {
	try {
		if (readFileSync(path, "utf8") === content) return false;
	} catch {}
	writeFileSync(path, content);
	return true;
}

// 2. Placeholders.
mkdirSync(OUT, { recursive: true });
for (const kind of ["personal", "team"]) {
	write(join(OUT, `placeholder-${kind}.svg`), placeholderSvg(kind));
	// No ribbon files any more (issue #180).
	rmSync(join(OUT, `placeholder-${kind}-ribbon.svg`), { force: true });
}
// The neutral one for another team's motifs (feature 026 FR-024).
write(join(OUT, "placeholder.svg"), neutralPlaceholderSvg());

/**
 * Puts the picture of a finished badge SVG where its `fit` says, without
 * tracing it again: a changed fit takes effect on the next build.
 */
function place(path, id, fit, name = id) {
	let svg;
	try {
		svg = readFileSync(path, "utf8");
	} catch {
		return;
	}
	if (write(path, placePicture(svg, id, fit)))
		console.log(`${name}: placed by its fit`);
}

/**
 * Ids whose public/<folder>/<id>.svg is committed and has no change in git:
 * tracked, and neither staged nor changed in the working tree. Empty when git
 * isn't there, so everything is built.
 */
function committedSvgs(folder) {
	const git = (...args) =>
		execFileSync("git", args, { cwd: ROOT, encoding: "utf8" });
	try {
		const tracked = git("ls-files", "-z", "--", `public/${folder}`)
			.split("\0")
			.filter(Boolean);
		const changed = new Set(
			git("diff", "--name-only", "-z", "HEAD", "--", `public/${folder}`)
				.split("\0")
				.filter(Boolean),
		);
		return new Set(
			tracked
				.filter((f) => f.endsWith(".svg") && !changed.has(f))
				.map((f) => basename(f, ".svg")),
		);
	} catch {
		return new Set();
	}
}

// 3. and 4. Snap, trace, compose. Named ids are built even when committed.
const committed = filtered ? new Set() : committedSvgs("badges");
const chosen = filtered ? only : [...originals.keys()].sort();
const todo = chosen.filter((id) => {
	if (!originals.has(id)) {
		console.log(`${id}: no original yet, skipped`);
		return false;
	}
	if (committed.has(id)) {
		console.log(
			`${id}: committed, skipped (pnpm badge-build ${id} to rebuild)`,
		);
		return false;
	}
	return true;
});
if (todo.length > 0) {
	// Loaded only when there is something to trace: it needs ImageMagick.
	const { snapAndTrace } = await import("./trace.mjs");
	const traced = await snapAndTrace(
		todo.map((id) => ({
			original: join(ORIGINALS, originals.get(id)),
			png: join(ORIGINALS, `${id}.png`),
			ownColours: true,
		})),
	);
	for (const [n, id] of todo.entries()) {
		originals.set(id, `${id}.png`);
		const { markup } = traced[n];
		const { group, fit } = badges.get(id);
		const transform = pictureTransform(fit);
		const svg = frameSvg(group, markup, id, { transform }).replace(
			"</title>",
			`</title><!-- Generated by scripts/badge-build.mjs from art/badges/originals/${id}.png; replace that, then run pnpm badge-build ${id}. -->`,
		);
		const out = join(OUT, `${id}.svg`);
		const changed = write(out, svg);
		rmSync(join(OUT, `${id}-ribbon.svg`), { force: true });
		const size = statSync(out).size;
		const kb = `${Math.round(size / 100) / 10} KB`;
		console.log(
			`${id}: ${changed ? "written" : "unchanged"}, ${kb}${size > WARN_BYTES ? " (large: simpler picture?)" : ""}`,
		);
	}
}

for (const id of chosen)
	if (badges.has(id)) place(join(OUT, `${id}.svg`), id, badges.get(id).fit);

// A full run removes badges whose original is gone, and any ribbon file left
// from before the page drew the ribbon (issue #180).
const finished = () =>
	readdirSync(OUT)
		.filter((f) => f.endsWith(".svg") && !f.startsWith("placeholder"))
		.map((f) => basename(f, ".svg"))
		.filter((name) => !name.endsWith("-ribbon"));
if (!filtered) {
	for (const f of readdirSync(OUT))
		if (f.endsWith("-ribbon.svg")) rmSync(join(OUT, f));
	for (const id of finished()) {
		if (originals.has(id)) continue;
		rmSync(join(OUT, `${id}.svg`));
		console.log(`${id}: removed (no original)`);
	}
}

// 5. The list the app reads.
const ids = finished()
	.filter((id) => badges.has(id))
	.sort();
mkdirSync(join(ROOT, "src/badges"), { recursive: true });
write(
	LIST,
	`// Generated by scripts/badge-build.mjs (pnpm badge-build); don't edit.
// Badges with a finished picture in public/badges/<id>.svg; every other badge
// shows public/badges/placeholder-<group>.svg (feature 013, FR-040a).
export const BADGE_PICTURES: ReadonlySet<string> = new Set([${ids.map((id) => `\n\t"${id}",`).join("")}${ids.length > 0 ? "\n" : ""}]);

/** The neutral picture for a badge with another team's motifs (feature 026). */
export const PLACEHOLDER_PICTURE = "/badges/placeholder.svg";

/**
 * A badge's picture under public/ for a team whose own badge pictures are
 * \`own\` (\`ctx.team.art.badges\`): its own picture, the neutral one for
 * \`"placeholder"\`, else the shared one or the group's placeholder.
 */
export function badgePicture(
	own: Readonly<Partial<Record<string, string>>>,
	badge: { id: string; group: string },
): string {
	const picture = own[badge.id];
	if (picture === "placeholder") return PLACEHOLDER_PICTURE;
	if (picture !== undefined) return picture;
	return BADGE_PICTURES.has(badge.id)
		? \`/badges/\${badge.id}.svg\`
		: \`/badges/placeholder-\${badge.group}.svg\`;
}
`,
);
console.log(
	`${ids.length} of ${badges.size} badges have a picture (src/badges/pictures.ts).`,
);

// 5b. The teams' own badges (feature 026 FR-024): teams/<team>/art/badges/
// originals into public/teams/<team>/badges/<id>.svg, the same way; the team
// data names them in `art.badges`.
for (const team of teamArt.keys()) {
	const { originals: own } = teamArt.get(team);
	const outDir = join(ROOT, `public/teams/${team}/badges`);
	const srcDir = join(teamBadgeDir(team), "originals");
	const committed = filtered
		? new Set()
		: committedSvgs(`teams/${team}/badges`);
	const chosen = filtered
		? named
				.filter((n) => n.startsWith(`${team}/`))
				.map((n) => n.slice(team.length + 1))
		: [...own.keys()].sort();
	const todo = chosen.filter((id) => {
		if (!own.has(id)) {
			console.log(`${team}/${id}: no original yet, skipped`);
			return false;
		}
		return !committed.has(id);
	});
	if (todo.length > 0) {
		mkdirSync(outDir, { recursive: true });
		const { snapAndTrace } = await import("./trace.mjs");
		const traced = await snapAndTrace(
			todo.map((id) => ({
				original: join(srcDir, own.get(id)),
				png: join(srcDir, `${id}.png`),
				ownColours: true,
			})),
		);
		for (const [n, id] of todo.entries()) {
			own.set(id, `${id}.png`);
			const transform = pictureTransform(teamArt.get(team).scenes.get(id).fit);
			const svg = frameSvg(badges.get(id).group, traced[n].markup, id, {
				transform,
			}).replace(
				"</title>",
				`</title><!-- Generated by scripts/badge-build.mjs from teams/${team}/art/badges/originals/${id}.png; replace that, then run pnpm badge-build ${team}/${id}. -->`,
			);
			const out = join(outDir, `${id}.svg`);
			const changed = write(out, svg);
			const kb = `${Math.round(statSync(out).size / 100) / 10} KB`;
			console.log(`${team}/${id}: ${changed ? "written" : "unchanged"}, ${kb}`);
		}
	}
	for (const id of chosen)
		place(
			join(outDir, `${id}.svg`),
			id,
			teamArt.get(team).scenes.get(id)?.fit,
			`${team}/${id}`,
		);
	if (!filtered) {
		let files = [];
		try {
			files = readdirSync(outDir);
		} catch {}
		for (const f of files) {
			const id = basename(f, ".svg");
			if (!f.endsWith(".svg") || own.has(id)) continue;
			rmSync(join(outDir, f));
			console.log(`${team}/${id}: removed (no original)`);
		}
	}
}

// 6. The quote monkeys, and 7. the shows' pictures.
for (const [set, folder] of [
	[monkeys, "quotes"],
	[shows, "shows"],
]) {
	await buildPictures(set, {
		only: named.filter((id) => set.ids.has(id)),
		filtered,
		committed: filtered ? new Set() : committedSvgs(folder),
	});
}

// 8. The pictures' hashes for their addresses.
await import("./art-versions.mjs");
