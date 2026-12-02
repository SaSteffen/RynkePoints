import { describe, expect, it } from "vitest";
import { escapeHtml } from "../../src/http/html";
import { CONSENT_STEP } from "../../src/http/landing";
import { CATALOGS } from "../../src/i18n/catalogs";
import { handleFetch } from "../../src/index";
import { makeCtx, request } from "../support/ctx";

// The privacy notice (feature 017): public, in every language, with the
// controller and contact address from the settings (vitest.config.ts), and
// linked from every page's footer.

const ctx = makeCtx();

async function get(path: string, acceptLanguage?: string) {
	const res = await handleFetch(request(path, { acceptLanguage }), ctx);
	return { res, page: await res.text() };
}

const HEADINGS = [
	"privacy.title",
	"privacy.controller.heading",
	"privacy.purpose.heading",
	"privacy.strava.heading",
	"privacy.team.heading",
	"privacy.technical.heading",
	"privacy.visibility.heading",
	"privacy.legal.heading",
	"privacy.retention.heading",
	"privacy.recipients.heading",
	"privacy.links.heading",
	"privacy.rights.heading",
	"privacy.changes.heading",
] as const;

describe("GET /privacy", () => {
	it.each(["de", "en"] as const)(
		"is public and complete in %s",
		async (lang) => {
			const { res, page } = await get("/privacy", lang);
			expect(res.status).toBe(200);
			expect(res.headers.get("Content-Language")).toBe(lang);
			const catalog = CATALOGS[lang];
			for (const id of HEADINGS) {
				expect(page, id).toContain(escapeHtml(catalog[id]));
			}
			expect(page).toContain(escapeHtml(catalog["privacy.strava.never"]));
		},
	);

	// Feature 046 FR-014: what the shared gateway keeps, in every language,
	// naming no team.
	it.each(Object.keys(CATALOGS) as (keyof typeof CATALOGS)[])(
		"says what the gateway keeps for routing in %s",
		async (lang) => {
			const { page } = await get("/privacy", lang);
			expect(page).toContain(
				escapeHtml(CATALOGS[lang]["privacy.technical.gateway"]),
			);
		},
	);

	it("says the gateway's copy is in the EU, for how long and who sees it", () => {
		const text = CATALOGS.en["privacy.technical.gateway"];
		expect(text).toContain("Strava athlete ID");
		expect(text).toContain("EU");
		expect(text).toContain("at the latest a day later");
		expect(text).toContain("only the people who maintain RynkePoints");
		expect(text).not.toMatch(/Hamburg|Europe/);
	});

	it("says organisers see what riders report at team events (019 FR-052)", async () => {
		const { page } = await get("/privacy", "de");
		for (const id of [
			"privacy.team.body",
			"privacy.visibility.organisers",
		] as const) {
			expect(page, id).toContain(escapeHtml(CATALOGS.de[id]));
			expect(CATALOGS.de[id], id).toContain("Teamtermin");
		}
		expect(CATALOGS.de["privacy.visibility.organisers"]).toContain(
			"gemeldet hast, dass du dabei bist oder warst",
		);
		expect(CATALOGS.de["consent.organisers"]).toContain(
			"gemeldet hast, dass du dabei bist oder warst",
		);
	});

	it.each(["de", "en"] as const)(
		"says how the season album is made, handed out and deleted in %s (021 FR-040)",
		async (lang) => {
			const { page } = await get("/privacy", lang);
			const text = CATALOGS[lang]["privacy.album"];
			expect(page).toContain(escapeHtml(text));
			const words =
				lang === "de"
					? ["Saisonalbum", "Rechner", "nur du", "gelöscht"]
					: ["season album", "computer", "Only you", "deleted"];
			for (const word of words) expect(text).toContain(word);
		},
	);

	it.each(["de", "en"] as const)(
		"says administrators exist and a removed rider's ID stays in %s (025 FR-032)",
		async (lang) => {
			const { page } = await get("/privacy", lang);
			for (const id of [
				"privacy.visibility.admins",
				"privacy.legal.blocklist",
				"privacy.retention.blocklist",
			] as const) {
				expect(page, id).toContain(escapeHtml(CATALOGS[lang][id]));
			}
			expect(CATALOGS[lang]["privacy.retention.blocklist"]).toContain(
				lang === "de" ? "Strava-ID" : "Strava ID",
			);
		},
	);

	it("names the controller and links the contact address", async () => {
		const { page } = await get("/privacy", "de");
		expect(page).toContain(
			'<p class="privacy-controller">Synthetic Controller<br>Teststraße 1<br>20095 Hamburg</p>',
		);
		expect(page).toContain(
			'<a href="mailto:privacy@example.org">privacy@example.org</a>',
		);
	});

	it("links Strava's privacy policy", async () => {
		const { page } = await get("/privacy", "en");
		expect(page).toContain(
			'<a href="https://www.strava.com/legal/privacy">Strava Privacy Policy</a>',
		);
	});

	it("is linked from the footer of every page", async () => {
		for (const path of ["/", "/privacy", "/notice/team-full"]) {
			const { page } = await get(path, "en");
			expect(page, path).toMatch(
				/<footer>[\s\S]*<a href="\/privacy">Privacy and contact<\/a>[\s\S]*<\/footer>/,
			);
		}
	});
});

describe("GET /privacy and the ride figures (ride stats FR-022)", () => {
	it("names them while RIDE_FIGURES is on", async () => {
		for (const [lang, catalog] of [
			["de", CATALOGS.de],
			["en", CATALOGS.en],
		] as const) {
			const { page } = await get("/privacy", lang);
			expect(page).toContain(escapeHtml(catalog["privacy.team.rideFigures"]));
		}
	});

	it("doesn't with RIDE_FIGURES off (US4 scenario 1)", async () => {
		const off = { ...ctx, env: { ...ctx.env, RIDE_FIGURES: "off" } };
		const res = await handleFetch(request("/privacy"), off);
		expect(await res.text()).not.toContain(
			escapeHtml(CATALOGS.de["privacy.team.rideFigures"]),
		);
	});
});

describe("the English reference note (feature 026 contracts/locales.md)", () => {
	const NOTE = 'class="reference-note"';

	it.each(Object.keys(CATALOGS).filter((locale) => locale !== "en"))(
		"shows on the privacy and start pages in %s",
		async (locale) => {
			// The start page's link opens its dialog on the consent step.
			for (const [path, fragment] of [
				["/privacy", ""],
				["/", CONSENT_STEP],
			] as const) {
				const { page } = await get(path, locale);
				expect(page, path).toContain(NOTE);
				expect(page, path).toContain(
					`<a href="${path}?lang=en${fragment}" hreflang="en">`,
				);
			}
		},
	);

	it("doesn't show in English", async () => {
		for (const path of ["/privacy", "/"]) {
			const { page } = await get(path, "en");
			expect(page, path).not.toContain(NOTE);
		}
	});

	it("shows one page in English with ?lang=en, picking nothing", async () => {
		const { res, page } = await get("/privacy?lang=en", "de");
		expect(res.headers.get("Content-Language")).toBe("en");
		expect(page).toContain(escapeHtml(CATALOGS.en["privacy.title"]));
		expect(page).not.toContain(NOTE);
		expect(res.headers.get("Set-Cookie")).toBeNull();
		const next = await get("/privacy", "de");
		expect(next.res.headers.get("Content-Language")).toBe("de");
	});

	it("ignores ?lang= naming no shipped language", async () => {
		const { res } = await get("/privacy?lang=xx", "de");
		expect(res.headers.get("Content-Language")).toBe("de");
	});
});
