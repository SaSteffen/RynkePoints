import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { CONSENT_VERSION, CONSENT_VERSIONS } from "../../src/consent";
import { upsertActivity } from "../../src/db/activities";
import { artUrl } from "../../src/http/art";
import { escapeHtml } from "../../src/http/html";
import { CATALOGS, type Catalog } from "../../src/i18n/catalogs";
import { handleFetch } from "../../src/index";
import { toActivityRecord } from "../../src/strava/activity";
import { teamFor } from "../../src/teams";
import {
	makeCtx,
	request,
	resetDb,
	seedRider,
	sessionCookie,
} from "../support/ctx";
import { ATHLETE_A, makeStravaActivity, NOW } from "../support/fixtures";

/** `text` matched literally inside a RegExp. */
const escapeRegExp = (text: string) =>
	text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const ctx = makeCtx();
const { de, en } = CATALOGS;

/**
 * Strava's button in both variants; the scheme CSS shows one (011 R13). On the
 * start page it starts greyed out, until the rider taps OK in the Strava notice.
 */
const connectButton = (c: Catalog, untilOk = false) =>
	`<button${untilOk ? " data-wizard-connect disabled hidden" : ""}><img class="cws cws-light" src="${c["brand.connectWithStrava.src"]}" alt="${escapeHtml(c["brand.connectWithStrava.alt"])}"><img class="cws cws-dark" src="${c["brand.connectWithStrava.srcDark"]}" alt="${escapeHtml(c["brand.connectWithStrava.alt"])}"></button>`;

/** A catalog text as the page shows it: the words between two `*` in bold. */
const bold = (text: string) =>
	escapeHtml(text).replace(/\*([^*]*)\*/g, "<strong>$1</strong>");

async function get(options: Parameters<typeof request>[1] = {}) {
	const res = await handleFetch(request("/", options), ctx);
	return { res, page: await res.text() };
}

beforeEach(resetDb);

describe("GET / (signed out)", () => {
	it("explains the app in German by default", async () => {
		const { res, page } = await get();
		expect(res.status).toBe(200);
		expect(res.headers.get("Content-Language")).toBe("de");
		expect(page).toContain('<html lang="de">');
		expect(page).toContain(escapeHtml(de["landing.intro"]));
		for (const id of [
			"landing.dataRead",
			"landing.private",
			"landing.purpose",
			"landing.leave",
			"landing.backups",
			"landing.cookies",
			"consent.heading",
			"consent.short.notRead",
			"consent.short.read",
			"consent.short.shown",
			"consent.details",
			"consent.organisers",
			"consent.team",
			"consent.agree",
			"landing.club.heading",
			"landing.club.next",
			"landing.step.agree.text",
			"landing.step.connect.heading",
			"landing.wizard.next",
			"landing.wizard.back",
			"landing.strava.heading",
			"landing.strava.ok",
		] as const) {
			expect(page).toContain(escapeHtml(de[id]));
		}
		for (const id of [
			"landing.club.text",
			"landing.strava.signIn",
			"landing.strava.noApp",
			"landing.strava.authorize",
			"landing.strava.back",
		] as const) {
			expect(de[id]).toContain("*");
			expect(page).toContain(bold(de[id]));
		}
		expect(page).toContain(
			"Gelöschte Daten bleiben noch bis zu 7\u00a0Tage in den Sicherungen unseres Hosting-Anbieters",
		);
		expect(page).toContain(
			`<a class="club-link" href="https://www.strava.com/clubs/1088689" target="_blank" rel="noopener">${escapeHtml(de["landing.club.button"])}<svg`,
		);
	});

	it("opens with both sides of the team's coin and its name (012 FR-003)", async () => {
		const { page } = await get();
		const { coin } = teamFor(env).art;
		expect(page).toMatch(
			new RegExp(
				`<div class="landing-hero">\\n<div class="coin-pair"><img class="coin-art coin-pair-front" src="${escapeRegExp(artUrl(coin.front))}" alt=""[^>]*><img class="coin-art coin-pair-back" src="${escapeRegExp(artUrl(coin.back))}" alt=""[^>]*></div>\\n<h1>RynkePoints</h1>\\n<p class="team-name">${escapeHtml(teamFor(env).name)}</p>\\n</div>`,
			),
		);
	});

	it("leads to the club first, then the box, then the button", async () => {
		const { page } = await get();
		const club = page.indexOf('<a class="club-link"');
		const box = page.indexOf(
			'<label class="consent-tick"><input type="checkbox" name="consent"',
		);
		const ok = page.indexOf(
			`<button type="button" class="button" data-wizard-ok>${escapeHtml(de["landing.strava.ok"])}</button>`,
		);
		const button = page.indexOf(connectButton(de, true));
		expect(club).toBeGreaterThan(0);
		expect(box).toBeGreaterThan(club);
		expect(ok).toBeGreaterThan(box);
		expect(button).toBeGreaterThan(ok);
		expect(page).not.toContain(escapeHtml(de["consent.required"]));
	});

	it("hints at the box, and links the English text to the consent step", async () => {
		const { page } = await get();
		expect(page).toContain(
			`<p class="wizard-hint" data-wizard-hint>${escapeHtml(de["landing.wizard.tickFirst"])}</p>`,
		);
		expect(page).toContain('<a href="/?lang=en#agree" hreflang="en">');
	});

	it("shows one screen of the dialog at a time, the first one first", async () => {
		const { page } = await get();
		const screens = [
			...page.matchAll(
				/<section class="wizard-step" data-wizard-step( hidden)?>/g,
			),
		];
		expect(screens.map((s) => s[1] === undefined)).toEqual([
			true,
			false,
			false,
		]);
		expect(page).toContain(
			`<p class="wizard-progress">${escapeHtml(de["landing.wizard.progress"].replace("{step}", "1").replace("{total}", "3"))}</p>`,
		);
		expect(page).toContain(
			`<button type="button" class="button" data-wizard-next>${escapeHtml(de["landing.club.next"])}</button>`,
		);
	});

	it("names every activity figure that is read (FR-002)", async () => {
		const { page: german } = await get();
		for (const figure of [
			"Gesamtzeit mit Pausen",
			"manuell eingetragen",
			"Rollentrainer",
			"ob Strava sie markiert hat",
		]) {
			expect(german).toContain(figure);
		}
		const { page: english } = await get({ acceptLanguage: "en" });
		for (const figure of [
			"elapsed time including pauses",
			"entered manually",
			"indoor trainer",
			"whether Strava has flagged it",
		]) {
			expect(english).toContain(figure);
		}
	});

	it("says in short what is read and keeps every detail one tap away", async () => {
		const { page } = await get();
		const short = page.indexOf(
			`<p>${escapeHtml(de["consent.short.notRead"])}<br>${escapeHtml(de["consent.short.read"])}</p>`,
		);
		const details = page.indexOf(
			`<details class="more"><summary class="tap">${escapeHtml(de["consent.details"])}</summary>`,
		);
		const dataRead = page.indexOf(
			`<p>${escapeHtml(de["landing.dataRead"])}</p>`,
		);
		expect(short).toBeGreaterThan(0);
		expect(details).toBeGreaterThan(short);
		expect(dataRead).toBeGreaterThan(details);
		expect(page.indexOf("</details>", details)).toBeGreaterThan(dataRead);
	});

	it("names the ride name among the data read (008 FR-007)", async () => {
		const { page: german } = await get();
		expect(german).toContain("nur Namen, Sportart");
		expect(german).toContain("Deine einzelnen Fahrten und ihre Namen");
		const { page: english } = await get({ acceptLanguage: "en" });
		expect(english).toContain("only read its name, sport type");
		expect(english).toContain("your individual rides and their names");
		// Named, not a new consent: no new scope or request (clarification Q1).
	});

	it("explains notifications after the cookies (010 FR-030, research R14)", async () => {
		for (const [catalog, acceptLanguage] of [
			[de, "de"],
			[en, "en"],
		] as const) {
			const { page } = await get({ acceptLanguage });
			const cookies = page.indexOf(escapeHtml(catalog["landing.cookies"]));
			const notifications = page.indexOf(
				`<p>${escapeHtml(catalog["landing.notifications"])}</p>`,
			);
			expect(cookies).toBeGreaterThan(0);
			expect(notifications).toBeGreaterThan(cookies);
		}
		expect(de["landing.notifications"]).toContain("Google, Apple, Mozilla");
		// Named, not a new consent: no Strava scope or request (R14).
	});

	it("names who sees what and asks for no write access", async () => {
		const { page } = await get();
		expect(page).toContain(
			'<h2 tabindex="-1">Teile deine Strava-Daten mit RynkePoints</h2>',
		);
		expect(page).toContain(
			"Deine einzelnen Fahrten und ihre Namen siehst nur du.",
		);
		expect(page).toContain("ohne deinen Namen");
		expect(page).not.toContain("hochladen");
	});

	it("shows the consent form with the Connect with Strava button", async () => {
		const { page } = await get();
		expect(page).toContain(
			'<form class="wizard card" method="post" action="/connect">',
		);
		expect(page).toContain(
			`<input type="checkbox" name="consent" value="${CONSENT_VERSION}" required>`,
		);
		expect(page).toContain(connectButton(de, true));
		expect(page).toContain('alt="Mit Strava verbinden"');
		expect(page).not.toContain('<a href="/connect">');
	});

	it("renders the consent box with the current version (004 R11)", async () => {
		const form = (version: number) =>
			`<label class="consent-tick"><input type="checkbox" name="consent" value="${version}" required> ${escapeHtml(de["consent.agree"])}</label>`;
		expect((await get()).page).toContain(form(CONSENT_VERSION));

		const v2Ctx = makeCtx({
			consentVersions: [
				...CONSENT_VERSIONS,
				{
					version: 3,
					published: "2026-11-01",
					requiredScopes: ["read", "activity:read"],
					changes: ["consent.team"],
					revisions: [],
				},
			],
		});
		const res = await handleFetch(request("/"), v2Ctx);
		expect(await res.text()).toContain(form(3));
	});

	it("offers the language switcher before connecting", async () => {
		const { page } = await get();
		expect(page).toContain('<form method="post" action="/lang"');
		expect(page).toContain('<input type="hidden" name="next" value="/">');
	});

	it("renders English for an English browser", async () => {
		const { res, page } = await get({
			acceptLanguage: "en-US,en;q=0.9,de;q=0.8",
		});
		expect(res.headers.get("Content-Language")).toBe("en");
		expect(page).toContain('<html lang="en">');
		expect(page).toContain(escapeHtml(en["landing.backups"]));
		expect(page).toContain(escapeHtml(en["consent.agree"]));
		expect(page).toContain(connectButton(en, true));
		expect(page).toContain('alt="Connect with Strava"');
	});

	it("renders English when rp_lang=en beats a German browser", async () => {
		const { page } = await get({
			acceptLanguage: "de",
			cookies: { rp_lang: "en" },
		});
		expect(page).toContain('<html lang="en">');
		expect(page).toContain(escapeHtml(en["landing.dataRead"]));
	});
});

describe("GET / (signed in)", () => {
	it("redirects a rider without an imported ride to /me", async () => {
		await seedRider(ctx);
		const { res } = await get({ cookies: await sessionCookie(ctx, ATHLETE_A) });
		expect(res.status).toBe(302);
		expect(res.headers.get("Location")).toBe("/me");
	});

	it("redirects a rider with an imported ride to /team (#73)", async () => {
		await seedRider(ctx);
		const ride = toActivityRecord(makeStravaActivity(), ATHLETE_A, NOW);
		if (!ride) throw new Error("fixture is not a cycling activity");
		await upsertActivity(env.DB, ride);
		const { res } = await get({ cookies: await sessionCookie(ctx, ATHLETE_A) });
		expect(res.status).toBe(302);
		expect(res.headers.get("Location")).toBe("/team");
	});

	it("treats a session for a deleted rider as signed out", async () => {
		const { res } = await get({ cookies: await sessionCookie(ctx, ATHLETE_A) });
		expect(res.status).toBe(200);
	});
});

describe("GET /me/settings consent section (008 FR-007)", () => {
	it("shows a connected rider what is read, before who sees what", async () => {
		await seedRider(ctx, { consentVersion: CONSENT_VERSION });
		const res = await handleFetch(
			request("/me/settings", { cookies: await sessionCookie(ctx, ATHLETE_A) }),
			ctx,
		);
		const page = await res.text();
		const section = page.match(
			/<li id="settings-consent">([\s\S]*?)<\/li>/,
		)?.[1];
		expect(section).toBeDefined();
		const dataRead = section?.indexOf(escapeHtml(de["landing.dataRead"])) ?? -1;
		expect(dataRead).toBeGreaterThan(-1);
		expect(dataRead).toBeLessThan(
			section?.indexOf(escapeHtml(de["consent.organisers"])) ?? -1,
		);
	});
});
