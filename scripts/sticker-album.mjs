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
 * `month` on (a fresh long ride, not the season's first). Colours: fill, ring,
 * ink.
 */
const PHASES = [
	{
		title: "Winter",
		intro:
			"November bis Februar. Hol dir die Badges in der App – und die Sticker für dein Album gibt's beim nächsten Teamtreffen.",
		stickers: [
			{
				level: "Einstieg",
				name: "Los geht's",
				text: "Dein erster Wintertag in einem der vier Wintermonate.",
				badges: winter(1),
				icon: "flag",
				colors: ["#aed8f5", "#d6ecfb", "#12304f"],
			},
			{
				level: "Mittel",
				name: "Dranbleiben",
				text: "Fünf Wintertage in einem Monat.",
				badges: winter(5),
				icon: "bike",
				colors: ["#5fb3a1", "#a9d8cd", "#0f2e29"],
			},
			{
				level: "Mittel",
				name: "Winterschlaf beendet",
				short: "Winterschlaf",
				text: "Deine erste Fahrt draußen im neuen Jahr.",
				badges: ["surprise-winter-sleep"],
				art: "surprise-winter-sleep",
				colors: ["#f3e6c8", "#e8d3a4", "#1c1b13"],
			},
			{
				level: "Schwer",
				name: "Legende",
				text: "Zehn Wintertage in einem Monat. Nur die Hartnäckigsten.",
				badges: winter(10),
				icon: "mountain",
				colors: ["#12304f", "#5b7898", "#ffffff"],
			},
			{
				level: "Überraschung",
				name: "Psst!",
				text: "Was diesen Sticker auslöst, bleibt geheim.",
				badges: [
					"surprise-christmas-eve",
					"surprise-christmas",
					"surprise-new-year",
					"surprise-festive-500",
				],
				icon: "question",
				colors: ["#f0b400", "#f7d97a", "#1c1b13"],
				secret: true,
			},
		],
	},
	{
		title: "Frühling",
		intro:
			"März bis Mai. Die Tage werden länger, die Runden auch. Für die langen Fahrten zählt jede ab ihrem Monat.",
		stickers: [
			{
				level: "Einstieg",
				name: "Mit Proviant",
				text: "Eine Fahrt mit 50 km, ab Februar.",
				ride: { km: 50, month: 2 },
				icon: "flag",
				colors: ["#c8e6a0", "#e2f2cc", "#1f3a10"],
			},
			{
				level: "Mittel",
				name: "Hundert am Stück",
				short: "Hundert",
				text: "Eine Fahrt mit 100 km, ab März.",
				ride: { km: 100, month: 3 },
				icon: "bike",
				colors: ["#7cc47f", "#b9e0ba", "#12301a"],
			},
			{
				level: "Mittel",
				name: "Stammplatz",
				text: "Zehn Teamtermine.",
				badges: ["team-events-10"],
				icon: "star",
				colors: ["#3f9a6b", "#93cbad", "#ffffff"],
			},
			{
				level: "Schwer",
				name: "Satteltag",
				text: "Eine Fahrt mit 150 km, ab April.",
				ride: { km: 150, month: 4 },
				icon: "mountain",
				colors: ["#1f5a3d", "#6f9a83", "#ffffff"],
			},
			{
				level: "Überraschung",
				name: "Psst!",
				text: "Was diesen Sticker auslöst, bleibt geheim.",
				badges: ["surprise-easter", "surprise-pi-day"],
				icon: "question",
				colors: ["#f0b400", "#f7d97a", "#1c1b13"],
				secret: true,
			},
		],
	},
	{
		title: "Aufbau",
		intro:
			"Juni bis zur Tour. Jetzt zählt jeder Kilometer. Jeder Sticker gehört zu einem Badge in der App.",
		stickers: [
			{
				level: "Einstieg",
				name: "Gut im Saft",
				text: "250 Trainings-Rynke.",
				badges: ["training-rynke-250"],
				icon: "star",
				colors: ["#ffd9a8", "#ffecd2", "#4a2a05"],
			},
			{
				level: "Mittel",
				name: "Von früh bis spät",
				short: "Früh bis spät",
				text: "Eine Fahrt mit 200 km.",
				badges: ["ride-length-200"],
				icon: "sun",
				colors: ["#f5a65b", "#fad0a6", "#3a1d02"],
			},
			{
				level: "Mittel",
				name: "Dauerbrenner",
				text: "300 Trainings-Rynke.",
				badges: ["training-rynke-300"],
				icon: "bike",
				colors: ["#d9733a", "#ebb08f", "#ffffff"],
			},
			{
				level: "Schwer",
				name: "Durch die Nacht",
				short: "Durch die Nacht",
				text: "Eine Fahrt mit 250 km.",
				badges: ["ride-length-250"],
				icon: "mountain",
				colors: ["#8a3b12", "#c08a6c", "#ffffff"],
			},
			{
				level: "Überraschung",
				name: "Psst!",
				text: "Was diesen Sticker auslöst, bleibt geheim.",
				badges: ["surprise-solstice", "surprise-stage-rider"],
				icon: "question",
				colors: ["#f0b400", "#f7d97a", "#1c1b13"],
				secret: true,
			},
		],
	},
	{
		title: "Tour de Paris",
		intro:
			"Acht Tage bis Paris. Für jeden Tourtag gibt's einen Sticker – am Abend, wenn alle angekommen sind.",
		stickers: Array.from({ length: 8 }, (_, i) => ({
			level: `Tag ${i + 1}`,
			name: `Tourtag ${i + 1}`,
			label: `Tag ${i + 1}`,
			badges: [`tour-de-paris-${i + 1}`],
			icon: "number",
			number: i + 1,
			colors: ["#f6c516", "#fbe28a", "#12304f"],
		})),
		grid: true,
	},
];

/** Simple placeholder icons, 24 × 24, stroked in the sticker's ink. */
const ICONS = {
	flag: '<path d="M6 21V4h11l-2 4 2 4H6"/>',
	bike: '<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h5l3 7M10 9l4 7M13 6h3"/>',
	mountain: '<path d="M3 19l6-10 4 6 2-3 6 7z"/>',
	question:
		'<path d="M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4"/><circle cx="12" cy="18" r=".6"/>',
	star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
	sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
};

const esc = (s) =>
	String(s).replace(
		/[&<>"]/g,
		(c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
	);

const fileUrl = (...parts) => pathToFileURL(join(ROOT, ...parts)).href;

/** One round sticker, `mm` across. */
function sticker(s, mm) {
	const [fill, ring, ink] = s.colors;
	const label = s.label ?? s.short ?? s.name;
	if (s.art) {
		return `<div class="sticker art" style="--d:${mm}mm;--fill:${fill};--ring:${ring}"><img src="${fileUrl("public", "badges", `${s.art}.svg`)}" alt=""></div>`;
	}
	const mark =
		s.icon === "number"
			? `<span class="num">${s.number}</span>`
			: `<svg viewBox="0 0 24 24" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[s.icon]}</svg>`;
	return `<div class="sticker" style="--d:${mm}mm;--fill:${fill};--ring:${ring};--ink:${ink}">${mark}<span class="label">${esc(label)}</span></div>`;
}

const spot = (mm) =>
	`<div class="spot" style="--d:${mm}mm"><span>hier<br>kleben</span></div>`;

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
				${phase.grid ? "" : `<div class="what"><p class="level">${esc(s.level)}</p><h2>${esc(s.name)}</h2><p class="text">${esc(text)}</p></div>`}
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
	return `<section class="page phase">
		<p class="kicker">Rynke-Album · Saison ${season} · Team Rynkeby Hamburg</p>
		<h1>${esc(phase.title)}</h1>
		<p class="intro">${esc(phase.intro)}</p>
		<div class="${phase.grid ? "grid" : "ladder"}">${rows}</div>
		<footer><nav>${nav}</nav><span class="count">${line}</span></footer>
	</section>`;
}

function coverPage(name, season) {
	return `<section class="page cover">
		<p class="kicker">Team Rynkeby Hamburg · Saison ${season}</p>
		<h1>Rynke-Album</h1>
		<img class="coin" src="${fileUrl("public", "coin", "rynke-coin-front.svg")}" alt="">
		<p class="owner-label">Dieses Album gehört</p>
		<p class="owner">${esc(name)}</p>
		<p class="intro">Vier Seiten, ${PHASES.reduce((n, p) => n + p.stickers.length, 0)} Sticker. Für die Badges in der App gibt's die Sticker beim Teamtreffen – kleb sie hier ein.</p>
	</section>`;
}

function sheetPage(stickers, perDesign) {
	const all = stickers.flatMap((s) =>
		Array.from({ length: perDesign }, () => sticker(s, 25)),
	);
	return `<section class="page sheet">${all.join("")}</section>`;
}

const CSS = `
@font-face { font-family: Nunito; font-weight: 400; src: url("${fileUrl("album", "fonts", "Nunito-Regular.woff2")}"); }
@font-face { font-family: Nunito; font-weight: 700; src: url("${fileUrl("album", "fonts", "Nunito-Bold.woff2")}"); }
@font-face { font-family: Nunito; font-weight: 900; src: url("${fileUrl("album", "fonts", "Nunito-Black.woff2")}"); }
@font-face { font-family: Schoolbell; src: url("${fileUrl("album", "fonts", "Schoolbell-Regular.woff2")}"); }
@page { size: 210mm 297mm; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { color: #12304f; font-family: Nunito, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
p, h1, h2 { margin: 0; }
.page { position: relative; width: 210mm; height: 297mm; overflow: hidden; background: #f3f7fb; break-after: page; padding: 22mm 20mm 18mm; }
.page:last-child { break-after: auto; }
.kicker { font-size: 8.5pt; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: #3d5a78; }
h1 { font-size: 40pt; font-weight: 900; margin-top: 3mm; line-height: 1.05; }
.intro { font-size: 11pt; line-height: 1.5; max-width: 150mm; margin-top: 4mm; color: #1e3a57; }
.ladder { margin-top: 12mm; display: flex; flex-direction: column; gap: 9mm; }
.row { display: flex; align-items: center; gap: 9mm; }
.level { font-size: 8pt; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: #3d5a78; }
h2 { font-size: 15pt; font-weight: 900; margin-top: 1mm; }
.text { font-size: 10.5pt; line-height: 1.45; margin-top: 1mm; color: #1e3a57; max-width: 115mm; }
.grid { margin-top: 16mm; display: grid; grid-template-columns: repeat(4, 1fr); row-gap: 14mm; }
.row.cell { flex-direction: column; gap: 3mm; }
.spot, .sticker { width: var(--d); height: var(--d); border-radius: 50%; flex: none; display: flex; align-items: center; justify-content: center; }
.spot { border: .5mm dashed #8a9db3; color: #6b7f96; font-size: 7.5pt; text-align: center; line-height: 1.2; }
.spot.secret { border-color: #d9a400; background: #fff8dc; color: #8a6a00; font-size: 18pt; font-weight: 900; }
.sticker { background: var(--fill); border: .9mm solid var(--ring); flex-direction: column; gap: .4mm; color: var(--ink); box-shadow: 0 .4mm 1mm rgba(18,48,79,.25); }
.sticker svg { width: 38%; height: 38%; }
.sticker .label { font-size: calc(var(--d) * .115); font-weight: 900; max-width: 84%; text-align: center; line-height: 1.05; }
.sticker .num { font-size: calc(var(--d) * .5); font-weight: 900; line-height: 1; }
.sticker.art { padding: 0; overflow: hidden; border: none; background: none; }
.sticker.art img { width: 100%; height: 100%; display: block; }
footer { position: absolute; left: 20mm; right: 20mm; bottom: 16mm; border-top: .3mm solid #c5d3e2; padding-top: 4mm; display: flex; justify-content: space-between; font-size: 9pt; color: #5b7898; }
nav { display: flex; gap: 5mm; }
nav .here { color: #12304f; font-weight: 900; }
.count { font-weight: 700; color: #12304f; }
.cover { display: flex; flex-direction: column; align-items: center; text-align: center; padding-top: 40mm; background: #12304f; color: #fff; }
.cover .kicker { color: #aed8f5; }
.cover h1 { font-size: 48pt; }
.cover .coin { width: 80mm; height: 80mm; margin: 18mm 0 14mm; }
.cover .owner-label { font-size: 10pt; letter-spacing: .14em; text-transform: uppercase; color: #aed8f5; }
.cover .owner { font-family: Schoolbell, cursive; font-size: 34pt; margin-top: 2mm; border-bottom: .4mm solid #5b7898; padding: 0 12mm 2mm; }
.cover .intro { color: #d6ecfb; margin-top: 14mm; }
/* 7 × 10 at a 28 mm pitch, centred: match the label sheet's own template before printing. */
.sheet { background: #fff; padding: 8.5mm 7mm; display: grid; grid-template-columns: repeat(7, 28mm); grid-auto-rows: 28mm; place-items: center; }
.sheet .sticker { box-shadow: none; }
`;

const html = (body) =>
	`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>${CSS}</style></head><body>${body}</body></html>`;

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
	async function render(stem, body) {
		const file = join(out, `${stem}.html`);
		writeFileSync(file, html(body));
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
		coverPage("Beispiel", season) +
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
	await render("sheet-winter-25mm", sheetPage(PHASES[0].stickers, 14));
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
