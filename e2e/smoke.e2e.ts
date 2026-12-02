import { expect, type Page } from "@playwright/test";
import { signIn, skipTours } from "./sign-in";
import { test as base } from "./test";

// Smoke tests in every browser (chromium, firefox, webkit): each page loads
// without a script error, fits a small phone, a phone and a desktop without sideways
// scrolling, and the parts `public/app.js` drives show up. The riders are the
// fake mode's synthetic samples (teams/<id>/samples.ts).

/** Fails the test on any uncaught error or `console.error` in the page. */
const test = base.extend<{ errors: string[] }>({
	errors: [
		async ({ page }, use) => {
			const errors: string[] = [];
			page.on("pageerror", (error) => errors.push(error.message));
			page.on("console", (message) => {
				if (message.type() === "error") errors.push(message.text());
			});
			await use(errors);
			expect(errors).toEqual([]);
		},
		{ auto: true },
	],
});

const PHONE = { width: 360, height: 740 };
/** The narrowest phones still in use, such as the first iPhone SE (#115). */
const SMALL_PHONE = { width: 320, height: 568 };
const DESKTOP = { width: 1280, height: 800 };

async function expectNoSidewaysScroll(page: Page) {
	const { scroll, client } = await page.locator("html").evaluate((html) => ({
		scroll: html.scrollWidth,
		client: html.clientWidth,
	}));
	expect(scroll).toBeLessThanOrEqual(client);
}

/** Loads `path` at both sizes and checks the shell around the content. */
/** Marks the loaded page; a reload or another page load loses the mark. */
async function markPage(page: Page) {
	await page.evaluate(() => {
		(globalThis as { e2eMark?: boolean }).e2eMark = true;
	});
}

/** Whether the page marked by `markPage` is still the one shown. */
function samePage(page: Page) {
	return page.evaluate(
		() => (globalThis as { e2eMark?: boolean }).e2eMark === true,
	);
}

async function checkPage(page: Page, path: string, shell = true) {
	for (const size of [SMALL_PHONE, PHONE, DESKTOP]) {
		await page.setViewportSize(size);
		const response = await page.goto(path);
		expect(response?.status(), path).toBe(200);
		await expectNoSidewaysScroll(page);
		if (!shell) continue;
		await expect(page.locator("nav.app-nav")).toBeVisible();
		// Unscrolled, the top bar is flat in every browser (#62): still the
		// light scheme's surface-container, not the lifted -high.
		await expect(page.locator("header.top-bar")).toHaveCSS(
			"background-color",
			"rgb(246, 242, 224)",
		);
	}
}

test("landing page", { tag: "@cross-browser" }, async ({ page }) => {
	await checkPage(page, "/", false);
	await expect(page.locator("h1")).toBeVisible();
});

test("the start page's dialog leads to the Connect button", {
	tag: "@cross-browser",
}, async ({ page }) => {
	await page.goto("/");
	const screens = page.locator("[data-wizard-step]");
	const next = page.locator("[data-wizard-step]:visible [data-wizard-next]");
	const ok = page.locator("[data-wizard-ok]");
	const connect = page.locator("button:has(> img.cws)");
	await expect(screens.first()).toBeVisible();
	await expect(screens.nth(1)).toBeHidden();
	await next.click();
	// Next waits for the box, with a hint; the Connect button waits for OK.
	await expect(screens.nth(1)).toBeVisible();
	await expect(page).toHaveURL(/#agree$/);
	await expect(next).toBeDisabled();
	await expect(page.locator("[data-wizard-hint]")).toBeVisible();
	await page.locator("label.consent-tick").click();
	await expect(next).toBeEnabled();
	await expect(page.locator("[data-wizard-hint]")).toBeHidden();
	await next.click();
	await expect(screens.nth(2)).toBeVisible();
	await expect(connect).toBeDisabled();
	await ok.click();
	await expect(ok).toBeHidden();
	await expect(connect).toBeEnabled();
	await expect(connect).toBeFocused();
	// Back keeps the tick.
	await page.locator("[data-wizard-step]:visible [data-wizard-back]").click();
	await expect(screens.nth(1)).toBeVisible();
	await expect(page.locator('input[name="consent"]')).toBeChecked();
});

test("a link back to the start page's consent step opens it", async ({
	page,
}) => {
	await page.goto("/#agree");
	await expect(page.locator("[data-wizard-step]").nth(1)).toBeVisible();
	await expect(page.locator("[data-wizard-step]").first()).toBeHidden();
	// Switching the language stays on it.
	await page.locator(".lang-button").click();
	await page.locator('.lang-option[value="en"]').click();
	await expect(page.locator("html")).toHaveAttribute("lang", "en");
	await expect(page).toHaveURL(/#agree$/);
	await expect(page.locator("[data-wizard-step]").nth(1)).toBeVisible();
});

test.describe("a rider", () => {
	test.beforeEach(async ({ page }) => {
		await signIn(page, "Tina TrainingDone");
	});

	for (const path of [
		"/team",
		"/me",
		"/me/rides",
		"/me/badges",
		"/me/settings",
	]) {
		test(`sees ${path}`, { tag: "@cross-browser" }, async ({ page }) => {
			await checkPage(page, path);
		});
	}

	test("sees one notifications state in Settings", {
		tag: "@cross-browser",
	}, async ({ page }) => {
		await page.goto("/me/settings");
		const section = page.locator("#notifications");
		await expect(section).toBeVisible();
		await expect(section.locator("[data-state]:visible")).toHaveCount(1);
	});

	test("swaps the Team views in place, at the same scroll position (#113)", async ({
		page,
	}) => {
		await page.setViewportSize(PHONE);
		await page.goto("/team");
		await page.waitForLoadState();
		const kind = page.locator("nav.kind-switch a[aria-current]");
		const html = page.locator("html");
		const scrollTop = () => html.evaluate((root) => root.scrollTop);
		await markPage(page);
		// The switch is at the top: a real tap there would scroll back up
		// first, so the page is scrolled down and the link clicked as is.
		await html.evaluate((root) => {
			root.scrollTop = Math.min(200, root.scrollHeight - root.clientHeight);
		});
		const before = await scrollTop();
		expect(before).toBeGreaterThan(0);
		await page
			.locator("nav.kind-switch a:not([aria-current])")
			.dispatchEvent("click");
		await page.waitForURL(/kind=team/);
		await expect(kind).toHaveAttribute("href", "/team?kind=team");
		expect(await scrollTop()).toBe(before);
		expect(await samePage(page)).toBe(true);

		// The back button brings the previous view back, still in place.
		await page.goBack();
		await expect(kind).toHaveAttribute("href", "/team");
		expect(await samePage(page)).toBe(true);

		// Another way to the page still starts at the top.
		await page.goto("/team");
		expect(await scrollTop()).toBe(0);
	});
});

/**
 * Opens Rides once the sample rider's first data is there; the waiting state
 * only reloads by itself with the page script on.
 */
async function openRides(page: Page, path = "/me/rides") {
	await expect(async () => {
		await page.goto(path);
		await expect(page.locator("[data-waiting]")).toHaveCount(0);
	}).toPass({ timeout: 30_000 });
}

/** The distance of the card linking to `href` from the viewport's top. */
function topOf(page: Page, href: string): Promise<number> {
	return page
		.locator(`li.ride-card:has(a.strava-activity[href="${href}"])`)
		.evaluate((card) => Math.round(card.getBoundingClientRect().top));
}

test.describe("the continuous ride list (018)", () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize(PHONE);
		await signIn(page, "Paula Paging");
		await skipTours(page);
	});

	test("loads every ride by scrolling, with the season's total (US1)", async ({
		page,
	}) => {
		await openRides(page);
		const rides = page.locator("section#rides");
		const cards = rides.locator("li.ride-card");
		await expect(rides.locator(".rides-total")).toHaveText(
			"45 Fahrten in dieser Saison",
		);
		await expect(cards).toHaveCount(20);
		for (const count of [40, 45]) {
			await cards.last().scrollIntoViewIfNeeded();
			await expect(cards).toHaveCount(count);
		}
		await expect(rides.locator(".rides-more")).toBeHidden();
		await expect(page).toHaveURL(/\/me\/rides$/);
		await expectNoSidewaysScroll(page);
	});

	test("keeps the ride in view on the way back and on a reload (US2)", async ({
		page,
	}) => {
		await openRides(page);
		const cards = page.locator("section#rides li.ride-card");
		for (const count of [40, 45]) {
			await cards.last().scrollIntoViewIfNeeded();
			await expect(cards).toHaveCount(count);
		}
		const card = cards.nth(35);
		const href = await card.locator("a.strava-activity").getAttribute("href");
		if (href === null) throw new Error("no link to Strava on ride 36");
		await card.evaluate((el) => el.scrollIntoView({ block: "center" }));
		const before = await topOf(page, href);

		await page.goto("/me");
		await page.goBack();
		await expect(cards).toHaveCount(45);
		await expect.poll(() => topOf(page, href)).toBeCloseTo(before, -1);

		await page.reload();
		await expect(cards).toHaveCount(45);
		await expect.poll(() => topOf(page, href)).toBeCloseTo(before, -1);

		// The navigation bar is a fresh visit: the top, the newest rides.
		await page.locator('nav.app-nav a[href="/me/rides"]').click();
		await expect(cards).toHaveCount(20);
		const html = page.locator("html");
		expect(await html.evaluate((root) => root.scrollTop)).toBe(0);
	});

	test("continues below a later page, with a link to the newest (US3)", async ({
		page,
	}) => {
		await openRides(page, "/me/rides?page=2");
		const cards = page.locator("section#rides li.ride-card");
		await expect(page.locator(".rides-newest a")).toHaveAttribute(
			"href",
			"/me/rides",
		);
		await expect(cards).toHaveCount(20);
		await cards.last().scrollIntoViewIfNeeded();
		await expect(cards).toHaveCount(25);
	});
});

test("a rider walks through the tour with the example rider (020)", async ({
	page,
}) => {
	// Twelve pages after an import that may take up to 30 s itself.
	test.setTimeout(90_000);
	await signIn(page, "Vera Virtual");
	// The tour waits for the first import (issue #119); the page polls itself.
	await page.goto("/me");
	await expect(page.locator("[data-waiting]")).toHaveCount(0, {
		timeout: 30_000,
	});
	// Started as from Settings, so it doesn't depend on another browser's run.
	await page.goto("/team?tour=rider&step=1");
	const tour = page.locator("aside.tour");
	// Each step points at its navigation item, or at an element of its page
	// (feature 020 FR-003); Vera isn't an organiser, so Termine is in (FR-001).
	for (const [path, step, target] of [
		["/team", "1 von 12", null],
		["/team", "2 von 12", "tour-peloton"],
		["/me", "3 von 12", null],
		["/me", "4 von 12", "tour-elevation"],
		["/me", "5 von 12", "tour-team"],
		["/me", "6 von 12", "tour-outdoor"],
		["/me/rides", "7 von 12", "tour-rejected-ride"],
		["/me/rides", "8 von 12", "tour-short-ride"],
		["/me/badges", "9 von 12", null],
		["/events", "10 von 12", null],
	] as const) {
		await expect(tour).toContainText(step);
		if (target) {
			await expect(tour).toHaveAttribute("data-target", target);
			await expect(page.locator(`#${target}`)).toBeInViewport();
		} else {
			await expect(page.locator(`nav.app-nav a[href="${path}"]`)).toHaveClass(
				"tour-target",
			);
		}
		// Du and Fahrten show the example rider, not Vera's own rides (FR-005).
		await expect(page.locator(".tour-example")).toHaveCount(
			path === "/me" || path === "/me/rides" ? 1 : 0,
		);
		await tour.getByRole("link", { name: "Weiter" }).click();
	}
	await expect(page).toHaveURL(/\/me\/settings\?tour=rider&step=11$/);
	await expect(tour).toContainText("11 von 12");
	await tour.getByRole("link", { name: "Weiter" }).click();
	// The last step points at the theme button in the header (feature 022).
	await expect(tour).toContainText("12 von 12");
	await expect(tour).toHaveAttribute("data-target", "tour-theme");
	await expect(page.locator("#tour-theme")).toBeInViewport();
	await tour.getByRole("button", { name: "Alles klar" }).click();
	await expect(page).toHaveURL(/\/me\/settings$/);
	await expect(tour).toHaveCount(0);
	await page.goto("/team");
	await expect(tour).toHaveCount(0);
	// Without the tour, Vera's own rides again.
	await page.goto("/me/rides");
	await expect(page.locator(".tour-example")).toHaveCount(0);
	await expect(page.locator("a.strava-activity").first()).toBeVisible();
});

test.describe("on a touch screen", () => {
	// Taps, not a mouse: a mouse opens the large view on hover.
	test.use({ hasTouch: true });

	test("a rider opens a badge's large view on a phone (013)", async ({
		page,
	}) => {
		await signIn(page, "Bea Badges");
		await page.setViewportSize(PHONE);
		await page.goto("/me/badges");
		const section = page.locator("section.badges");
		await expect(section).toBeVisible();
		await expectNoSidewaysScroll(page);

		// The filter shows every badge instead of the newest per category.
		const gallery = section.locator(".badge-group-personal .badge-gallery");
		await expect(gallery).toBeHidden();
		await section.locator(".badges-filter label").last().tap();
		await expect(gallery).toBeVisible();
		await expect(section.locator(".badge-cards").first()).toBeHidden();
		const badge = gallery.locator("button.badge").first();
		const large = page.locator(
			`[id="${await badge.getAttribute("popovertarget")}"]`,
		);
		await badge.tap();
		await expect(large).toBeVisible();
		await expectNoSidewaysScroll(page);
		await page.keyboard.press("Escape");
		await expect(large).toBeHidden();
		await badge.tap();
		await large.locator(".badge-large-close").tap();
		await expect(large).toBeHidden();
	});
});

test("the badges switch follows the groups while scrolling (013 Part I)", async ({
	page,
}) => {
	await signIn(page, "Bea Badges");
	await page.setViewportSize(PHONE);
	await page.goto("/me/badges");
	const personal = page.locator('.badges-switch a[href="#badges-personal"]');
	const team = page.locator('.badges-switch a[href="#badges-team"]');
	await expect(personal).toHaveAttribute("aria-current", "true");
	await team.click();
	await expect(team).toHaveAttribute("aria-current", "true");
	await expect(personal).not.toHaveAttribute("aria-current");
	// The switch stays in view, under the top bar.
	await expect(page.locator(".badges-switch")).toBeInViewport();
	await page.locator("html").evaluate((root) => {
		root.scrollTop = 0;
	});
	await expect(personal).toHaveAttribute("aria-current", "true");
	await expectNoSidewaysScroll(page);
});

test("a mouse opens a badge's large view beside it on hover, without a close button (013)", async ({
	page,
}) => {
	await signIn(page, "Bea Badges");
	await page.goto("/me/badges");
	const badge = page.locator(".badge-card button.badge").first();
	const large = page.locator(
		`[id="${await badge.getAttribute("popovertarget")}"]`,
	);
	await badge.hover();
	await expect(large).toBeVisible();
	await expect(large.locator(".badge-large-close")).toBeHidden();
	// Beside the mouse, which rests on the badge's middle.
	const pointer = await badge.boundingBox();
	const view = await large.boundingBox();
	if (!pointer || !view) throw new Error("no box");
	const x = pointer.x + pointer.width / 2;
	expect(view.x > x || view.x + view.width < x).toBe(true);
	await page.mouse.move(0, 0);
	await expect(large).toBeHidden();
});

// Feature 019: one rider per browser, since the browsers share the app's data.
const EVENT_RIDER = {
	chromium: "Nora NoRides",
	firefox: "Bea Badges",
	webkit: "Rudi Runner",
} as const;

test("a section brought back after a minute is updated in place (011 FR-009)", async ({
	page,
}) => {
	await page.clock.install();
	await signIn(page, "Paula Paging");
	await page.goto("/me");
	await skipTours(page);
	await page.waitForLoadState();
	await markPage(page);
	const first = page.locator("main > *").first();
	await first.evaluate((el) => {
		el.setAttribute("data-old", "");
	});
	const visibility = (state: "hidden" | "visible") =>
		page.locator("html").evaluate((root, value) => {
			const doc = root.ownerDocument;
			Object.defineProperty(doc, "visibilityState", {
				configurable: true,
				get: () => value,
			});
			doc.dispatchEvent(new Event("visibilitychange"));
		}, state);
	await visibility("hidden");
	await page.clock.fastForward("01:05");
	await visibility("visible");
	await expect(page.locator("main [data-old]")).toHaveCount(0);
	await expect(page.locator("main > *").first()).toBeVisible();
	expect(await samePage(page)).toBe(true);
});

test("a rider says Bin dabei and changes their mind (019 US2)", async ({
	page,
	browserName,
}) => {
	await signIn(page, EVENT_RIDER[browserName]);
	await checkPage(page, "/events");
	await skipTours(page);
	await page.waitForLoadState();
	await markPage(page);
	const card = page.locator("li.event-card").filter({
		hasText: "Sample ride ahead",
	});
	const circle = card.getByRole("button", { name: "Bin dabei", exact: true });
	const before = await circle.boundingBox();
	await circle.click();
	const joined = card.getByRole("button", {
		name: "Bin dabei. Antippen, um abzusagen.",
	});
	await expect(joined).toHaveAttribute("aria-pressed", "true");
	// The round button keeps its size and place (amendment 2026-11-12).
	expect(await joined.boundingBox()).toMatchObject({
		x: before?.x,
		width: before?.width,
		height: before?.height,
	});
	await expect(card.locator(".event-caption")).toHaveText("Dabei");
	// Saved in place: no page load, the same address.
	await expect(page).toHaveURL(/\/events$/);
	expect(await samePage(page)).toBe(true);
	await joined.hover();
	await expect(joined.locator(".event-next")).toBeVisible();
	await expect(joined.locator(".event-now")).toBeHidden();
	await joined.click();
	await expect(card.locator("button.event-join")).toBeVisible();
	expect(await samePage(page)).toBe(true);
});

test("a rider takes back a stray Ich war dabei (019 US3, 2026-11-12)", async ({
	page,
	browserName,
}) => {
	// Nora has nothing at this past event; the other browsers' riders have, and
	// the runs share the server, so one browser is enough here.
	test.skip(browserName !== "chromium", "one rider without a report");
	await signIn(page, EVENT_RIDER.chromium);
	// The weekend is older than the five past events shown first.
	await page.goto("/events?past=all");
	await skipTours(page);
	await page.waitForLoadState();
	await markPage(page);
	const card = page.locator("li.event-card").filter({
		hasText: "Sample training weekend",
	});
	const circle = card.getByRole("button", {
		name: "Ich war dabei",
		exact: true,
	});
	const before = await circle.boundingBox();
	await circle.click();
	const reported = card.locator("button.event-reported");
	await expect(reported).toHaveAttribute("aria-pressed", "true");
	// Size and place across the card; the page may scroll back to the card.
	expect(await reported.boundingBox()).toMatchObject({
		x: before?.x,
		width: before?.width,
		height: before?.height,
	});
	await expect(card.locator(".event-caption")).toHaveText("Gemeldet");
	expect(await samePage(page)).toBe(true);
	await reported.hover();
	await expect(reported.locator(".event-next")).toBeVisible();
	await expect(reported.locator(".event-now")).toBeHidden();
	await reported.click();
	await expect(card.locator("button.event-report")).toBeVisible();
	await expect(page.locator("main .notice")).toHaveCount(0);
	expect(await samePage(page)).toBe(true);
});

test("an organiser cycles a reported rider's box (019 US5)", async ({
	page,
}) => {
	await signIn(page, "Olga Organiser");
	await page.goto("/organiser");
	await skipTours(page);
	await page
		.locator("li.organiser-event")
		.filter({ hasText: "Sample early ride" })
		.getByRole("link")
		.click();
	// The box is in the markup; it cycles once the deferred script has run.
	await page.waitForLoadState();
	const box = page
		.getByRole("checkbox")
		.and(page.locator(".tri-toggle"))
		.first();
	await expect(box).toHaveAttribute("aria-checked", "mixed");
	await expect(page.locator(".tri-summary")).toBeVisible();
	await box.click();
	await expect(box).toHaveAttribute("aria-checked", "true");
	await box.click();
	await expect(box).toHaveAttribute("aria-checked", "false");
	await box.click();
	await expect(box).toHaveAttribute("aria-checked", "mixed");
	await expectNoSidewaysScroll(page);

	// Saving swaps the page in place and shows the result. The box stays open:
	// each browser's run shares the event, and a decided rider has no box.
	await markPage(page);
	await page.getByRole("button", { name: "Teilnahme speichern" }).click();
	await expect(page).toHaveURL(/done=attendance/);
	await expect(page.locator("main .notice[role=status]")).toBeVisible();
	await expect(box).toHaveAttribute("aria-checked", "mixed");
	expect(await samePage(page)).toBe(true);
});

test("an organiser decides with round buttons (019, amendment 2026-11-12)", async ({
	page,
}) => {
	await page.setViewportSize({ width: 360, height: 800 });
	await signIn(page, "Olga Organiser");
	await page.goto("/organiser");
	await skipTours(page);
	// Only looks: each browser's run shares the sample requests.
	const requests = page.locator("section.open-requests");
	const add = requests
		.getByRole("button", { name: / bei .+ eintragen$/ })
		.first();
	const decline = requests
		.getByRole("button", { name: /^Meldung von / })
		.first();
	for (const circle of [add, decline]) {
		await expect(circle).toBeVisible();
		expect((await circle.boundingBox())?.width).toBe(48);
	}
	await expect(
		requests.getByRole("button", { name: /^Alle \d+ eintragen$/ }).first(),
	).toBeVisible();
	const self = page
		.locator("li.organiser-event")
		.getByRole("button", { name: "Ich war auch dabei" })
		.first();
	await expect(self).toBeVisible();
	expect((await self.boundingBox())?.width).toBe(48);
	await expectNoSidewaysScroll(page);
});

test("an organiser walks through the Orga tour on the example team (020)", async ({
	page,
}) => {
	await signIn(page, "Olga Organiser");
	await page.goto("/me");
	await expect(page.locator("[data-waiting]")).toHaveCount(0, {
		timeout: 30_000,
	});
	await page.goto("/organiser/riders?tour=organiser&step=1");
	const tour = page.locator("aside.tour");
	// Each step on the example team, which can't be used (FR-013, FR-014).
	for (const [path, step, target] of [
		["/organiser/riders", "1 von 8", null],
		["/organiser/riders", "2 von 8", "tour-groups"],
		["/organiser/riders", "3 von 8", "tour-pace"],
		["/organiser/riders?view=graphs&", "4 von 8", "organiser-graphs"],
		["/organiser", "5 von 8", "tour-requests"],
		["/organiser", "6 von 8", "tour-new-event"],
		["/organiser", "7 von 8", "tour-later-event"],
		["/organiser", "8 von 8", "tour-past-event"],
	] as const) {
		const url = path.endsWith("&") ? path : `${path}?`;
		await expect(page).toHaveURL(
			new RegExp(`${url.replace("?", "\\?")}tour=organiser`),
		);
		await expect(tour).toContainText(step);
		await expect(page.locator(".tour-example")).toHaveCount(1);
		if (target) {
			await expect(tour).toHaveAttribute("data-target", target);
			await expect(page.locator(`#${target}`)).toBeInViewport();
		}
		if (path.startsWith("/organiser/riders")) {
			await expect(page.locator(".team-overview")).toHaveAttribute("inert");
		} else {
			await expect(page.locator("#tour-requests")).toHaveAttribute("inert");
			await expect(page.locator("#tour-new-event")).not.toHaveAttribute(
				"inert",
			);
		}
		if (step === "8 von 8") break;
		await tour.getByRole("link", { name: "Weiter" }).click();
	}
	await tour.getByRole("button", { name: "Alles klar" }).click();
	await expect(tour).toHaveCount(0);
	// Without the tour, the real team again.
	await page.goto("/organiser/riders");
	await expect(page.locator(".tour-example")).toHaveCount(0);
	await expect(
		page.locator(".rider-name:visible", { hasText: "Olga Organiser" }),
	).toHaveCount(1);
});

test("an organiser sees the Orga pages", async ({ page }) => {
	await signIn(page, "Olga Organiser");
	for (const path of ["/organiser/riders", "/organiser"]) {
		await checkPage(page, path);
	}
});

// Each browser removes its own sample rider, as they share one database.
const REMOVED_RIDER = {
	chromium: "Fiona FarAway",
	firefox: "Olli OptionalDenied",
	webkit: "Nick NearlyThere",
} as const;

test("an administrator uses the admin pages", async ({ page, browserName }) => {
	await signIn(page, "Alex Admin");
	for (const path of ["/admin", "/admin/riders"]) {
		await checkPage(page, path);
	}
	await skipTours(page);
	await page.setViewportSize(PHONE);

	await page.goto("/admin");
	await expect(page.locator(".usage-mark-warning").first()).toBeVisible();
	await expect(page.locator(".usage-mark-critical").first()).toBeVisible();
	// The marks are counted on the Admin tab (feature 048).
	await expect(
		page.locator('nav.app-nav a[href="/admin/riders"] .count-badge'),
	).toBeVisible();
	const alerts = page.locator('form[action="/admin/alerts"]');
	const toggle = alerts.locator("button[role=switch]");
	await expect(toggle).toHaveAttribute("aria-checked", "true");
	await expect(alerts.locator("input[name=admin_alerts]")).toHaveValue("off");
	await toggle.click();
	await expect(toggle).toHaveAttribute("aria-checked", "false");
	await expect(alerts.locator("input[name=admin_alerts]")).toHaveValue("on");
	await toggle.click();
	await expect(toggle).toHaveAttribute("aria-checked", "true");
	await expect(alerts.locator("input[name=admin_alerts]")).toHaveValue("off");

	await page.goto("/admin");
	await expect(page.locator(".usage-chart")).toHaveCount(8);
	// A figure's history is inside its row (feature 048).
	await page.locator("#strava_read_daily > details > summary").click();
	const graph = page.locator(".usage-graph").first();
	await graph.hover();
	await expect(graph.locator(".usage-tip")).toContainText(/1[.,]000/);
	await page.locator(".usage-table-link").first().click();
	await expect(page).toHaveURL(/\/admin\?days=strava_read_daily#/);
	await expect(page.locator("#strava_read_daily > details")).toHaveAttribute(
		"open",
		"",
	);
	await expect(page.locator(".usage-gap")).toHaveCount(1);

	// The CPU row's season graph says a past week's three medians (feature 049).
	await page.locator("#cpu > details > summary").click();
	const season = page.locator("#cpu .usage-graph");
	await season.hover({ position: { x: 3, y: 60 } });
	const week = season.locator(".usage-tip");
	await expect(week).toContainText(/01\.09\.–0\d\.09\.\d{4}/);
	for (const owner of ["Dieses Team", "Anderes Team", "Gemeinsam (Gateway)"]) {
		await expect(week).toContainText(owner);
	}
	await expect(page.locator(".usage-chart")).toHaveCount(8);

	const rider = REMOVED_RIDER[browserName];
	await page.goto("/admin/riders");
	const row = page.locator(`li[data-name='${rider.toLowerCase()}']`);
	// Already gone when CI retries this test.
	if ((await row.count()) > 0) {
		await row.getByRole("button", { name: "Ändern" }).click();
		await page.locator("dialog.role-sheet a.sheet-remove").click();
		await page.locator("form button.danger").click();
		await expect(page).toHaveURL(/\/admin\/riders\?done=removed$/);
	}
	await expect(row).toHaveCount(0);

	await signIn(page, rider);
	await expect(page).toHaveURL(/\/notice\/blocked$/);
});

test("a sample rider has no Admin tab", async ({ page }) => {
	await signIn(page, "Tina TrainingDone");
	await page.goto("/team");
	await expect(page.locator('nav.app-nav a[href="/admin/riders"]')).toHaveCount(
		0,
	);
});

// Browsers without an install prompt of their own get their menu steps.
const MANUAL_INSTALL = {
	firefox:
		"Mozilla/5.0 (Android 15; Mobile; rv:145.0) Gecko/145.0 Firefox/145.0",
	macSafari:
		"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15",
};

for (const [way, userAgent] of Object.entries(MANUAL_INSTALL)) {
	test.describe(`install steps for ${way}`, () => {
		test.use({ userAgent });

		test("show in the app prompt and in Settings", async ({ page }) => {
			await signIn(page, "Tina TrainingDone");
			await page.goto("/me");
			await skipTours(page);
			await expect(
				page.locator(`#app-prompt [data-install="${way}"]`),
			).toBeVisible();
			await page.goto("/me/settings");
			await page.locator("#settings-app summary").click();
			await expect(
				page.locator(`#settings-app [data-install="${way}"]`),
			).toBeVisible();
		});
	});
}
