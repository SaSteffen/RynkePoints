#!/usr/bin/env node
// Sticker album mock-ups (specs/backlog/sticker-album.md): one paper album per
// Hamburg rider, filled from the badges they have already earned, plus an A4
// sheet of 25 mm stickers and the number of stickers and sheets the team
// would need. Reads Hamburg's database through Wrangler (SELECT only) and
// writes into season-albums/sticker-album/<local|production>/, which git
// ignores: the pages carry rider names. Not imported by src/, not run by CI; a
// manual maintainer task like `pnpm season:album`.
//
//   node scripts/sticker-album.mjs (--local [--persist-to <dir>] | --remote)
//                                  [--rider <first name or athlete id>]...
//                                  [--example-owner <name on the full album>]
//
// --local defaults to the synthetic riders of `pnpm dev`
// (.wrangler/fake-state-hamburg) and draws every rider's album. --remote is
// production, read only, and draws only the riders named with --rider; the
// counts always cover every listed rider and name no one. A made-up rider
// with every sticker (album-beispiel-voll) shows a full album.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { parseJsonc } from "./team-check.mjs";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const WRANGLER = join(ROOT, "node_modules", ".bin", "wrangler");
const TEAM = "hamburg";

function refuse(line) {
	console.error(line);
	process.exit(2);
}

// The badges a phase sticker stands for: any one of them earns it, once.
const months = ["november", "december", "january", "february"];
const winter = (n) => months.map((m) => `winter-${m}-${n}`);

/**
 * The album's phases, agreed on 2026-12-17. A sticker is earned by any one of
 * its `badges`, or with `ride` by one ride of at least `km` from the 1st of
 * `month` on (a fresh long ride, not the season's first). `art` is the badge
 * whose picture the sticker carries.
 */
const PHASES = [
	{
		title: "Winter",
		accent: "#e2457f",
		soft: "#fbd3e2",
		monkey: "mulled-wine",
		intro:
			"November bis Februar. Hol dir die Badges in der App – und die Sticker für dein Album gibt's beim nächsten Teamtreffen.",
		stickers: [
			{
				level: "Einstieg",
				name: "Los geht's",
				art: "winter-december-1",
				text: "Dein erster Wintertag in einem der vier Wintermonate.",
				badges: winter(1),
			},
			{
				level: "Mittel",
				name: "Dranbleiben",
				art: "winter-january-5",
				text: "Fünf Wintertage in einem Monat.",
				badges: winter(5),
			},
			{
				level: "Mittel",
				name: "Winterschlaf beendet",
				art: "surprise-winter-sleep",
				text: "Deine erste Fahrt draußen im neuen Jahr.",
				badges: ["surprise-winter-sleep"],
			},
			{
				level: "Schwer",
				name: "Legende",
				art: "winter-february-10",
				text: "Zehn Wintertage in einem Monat. Nur die Hartnäckigsten.",
				badges: winter(10),
			},
			{
				level: "Überraschung",
				name: "Psst!",
				art: "surprise-christmas",
				text: "Was diesen Sticker auslöst, bleibt geheim.",
				badges: [
					"surprise-christmas-eve",
					"surprise-christmas",
					"surprise-new-year",
					"surprise-festive-500",
				],
				secret: true,
			},
		],
	},
	{
		title: "Frühling",
		accent: "#3aa65c",
		soft: "#cdeed5",
		monkey: "easter",
		intro:
			"März bis Mai. Die Tage werden länger, die Runden auch. Für die langen Fahrten zählt jede ab ihrem Monat.",
		stickers: [
			{
				level: "Einstieg",
				name: "Mit Proviant",
				art: "ride-length-50",
				text: "Eine Fahrt mit 50 km, ab Februar.",
				ride: { km: 50, month: 2 },
			},
			{
				level: "Mittel",
				name: "Hundert am Stück",
				art: "ride-length-100",
				text: "Eine Fahrt mit 100 km, ab März.",
				ride: { km: 100, month: 3 },
			},
			{
				level: "Mittel",
				name: "Stammplatz",
				art: "team-events-10",
				text: "Zehn Teamtermine.",
				badges: ["team-events-10"],
			},
			{
				level: "Schwer",
				name: "Satteltag",
				art: "ride-length-150",
				text: "Eine Fahrt mit 150 km, ab April.",
				ride: { km: 150, month: 4 },
			},
			{
				level: "Überraschung",
				name: "Psst!",
				art: "surprise-easter",
				text: "Was diesen Sticker auslöst, bleibt geheim.",
				badges: ["surprise-easter", "surprise-pi-day"],
				secret: true,
			},
		],
	},
	{
		title: "Aufbau",
		accent: "#ef7f1a",
		soft: "#fddcb8",
		monkey: "flex",
		intro:
			"Juni bis zur Tour. Jetzt zählt jeder Kilometer. Jeder Sticker gehört zu einem Badge in der App.",
		stickers: [
			{
				level: "Einstieg",
				name: "Gut im Saft",
				art: "training-rynke-250",
				text: "250 Trainings-Rynke.",
				badges: ["training-rynke-250"],
			},
			{
				level: "Mittel",
				name: "Von früh bis spät",
				art: "ride-length-200",
				text: "Eine Fahrt mit 200 km.",
				badges: ["ride-length-200"],
			},
			{
				level: "Mittel",
				name: "Dauerbrenner",
				art: "training-rynke-300",
				text: "300 Trainings-Rynke.",
				badges: ["training-rynke-300"],
			},
			{
				level: "Schwer",
				name: "Durch die Nacht",
				art: "ride-length-250",
				text: "Eine Fahrt mit 250 km.",
				badges: ["ride-length-250"],
			},
			{
				level: "Überraschung",
				name: "Psst!",
				art: "surprise-solstice",
				text: "Was diesen Sticker auslöst, bleibt geheim.",
				badges: ["surprise-solstice", "surprise-stage-rider"],
				secret: true,
			},
		],
	},
	{
		title: "Tour de Paris",
		accent: "#1c1b13",
		soft: "#fbe122",
		monkey: "paris",
		intro:
			"Acht Tage bis Paris. Für jeden Tourtag gibt's einen Sticker – am Abend, wenn alle angekommen sind.",
		stickers: Array.from({ length: 8 }, (_, i) => ({
			level: `Tag ${i + 1}`,
			name: `Tourtag ${i + 1}`,
			badges: [`tour-de-paris-${i + 1}`],
			art: `tour-de-paris-${i + 1}`,
		})),
		grid: true,
	},
];

const esc = (s) =>
	String(s).replace(
		/[&<>"]/g,
		(c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
	);

const fileUrl = (...parts) => pathToFileURL(join(ROOT, ...parts)).href;

/** One round sticker, `mm` across: the badge's own picture. */
function sticker(s, mm) {
	return `<div class="sticker" style="--d:${mm}mm"><img src="${fileUrl("public", "badges", `${s.art}.svg`)}" alt=""></div>`;
}

const spot = (mm) =>
	`<div class="spot" style="--d:${mm}mm"><span>hier<br>kleben</span></div>`;

const coin = (side) => fileUrl("public", "coin", `rynke-coin-${side}.svg`);

/** Both sides of the coin, overlapping a little, the team's (Hamburg) side on top. */
const coins = (cls) =>
	`<div class="${cls}"><img class="front" src="${coin("front")}" alt=""><img class="back" src="${coin("back")}" alt=""></div>`;

/**
 * Whether `rider` ({ badges: Set, longRides: [{ date, km }], all? }) has the
 * sticker `s` in the season starting in `startYear`.
 */
function earns(s, rider, startYear) {
	if (rider.all) return true;
	if (!s.ride) return s.badges.some((b) => rider.badges.has(b));
	const { km, month } = s.ride;
	const year = month >= 9 ? startYear : startYear + 1;
	const from = `${year}-${String(month).padStart(2, "0")}-01`;
	return rider.longRides.some((r) => r.date >= from && r.km >= km);
}

function phasePage(phase, rider, season, startYear, index) {
	const have = phase.stickers.filter((s) => earns(s, rider, startYear));
	const rows = phase.stickers
		.map((s) => {
			const got = have.includes(s);
			const text = s.text ?? "";
			return `<div class="row${phase.grid ? " cell" : ""}">
				${got ? sticker(s, 25) : s.secret ? `<div class="spot secret" style="--d:25mm"><span>?</span></div>` : spot(25)}
				${phase.grid ? `<p class="level">${esc(s.level)}</p>` : `<div class="what"><p class="level">${esc(s.level)}</p><h2>${esc(s.name)}</h2><p class="text">${esc(text)}</p></div>`}
			</div>`;
		})
		.join("");
	const nav = PHASES.map(
		(p, i) =>
			`<span${i === index ? ' class="here"' : ""}>${esc(p.title)}</span>`,
	).join("");
	const total = phase.stickers.length;
	const line =
		have.length === total
			? `Alle ${total} Sticker – voll!`
			: `Du hast ${have.length} von ${total} Stickern.`;
	return `<section class="page phase" style="--accent:${phase.accent};--soft:${phase.soft}">
		${dots("#e4dcbc")}
		${coins("watermark")}
		<img class="monkey" src="${fileUrl("public", "quotes", `${phase.monkey}.svg`)}" alt="">
		<p class="kicker">Rynke-Album · Saison ${season} · Team Rynkeby Hamburg</p>
		<h1><span>${esc(phase.title)}</span></h1>
		<p class="intro">${esc(phase.intro)}</p>
		<div class="${phase.grid ? "grid" : "ladder"}">${rows}</div>
		<footer><nav>${nav}</nav><span class="count">${line}</span></footer>
	</section>`;
}

function coverPage(name, season) {
	return `<section class="page cover">
		${dots("rgba(28,27,19,.13)")}
		${coins("coins")}
		<div class="title">
		<p class="kicker">Team Rynkeby Hamburg · Saison ${season}</p>
		<h1><span>Rynke-Album</span></h1>
		<p class="owner-label">Dieses Album gehört</p>
		<p class="owner">${esc(name)}</p>
		<p class="intro">Vier Seiten, ${PHASES.reduce((n, p) => n + p.stickers.length, 0)} Sticker. Für die Badges in der App gibt's die Sticker beim Teamtreffen – kleb sie hier ein.</p>
		</div>
	</section>`;
}

/** A cost estimate for the team, in front of the example album (December 2026, 40 riders). */
function costPage() {
	return `<section class="page costs" style="--accent:#1c1b13;--soft:#fbe122">
		${dots("#e4dcbc")}
		${coins("watermark")}
		<p class="kicker">Rynke-Album · Kostenschätzung · Stand Dezember 2026</p>
		<h1><span>Was kostet das?</span></h1>
		<p class="intro">Für 40 Rider, alles professionell gedruckt. Gerechnet ist der Höchstfall: alle 40 bekommen alle 23 Sticker. Die Preise sind grob geschätzt aus Online-Druckereien, keine Angebote.</p>
		<table>
			<tr><th></th><th>Einfach</th><th>Besser</th></tr>
			<tr><td>Sticker<small>höchstens 920 (23 Motive × 40)</small></td><td>Papier, matt, auf A4-Bögen vorgestanzt<b>ca. 95–110 €</b></td><td>Vinyl, glänzend, wasserfest<b>ca. 140–230 €</b></td></tr>
			<tr><td>Alben<small>40 Stück, A5 quer, 8 Seiten, geheftet</small></td><td>Normales Papier, 135–170 g<b>ca. 60–70 €</b></td><td>Fester Umschlag 300 g, matt<b>ca. 90–120 €</b></td></tr>
			<tr><td>Versand</td><td><b>ca. 5–12 €</b></td><td><b>ca. 5–12 €</b></td></tr>
			<tr class="sum"><td>Zusammen</td><td><b>ca. 160–190 €</b><small>4–5 € pro Rider</small></td><td><b>ca. 235–360 €</b><small>6–9 € pro Rider</small></td></tr>
		</table>
		<p class="note">Günstiger wird's, wenn wir von den schweren Stickern und den Überraschungen weniger bestellen (etwa ein Drittel weniger Stickerkosten) oder erst nur die Winter-Sticker drucken (höchstens 200) und dann sehen, wie's läuft.</p>
	</section>`;
}

function sheetPage(stickers, perDesign) {
	const all = stickers.flatMap((s) =>
		Array.from({ length: perDesign }, () => sticker(s, 25)),
	);
	return `<section class="page sheet">${all.join("")}</section>`;
}

/**
 * Notebook dots, drawn one by one: Chromium prints CSS gradient and image
 * patterns as blurry crosses.
 */
function dots(colour) {
	const c = [];
	for (let x = 2.5; x < 210; x += 5)
		for (let y = 2.5; y < 148; y += 5)
			c.push(`<circle cx="${x}" cy="${y}" r=".35"/>`);
	return `<svg class="dots" viewBox="0 0 210 148" fill="${colour}">${c.join("")}</svg>`;
}

const css = (size) => `
@font-face { font-family: Nunito; font-weight: 400; src: url("${fileUrl("album", "fonts", "Nunito-Regular.woff2")}"); }
@font-face { font-family: Nunito; font-weight: 700; src: url("${fileUrl("album", "fonts", "Nunito-Bold.woff2")}"); }
@font-face { font-family: Nunito; font-weight: 900; src: url("${fileUrl("album", "fonts", "Nunito-Black.woff2")}"); }
@font-face { font-family: Schoolbell; src: url("${fileUrl("album", "fonts", "Schoolbell-Regular.woff2")}"); }
@page { size: ${size}; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { color: #1c1b13; font-family: Nunito, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
p, h1, h2 { margin: 0; }
.page { position: relative; width: 210mm; height: 148mm; overflow: hidden; break-after: page; padding: 11mm 12mm 10mm; background: #fffdf5; }
.page:last-child { break-after: auto; }
.page > * { position: relative; z-index: 1; }
.dots { position: absolute !important; z-index: 0 !important; inset: 0; width: 210mm; height: 148mm; }
.watermark { position: absolute !important; z-index: 0 !important; right: -26mm; bottom: -30mm; width: 120mm; height: 90mm; opacity: .08; }
.watermark img { position: absolute; width: 72mm; height: 72mm; }
.watermark .back { left: 0; top: 4mm; transform: rotate(-14deg); }
.watermark .front { left: 52mm; top: 0; transform: rotate(9deg); }
.monkey { position: absolute !important; top: 5mm; right: 10mm; width: 34mm; height: 34mm; object-fit: contain; transform: rotate(6deg); }
.kicker { font-size: 6.5pt; font-weight: 900; letter-spacing: .14em; text-transform: uppercase; color: var(--accent, #1c1b13); }
h1 { font-size: 30pt; font-weight: 900; margin-top: 1.5mm; line-height: 1.05; }
h1 span { display: inline-block; transform: rotate(-1.5deg); padding: 0 2.5mm; margin-left: -2.5mm; background: linear-gradient(transparent 52%, var(--soft, #fbe122) 52%, var(--soft, #fbe122) 92%, transparent 92%); }
.intro { font-size: 8.5pt; line-height: 1.45; max-width: 135mm; margin-top: 2.5mm; color: #4a4633; }
.ladder { margin-top: 9mm; display: grid; grid-template-columns: repeat(5, 1fr); gap: 4mm; }
.row { display: flex; flex-direction: column; align-items: center; gap: 3mm; text-align: center; }
.row:nth-child(odd) > :first-child { transform: rotate(-5deg); }
.row:nth-child(even) > :first-child { transform: rotate(4deg) translateY(2mm); }
.level { display: inline-block; font-size: 5.8pt; font-weight: 900; letter-spacing: .12em; text-transform: uppercase; color: #fff; background: var(--accent); border-radius: 99px; padding: .6mm 2.2mm; }
h2 { font-size: 10.5pt; font-weight: 900; margin-top: 1.2mm; }
.text { font-size: 7.5pt; line-height: 1.35; margin-top: .8mm; color: #4a4633; }
.grid { margin-top: 5mm; display: grid; grid-template-columns: repeat(4, 1fr); row-gap: 3mm; justify-items: center; max-width: 150mm; }
.row.cell { gap: 2mm; }
.spot, .sticker { width: var(--d); height: var(--d); border-radius: 50%; flex: none; display: flex; align-items: center; justify-content: center; }
.spot { border: .6mm dashed var(--accent); background: rgba(255,255,255,.85); color: var(--accent); font-family: Schoolbell, cursive; font-size: 9pt; text-align: center; line-height: 1.05; }
.spot.secret { border: .6mm solid #1c1b13; background: #fbe122; color: #1c1b13; font-size: 30pt; }
.sticker { background: #fff; padding: .8mm; box-shadow: 0 .7mm 1.4mm rgba(28,27,19,.28); }
.sticker img { width: 100%; height: 100%; display: block; border-radius: 50%; }
footer { position: absolute !important; left: 12mm; right: 12mm; bottom: 8mm; display: flex; justify-content: space-between; align-items: center; font-size: 7pt; }
nav { display: flex; gap: 1.5mm; }
nav span { border: .35mm solid #1c1b13; border-radius: 99px; padding: .5mm 2.5mm; font-weight: 700; background: #fffdf5; }
nav .here { background: var(--accent); border-color: var(--accent); color: #fff; font-weight: 900; }
.count { font-family: Schoolbell, cursive; font-size: 12pt; transform: rotate(-2deg); }
.cover { display: flex; align-items: center; gap: 4mm; padding: 0 12mm 0 8mm; background: #fbe122; --soft: #fffdf5; }
.cover .coins { position: relative; flex: none; width: 104mm; height: 100mm; }
.cover .coins img { position: absolute; width: 64mm; height: 64mm; border-radius: 50%; box-shadow: 0 1.5mm 2.5mm rgba(28,27,19,.3); }
.cover .coins .back { left: 0; top: 30mm; transform: rotate(-12deg); }
.cover .coins .front { left: 40mm; top: 6mm; transform: rotate(10deg); }
.cover .kicker { color: #1c1b13; }
.cover h1 { font-size: 30pt; }
.cover .owner-label { margin-top: 8mm; font-size: 7pt; font-weight: 900; letter-spacing: .14em; text-transform: uppercase; }
.cover .owner { font-family: Schoolbell, cursive; font-size: 28pt; margin-top: 1mm; border-bottom: .5mm dashed #1c1b13; padding-bottom: 1mm; transform: rotate(-1.5deg); }
.cover .intro { color: #1c1b13; margin-top: 7mm; }
.costs table { margin-top: 5mm; width: 150mm; border-collapse: collapse; font-size: 7.5pt; }
.costs th { text-align: left; font-size: 6.5pt; font-weight: 900; letter-spacing: .12em; text-transform: uppercase; padding: 0 3mm 1.5mm; }
.costs td { vertical-align: top; padding: 1.6mm 3mm; border-top: .3mm solid #e4dcbc; color: #4a4633; }
.costs td:first-child { font-weight: 900; color: #1c1b13; width: 42mm; }
.costs small { display: block; font-size: 6.5pt; font-weight: 400; color: #4a4633; }
.costs b { display: block; font-weight: 900; color: #1c1b13; font-size: 8.5pt; }
.costs .sum td { border-top: .6mm solid #1c1b13; background: #fbe122; }
.costs .sum b { font-size: 11pt; }
.costs .note { font-size: 7.5pt; line-height: 1.4; max-width: 150mm; margin-top: 4mm; color: #4a4633; }
/* 7 × 10 at a 28 mm pitch, centred: match the label sheet's own template before printing. */
.sheet { width: 210mm; height: 297mm; background: #fff; padding: 8.5mm 7mm; display: grid; grid-template-columns: repeat(7, 28mm); grid-auto-rows: 28mm; place-items: center; }
.sheet .sticker { padding: 0; box-shadow: none; }
`;

/** The album pages are A5 landscape; the sticker sheet is A4, like the label sheets. */
const html = (body, size = "210mm 148mm") =>
	`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${css(size)}</style></head><body>${body}</body></html>`;

function select(where, sql, persistTo) {
	const out = execFileSync(
		WRANGLER,
		[
			"d1",
			"execute",
			"DB",
			"--env",
			TEAM,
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
			maxBuffer: 64 * 1024 * 1024,
		},
	);
	return JSON.parse(out.slice(Math.max(0, out.search(/^[[{]/m))))[0].results;
}

function fileStem(name) {
	return (
		name
			.toLowerCase()
			.replace(/[äöüß]/g, (c) => ({ ä: "ae", ö: "oe", ü: "ue", ß: "ss" })[c])
			.normalize("NFD")
			.replace(/[\u0300-\u036f]/g, "")
			.replace(/[^a-z0-9]+/g, "-")
			.replace(/^-+|-+$/g, "") || "rider"
	);
}

async function main(argv) {
	const local = argv.includes("--local");
	if (local === argv.includes("--remote")) {
		refuse("Name exactly one of --local and --remote.");
	}
	const ownerAt = argv.indexOf("--example-owner");
	const exampleOwner = ownerAt >= 0 ? argv[ownerAt + 1] : "Beispiel";
	const persistAt = argv.indexOf("--persist-to");
	if (persistAt !== -1 && !local) refuse("--persist-to goes with --local.");
	const persistTo = local
		? persistAt === -1
			? ".wrangler/fake-state-hamburg"
			: argv[persistAt + 1]
		: undefined;
	const wanted = argv.flatMap((a, i) =>
		a === "--rider" && argv[i + 1] ? [argv[i + 1].toLowerCase()] : [],
	);
	if (!local && wanted.length === 0) {
		refuse("--remote draws only the riders named with --rider <name or id>.");
	}
	try {
		execFileSync("git", ["check-ignore", "-q", "season-albums/"], {
			cwd: ROOT,
		});
	} catch {
		refuse("season-albums/ is not ignored by git: the pages hold rider names.");
	}

	// The organisers' listed riders, as the app counts them.
	registerHooks({
		resolve(specifier, context, next) {
			return specifier.startsWith(".") && !/\.(ts|mjs|js|json)$/.test(specifier)
				? next(`${specifier}.ts`, context)
				: next(specifier, context);
		},
	});
	const { listedRiderFilter } = await import("../src/db/organiser.ts");
	const { isSeasonOnly } = await import("../src/rynke/rides.ts");
	const rows = select(
		local ? "--local" : "--remote",
		`SELECT CAST(r.athlete_id AS TEXT) AS id, r.first_name AS name, b.badge_id AS badge
		 FROM riders r LEFT JOIN rider_badges b ON b.athlete_id = r.athlete_id
		 WHERE ${listedRiderFilter("r")}`,
		persistTo,
	);
	const riders = new Map();
	for (const row of rows) {
		const rider = riders.get(row.id) ?? {
			name: row.name,
			badges: new Set(),
			longRides: [],
		};
		if (row.badge) rider.badges.add(row.badge);
		riders.set(row.id, rider);
	}
	// The rides the ride stickers read: those the badges count (a counting
	// ride, or one only outside the qualification window), of 50 km or more.
	const minKm = Math.min(
		...PHASES.flatMap((p) =>
			p.stickers.flatMap((s) => (s.ride ? [s.ride.km] : [])),
		),
	);
	const rides = select(
		local ? "--local" : "--remote",
		`SELECT CAST(r.athlete_id AS TEXT) AS id, r.counts, r.reasons,
			a.distance_m, substr(a.start_date_local, 1, 10) AS date
		 FROM ride_results r JOIN activities a USING (strava_activity_id)
		 WHERE a.distance_m >= ${minKm * 1000}`,
		persistTo,
	);
	for (const ride of rides) {
		const rider = riders.get(ride.id);
		if (!rider) continue;
		if (ride.counts !== 1 && !isSeasonOnly(JSON.parse(ride.reasons))) continue;
		rider.longRides.push({ date: ride.date, km: ride.distance_m / 1000 });
	}

	const { vars } = parseJsonc(
		readFileSync(join(ROOT, "wrangler.jsonc"), "utf8"),
	).env[TEAM];
	const startYear = Number(vars.SEASON_START_DATE.slice(0, 4));
	const season = `${startYear}/${String(startYear + 1).slice(2)}`;

	const out = join(
		ROOT,
		"season-albums",
		"sticker-album",
		local ? "local" : "production",
	);
	mkdirSync(out, { recursive: true });

	const drawn = [...riders.entries()].filter(
		([id, r]) =>
			wanted.length === 0 ||
			wanted.includes(id) ||
			wanted.includes(r.name.toLowerCase()),
	);
	for (const name of wanted) {
		if (
			!drawn.some(([id, r]) => id === name || r.name.toLowerCase() === name)
		) {
			console.error(`No listed rider "${name}".`);
		}
	}

	const browser = await chromium.launch();
	const page = await browser.newPage({
		viewport: { width: 794, height: 1123 },
		deviceScaleFactor: 1.5,
	});
	async function render(stem, body, size) {
		const file = join(out, `${stem}.html`);
		writeFileSync(file, html(body, size));
		await page.goto(pathToFileURL(file).href, { waitUntil: "load" });
		await page.evaluate(() => document.fonts.ready);
		await page.pdf({
			path: join(out, `${stem}.pdf`),
			preferCSSPageSize: true,
			printBackground: true,
		});
		const pages = page.locator(".page");
		const n = await pages.count();
		for (let i = 0; i < n; i++) {
			await pages
				.nth(i)
				.screenshot({ path: join(out, `${stem}-${i + 1}.png`) });
		}
	}

	// A made-up rider with every sticker: how a full album looks.
	await render(
		"album-beispiel-voll",
		costPage() +
			coverPage(exampleOwner, season) +
			PHASES.map((p, i) =>
				phasePage(p, { all: true }, season, startYear, i),
			).join(""),
	);

	const seen = new Map();
	for (const [, rider] of drawn) {
		const base = fileStem(rider.name);
		const n = (seen.get(base) ?? 0) + 1;
		seen.set(base, n);
		await render(
			`album-${base}-${n}`,
			coverPage(rider.name, season) +
				PHASES.map((p, i) => phasePage(p, rider, season, startYear, i)).join(
					"",
				),
		);
	}
	// One sheet of the five winter designs, 14 of each.
	await render(
		"sheet-winter-25mm",
		sheetPage(PHASES[0].stickers, 14),
		"210mm 297mm",
	);
	await browser.close();

	// How many of each sticker the riders have earned so far, and the sheets.
	const all = [...riders.values()];
	console.log(`${all.length} listed riders, ${drawn.length} albums in ${out}`);
	let total = 0;
	for (const phase of PHASES) {
		let phaseTotal = 0;
		console.log(`\n${phase.title}`);
		for (const s of phase.stickers) {
			const n = all.filter((r) => earns(s, r, startYear)).length;
			phaseTotal += n;
			console.log(`  ${`${s.level} ${s.name}`.padEnd(36)} ${n}`);
		}
		total += phaseTotal;
		console.log(
			`  ${"stickers".padEnd(36)} ${phaseTotal}  (2.5 cm: ${Math.ceil(phaseTotal / 70)} sheets, 3 cm: ${Math.ceil(phaseTotal / 48)} sheets)`,
		);
	}
	console.log(
		`\nSeason so far: ${total} stickers (2.5 cm: ${Math.ceil(total / 70)} sheets, 3 cm: ${Math.ceil(total / 48)} sheets)`,
	);
}

await main(process.argv.slice(2));
