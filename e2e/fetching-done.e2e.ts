import { expect } from "@playwright/test";
import { signIn, skipTours } from "./sign-in";
import { test } from "./test";

// The end of the first import (Team Europe's onboarding feedback): the line
// counting it doesn't just vanish, it says every ride is in, where it was,
// after the page brings itself up to date, and only until the next refresh.
// The fake mode's import ends at once, so the running line is put into the
// first answer, and /me/fetching answers that it's over.

const DONE = "Alle deine Fahrten seit dem 01.09.2026 sind da ✅";

// The page's own requests, not the service worker's, so the routes see them.
test.use({ serviceWorkers: "block" });

test("says the first import is done in place of its line", async ({ page }) => {
	await signIn(page, "Nick NearlyThere");
	await skipTours(page);

	let first = true;
	await page.route("**/me", async (route) => {
		const response = await route.fetch();
		let body = await response.text();
		if (first) {
			first = false;
			body = body.replace(
				'<section id="rynke"',
				`<section class="notice fetching" role="status" data-fetching data-poll-seconds="1" data-done="${DONE}">
<p>Import von Strava läuft: bisher 137 Aktivitäten, weitere folgen</p>
</section>
<section id="rynke"`,
			);
		}
		await route.fulfill({ response, body });
	});
	await page.route("**/me/fetching", (route) =>
		route.fulfill({ json: { text: null } }),
	);

	await page.goto("/me");
	const done = page.getByRole("status").filter({ hasText: DONE });
	await expect(done).toBeVisible();
	await expect(page.getByText("bisher 137 Aktivitäten")).toHaveCount(0);
	// Right where the line was: just before the qualification box.
	await expect(page.locator("section.fetching + section#rynke")).toHaveCount(1);

	await page.reload();
	await expect(page.locator("#rynke")).toBeVisible();
	await expect(page.getByText(DONE)).toHaveCount(0);
});
