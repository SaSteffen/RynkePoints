import { badges } from "../config";
import type { Ctx } from "../ctx";
import { createI18n, type I18n } from "../i18n/i18n";
import { resolveLocale } from "../i18n/resolve";
import { hasEvents } from "../teams";
import { handleRemoveConfirm, handleRemoveRider } from "./admin/remove";
import { handleAdminRiders } from "./admin/riders";
import { handleOldRolesAddress, handleSetRole } from "./admin/roles";
import {
	handleAdminAlerts,
	handleAdminDismiss,
	handleAdminRefresh,
	handleAdminUsage,
} from "./admin/usage";
import { handleUsageExport } from "./admin/usage-export";
import { handleCallback, handleConnectForm, handleReconnect } from "./auth";
import { handleCatchUp } from "./catch-up";
import { handleChangelog } from "./changelog";
import { handleConsent } from "./consent-gate";
import { notFound } from "./errors";
import { handleFetching } from "./fetching";
import { handleHeld, handleLetGo } from "./held";
import { handleLanding } from "./landing";
import { handleLang } from "./lang";
import {
	handleDisconnect,
	handleDisconnectPage,
	handleLogout,
	handleLogoutEverywhere,
} from "./me";
import { handleNotice } from "./notice";
import { handleNotifications } from "./notifications";
import { handleSaveAttendance } from "./organiser/attendance";
import {
	handleAddCorrection,
	handleOrganiserRider,
	handleRemoveCorrection,
} from "./organiser/corrections";
import {
	handleCreateEvent,
	handleDeleteEvent,
	handleOrganiserEvent,
	handleOrganiserEvents,
	handleSelfAttendance,
	handleSetStage,
	handleUpdateEvent,
} from "./organiser/events";
import { handleOrganiserOverview } from "./organiser/overview";
import { handleDecideRequests, handleUndoRequests } from "./organiser/requests";
import { handlePrivacy } from "./privacy";
import {
	handleManifest,
	handleNotificationText,
	handleOffline,
	handleRiderNotificationText,
	MANIFEST_PATH,
} from "./pwa";
import { handleReady } from "./ready";
import { redirect } from "./redirect";
import { handleRoleCard } from "./role-card";
import { handleRunDaily } from "./run-daily";
import { handleBadges } from "./sections/badges";
import { handleEvents, handleReport, handleWithdraw } from "./sections/events";
import { handleOverview } from "./sections/overview";
import { handleMoreRides, handleRides } from "./sections/rides";
import { handleSettings } from "./sections/settings";
import { handleTeam } from "./sections/team";
import { renewSession } from "./session";
import { handleStylesheet, isStylesheet } from "./stylesheet";
import { handleSwitchTeam } from "./switch-team";
import { handleTour } from "./tour";
import { handleWebhook } from "./webhook";

// A small path switch (research R13). `/health` and the Strava webhook answer
// in plain English; every other route is rider-facing and gets an I18n for the
// language resolved once per request. A GET or HEAD page renews the session
// (010 research R10), except the two texts the service worker caches, which
// must be the same for everyone. The signed-in app is five sections, each its
// own address: `/team`, `/me`, `/me/rides`, `/me/badges` and `/me/settings`
// (011 FR-001).
// Organisers manage the team under `/organiser` (feature 014), their Orga tab
// (feature 016). Administrators watch the allowances under `/admin` (feature 025).

const WEBHOOK_PREFIX = "/strava/webhook/";
/** The gateway asks whether this team holds a person (feature 041 R14). */
const HELD_PREFIX = "/strava/held/";
const LET_GO_PREFIX = "/strava/let-go/";

/**
 * `/organiser/events/{id}`, its `/delete`, `/attendance`, `/self` and `/stage`;
 * `id` is a stored event's.
 */
const ORGANISER_EVENT =
	/^\/organiser\/events\/(\d{1,15})(?:\/(delete|attendance|self|stage))?$/;

/** A rider's report at an event and its withdrawal (feature 019). */
const EVENT_REPORT = /^\/events\/(\d{1,15})\/report(\/delete)?$/;

/** `/organiser/riders/{athleteId}` and its `/corrections`. */
const ORGANISER_RIDER =
	/^\/organiser\/riders\/([1-9]\d{0,18})(\/corrections)?$/;

/** `/organiser/corrections/{id}/delete`. */
const ORGANISER_CORRECTION = /^\/organiser\/corrections\/(\d{1,15})\/delete$/;

/** `/admin/riders/{athleteId}/remove` (feature 025). */
const ADMIN_REMOVE = /^\/admin\/riders\/([1-9]\d{0,18})\/remove$/;

/**
 * What belongs to events: the riders' Events page and reports, the organisers'
 * events and requests. A team without events has none of them (feature 039).
 */
const EVENT_PATHS = ["/events", "/organiser/events", "/organiser/requests"];

function isEventPath(path: string): boolean {
	return EVENT_PATHS.some(
		(prefix) => path === prefix || path.startsWith(`${prefix}/`),
	);
}

export async function route(request: Request, ctx: Ctx): Promise<Response> {
	const url = new URL(request.url);
	const path = url.pathname;
	const method = request.method;

	if (path === "/health") return new Response("ok");
	// The same for everyone: no language, no session (issue #183).
	if ((method === "GET" || method === "HEAD") && isStylesheet(path)) {
		return handleStylesheet(path);
	}
	if ((method === "GET" || method === "HEAD") && path === MANIFEST_PATH) {
		return handleManifest(ctx);
	}
	if (path.startsWith(WEBHOOK_PREFIX)) {
		return handleWebhook(request, path.slice(WEBHOOK_PREFIX.length), ctx);
	}
	if (path.startsWith(HELD_PREFIX)) {
		return handleHeld(request, path.slice(HELD_PREFIX.length), ctx);
	}
	if (path.startsWith(LET_GO_PREFIX)) {
		return handleLetGo(request, path.slice(LET_GO_PREFIX.length), ctx);
	}

	// `?lang=` shows this one page in that language without picking it, for
	// the reference note's link (feature 026 contracts/locales.md).
	const once = url.searchParams.get("lang");
	const i18n = createI18n(
		once !== null && Object.hasOwn(ctx.catalogs, once)
			? once
			: resolveLocale(request, ctx.catalogs, ctx.team),
		ctx.catalogs,
	);

	// A team without events has no events pages, and Orga opens on the riders
	// (feature 039 contracts/team-surfaces.md).
	if (!hasEvents(ctx.team)) {
		if (isEventPath(path)) return notFound(ctx, i18n, path);
		if (path === "/organiser" && (method === "GET" || method === "HEAD")) {
			return redirect("/organiser/riders", 302);
		}
	}

	if (path === "/admin/run-daily") {
		return handleRunDaily(request, ctx, i18n, path);
	}
	if (path === "/admin/catch-up") {
		return handleCatchUp(request, ctx, i18n, path);
	}
	if (path === "/admin/usage/export") {
		return handleUsageExport(request, ctx, i18n, path);
	}

	if (method === "GET" || method === "HEAD") {
		// The ride list's old address, before any session read (011 FR-006, R2).
		if (path === "/me" && url.searchParams.has("page")) {
			return redirect(`/me/rides${url.search}`, 301);
		}
		if (path === "/offline") return handleOffline(request, ctx);
		if (path === "/notification-text") {
			return handleNotificationText(request, ctx);
		}
		if (path === "/me/notification-text") {
			return handleRiderNotificationText(request, ctx);
		}
		if (path === "/me/ready") return handleReady(request, ctx);
		if (path === "/me/fetching") return handleFetching(request, ctx);
		const response = await page(request, path, ctx, i18n);
		if (response) return renewSession(request, response, ctx);
	}
	if (method === "POST") {
		switch (path) {
			case "/connect":
				return handleConnectForm(request, ctx, i18n);
			case "/lang":
				return handleLang(request, ctx, i18n);
			case "/me/consent":
				return handleConsent(request, ctx, i18n);
			case "/me/disconnect":
				return handleDisconnect(request, ctx, i18n);
			case "/me/notifications":
				return handleNotifications(request, ctx);
			case "/me/tour":
				return handleTour(request, ctx, i18n);
			case "/me/role-card":
				return handleRoleCard(request, ctx, i18n);
			case "/logout":
				return handleLogout(request, ctx, i18n);
			case "/logout/everywhere":
				return handleLogoutEverywhere(request, ctx, i18n);
			case "/admin/alerts":
				return handleAdminAlerts(request, ctx, i18n);
			case "/admin/dismiss":
				return handleAdminDismiss(request, ctx, i18n);
			case "/admin/refresh":
				return handleAdminRefresh(request, ctx, i18n);
			case "/admin/roles":
				return handleSetRole(request, ctx, i18n);
			case "/organiser/events":
				return handleCreateEvent(request, ctx, i18n);
			case "/organiser/requests":
				return handleDecideRequests(request, ctx, i18n);
			case "/organiser/requests/undo":
				return handleUndoRequests(request, ctx, i18n);
		}
		const removal = path.match(ADMIN_REMOVE);
		if (removal) {
			return handleRemoveRider(request, ctx, i18n, removal[1] as string);
		}
		const event = path.match(ORGANISER_EVENT);
		if (event) {
			const eventId = Number(event[1]);
			switch (event[2]) {
				case "delete":
					return handleDeleteEvent(request, ctx, i18n, eventId);
				case "attendance":
					return handleSaveAttendance(request, ctx, i18n, eventId);
				case "self":
					return handleSelfAttendance(request, ctx, i18n, eventId);
				case "stage":
					return handleSetStage(request, ctx, i18n, eventId);
				default:
					return handleUpdateEvent(request, ctx, i18n, eventId);
			}
		}
		const report = path.match(EVENT_REPORT);
		if (report) {
			const eventId = Number(report[1]);
			return report[2]
				? handleWithdraw(request, ctx, i18n, eventId)
				: handleReport(request, ctx, i18n, eventId);
		}
		const rider = path.match(ORGANISER_RIDER);
		if (rider?.[2]) {
			return handleAddCorrection(request, ctx, i18n, rider[1] as string);
		}
		const correction = path.match(ORGANISER_CORRECTION);
		if (correction) {
			return handleRemoveCorrection(request, ctx, i18n, Number(correction[1]));
		}
	}
	return notFound(ctx, i18n, path);
}

async function page(
	request: Request,
	path: string,
	ctx: Ctx,
	i18n: I18n,
): Promise<Response | null> {
	switch (path) {
		case "/":
			return handleLanding(request, ctx, i18n);
		case "/privacy":
			return handlePrivacy(ctx, i18n);
		case "/switch-team":
			return handleSwitchTeam(ctx, i18n);
		case "/changelog":
			return handleChangelog(ctx, i18n);
		case "/connect":
			return handleReconnect(request, ctx);
		case "/auth/callback":
			return handleCallback(request, ctx);
		case "/me":
			return handleOverview(request, ctx, i18n);
		case "/me/rides":
			return handleRides(request, ctx, i18n);
		case "/me/rides/more":
			return handleMoreRides(request, ctx, i18n);
		case "/me/badges":
			return badges(ctx.env)
				? handleBadges(request, ctx, i18n)
				: notFound(ctx, i18n, path);
		case "/team":
			return handleTeam(request, ctx, i18n);
		case "/events":
			return handleEvents(request, ctx, i18n);
		case "/me/settings":
			return handleSettings(request, ctx, i18n);
		case "/me/disconnect":
			return handleDisconnectPage(request, ctx, i18n);
		case "/organiser":
			return handleOrganiserEvents(request, ctx, i18n);
		case "/organiser/riders":
			return handleOrganiserOverview(request, ctx, i18n);
		case "/admin":
			return handleAdminUsage(request, ctx, i18n);
		case "/admin/history":
			// The history moved onto `/admin`; old bookmarks still arrive.
			return redirect("/admin", 301);
		case "/admin/riders":
			return handleAdminRiders(request, ctx, i18n);
		case "/admin/roles":
			// Rollen merged into `/admin/riders` (feature 045 research R1).
			return handleOldRolesAddress(request);
	}
	const removal = path.match(ADMIN_REMOVE);
	if (removal) {
		return handleRemoveConfirm(request, ctx, i18n, removal[1] as string);
	}
	const event = path.match(ORGANISER_EVENT);
	if (event && !event[2]) {
		return handleOrganiserEvent(request, ctx, i18n, Number(event[1]));
	}
	const rider = path.match(ORGANISER_RIDER);
	if (rider && !rider[2]) {
		return handleOrganiserRider(request, ctx, i18n, rider[1] as string);
	}
	if (path.startsWith("/notice/")) {
		return handleNotice(path.slice("/notice/".length), ctx, i18n);
	}
	return null;
}
