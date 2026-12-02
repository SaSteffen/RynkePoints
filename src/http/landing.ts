import { clubId } from "../config";
import { currentVersion } from "../consent";
import type { Ctx } from "../ctx";
import type { I18n } from "../i18n/i18n";
import { coinPair } from "./coin";
import { agreeBox, connectButton, consentSummary } from "./consent-form";
import { html, htmlResponse, layout, pageLook, type SafeHtml } from "./html";
import { OPENS_ELSEWHERE } from "./icons";
import { homeOf, redirect } from "./redirect";
import { readSessionCookie } from "./session";

// The public start page: what RynkePoints reads and why, who can join, how to
// leave, who sees what, and the consent form with the Connect with Strava
// button (FR-001, FR-002, FR-022a; feature 004 FR-010, FR-011; research R21),
// under both sides of the team's coin (feature 012 FR-003). A dialog leads
// there one screen at a time: join the team club, agree, then what happens on
// Strava's page right above the button, for riders who have never connected an
// app to Strava. The page script turns the screens; every screen is in the
// form, so ticking the box on the second one sends it with the button. Links
// back here from a notice or the English text open on the consent step
// (`CONSENT_STEP`), since the club is done by then.

/** The fragment that opens the dialog on its consent step. */
export const CONSENT_STEP = "#agree";

/** The screens of the dialog. */
const SCREENS = 3;

/**
 * One screen: where it is, its heading, its content, then Back and Next. Next
 * may say something plainer than "Next", such as "I'm in the club".
 */
function screen(
	i18n: I18n,
	n: number,
	heading: string,
	body: SafeHtml,
	nextLabel = i18n.t("landing.wizard.next"),
): SafeHtml {
	const back =
		n > 1
			? html`<button type="button" class="button-text" data-wizard-back>${i18n.t("landing.wizard.back")}</button>`
			: null;
	const next =
		n < SCREENS
			? html`<button type="button" class="button" data-wizard-next>${nextLabel}</button>`
			: null;
	return html`<section class="wizard-step" data-wizard-step${n > 1 ? html` hidden` : null}>
<p class="wizard-progress">${i18n.t("landing.wizard.progress", { step: n, total: SCREENS })}</p>
<h2 tabindex="-1">${heading}</h2>
${body}
<div class="wizard-nav">${back}${next}</div>
</section>`;
}

/**
 * The words between two `*` in bold, so a rider who only skims still gets what
 * to do.
 */
function emphasis(text: string): SafeHtml {
	return html`${text.split("*").map((part, i) => (i % 2 === 1 ? html`<strong>${part}</strong>` : part))}`;
}

/**
 * What happens on Strava's page. The button stays out of sight until the rider
 * taps OK here: a stop before Strava, for those who skipped the rest.
 */
function stravaNotice(i18n: I18n): SafeHtml {
	const points = [
		"landing.strava.signIn",
		"landing.strava.noApp",
		"landing.strava.authorize",
		"landing.strava.back",
	] as const;
	return html`<div class="strava-notice">
<h3>${i18n.t("landing.strava.heading")}</h3>
<ol>${points.map((id) => html`<li>${emphasis(i18n.t(id))}</li>`)}</ol>
<button type="button" class="button" data-wizard-ok>${i18n.t("landing.strava.ok")}</button>
</div>`;
}

export async function handleLanding(
	request: Request,
	ctx: Ctx,
	i18n: I18n,
): Promise<Response> {
	const session = await readSessionCookie(request, ctx.env, ctx.now());
	// A session for a deleted rider, or one ended, counts as signed out
	// (research R9, issue #314).
	const to = session === null ? null : await homeOf(ctx, session);
	if (to !== null) return redirect(to, 302);

	const title = i18n.t("landing.title");
	const clubLink = html`<a class="club-link" href="https://www.strava.com/clubs/${clubId(ctx.env)}" target="_blank" rel="noopener">${i18n.t("landing.club.button")}${OPENS_ELSEWHERE}</a>`;
	return htmlResponse(
		i18n,
		layout(i18n, {
			look: pageLook(ctx),
			title,
			path: "/",
			body: html`<div class="landing-hero">
${coinPair(ctx.team.art.coin)}
<h1>${i18n.t("app.name")}</h1>
<p class="team-name">${ctx.team.name}</p>
</div>
<p>${i18n.t("landing.intro")}</p>
<form class="wizard card" method="post" action="/connect">
${screen(
	i18n,
	1,
	i18n.t("landing.club.heading"),
	html`<p>${emphasis(i18n.t("landing.club.text"))}</p>
${clubLink}`,
	i18n.t("landing.club.next"),
)}
${screen(
	i18n,
	2,
	i18n.t("consent.heading"),
	html`${consentSummary(i18n, "/", ctx.team, CONSENT_STEP)}<p>${i18n.t("landing.step.agree.text")}</p>
${agreeBox(i18n, currentVersion(ctx.consentVersions).version, "consent-tick")}
<p class="wizard-hint" data-wizard-hint>${i18n.t("landing.wizard.tickFirst")}</p>`,
)}
${screen(
	i18n,
	3,
	i18n.t("landing.step.connect.heading"),
	html`${stravaNotice(i18n)}
${connectButton(i18n, true)}`,
)}
</form>`,
		}),
	);
}
