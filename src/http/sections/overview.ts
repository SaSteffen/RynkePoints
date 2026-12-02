import { berlinDate, readyPollSeconds } from "../../config";
import type { Ctx } from "../../ctx";
import { readKeptResultStatement } from "../../db/deadline-results";
import { readRiderView } from "../../db/rider-view";
import { type SeenRynke, writeSeen } from "../../db/rynke-seen";
import type { I18n } from "../../i18n/i18n";
import { riderStatus } from "../../rynke/pace";
import { countingWindow, currentRules, versionsOf } from "../../rynke/rules";
import { hasEvents, hasTeamRynke } from "../../teams";
import { amount, heroCoin, miniCoin } from "../coin";
import { riderFetchingLine } from "../fetching";
import { FUN_SPARKLES } from "../fun";
import { html, type SafeHtml } from "../html";
import { CHART_SCRIPTS, renderProgress } from "../progress-section";
import { buildProgressView } from "../progress-view";
import {
	renderBreakdown,
	renderExampleNote,
	renderFetching,
	renderGauges,
	renderNotice,
	renderReconnect,
	renderSummary,
	renderWaiting,
} from "../rider-sections";
import { buildRiderView, type RiderView } from "../rider-view";
import { renderRoleCard } from "../role-card";
import { shellPage } from "../shell";
import { exampleRiderView } from "../tour-example";
import { readTourDayNames } from "../tour-names";

// The Overview at `/me`, labelled "You" (feature 011 FR-010, issue #73): the greeting first, then what
// needs the rider's attention (015 FR-008, FR-009), and the rider's Rynke
// with their gauges and where they come from (feature 005). The rides, the
// badges, the settings with the rules (issue #92) and the account are in their
// own sections. A `page`
// query never gets here: the router sends it to Rides (FR-006). The greeting
// sits in the coin hero; a celebration of the Rynke that are new since the
// rider last opened the Overview follows the notices (feature 012 US1, US2).

/** New Rynke since `seen`, or nothing to celebrate. */
function renderCelebration(
	i18n: I18n,
	seen: SeenRynke | null,
	now: SeenRynke,
): SafeHtml | null {
	if (!seen) return null;
	const training = Math.max(now.training - seen.training, 0);
	const team = Math.max(now.team - seen.team, 0);
	if (training === 0 && team === 0) return null;
	const whole = (n: number) => i18n.formatNumber(n, { fractionDigits: 0 });
	const text =
		training > 0 && team > 0
			? i18n.t("celebrate.both", {
					training: whole(training),
					team: whole(team),
				})
			: training > 0
				? i18n.t("celebrate.training", { n: whole(training) })
				: i18n.t("celebrate.team", { n: whole(team) });
	// Two coins drop in: one of each kind that rose, or two of the one.
	const coins =
		training > 0 && team > 0
			? [miniCoin("training"), miniCoin("team")]
			: [
					miniCoin(training > 0 ? "training" : "team"),
					miniCoin(training > 0 ? "training" : "team"),
				];
	return html`<aside class="celebrate" role="status">
<span class="celebrate-coins" aria-hidden="true">${coins}</span>
<p>${text}</p>
</aside>
`;
}

/**
 * Whether the rider had qualified at the deadline, once it has passed; null
 * before it and without a kept result (feature 051 FR-007, FR-008).
 */
async function keptResult(
	ctx: Ctx,
	athleteId: string,
): Promise<boolean | null> {
	const { deadline } = countingWindow(ctx.env);
	if (berlinDate(ctx.now()) <= deadline) return null;
	const row = await readKeptResultStatement(
		ctx.env.DB,
		athleteId,
		deadline,
	).first<{ qualified: number }>();
	return row ? row.qualified === 1 : null;
}

export function handleOverview(
	request: Request,
	ctx: Ctx,
	i18n: I18n,
): Promise<Response> {
	return shellPage(
		request,
		ctx,
		i18n,
		"you",
		"/me",
		async ({ rider, example }, own) => {
			const window = countingWindow(ctx.env);
			const inEffect = currentRules(ctx.team.rules);
			const rulesFor = versionsOf(ctx.team.rules);
			// On the rider tour's steps, the example rider instead (feature 020
			// FR-005); it is never marked as seen and never celebrated (FR-007).
			const today = berlinDate(ctx.now());
			const [read, fetchingLine, kept] = example
				? [exampleRiderView(window, today, inEffect), null, null]
				: own;
			// After the deadline the box says how qualifying ended (feature 051).
			const ended = today > window.deadline;
			const built = buildRiderView(
				read,
				read.balance ? rulesFor(read.balance.rulesVersion) : null,
				inEffect,
				{ ...window, rulesFor },
			);
			// A tour day is listed by its stage's name (feature 051 FR-014c); the
			// days are read only for a rider recorded at one.
			const stageNames = read.attendance.some((a) => a.kind === "tour_de_paris")
				? await readTourDayNames(ctx.env.DB, i18n, ctx.env)
				: new Map<number, string>();
			const view: RiderView =
				built.state === "ready" && stageNames.size > 0
					? {
							...built,
							breakdown: {
								...built.breakdown,
								events: built.breakdown.events.map((e) => ({
									...e,
									name: stageNames.get(e.eventId) ?? e.name,
								})),
							},
						}
					: built;
			// The same rule as the Team quote and the organiser groups (016 FR-030).
			const status = riderStatus(
				read.balance,
				inEffect,
				window,
				berlinDate(ctx.now()),
			);
			const ready = view.state === "ready" ? view : null;
			const totals = ready && {
				training: ready.summary.training.value,
				team: ready.summary.team?.value ?? 0,
			};
			// Without Team Rynke the hero shows Training alone (feature 039).
			const teamRynke = hasTeamRynke(ctx.team);
			// Only a GET marks the Rynke as seen, so a HEAD can't eat the celebration.
			const seen = totals && !example ? (read.seen ?? null) : null;
			if (
				totals &&
				!example &&
				request.method === "GET" &&
				(seen?.training !== totals.training || seen?.team !== totals.team)
			) {
				// After the answer, so the page doesn't wait for the write.
				ctx.waitUntil(writeSeen(ctx.env.DB, rider.athleteId, totals));
			}
			// How the Rynke grew over the season (feature 009), under the rules of
			// the balance's version, with the chart library only when it shows.
			const progress = renderProgress(
				i18n,
				buildProgressView(
					read,
					read.balance ? rulesFor(read.balance.rulesVersion) : null,
					window,
					berlinDate(ctx.now()),
				),
				ctx.team,
			);
			// How far the rider's activities are (feature 024 US4).
			const fetching = ready
				? renderFetching(
						i18n,
						fetchingLine,
						readyPollSeconds(ctx.env),
						ctx.env.SEASON_START_DATE,
					)
				: null;
			// One grid holds it all: two columns on wider screens (contracts/pages.md).
			const roleCard = example
				? null
				: await renderRoleCard(request, ctx, i18n, rider);
			const body = html`<div class="overview-grid">
${roleCard}<section class="hero">
${heroCoin()}
<div>
<p class="greeting">${i18n.t("me.greeting", { firstName: rider.firstName })}</p>
${
	totals
		? html`<p class="hero-total">${i18n.tHtml("hero.training", { n: amount(i18n, totals.training) })}</p>
${teamRynke ? html`<p class="hero-total hero-team">${i18n.tHtml("hero.team", { n: amount(i18n, totals.team) })}</p>\n` : null}`
		: null
}</div>${FUN_SPARKLES}
</section>
${example ? renderExampleNote(i18n) : null}${renderReconnect(i18n, rider)}${renderNotice(i18n, view)}${fetching}
${ready ? null : renderWaiting(i18n, ctx.env.SEASON_START_DATE, readyPollSeconds(ctx.env), ctx.team.art.coin)}
${totals ? renderCelebration(i18n, seen, totals) : null}${ready ? renderSummary(i18n, ready.summary, status, { ...window, today }, kept) : null}
${ready?.gauges ? renderGauges(i18n, ready.gauges, ended ? window.deadline : null) : null}
${ready ? renderBreakdown(i18n, ready.breakdown, hasEvents(ctx.team)) : null}
${ready ? progress : null}</div>`;
			return progress && ready ? { body, scripts: CHART_SCRIPTS } : body;
		},
		// The seen Rynke come in the same batch, the line of feature 024 US4
		// alongside (issue #184).
		(athleteId: string) =>
			Promise.all([
				readRiderView(ctx.env.DB, athleteId, 1, { progress: true, seen: true }),
				riderFetchingLine(ctx, i18n, athleteId),
				keptResult(ctx, athleteId),
			]),
	);
}
