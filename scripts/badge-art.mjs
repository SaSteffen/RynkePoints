#!/usr/bin/env node
// Generates the badge pictures (feature 013) with Gemini in the browser, the
// way the rider-state illustrations were made, without the copy and paste: for
// every badge in art/badges/badges.json it opens a fresh Gemini chat, attaches
// the badge base reference, pastes the badge's prompt (art/badges/prompt.txt
// with the badge's scene filled in, or the badge's own template that its
// "prompt" names), waits until Gemini has finished its answer (it may draw a
// draft before the real picture), downloads every picture of the answer to
// the raw folder below and makes the last one art/badges/originals/<id>.<ext>.
// Badges that already have an original are skipped unless --force. The
// originals are then traced into SVGs like the illustrations
// (art/badges/README.md).
//
// It drives a real, signed-in Chrome with Playwright; nothing here runs in CI
// or tests. To go easy on Gemini it works strictly one badge at a time in one
// tab, waits a few seconds between the steps of a badge (open, attach, paste,
// send, download), rests one to three minutes between badges (twice as long
// after a failure) and stops after 10 badges per run; run it again to go on. Gemini's page is not an API: when its markup changes, update
// SELECTORS below. On a failure the page is screenshotted to the temp folder
// and the next badge is tried; a usage-limit message stops the run. When
// Gemini is busy ("ask me again later") it rests and asks again in the same
// chat, a few times, before giving up on that badge.
//
//   pnpm badge-art                      every badge without an original
//   pnpm badge-art distance-100 run-length-marathon
//   pnpm badge-art --print running-10   print prompts only, no browser
//   pnpm badge-art --force distance-100 make a new one even if one exists
//   pnpm badge-art --cdp http://127.0.0.1:9222   use a Chrome you started
//   pnpm badge-art --recolour surprise-christmas-eve   recolour the original
//   pnpm badge-art --edit training-rynke-400  change the original's drawing
//
// --recolour gives Gemini the badge's own original instead of the reference
// and asks for new colours only (art/badges/recolour.txt with the badge's
// "recolour" text from badges.json), so the picture keeps its drawing.
// --edit does the same with art/badges/edit.txt and the badge's "edit" text,
// for a change to the drawing itself (a bigger figure, a scene added or taken
// away) that keeps the character, his face and the style.
// --untail does the same with art/quotes/untail.txt for any original: it asks
// for the tail to go and nothing else to change (Rynke has no tail, issue
// #393), e.g. pnpm badge-art --untail wave.
//
// The Team page's quote monkeys come along the same way: every monkey in
// art/quotes/monkeys.json with its art/quotes/prompt.txt and the hero coin's
// reference sheet, into art/quotes/originals/ (art/quotes/README.md); so do
// the two pictures of Rynke in the fun themes' page-switch shows, from
// art/shows/ (art/shows/README.md). Their ids work like badge ids here. A
// team's own take of a badge with another team's motifs, from
// teams/<team>/art/badges/, has the id <team>/<badge>, e.g. europe/running-100.
//
// Other options: --profile <dir> (default ~/.cache/rynkepoints/gemini-profile),
// --browser chrome|chromium (default chrome), --timeout <seconds> an answer may
// sit unchanged while Gemini isn't working on it (default 900; while it shows
// its stop button or "creating your image" it waits on), --max-wait <seconds>
// for an answer in all (default 3600). Pacing, in seconds, as a fixed value
// or a random range:
// --step <s> between the steps of a badge (default 3-8), --pause <s> between
// badges (default 90-180), --busy <s> before asking a busy Gemini again
// (default 120-300), --again <s> before asking again after an answer that
// ended on an error or a vague refusal without a picture (default 600-900),
// --retries <n> such asks per badge (default 3), --max <n> badges per run
// (default 10).
import {
	copyFileSync,
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { homedir, tmpdir } from "node:os";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import {
	buildPrompt,
	validateBadges,
	validateTeamBadges,
} from "./badge-prompts.mjs";
import { validateMonkeys, validateShows } from "./quote-prompts.mjs";

const GEMINI = "https://gemini.google.com/app";

// Gemini's page, in English and German. The first match wins.
const SELECTORS = {
	editor: [
		'rich-textarea div[contenteditable="true"]',
		'div.ql-editor[contenteditable="true"]',
		'[role="textbox"][contenteditable="true"]',
	],
	uploadMenu:
		/uploads (&|and) tools|open upload file menu|upload|add files|hochladen|dateien hinzufügen|upload-menü/i,
	uploadItem: /^(upload files?|dateien hochladen|datei hochladen)/i,
	// The menu's hidden image input, in the page once the menu has opened.
	imageInput: 'input[type="file"][accept^="image"]',
	attachmentPreview: [
		"uploader-file-preview",
		'[data-test-id*="file-preview"]',
		".file-preview-container img",
		'input-area-v2 img[src^="blob:"]',
		// Newer markup: any local picture in a fresh chat is the attachment.
		'img[src^="blob:"]',
		'img[src^="data:image"]',
	],
	send: /^(send message|send|nachricht senden|senden)$/i,
	// Gemini's answers: the old element, or since December 2026 a section
	// with data-turn-status, "settled" once the answer is done.
	response: 'model-response, [data-test-id="model-response"]',
	download:
		/download full[- ]size|herunterladen|in originalgröße|in voller größe|download/i,
	// The image's own menu, which holds the download.
	more: /^(more options|weitere optionen)( anzeigen)?$/i,
	// SVG code Gemini wrote out, downloaded as a take of its own.
	svg: /svg (herunterladen|download)|download svg/i,
	// While Gemini is still at it: its stop button, or its note that it is
	// still drawing (it may draw a draft first and the real picture after).
	stop: /^(stop response|stop generating|antwort stoppen|generierung (stoppen|beenden))$/i,
	working:
		/wird mit .{0,40} erstellt|bild wird erstellt|is being (created|generated)|(creating|generating) (your )?image/i,
	limit:
		/(reached|hit) your (daily )?limit|limit resets|limit (zurückgesetzt|wieder verfügbar)|limit (for|on) (image|images)|limit erreicht|kontingent/i,
	// Not a limit: Gemini is busy right now and asks to be asked again.
	busy: /ask me again later|more images than usual|später (noch )?(einmal|mal) (fragen|versuchen)|mehr bilder als (sonst|üblich)/i,
	// An answer that ends without a picture on an error or a vague refusal:
	// asked again later in the same chat it often works.
	error:
		/hard time fulfilling|(not|wasn't) able to (generate|create)|(konnte|kann) .{0,30}nicht (erstellen|generieren)|encounter(ing|ed) an error|could you try again|something went wrong|(nur|just|only) (ein|a) (sprachmodell|language model)|kann dabei nicht helfen|can't help with that|ein fehler ist aufgetreten|versuch(e|en sie) es (noch einmal|später)/i,
	again: "Please try again.",
};

const { values: opts, positionals: only } = parseArgs({
	allowPositionals: true,
	options: {
		force: { type: "boolean", default: false },
		recolour: { type: "boolean", default: false },
		edit: { type: "boolean", default: false },
		untail: { type: "boolean", default: false },
		print: { type: "boolean", default: false },
		cdp: { type: "string" },
		profile: {
			type: "string",
			default: join(homedir(), ".cache/rynkepoints/gemini-profile"),
		},
		browser: { type: "string", default: "chrome" },
		step: { type: "string", default: "3-8" },
		pause: { type: "string", default: "90-180" },
		busy: { type: "string", default: "120-300" },
		again: { type: "string", default: "600-900" },
		retries: { type: "string", default: "3" },
		max: { type: "string", default: "10" },
		timeout: { type: "string", default: "900" },
		"max-wait": { type: "string", default: "3600" },
	},
});

const root = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const DEBUG = join(tmpdir(), "rynkepoints-badge-art");
// pnpm badge-build snaps the originals to the palette in place (research R7);
// the raw downloads are kept here, outside the repo, in case they're needed.
const RAW = join(homedir(), ".cache/rynkepoints/badge-art/raw");
const REFERENCE = {
	personal: root("art/badges/reference/badge-personal.png"),
	team: root("art/badges/reference/badge-team.png"),
	// The quote monkeys and the shows go with the hero coin's sheet of badge
	// pictures.
	monkey: root("art/coin/reference/rynke-hero-reference.png"),
};

// Three lists: the badges, the Team page's quote monkeys (art/quotes) and
// Rynke in the page-switch shows (art/shows); then the teams' own badges.
const SETS = [
	{
		dir: "art/badges",
		list: "badges.json",
		key: "badges",
		check: validateBadges,
	},
	{
		dir: "art/quotes",
		list: "monkeys.json",
		key: "monkeys",
		check: validateMonkeys,
	},
	{
		dir: "art/shows",
		list: "shows.json",
		key: "shows",
		check: validateShows,
	},
];
const problems = [];
const recolourTemplate = readFileSync(
	root("art/badges/recolour.txt"),
	"utf8",
).trim();
const editTemplate = readFileSync(root("art/badges/edit.txt"), "utf8").trim();
const items = SETS.flatMap(({ dir, list, key, check }) => {
	const data = JSON.parse(readFileSync(root(`${dir}/${list}`), "utf8"));
	const template = readFileSync(root(`${dir}/prompt.txt`), "utf8").trim();
	problems.push(...check(data).map((p) => `${dir}: ${p}`));
	if (!template.includes("{{scene}}"))
		problems.push(`${dir}/prompt.txt: no {{scene}}`);
	if (!Array.isArray(data[key])) return [];
	return data[key].map((item) => {
		const own = ownTemplate(dir, item) ?? template;
		return {
			...item,
			file: item.id,
			out: root(`${dir}/originals`),
			reference: REFERENCE[item.group ?? "monkey"],
			prompt: () => buildPrompt(own, data.snippets ?? {}, item),
			recolourPrompt: changePrompt(recolourTemplate, item, item.recolour),
			editPrompt: changePrompt(editTemplate, item, item.edit),
		};
	});
});
/**
 * A badge's own prompt template, the file its "prompt" names beside the list
 * (a series with a look of its own, like the Tour de Paris), else undefined.
 */
function ownTemplate(dir, item) {
	if (!item.prompt) return undefined;
	const path = root(`${dir}/${item.prompt}`);
	if (!existsSync(path)) {
		problems.push(`${dir}: ${item.id}: no ${item.prompt}`);
		return undefined;
	}
	const text = readFileSync(path, "utf8").trim();
	if (!text.includes("{{scene}}"))
		problems.push(`${dir}/${item.prompt}: no {{scene}}`);
	return text;
}
/** The --recolour or --edit prompt for an item with that text, else undefined. */
function changePrompt(template, item, text) {
	if (!text) return undefined;
	return () => buildPrompt(template, {}, { id: item.id, scene: text });
}
// A team's own takes of badges whose shared picture shows another team's
// motifs (feature 026 FR-024), teams/<team>/art/badges/: the shared badge's
// group, prompt and snippets with the team's scene; the id is <team>/<badge>.
const shared = JSON.parse(readFileSync(root("art/badges/badges.json"), "utf8"));
const badgeTemplate = readFileSync(
	root("art/badges/prompt.txt"),
	"utf8",
).trim();
for (const team of teamArtDirs()) {
	const dir = `teams/${team}/art/badges`;
	const data = JSON.parse(readFileSync(root(`${dir}/badges.json`), "utf8"));
	const found = validateTeamBadges(data, shared);
	problems.push(...found.map((p) => `${dir}: ${p}`));
	if (found.length > 0) continue;
	for (const item of data.badges) {
		const base = shared.badges.find((b) => b.id === item.id);
		const own = ownTemplate("art/badges", base) ?? badgeTemplate;
		items.push({
			...item,
			id: `${team}/${item.id}`,
			file: item.id,
			out: root(`${dir}/originals`),
			reference: REFERENCE[base.group],
			prompt: () => buildPrompt(own, shared.snippets ?? {}, item),
			recolourPrompt: changePrompt(recolourTemplate, item, item.recolour),
			editPrompt: changePrompt(editTemplate, item, item.edit),
		});
	}
}

/** The teams with their own badge scenes, in teams/<team>/art/badges/. */
function teamArtDirs() {
	return readdirSync(root("teams")).filter(
		(f) => !f.startsWith(".") && existsSync(root(`teams/${f}/art/badges`)),
	);
}
const ids = new Set();
for (const { id } of items) {
	if (ids.has(id)) problems.push(`${id}: in two of the art lists`);
	ids.add(id);
}
if (problems.length > 0) {
	console.error(`The art lists are not valid:\n  ${problems.join("\n  ")}`);
	process.exit(2);
}

function existing(item) {
	try {
		return readdirSync(item.out).find((f) => f.startsWith(`${item.file}.`));
	} catch {
		return undefined;
	}
}

const unknown = only.filter((id) => !ids.has(id));
if (unknown.length > 0) {
	console.error(`Unknown badge, monkey or show id(s): ${unknown.join(", ")}`);
	process.exit(2);
}
let chosen = items.filter((b) => only.length === 0 || only.includes(b.id));
if (opts.recolour || opts.edit) {
	const [key, text] = opts.edit
		? ["editPrompt", "edit"]
		: ["recolourPrompt", "recolour"];
	const missing = chosen.filter((b) => !b[key] || !existing(b));
	if (only.length > 0 && missing.length > 0) {
		console.error(
			`No "${text}" text or no original to change: ${missing.map((b) => b.id).join(", ")}`,
		);
		process.exit(2);
	}
	chosen = chosen
		.filter((b) => b[key] && existing(b))
		.map((b) => ({
			...b,
			reference: join(b.out, existing(b)),
			prompt: b[key],
		}));
} else if (opts.untail) {
	const missing = chosen.filter((b) => !existing(b));
	if (missing.length > 0) {
		console.error(
			`No original to take the tail off: ${missing.map((b) => b.id).join(", ")}`,
		);
		process.exit(2);
	}
	const untail = readFileSync(root("art/quotes/untail.txt"), "utf8").trim();
	chosen = chosen.map((b) => ({
		...b,
		reference: join(b.out, existing(b)),
		prompt: () => untail,
	}));
}

if (opts.print) {
	for (const item of chosen) {
		console.log(`### ${item.id} (attach ${item.reference})\n`);
		console.log(`${item.prompt()}\n`);
	}
	process.exit(0);
}

const todo = chosen.filter(
	(b) =>
		opts.force || opts.recolour || opts.edit || opts.untail || !existing(b),
);
if (todo.length === 0) {
	console.log("Every chosen picture has an original already (use --force).");
	process.exit(0);
}

const { chromium } = await import("@playwright/test");
for (const item of todo) mkdirSync(item.out, { recursive: true });
mkdirSync(DEBUG, { recursive: true });

const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000));

/** "90-180" or "120": seconds, a random point in the range for each wait. */
function range(name, value) {
	const m = /^(\d+(?:\.\d+)?)(?:-(\d+(?:\.\d+)?))?$/.exec(value);
	const lo = m ? Number(m[1]) : Number.NaN;
	const hi = m?.[2] ? Number(m[2]) : lo;
	if (!(lo >= 0 && hi >= lo)) {
		console.error(`--${name} needs seconds like 120 or 90-180, not ${value}`);
		process.exit(2);
	}
	return { lo, hi };
}
const STEP = range("step", opts.step);
const PAUSE = range("pause", opts.pause);
const MAX = Number(opts.max);
if (!(Number.isInteger(MAX) && MAX > 0)) {
	console.error(`--max needs a whole number above 0, not ${opts.max}`);
	process.exit(2);
}
const BUSY = range("busy", opts.busy);
// Asked again too soon, an answer that ended on an error fails again.
const AGAIN = range("again", opts.again);
// How long an answer may sit without any change while Gemini isn't working on
// it (--timeout), and how long it may take in all, working or not (--max-wait).
const IDLE = Number(opts.timeout);
const MAX_WAIT = Number(opts["max-wait"]);
for (const [name, value] of [
	["timeout", IDLE],
	["max-wait", MAX_WAIT],
])
	if (!(value > 0)) {
		console.error(`--${name} needs a number of seconds above 0`);
		process.exit(2);
	}
const RETRIES = Number(opts.retries);
if (!(Number.isInteger(RETRIES) && RETRIES >= 0)) {
	console.error(`--retries needs a whole number, not ${opts.retries}`);
	process.exit(2);
}
/** Seconds at a random point in the range. */
const pick = ({ lo, hi }) => lo + Math.random() * (hi - lo);
const wait = (r) => sleep(pick(r));
/** A breather between two steps of one badge. */
const step = () => wait(STEP);

async function firstVisible(page, selectors, timeout) {
	const deadline = Date.now() + timeout;
	while (Date.now() < deadline) {
		for (const selector of selectors) {
			const loc = page.locator(selector).first();
			if (await loc.isVisible().catch(() => false)) return loc;
		}
		await sleep(0.5);
	}
	return undefined;
}

/** A fresh chat; waits for the user to sign in on the first run. */
async function openChat(page) {
	await page.goto(GEMINI, { waitUntil: "domcontentloaded" });
	let editor = await firstVisible(page, SELECTORS.editor, 30_000);
	if (!editor) {
		console.log(
			"Sign in to Google in the browser window; waiting up to 10 minutes.",
		);
		editor = await firstVisible(page, SELECTORS.editor, 600_000);
		if (!editor) throw new Error("Gemini's prompt box never appeared");
		await page.goto(GEMINI, { waitUntil: "domcontentloaded" });
		editor = await firstVisible(page, SELECTORS.editor, 30_000);
	}
	return editor;
}

/**
 * Attaches the reference through the upload menu's image input, else its file
 * chooser, else a drop on the editor.
 */
async function attach(page, editor, file) {
	try {
		await page
			.getByRole("button", { name: SELECTORS.uploadMenu })
			.first()
			.click({ timeout: 5_000 });
		// The menu's upload item first: since November 2026 filling the hidden
		// image input no longer starts an upload.
		const item = page
			.getByRole("menuitem", { name: SELECTORS.uploadItem })
			.or(page.getByRole("button", { name: SELECTORS.uploadItem }))
			.first();
		if ((await item.count()) > 0) {
			const chooser = page.waitForEvent("filechooser", { timeout: 10_000 });
			// Awaited below; without this a failed click leaves it to crash the run.
			chooser.catch(() => {});
			await item.click({ timeout: 5_000 });
			await (await chooser).setFiles(file);
		} else {
			await page.locator(SELECTORS.imageInput).first().setInputFiles(file);
			await page.keyboard.press("Escape").catch(() => {});
		}
	} catch {
		await page.keyboard.press("Escape").catch(() => {});
		const data = readFileSync(file).toString("base64");
		await editor.evaluate(async (el, b64) => {
			const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
			const dt = new DataTransfer();
			dt.items.add(
				new File([bytes], "badge-reference.png", { type: "image/png" }),
			);
			for (const type of ["dragenter", "dragover", "drop"]) {
				el.dispatchEvent(
					new DragEvent(type, { bubbles: true, dataTransfer: dt }),
				);
			}
		}, data);
	}
	const preview = await firstVisible(page, SELECTORS.attachmentPreview, 30_000);
	if (!preview) throw new Error("the reference image didn't attach");
}

async function send(page, editor, text) {
	await editor.click();
	await editor.fill(text);
	await step();
	const button = page.getByRole("button", { name: SELECTORS.send }).first();
	// Disabled while the attachment is still uploading.
	for (let i = 0; i < 60 && !(await button.isEnabled().catch(() => false)); i++)
		await sleep(0.5);
	if (await button.isEnabled().catch(() => false)) await button.click();
	else await editor.press("Enter");
	// Still in the box: the click didn't send it (seen with "Please try again").
	await sleep(3);
	if ((await editor.innerText().catch(() => "")).trim())
		await editor.press("Enter");
}

/**
 * Full-size images in the answers after the `since` earlier ones: also one
 * that came to a message someone typed into the chat by hand.
 */
async function imagesSince(page, since) {
	return page.locator(SELECTORS.response).evaluateAll(
		(answers, since) =>
			answers
				.slice(since)
				.flatMap((a) => [...a.querySelectorAll("img")])
				.filter((img) => img.complete && img.naturalWidth >= 512).length,
		since,
	);
}

/**
 * Waits until Gemini has finished its answer after the `before` earlier ones:
 * it may draw a draft first and then go on to the real picture, so a first
 * image is no sign that it's done. Done means no stop button, no "creating
 * your image" note and nothing new for a few polls in a row. Returns how many
 * full-size images the answer holds, or what Gemini said instead (limit or
 * busy). Past the timeout it returns what's there, or throws if that's none.
 */
async function waitForAnswer(page, before) {
	const start = Date.now();
	let changed = start;
	let last = "";
	let quiet = 0;
	for (;;) {
		const state = await page.evaluate(
			({ response, limit, busy, error, stop, working, before }) => {
				const answers = document.querySelectorAll(response);
				if (answers.length <= before) return { started: false };
				const answer = answers[answers.length - 1];
				const text = answer.textContent ?? "";
				const status = answer.getAttribute("data-turn-status");
				const stopping =
					(status !== null && status !== "settled") ||
					[...document.querySelectorAll("button")].some((b) =>
						new RegExp(stop.source, stop.flags).test(
							(b.getAttribute("aria-label") ?? b.textContent ?? "").trim(),
						),
					);
				return {
					started: true,
					limit: new RegExp(limit.source, limit.flags).test(text),
					busy: new RegExp(busy.source, busy.flags).test(text),
					error: new RegExp(error.source, error.flags).test(text),
					generating:
						stopping || new RegExp(working.source, working.flags).test(text),
					images: [...answer.querySelectorAll("img")].filter(
						(img) => img.complete && img.naturalWidth >= 512,
					).length,
					text: text.trim().slice(0, 160),
				};
			},
			{
				response: SELECTORS.response,
				limit: regex(SELECTORS.limit),
				busy: regex(SELECTORS.busy),
				error: regex(SELECTORS.error),
				stop: regex(SELECTORS.stop),
				working: regex(SELECTORS.working),
				before,
			},
		);
		if (state.limit) return { limit: true };
		if (state.busy) return { busy: true };
		const now = JSON.stringify([state.images, state.text?.length]);
		const moving = now !== last || state.generating;
		quiet = state.started && !moving ? quiet + 1 : 0;
		if (now !== last) changed = Date.now();
		last = now;
		if (quiet >= 4)
			return state.error && state.images === 0
				? { busy: true, error: true, text: state.text }
				: { images: state.images, text: state.text };
		// Still at it: only the overall limit counts. Else the idle one, from
		// the last change in the chat.
		const over =
			Date.now() - start > MAX_WAIT * 1000 ||
			(!state.generating && Date.now() - changed > IDLE * 1000);
		if (over) {
			if (state.images > 0) return { images: state.images, text: state.text };
			throw new Error(
				`no picture after ${Math.round((Date.now() - start) / 1000)} s`,
			);
		}
		await sleep(3);
	}
}

/** A RegExp as plain data, for page.evaluate. */
function regex(r) {
	return { source: r.source, flags: r.flags };
}

/**
 * Removes the badge's other originals once `path` is saved: a retake that
 * comes back as JPEG must replace a PNG, or badge-build finds two originals.
 * The raw copies keep every earlier take.
 */
function dropOthers(path, { file, out }) {
	for (const f of readdirSync(out)) {
		if (f.startsWith(`${file}.`) && join(out, f) !== path) rmSync(join(out, f));
	}
}

/**
 * Downloads every picture of Gemini's answers after the `since` earlier ones
 * (all of the badge's chat), drafts and SVG code included, into the raw
 * folder as <id>-<time>-<n>.<ext>, to be sorted later; the last full-size
 * image, the finished picture, becomes the badge's original. Returns the
 * takes and the original.
 */
async function downloadAll(page, item, since) {
	const stamp = new Date().toISOString().replace(/[:.]/g, "-");
	const base = join(RAW, `${item.id.replaceAll("/", "-")}-${stamp}`);
	mkdirSync(RAW, { recursive: true });
	const takes = [];
	const images = [];
	const count = await page.locator(SELECTORS.response).count();
	for (let a = since; a < count; a++) {
		const answer = page.locator(SELECTORS.response).nth(a);
		const big = await answer
			.locator("img")
			.evaluateAll((imgs) =>
				imgs.flatMap((img, i) =>
					img.complete && img.naturalWidth >= 512 ? [i] : [],
				),
			);
		for (const i of big) {
			await step();
			const take = await downloadImage(
				page,
				answer.locator("img").nth(i),
				`${base}-${takes.length + 1}`,
			);
			takes.push(take);
			images.push(take);
		}
		// SVG code Gemini wrote instead of (or before) drawing, a take of its own.
		const svg = answer.getByRole("button", { name: SELECTORS.svg });
		for (let i = 0; i < (await svg.count()); i++) {
			const file = await saveDownload(page, () =>
				svg.nth(i).click({ timeout: 10_000 }),
			);
			if (file) {
				const path = `${base}-${takes.length + 1}.svg`;
				await file.saveAs(path);
				takes.push({ path, full: true });
			}
		}
	}
	const final = images.at(-1);
	if (!final) return { takes };
	const path = join(item.out, `${item.file}${extname(final.path)}`);
	copyFileSync(final.path, path);
	dropOthers(path, item);
	return { takes, original: { path, full: final.full } };
}

/** Clicks what starts a download and returns the download, or undefined. */
async function saveDownload(page, click) {
	// Gemini prepares the full-size file first, which can take a while.
	const event = page.waitForEvent("download", { timeout: 180_000 });
	// Awaited below; without this a failed click leaves it to crash the run.
	event.catch(() => {});
	try {
		await click();
		return await event;
	} catch {
		return undefined;
	}
}

/**
 * One image at full size through its own download button (in its "more" menu
 * since December 2026), else the preview in the page, which is smaller.
 */
async function downloadImage(page, img, base) {
	await img.scrollIntoViewIfNeeded();
	await img.hover();
	// The image's own frame: the nearest ancestor with buttons in it.
	const frame = img.locator("xpath=ancestor::*[.//button][1]");
	const labels = await frame
		.getByRole("button")
		.evaluateAll((els) =>
			els.map(
				(el) =>
					`${el.getAttribute("aria-label") ?? ""} ${el.textContent ?? ""}`,
			),
		)
		.catch(() => []);
	const own = labels.findIndex(
		(l) => SELECTORS.download.test(l) && !SELECTORS.svg.test(l),
	);
	const file = await saveDownload(page, async () => {
		if (own >= 0)
			await frame.getByRole("button").nth(own).click({ timeout: 10_000 });
		else {
			await frame
				.getByRole("button", { name: SELECTORS.more })
				.first()
				.click({ timeout: 10_000 });
			// The open menu's item: a page-wide button would also find an
			// earlier answer's download (its SVG code, say).
			await page
				.getByRole("menuitem", { name: SELECTORS.download })
				.filter({ visible: true })
				.first()
				.click({ timeout: 10_000 });
		}
	});
	if (file) {
		const path = `${base}${extname(file.suggestedFilename()) || ".png"}`;
		await file.saveAs(path);
		return { path, full: true };
	}
	await page.keyboard.press("Escape").catch(() => {});
	const preview = await img
		.evaluate(async (el) => {
			const blob = await (await fetch(el.src)).blob();
			const buf = new Uint8Array(await blob.arrayBuffer());
			let s = "";
			for (const b of buf) s += String.fromCharCode(b);
			return { b64: btoa(s), type: blob.type };
		})
		.catch(() => undefined);
	if (preview) {
		const path = `${base}${preview.type === "image/jpeg" ? ".jpg" : ".png"}`;
		writeFileSync(path, Buffer.from(preview.b64, "base64"));
		return { path, full: false };
	}
	// Its address may refuse a fetch from the page: then what the page shows.
	const path = `${base}.png`;
	await img.screenshot({ path });
	return { path, full: false };
}

const launch = {
	headless: false,
	viewport: null,
	acceptDownloads: true,
	// Google refuses sign-ins in browsers that announce automation.
	ignoreDefaultArgs: ["--enable-automation"],
	args: [
		"--disable-blink-features=AutomationControlled",
		// No "Restore pages?" after a run was stopped mid-way.
		"--hide-crash-restore-bubble",
	],
	// Playwright turns Chrome's sandbox off by default; Gemini needs no exception.
	chromiumSandbox: true,
	...(opts.browser === "chrome" ? { channel: "chrome" } : {}),
};
const browser = opts.cdp ? await chromium.connectOverCDP(opts.cdp) : undefined;
const context = browser
	? browser.contexts()[0]
	: await chromium.launchPersistentContext(opts.profile, launch);
// The tab Chrome opens with, so no blank one sits beside the badge's chat.
const first = browser ? undefined : context.pages()[0];
// A closed browser fails every badge after it: the run stops instead.
let closed = false;
context.on("close", () => {
	closed = true;
});

const batch = todo.slice(0, MAX);
if (todo.length > batch.length)
	console.log(
		`${todo.length} pictures to make; this run does ${batch.length} (--max).`,
	);
const failed = [];
// Strictly one badge after the other, never two chats at once.
for (const [n, badge] of batch.entries()) {
	console.log(`[${n + 1}/${batch.length}] ${badge.id}`);
	const page = first ?? (await context.newPage());
	let ok = false;
	try {
		const editor = await openChat(page);
		await step();
		await attach(page, editor, badge.reference);
		await step();
		let before = await page.locator(SELECTORS.response).count();
		await send(page, editor, badge.prompt());
		console.log(
			`  sent; waiting for the answer (${IDLE} s without a change, ${MAX_WAIT} s in all)`,
		);
		// Every answer from here on is the badge's, also ones to a message
		// typed into the chat by hand while the script waits.
		const since = before;
		// A wait that ran out still counts when a picture came meanwhile.
		const answered = (before) =>
			waitForAnswer(page, before).catch(async (error) => {
				if ((await imagesSince(page, since)) > 0) return { images: 1 };
				throw error;
			});
		let result = await answered(before);
		for (let retry = 1; result.busy && retry <= RETRIES; retry++) {
			const seconds = pick(result.error ? AGAIN : BUSY);
			console.log(
				`  Gemini ${result.error ? "answered with an error" : "is busy"}; asking again in ${Math.round(seconds)} s (${retry}/${RETRIES}, until ${new Date(Date.now() + seconds * 1000).toLocaleTimeString()})`,
			);
			await sleep(seconds);
			// A picture came meanwhile, e.g. to a message typed by hand.
			if ((await imagesSince(page, since)) > 0) {
				result = { images: 1 };
				break;
			}
			before = await page.locator(SELECTORS.response).count();
			await send(page, editor, SELECTORS.again);
			result = await answered(before);
		}
		if (result.busy)
			throw new Error(
				result.error
					? `Gemini answered without a picture ${RETRIES + 1} times: ${result.text}`
					: `Gemini still busy after ${RETRIES} asks`,
			);
		if (result.limit) {
			console.error("Gemini's usage limit reached; stopping. Run again later.");
			failed.push(badge.id);
			break;
		}
		await step();
		const { takes, original } = await downloadAll(page, badge, since);
		for (const take of takes)
			console.log(
				`  take ${take.path}${take.full ? "" : " (preview size: the full-size download failed)"}`,
			);
		if (!original)
			throw new Error(
				`Gemini answered without a picture: ${result.text || "(no text)"}`,
			);
		console.log(`  saved ${original.path}`);
		ok = true;
	} catch (error) {
		const shot = join(DEBUG, `${badge.id.replaceAll("/", "-")}.png`);
		await page
			.screenshot({ path: shot, timeout: 10_000 })
			.catch((e) => console.error(`  no screenshot: ${e.message}`));
		// The page's buttons, to fix SELECTORS when Gemini's markup changed.
		const buttons = await page
			.locator("button, [role=button], [role=menuitem]")
			.evaluateAll((els) =>
				els.map(
					(el) =>
						`${el.getAttribute("aria-label") ?? ""} | ${el.textContent?.trim().slice(0, 60)}`,
				),
			)
			.catch(() => []);
		writeFileSync(
			join(DEBUG, `${badge.id.replaceAll("/", "-")}.txt`),
			buttons.join("\n"),
		);
		console.error(`  failed: ${error.message.split("\n")[0]} (see ${shot})`);
		failed.push(badge.id);
	} finally {
		if (page !== first) await page.close().catch(() => {});
	}
	if (closed) {
		console.error("The browser was closed; stopping. Run again for the rest.");
		failed.push(...batch.slice(n + 1).map((b) => b.id));
		break;
	}
	if (n < batch.length - 1) {
		// Twice the rest after a failure, in case Gemini was the trouble.
		const seconds = pick(PAUSE) * (ok ? 1 : 2);
		console.log(
			`  resting ${Math.round(seconds)} s before the next picture (until ${new Date(Date.now() + seconds * 1000).toLocaleTimeString()})`,
		);
		await sleep(seconds);
	}
}
const left = todo.length - batch.length;
if (left > 0) console.log(`${left} pictures left; run pnpm badge-art again.`);

if (browser) await browser.close();
else await context.close();
if (failed.length > 0) {
	console.error(`Not done: ${failed.join(" ")}`);
	process.exit(1);
}
