import { BADGE_CATALOG_VERSION } from "../badges/catalog";
import { berlinDate, seasonFetchAfter } from "../config";
import type { Ctx } from "../ctx";
import { recordDeadlineResultsStatements } from "../db/deadline-results";
import {
	deleteFailedWorkFirstFailedBefore,
	listFailedWorkFirstFailedSince,
} from "../db/failed-work";
import { listRemovedGuestIds } from "../db/guests";
import {
	deletePreSeasonActivities,
	listPreSeasonRiders,
} from "../db/pre-season";
import { pruneRecheckDays } from "../db/recheck";
import {
	listClubRiderIds,
	listExpiredReconnectRiderIds,
	listRidersBehindFiguresVersion,
	setFiguresVersion,
} from "../db/riders";
import { pruneRoutingCounts } from "../db/routing";
import { listRidersNeedingEvaluation } from "../db/rynke";
import { pruneStravaCalls } from "../db/strava-calls";
import { listTourPlanEventsStatement } from "../db/team-events";
import {
	pruneDismissals,
	pruneUsageAlerts,
	pruneUsageHistory,
} from "../db/usage";
import { exchangeRoutingCounts, sendFullList } from "../routing/report";
import {
	type CountingWindow,
	countingWindow,
	currentRules,
} from "../rynke/rules";
import { teamEventChange } from "../rynke/team-event-change";
import { tourDayPlan, tourOf } from "../rynke/tour";
import { ACTIVITY_FIGURES_VERSION } from "../strava/activity";
import { firstCallDay } from "../strava/calls";
import { settleWithdrawals } from "../strava/withdraw";
import { hasEvents } from "../teams";
import { daysBefore, historyStart, utcDay } from "../usage/allowances";
import { recordUsage } from "../usage/record";
import { parseWorkMessage, sendAll, type WorkMessage } from "./messages";
import { recheckRun } from "./recheck-run";

// Daily cron work (contracts/queue-messages.md, "Scheduled").

const GIVE_UP_AFTER_SECONDS = 7 * 24 * 3600;
const RECONNECT_GRACE_SECONDS = 7 * 24 * 3600;
/** Long enough for the purge's deletion to land first (review L-11). */
const PURGE_EVALUATION_DELAY_SECONDS = 60;
/** The longest the deadline record waits for evaluations, in days. */
const DEADLINE_WAIT_DAYS = GIVE_UP_AFTER_SECONDS / (24 * 3600);

/**
 * The hourly cron in `wrangler.jsonc`: usage (feature 025 research R2), the
 * gateway routing's counts (feature 046 research R9), then the ride edit
 * re-check's run (feature 036).
 */
export const USAGE_CRON = "58 * * * *";

/** One `check-membership` per connected rider; never a guest (FR-004a, 041 FR-006). */
export async function fanOutMembershipChecks(ctx: Ctx): Promise<void> {
	const ids = await listClubRiderIds(ctx.env.DB);
	await sendAll(
		ctx,
		ids.map((athleteId) => ({ kind: "check-membership", athleteId })),
	);
}

/** Deletes riders still `needs_reconnect` after 7 days (FR-020). */
export async function expireReconnectRiders(ctx: Ctx): Promise<void> {
	const ids = await listExpiredReconnectRiderIds(
		ctx.env.DB,
		ctx.now() - RECONNECT_GRACE_SECONDS,
	);
	await sendAll(
		ctx,
		ids.map((athleteId) => ({
			kind: "delete-rider",
			athleteId,
			reason: "reconnect-expired",
			revoke: true,
		})),
	);
}

/**
 * Deletes guests the maintainer took off the list. Their grant is withdrawn
 * only if no other team holds them, which their home team normally does
 * (feature 041 FR-004, FR-009, R14).
 */
export async function sweepRemovedGuests(ctx: Ctx): Promise<void> {
	const ids = await listRemovedGuestIds(ctx.env.DB);
	await sendAll(
		ctx,
		ids.map((athleteId) => ({
			kind: "delete-rider",
			athleteId,
			reason: "guest-removed",
			revoke: true,
		})),
	);
}

/**
 * Gives up failures first seen more than 7 days ago and re-enqueues the rest
 * (R7, FR-019). Re-enqueued rows stay until their message succeeds.
 */
export async function requeueFailedWork(ctx: Ctx): Promise<void> {
	const cutoff = ctx.now() - GIVE_UP_AFTER_SECONDS;
	const givenUp = await deleteFailedWorkFirstFailedBefore(ctx.env.DB, cutoff);
	for (const row of givenUp) {
		// The message holds identifiers only, so it is safe to log.
		console.error(
			`Giving up failed work after 7 days (${row.failures} failures, last: ${row.lastError}): ${row.message}`,
		);
	}

	const retry: WorkMessage[] = [];
	for (const row of await listFailedWorkFirstFailedSince(ctx.env.DB, cutoff)) {
		const message = parseWorkMessage(safeParse(row.message));
		if (message) retry.push(message);
		else console.error(`Unreadable failed_work row ${row.id}; leaving it`);
	}
	await sendAll(ctx, retry);
}

/**
 * Re-reads, once, every connected rider whose activities were stored before
 * FR-013 gained a figure (R20). Sends before marking: if marking fails, the
 * next run sends again, which is harmless.
 */
export async function fanOutFiguresReread(ctx: Ctx): Promise<void> {
	const ids = await listRidersBehindFiguresVersion(
		ctx.env.DB,
		ACTIVITY_FIGURES_VERSION,
	);
	const after = seasonFetchAfter(ctx.env);
	for (const athleteId of ids) {
		await ctx.queue.send({ kind: "reread-page", athleteId, page: 1, after });
		await setFiguresVersion(ctx.env.DB, athleteId, ACTIVITY_FIGURES_VERSION);
	}
}

/**
 * Deletes every stored ride, run and swim whose local date is before the
 * season start date: what was stored before nothing older could be, or by
 * Berlin's midnight rather than the local date (review L-16), and the last
 * season's after the season start moves on. Such a ride never counted, so the
 * balance stays as it was; the rider's summaries follow in an `evaluate-rider`
 * each. On the day the season start moves on, that is every rider, more than
 * one invocation's CPU allows, so they run in the queue (review L-11).
 *
 * The evaluations are sent first, a minute late: should sending fail, nothing
 * is deleted and the next day tries again; should the deletion fail, they find
 * nothing changed.
 */
export async function purgePreSeasonActivities(ctx: Ctx): Promise<void> {
	const db = ctx.env.DB;
	const start = ctx.env.SEASON_START_DATE;
	const riders = await listPreSeasonRiders(db, start);
	if (riders.length === 0) return;
	await sendAll(
		ctx,
		riders.map((athleteId) => ({ kind: "evaluate-rider", athleteId })),
		{ delaySeconds: PURGE_EVALUATION_DELAY_SECONDS },
	);
	await deletePreSeasonActivities(db, start);
}

/**
 * Once the qualification deadline has passed, keeps each listed rider's result
 * as it stands, for the organisers (review L-12): the first run after the
 * deadline that finds every rider evaluated takes it, a later one changes
 * nothing. Results of another deadline, last season's, are deleted. They go
 * with the rider.
 */
export async function recordDeadlineResults(ctx: Ctx): Promise<void> {
	const window = countingWindow(ctx.env);
	const today = berlinDate(ctx.now());
	const ready =
		today > window.deadline && !(await awaitingEvaluation(ctx, window, today));
	await ctx.env.DB.batch(
		recordDeadlineResultsStatements(ctx.env.DB, window.deadline, ready),
	);
}

/**
 * The tour's days: one Tour de Paris event per tour date, made here, so no one
 * has to (feature 051 FR-023). A day nobody is recorded at that is no longer
 * one is removed, each logged; anything with records stays. A second run
 * changes nothing.
 */
export async function syncTourDays(ctx: Ctx): Promise<void> {
	const tour = tourOf(ctx.env);
	if (tour === null && !hasEvents(ctx.team)) return;
	const window = countingWindow(ctx.env);
	const { results } = await listTourPlanEventsStatement(
		ctx.env.DB,
		window.seasonStart,
	).all<{ event_id: number; event_date: string; recorded: number }>();
	const plan = tourDayPlan(
		tour,
		results.map((e) => ({ ...e, recorded: e.recorded === 1 })),
		window,
	);
	for (const date of plan.create) {
		await teamEventChange(ctx, { kind: "create-tour-day", date });
	}
	for (const eventId of plan.delete) {
		const gone = results.find((e) => e.event_id === eventId);
		console.log(
			`Removing tour day ${eventId} (${gone?.event_date ?? "?"}): not a day of the tour, nothing recorded`,
		);
		await teamEventChange(ctx, { kind: "delete-tour-day", eventId });
	}
}

/**
 * Whether the deadline record should wait for the evaluations this run has
 * just queued: a stored result may still be stale. It waits at most a week, as
 * long as failed work is retried, so an evaluation that keeps failing can't
 * hold it back for good.
 */
async function awaitingEvaluation(
	ctx: Ctx,
	window: CountingWindow,
	today: string,
): Promise<boolean> {
	if (daysBefore(today, DEADLINE_WAIT_DAYS) > window.deadline) return false;
	const ids = await listRidersNeedingEvaluation(
		ctx.env.DB,
		currentRules(ctx.team.rules).version,
		window,
		BADGE_CATALOG_VERSION,
	);
	return ids.length > 0;
}

/**
 * One `evaluate-rider` per connected rider whose stored Rynke are missing or
 * stale: after the first deploy, a rules-version bump, a lost message, or
 * attendance entered by hand that the balance doesn't reflect yet (feature 003
 * research R14, R22), or a new badge catalog (feature 013 research R18).
 */
export async function fanOutEvaluations(ctx: Ctx): Promise<void> {
	const ids = await listRidersNeedingEvaluation(
		ctx.env.DB,
		currentRules(ctx.team.rules).version,
		countingWindow(ctx.env),
		BADGE_CATALOG_VERSION,
	);
	await sendAll(
		ctx,
		ids.map((athleteId) => ({ kind: "evaluate-rider", athleteId })),
	);
}

/**
 * Usage days past 13 months, and alert rows past 2 days (025 data-model.md);
 * the re-check's days with the usage history (feature 036); the Strava call
 * counts past 30 days (feature 047 FR-017); dismissed day warnings once their
 * day has left the list (feature 050 FR-009).
 */
export async function pruneUsage(ctx: Ctx): Promise<void> {
	const today = utcDay(ctx.now());
	await pruneUsageHistory(ctx.env.DB, historyStart(today));
	await pruneRecheckDays(ctx.env.DB, historyStart(today));
	await pruneUsageAlerts(ctx.env.DB, daysBefore(today, 2));
	await pruneStravaCalls(ctx.env.DB, firstCallDay(today));
	// Gateway routing's counts keep 30 days (feature 046 FR-026).
	await pruneRoutingCounts(ctx.env.DB, today);
	await pruneDismissals(ctx.env.DB, daysBefore(today, 1));
}

function safeParse(json: string): unknown {
	try {
		return JSON.parse(json);
	} catch {
		return null;
	}
}

/**
 * Independent steps, in contract order: one failing (D1, Queues) must not skip
 * the others, but the run still fails so it shows up in logs.
 */
async function runSteps(
	ctx: Ctx,
	steps: readonly ((ctx: Ctx) => Promise<unknown>)[],
): Promise<void> {
	let failure: unknown;
	let failed = false;
	for (const step of steps) {
		try {
			await step(ctx);
		} catch (err) {
			if (!failed) failure = err;
			failed = true;
		}
	}
	if (failed) throw failure;
}

export async function handleScheduled(
	controller: ScheduledController,
	ctx: Ctx,
): Promise<void> {
	if (controller.cron === USAGE_CRON) {
		// The ride edit re-check's hourly run after the usage (feature 036
		// contracts/hourly-run.md).
		await runSteps(ctx, [recordUsage, exchangeRoutingCounts, recheckRun]);
		return;
	}
	await runSteps(ctx, [
		fanOutMembershipChecks,
		expireReconnectRiders,
		sweepRemovedGuests,
		// Everyone held now, so the gateway's copy matches within a day
		// (feature 046 FR-006).
		sendFullList,
		// Giving access back is leaving (feature 047 research R2).
		(ctx) => settleWithdrawals({ ...ctx, stravaAction: "leave" }),
		requeueFailedWork,
		fanOutFiguresReread,
		purgePreSeasonActivities,
		fanOutEvaluations,
		recordDeadlineResults,
		syncTourDays,
		pruneUsage,
	]);
}
