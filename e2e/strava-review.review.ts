import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, type Page, test } from "@playwright/test";
import { signIn, skipTours } from "./sign-in";

// Screenshots of every page that shows Strava data, or data derived from it,
// for Strava's Developer Program review (docs/strava-developer-program.md,
// step 6). Fake mode's synthetic riders only (constitution Principle I), in
// both languages, at desktop size. A page taller than the screen is taken
// screenful by screenful, so nothing is cut off or shrunk. Run through
// `pnpm strava:review`, which reads the manifest written at the end.

const OUT = process.env.STRAVA_REVIEW_OUT ?? "strava-review/manual";
const LANGS = ["de", "en"] as const;
const SCREEN = { width: 1280, height: 800 };

interface Shot {
	file: string;
	path: string;
	what: string;
}

/** What each screenshot shows, for the report; written after the last test. */
const manifest: Shot[] = [];

/** The `page()` routes in src/http/router.ts the review doesn't need. */
const NOT_SHOWN = new Set([
	"/connect", // redirects to Strava
	"/auth/callback", // redirects to a page
	"/me/rides/more", // the next rides of /me/rides, as it scrolls
]);

/** Every route in src/http/router.ts's `page()`, by the path it answers. */
const COVERED = new Set([
	"/",
	"/privacy",
	"/me",
	"/me/rides",
	"/me/badges",
	"/team",
	"/events",
	"/me/settings",
	"/me/disconnect",
	"/organiser",
	"/organiser/riders",
	"/admin",
	"/admin/riders",
]);

async function shoot(page: Page, lang: string, slug: string, what: string) {
	const path = new URL(page.url()).pathname;
	// A sticky top bar covers the top of every screenful after the first, so
	// each one moves on by what shows below it. The page ends at its lowest
	// text or image: padding doesn't need a screenful of its own. Never below
	// the page's own bottom, which clipped or hidden content can reach past, or
	// the last screenful repeats.
	// In the page; a string, as e2e/ is typechecked without the DOM's types.
	const { height, end, bar } = await page.evaluate<{
		height: number;
		end: number;
		bar: number;
	}>(`(() => {
		const header = document.querySelector("header");
		const sticky =
			header && /sticky|fixed/.test(getComputedStyle(header).position);
		const bottoms = [...document.body.querySelectorAll("*")]
			.filter((el) => el.childElementCount === 0)
			.map((el) => el.getBoundingClientRect().bottom + window.scrollY);
		const height = document.documentElement.scrollHeight;
		return {
			height,
			end: Math.min(Math.max(...bottoms), height),
			bar: sticky ? header.getBoundingClientRect().bottom : 0,
		};
	})()`);
	const step = SCREEN.height - bar;
	const parts = Math.max(1, Math.ceil((end - bar) / step));
	for (let part = 0; part < parts; part++) {
		// The last screenful ends at the bottom of the page, overlapping the one
		// before rather than showing empty space.
		const top = Math.min(part * step, height - SCREEN.height);
		await page.evaluate(`window.scrollTo(0, ${top})`);
		await page.waitForTimeout(200);
		const file = join(
			lang,
			parts === 1 ? `${slug}.png` : `${slug}-${part + 1}.png`,
		);
		await page.screenshot({ path: join(OUT, file) });
		manifest.push({ file, path, what });
	}
}

async function visit(page: Page, path: string) {
	const response = await page.goto(path, { waitUntil: "networkidle" });
	expect(response?.status(), path).toBe(200);
}

/** The first link on the page to a path under `prefix`, visible or not. */
async function firstLink(
	page: Page,
	prefix: string,
	hasText?: string,
): Promise<string> {
	const href = await page
		.locator(`a[href^="${prefix}"]`)
		.filter({ hasText })
		.first()
		.getAttribute("href");
	expect(href, prefix).toBeTruthy();
	return href ?? "";
}

test.describe.configure({ mode: "serial" });

test("every page route is in the review", () => {
	const router = readFileSync("src/http/router.ts", "utf8");
	const pages = router.slice(router.indexOf("async function page("));
	const routes = [...pages.matchAll(/case "([^"]+)":/g)].map((m) => m[1]);
	const missing = routes.filter(
		(r) => r !== undefined && !COVERED.has(r) && !NOT_SHOWN.has(r),
	);
	expect(
		missing,
		"new pages: screenshot them here and in docs/strava-developer-program.md",
	).toEqual([]);
});

for (const lang of LANGS) {
	test.describe(lang, () => {
		test.beforeEach(async ({ context, page, baseURL }) => {
			await page.setViewportSize(SCREEN);
			await context.addCookies([
				{ name: "rp_lang", value: lang, url: baseURL ?? "" },
			]);
		});

		test("public pages", async ({ page }) => {
			// The start page is a dialog of three screens: one shot each.
			await visit(page, "/");
			const next = page.locator(
				"[data-wizard-step]:visible [data-wizard-next]",
			);
			await shoot(
				page,
				lang,
				"01-landing-1-club",
				"Landing page, step 1: the app is only for members of the team's Strava club",
			);
			await next.click();
			await page.locator("label.consent-tick").click();
			await shoot(
				page,
				lang,
				"01-landing-2-consent",
				"Landing page, step 2: what we read and who sees it, and the rider's consent",
			);
			await next.click();
			await page.locator("[data-wizard-ok]").click();
			await expect(page.locator("img.cws-light")).toBeVisible();
			await shoot(
				page,
				lang,
				"01-landing-3-connect",
				"Landing page, step 3: what happens on Strava's page, and the official Connect with Strava button",
			);
			await visit(page, "/privacy");
			await shoot(
				page,
				lang,
				"01b-privacy",
				"Privacy notice, linked from every page's footer: what we store, who sees it, how long we keep it, who processes it, and the contact address",
			);
			await page.goto("/notice/team-full");
			await shoot(
				page,
				lang,
				"02-team-full",
				"Shown when Strava refuses another athlete because the app is at capacity",
			);
		});

		test("a rider's pages", async ({ page }) => {
			await signIn(page, "Tina TrainingDone");
			// The tour hints would cover the pages (issue #90).
			await skipTours(page);
			const pages = [
				[
					"/me",
					"03-me",
					"The rider's own overview: points derived from their rides. Only the rider sees it.",
				],
				[
					"/me/rides",
					"04-rides",
					"The rider's own rides, with names and View on Strava links. Only the rider sees it.",
				],
				[
					"/me/badges",
					"05-badges",
					"The rider's badges and the team's, from the same figures. Only the rider sees it.",
				],
				[
					"/team",
					"06-team",
					"Team page: every rider's points without names, for the whole team",
				],
				[
					"/me/settings",
					"07-settings",
					"The rider's settings: language, notifications, disconnecting",
				],
				[
					"/me/disconnect",
					"08-disconnect",
					"Disconnecting: deletes all of the rider's data and revokes the app's access",
				],
			] as const;
			for (const [path, slug, what] of pages) {
				await visit(page, path);
				await expect(page.locator("footer img.pbs-light")).toBeVisible();
				await shoot(page, lang, slug, what);
			}
		});

		// Tina is an organiser, and /events sends organisers to their own pages.
		test("a rider's events", async ({ page }) => {
			await signIn(page, "Rudi Runner");
			await skipTours(page);
			await visit(page, "/events");
			expect(new URL(page.url()).pathname).toBe("/events");
			await shoot(
				page,
				lang,
				"06b-events",
				"The team's events, with the rider's own plan to come and report of having been there. Only the rider sees this page; a report earns nothing until an organiser confirms it.",
			);
		});

		test("an organiser's pages", async ({ page }) => {
			await signIn(page, "Olga Organiser");
			// The tour hints would cover the pages (issue #90).
			await skipTours(page);
			await visit(page, "/organiser");
			await shoot(
				page,
				lang,
				"09-organiser-events",
				"Organisers: the team's events",
			);
			await visit(page, await firstLink(page, "/organiser/events/"));
			await shoot(
				page,
				lang,
				"10-organiser-event",
				"Organisers: one event and which riders attended (first names)",
			);
			await visit(page, "/organiser/riders");
			await shoot(
				page,
				lang,
				"11-organiser-riders",
				"Organisers: the riders by first name, with their points status",
			);
			// Tina's name leads to Strava; her athlete ID in that link leads to
			// her corrections, whatever the page's language (feature 052).
			const tina = await firstLink(
				page,
				"https://www.strava.com/athletes/",
				"Tina",
			);
			await visit(page, `/organiser/riders/${tina.split("/").pop()}`);
			await shoot(
				page,
				lang,
				"12-organiser-rider",
				"Organisers: the corrections entered for one rider (first name)",
			);
		});

		test("an administrator's pages", async ({ page }) => {
			await signIn(page, "Alex Admin");
			// The tour hints would cover the pages (issue #90).
			await skipTours(page);
			await visit(page, "/admin");
			await shoot(
				page,
				lang,
				"13-admin-usage",
				"Administrators: how much of the Strava and Cloudflare allowances is used, now and per day. No rider data",
			);
			await visit(page, "/admin/riders");
			await shoot(
				page,
				lang,
				"15-admin-riders",
				"Administrators: riders by first name and role, with their connection state where it needs attention, and no activity data or points",
			);
			await page
				.locator("li[data-name^='tina']")
				.locator("[data-role-open]")
				.click();
			await page.locator("dialog.role-sheet a.sheet-remove").click();
			await page.waitForLoadState();
			await shoot(
				page,
				lang,
				"16-admin-remove",
				"Administrators: the confirmation before removing a rider",
			);
			await page.goto("/notice/blocked");
			await shoot(
				page,
				lang,
				"17-blocked",
				"What a removed rider sees on trying to connect again: the new access is revoked at once and nothing is stored",
			);
		});
	});
}

// After both languages' pages, as it adds a ride to Tina's.
for (const lang of LANGS) {
	test.describe(lang, () => {
		test("a push notification", async ({ page }) => {
			await signIn(page, "Tina TrainingDone");
			// The seed's latest rise is badges; a short new ride, through fake
			// Strava's webhook, makes it points, which the review describes.
			await page.request.post("/_dev/events", {
				form: {
					action: "create",
					athleteId: "990004",
					distanceKm: "20",
					elevationM: "0",
				},
			});
			// The text the service worker shows for the rider's own rise; a badge
			// rise links to the badges. The queue collects for up to 5 s first.
			let notification: { title: string; body: string; url?: string } = {
				title: "",
				body: "",
			};
			await expect
				.poll(
					async () => {
						const response = await page.request.get(
							`/me/notification-text?lang=${lang}`,
						);
						if (response.status() !== 200) return "none";
						notification = await response.json();
						return notification.url ?? "points";
					},
					{ timeout: 30_000 },
				)
				.toBe("points");
			const { title, body } = notification;
			const icon = new URL("/icons/icon-192.png", page.url()).href;
			// Waits for "load", so the icon is in.
			await page.setContent(`<!doctype html>
<style>body{margin:0;padding:24px;background:#1c1b1f;font-family:system-ui,sans-serif;width:342px}
.n{display:flex;gap:12px;background:#f4eff4;border-radius:24px;padding:16px;color:#1c1b1f}
.n img{width:40px;height:40px;border-radius:50%}.t{font-weight:600}</style>
<div class="n"><img src="${icon}" alt=""><div><div class="t"></div><div class="b"></div></div></div>`);
			await page.locator(".t").evaluate((el, text) => {
				el.textContent = text;
			}, title);
			await page.locator(".b").evaluate((el, text) => {
				el.textContent = text;
			}, body);
			const file = join(lang, "13-notification.png");
			await page.locator("body").screenshot({ path: join(OUT, file) });
			manifest.push({
				file,
				path: "(push)",
				what: "Push notification to the rider's own device about new points (mock-up of the phone's notification with the app's real text)",
			});
		});
	});
}

test.afterAll(() => {
	writeFileSync(
		join(OUT, "screens.json"),
		`${JSON.stringify(manifest, null, "\t")}\n`,
	);
});
