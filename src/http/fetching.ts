import type { Ctx } from "../ctx";
import { type FetchProgress, readFetchProgress } from "../db/strava-work";
import { createI18n, type I18n } from "../i18n/i18n";
import { resolveLocale } from "../i18n/resolve";
import { readSession } from "./session";

// How far the rider's activities are (feature 024 US4, contracts/http-routes.md):
// the line's text, and `GET /me/fetching` for the page script's poll. One D1
// read and no Strava request (FR-020); it answers before the page dispatcher,
// so polling never renews the session, like `/me/ready`.

/** The line in the rider's language, or `null` when it doesn't show. */
export function fetchingText(
	i18n: I18n,
	progress: FetchProgress | null,
): string | null {
	if (!progress) return null;
	const whole = (n: number) => i18n.formatNumber(n, { fractionDigits: 0 });
	return progress.kind === "import"
		? i18n.t("fetching.import", { n: progress.fetched })
		: i18n.t("fetching.events", {
				done: whole(progress.done),
				total: whole(progress.total),
			});
}

/**
 * The line a page shows: its text, and whether it counts the first import,
 * whose end the page script announces instead of just dropping the line.
 */
export type FetchingLine = { text: string; importing: boolean };

/** The signed-in rider's line, read for a page (FR-021: only their own). */
export async function riderFetchingLine(
	ctx: Ctx,
	i18n: I18n,
	athleteId: string,
): Promise<FetchingLine | null> {
	const progress = await readFetchProgress(ctx.env.DB, athleteId);
	const text = fetchingText(i18n, progress);
	return text === null
		? null
		: { text, importing: progress?.kind === "import" };
}

export async function handleFetching(
	request: Request,
	ctx: Ctx,
): Promise<Response> {
	const headers = { "Cache-Control": "no-store" };
	const athleteId = await readSession(request, ctx.env, ctx.now());
	if (athleteId === null) return new Response(null, { status: 401, headers });
	const i18n = createI18n(
		resolveLocale(request, ctx.catalogs, ctx.team),
		ctx.catalogs,
	);
	const text = fetchingText(
		i18n,
		await readFetchProgress(ctx.env.DB, athleteId),
	);
	const body = request.method === "HEAD" ? null : JSON.stringify({ text });
	return new Response(body, {
		headers: {
			...headers,
			"Content-Type": "application/json",
			"Content-Language": i18n.locale,
		},
	});
}
