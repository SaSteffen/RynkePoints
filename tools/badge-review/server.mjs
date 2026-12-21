#!/usr/bin/env node
// The badge review page (art/badges/README.md, the badge-review skill):
//
//   pnpm badge-review          http://localhost:8793
//
// Shows every team's badges as the app does, ribbon and milestone included,
// read live from the app's catalog, so a new badge shows up by itself. A
// click opens a badge: drag its picture behind the frame (or scroll to zoom)
// and save, and the badge's `fit` in badges.json changes and its SVG is placed
// again at once, without tracing. A badge can also be marked for recolouring,
// with a note on what should change; the marks stay in
// tools/badge-review/marks.json (git-ignored) until Claude has recoloured them.
// "Done" updates the pictures' hashes, writes the time into marks.json and
// stops the server: whoever started it takes over from there.
//
// Local only: it listens on 127.0.0.1 and is never deployed.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { placePicture } from "../../scripts/badge-frame.mjs";
import {
	validateBadges,
	validateTeamBadges,
} from "../../scripts/badge-prompts.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const HERE = fileURLToPath(new URL("./", import.meta.url));
const PORT = 8793;
const MARKS = join(HERE, "marks.json");
const SHARED = join(ROOT, "art/badges/badges.json");
const teamList = (team) => join(ROOT, "teams", team, "art/badges/badges.json");

// What the page needs from the app, bundled from its own code on every load.
const ENTRY = `
import { STYLE } from "./src/http/style";
import { BADGE_SHAPE_DEFS, badgeRibbon } from "./src/badges/outline";
import { BADGES } from "./src/badges/catalog";
import { badgeNames, milestone, tiltOf } from "./src/http/sections/badges";
import { ribbonTextSize } from "./src/badges/ribbon";
import { createI18n } from "./src/i18n/i18n";
import { CATALOGS } from "./src/i18n/catalogs";
import { TEAMS } from "./src/teams";

export default {
	style: STYLE,
	defs: BADGE_SHAPE_DEFS,
	ribbon: { personal: badgeRibbon("personal"), team: badgeRibbon("team") },
	teams: TEAMS.map((team) => {
		const own = team.badgeNames.kind === "own";
		const i18n = createI18n(own ? team.badgeNames.locale : "en", CATALOGS);
		const names = badgeNames({ team }, i18n);
		return {
			id: team.id,
			badges: BADGES.map((b) => {
				const value = milestone(i18n, b);
				return {
					id: b.id,
					group: b.group,
					name: names(b.id),
					milestone: value,
					ribbonSize: ribbonTextSize(value),
					tilt: tiltOf(b.id),
					picture: names.picture(b).split("?")[0],
				};
			}),
		};
	}),
};
`;

async function catalog() {
	// esbuild comes with the dev tools (wrangler, vitest), as for art-overview.
	const bundle = execFileSync(
		join(ROOT, "node_modules/.bin/esbuild"),
		[
			"--bundle",
			"--platform=node",
			"--format=esm",
			"--loader=ts",
			"--log-level=error",
		],
		{ input: ENTRY, cwd: ROOT, maxBuffer: 64 * 1024 * 1024 },
	);
	const url = `data:text/javascript;base64,${bundle.toString("base64")}`;
	return (await import(url)).default;
}

/**
 * The picture a badge shows, as badge-build and badge-art name it: `<id>` for
 * a shared one, `<team>/<id>` for a team's own take; null for a placeholder.
 */
function artOf(picture) {
	const shared = picture.match(/^\/badges\/([a-z0-9-]+)\.svg$/);
	if (shared && !shared[1].startsWith("placeholder")) return shared[1];
	const own = picture.match(
		/^\/teams\/([a-z0-9-]+)\/badges\/([a-z0-9-]+)\.svg$/,
	);
	return own ? `${own[1]}/${own[2]}` : null;
}

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const writeJson = (path, data) =>
	writeFileSync(path, `${JSON.stringify(data, null, "\t")}\n`);

/** Where a picture's scene, and so its fit, is written down. */
function sceneOf(art) {
	const [team, id] = art.includes("/") ? art.split("/") : [null, art];
	if (team !== null && !/^[a-z0-9-]+$/.test(team)) return null;
	const list = team ? teamList(team) : SHARED;
	if (!existsSync(list)) return null;
	const data = readJson(list);
	const badge = data.badges.find((b) => b.id === id);
	if (!badge) return null;
	const svg = team
		? join(ROOT, "public/teams", team, "badges", `${id}.svg`)
		: join(ROOT, "public/badges", `${id}.svg`);
	return { id, team, list, data, badge, svg };
}

function readMarks() {
	return existsSync(MARKS) ? readJson(MARKS) : { recolour: {} };
}

/** A fit without its defaults, rounded the way badges.json writes them. */
function cleanFit({ x = 0, y = 0, zoom = 1 } = {}) {
	const fit = {};
	const rx = Math.round(Number(x) * 10) / 10;
	const ry = Math.round(Number(y) * 10) / 10;
	const rz = Math.round(Number(zoom) * 100) / 100;
	if (rx) fit.x = rx;
	if (ry) fit.y = ry;
	if (rz !== 1) fit.zoom = rz;
	return Object.keys(fit).length > 0 ? fit : undefined;
}

const moved = new Set();

/** Saves one badge: its fit (placing its SVG again) and its recolour mark. */
function save({ art, fit, recolour, note }) {
	const scene = typeof art === "string" ? sceneOf(art) : null;
	if (!scene) return { status: 400, body: { problems: [`unknown ${art}`] } };
	const next = cleanFit(fit);
	if (JSON.stringify(next) !== JSON.stringify(scene.badge.fit)) {
		if (next) scene.badge.fit = next;
		else delete scene.badge.fit;
		const problems = scene.team
			? validateTeamBadges(scene.data, readJson(SHARED))
			: validateBadges(scene.data);
		if (problems.length > 0) return { status: 400, body: { problems } };
		writeJson(scene.list, scene.data);
		if (existsSync(scene.svg)) {
			const svg = readFileSync(scene.svg, "utf8");
			writeFileSync(scene.svg, placePicture(svg, scene.id, next));
		}
		moved.add(art);
	}
	const marks = readMarks();
	if (recolour) marks.recolour[art] = String(note ?? "").trim();
	else delete marks.recolour[art];
	writeJson(MARKS, marks);
	return { status: 200, body: { fit: next ?? null } };
}

/** The badges of every team with their pictures' fits and the marks. */
async function badges() {
	const data = await catalog();
	const fits = new Map(readJson(SHARED).badges.map((b) => [b.id, b.fit]));
	for (const team of readdirSync(join(ROOT, "teams")))
		if (existsSync(teamList(team)))
			for (const b of readJson(teamList(team)).badges)
				fits.set(`${team}/${b.id}`, b.fit);
	for (const team of data.teams)
		for (const b of team.badges) {
			b.art = artOf(b.picture);
			b.fit = b.art ? (fits.get(b.art) ?? null) : null;
		}
	return { ...data, marks: readMarks().recolour };
}

const TYPES = {
	".svg": "image/svg+xml",
	".png": "image/png",
	".mjs": "text/javascript; charset=utf-8",
};
// The two art modules the page imports, which have no node: imports.
const MODULES = new Set([
	"/scripts/badge-frame.mjs",
	"/scripts/badge-prompts.mjs",
]);

/** A file under public/, or one of MODULES; null for anything else. */
function staticFile(path) {
	if (MODULES.has(path)) return join(ROOT, path);
	if (!path.startsWith("/public/")) return null;
	const file = normalize(join(ROOT, decodeURIComponent(path)));
	const inside = file.startsWith(join(ROOT, "public") + sep);
	return inside && TYPES[extname(file)] && existsSync(file) ? file : null;
}

function readBody(req) {
	return new Promise((resolve, reject) => {
		let body = "";
		req.on("data", (chunk) => {
			body += chunk;
			if (body.length > 100_000) req.destroy();
		});
		req.on("end", () => resolve(body));
		req.on("error", reject);
	});
}

const server = createServer(async (req, res) => {
	const send = (status, body, type = "application/json") => {
		res.writeHead(status, {
			"content-type": type,
			"cache-control": "no-store",
		});
		res.end(type === "application/json" ? JSON.stringify(body) : body);
	};
	const path = new URL(req.url, "http://localhost").pathname;
	try {
		if (req.method === "GET" && path === "/")
			return send(
				200,
				readFileSync(join(HERE, "index.html")),
				"text/html; charset=utf-8",
			);
		if (req.method === "GET" && path === "/api/badges")
			return send(200, await badges());
		if (req.method === "POST" && path === "/api/save") {
			const { status, body } = save(JSON.parse(await readBody(req)));
			return send(status, body);
		}
		if (req.method === "POST" && path === "/api/done") {
			execFileSync("node", [join(ROOT, "scripts/art-versions.mjs")], {
				cwd: ROOT,
				stdio: "ignore",
			});
			const marks = readMarks();
			marks.done = new Date().toISOString();
			writeJson(MARKS, marks);
			const recolour = Object.keys(marks.recolour);
			console.log(
				`Review done. Moved: ${[...moved].join(", ") || "none"}. To recolour: ${recolour.join(", ") || "none"}.`,
			);
			res.on("finish", () => {
				server.close();
				server.closeAllConnections();
			});
			return send(200, { moved: [...moved], recolour });
		}
		const file = req.method === "GET" ? staticFile(path) : null;
		if (file) return send(200, readFileSync(file), TYPES[extname(file)]);
		send(404, { problems: ["not found"] });
	} catch (error) {
		send(500, { problems: [String(error?.message ?? error)] });
	}
});
server.listen(PORT, "127.0.0.1", () =>
	console.log(`Badge review: http://localhost:${PORT}`),
);
