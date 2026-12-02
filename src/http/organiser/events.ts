import { berlinDate } from "../../config";
import type { Ctx } from "../../ctx";
import {
	type ListedRiderRow,
	listListedRidersStatement,
} from "../../db/organiser";
import {
	countIntentsStatement,
	type IntentCountRow,
	listAttendedEventsStatement,
	listOpenRequestsStatement,
	type OpenRequestRow,
} from "../../db/participation";
import {
	listTeamEventsStatement,
	readTeamEventStatement,
	type TeamEventListRow,
	type TeamEventRecordRow,
	tourDaysStatement,
} from "../../db/team-events";
import type { I18n } from "../../i18n/i18n";
import { hasTakenPlace } from "../../rynke/participation";
import {
	countingWindow,
	currentRules,
	eventInWindow,
	isCalendarDate,
} from "../../rynke/rules";
import {
	TeamEventRefused,
	teamEventChange,
} from "../../rynke/team-event-change";
import {
	type EventKind,
	isEventKind,
	TEAM_EVENT_KINDS,
} from "../../rynke/team-events";
import {
	type Stage,
	stagesOf,
	type TourDayRow,
	tourOf,
} from "../../rynke/tour";
import { forbidden, notFound } from "../errors";
import { html, type SafeHtml } from "../html";
import { CHECK, PLUS } from "../icons";
import { redirect } from "../redirect";
import { renderExampleNote } from "../rider-sections";
import {
	EXAMPLE_PAST_EVENT_ID,
	EXAMPLE_UPCOMING_EVENT_ID,
	exampleTeam,
} from "../tour-example";
import { withStageNames } from "../tour-names";
import type { TourTarget } from "../tour-targets";
import {
	changeRecord,
	noticeFromQuery,
	organiserPage,
	organiserSwitch,
	redirectWith,
	requireOrganiserPost,
} from "./access";
import {
	attendanceNotice,
	attendanceSection,
	isFutureEvent,
	readAttendance,
} from "./attendance";
import { decisionNotice, openRequestsBlock } from "./requests";

// The organiser's team events (feature 014 Story 1, contracts/http-routes.md):
// the season's list with a new-event form at `/organiser`, and each event's
// edit form, attendance checklist and delete confirmation at
// `/organiser/events/{id}`. Every change
// goes through `teamEventChange`, so the riders' Rynke follow (FR-011–FR-013).
// The season check is this layer's (research R5); 003 checks the rest.

const LIST = "/organiser";

const eventPath = (id: number) => `/organiser/events/${id}`;

/** The form's fields, `name` trimmed and empty meaning none. */
async function eventForm(request: Request) {
	const form = await request.formData();
	const field = (key: string) => {
		const value = form.get(key);
		return typeof value === "string" ? value : "";
	};
	const name = field("name").trim();
	return {
		kind: field("kind") as EventKind,
		date: field("date"),
		name: name === "" ? null : name,
	};
}

/**
 * The refusal of a valid `date` outside the qualification window (R5), `null`
 * inside it. An unknown kind is 003's to refuse, and so is a tour day, which
 * only the app makes (feature 051 FR-023).
 */
function outsideRefusal(
	ctx: Ctx,
	kind: string,
	date: string,
): "outside_window" | null {
	if (!isCalendarDate(date) || !isEventKind(kind) || kind === "tour_de_paris") {
		return null;
	}
	return eventInWindow(kind, date, countingWindow(ctx.env))
		? null
		: "outside_window";
}

/**
 * The kind, date and name fields, filled with `event`. The Tour de Paris is
 * no kind to pick: the app makes the tour's days, and `tour` says so when the
 * team has one (feature 051 FR-023).
 */
function eventFields(
	i18n: I18n,
	event: { kind: EventKind; event_date: string; name: string | null },
	tour: boolean,
): SafeHtml {
	const options = TEAM_EVENT_KINDS.map(
		(kind) =>
			html`<option value="${kind}"${kind === event.kind ? html` selected` : ""}>${i18n.t(`rynke.source.${kind}`)}</option>`,
	);
	const hint = tour
		? html`<span class="field-hint">${i18n.t("organiser.kind.tourDays")}</span>`
		: null;
	return html`<label>${i18n.t("organiser.field.kind")}<select name="kind" required>${options}</select>${hint}</label>
<label>${i18n.t("organiser.field.date")}<input type="date" name="date" value="${event.event_date}" required></label>
<label>${i18n.t("organiser.field.name")}<input type="text" name="name" value="${event.name ?? ""}" maxlength="100"></label>`;
}

/** What feature 019 adds to an event in the list. */
interface ListExtras {
	past: boolean;
	/** Open requests at a past event. */
	open: number;
	/** Intents at an event still to come. */
	intents: number;
	/** Whether the viewing organiser attended. */
	you: boolean;
}

function listItem(
	i18n: I18n,
	event: TeamEventListRow,
	extras: ListExtras,
	target: TourTarget | null,
): SafeHtml {
	const count = { count: String(event.attendees) };
	const people = extras.past
		? html`<span>${i18n.t(extras.you ? "organiser.events.attendees.you" : "organiser.events.attendees", count)}</span>`
		: null;
	const open =
		extras.open > 0
			? html`<span class="chip chip-alert">${i18n.t("organiser.events.open", { count: String(extras.open) })}</span>`
			: null;
	const intents =
		extras.intents > 0
			? html`<span class="chip chip-team">${i18n.t("organiser.events.intents", { count: String(extras.intents) })}</span>`
			: null;
	const chips =
		open || intents
			? html`<span class="event-chips">${open}${intents}</span>`
			: null;
	// "Ich war auch dabei" on past events, or the tick once the organiser is
	// recorded: the riders' round button and mark (FR-036, amendment
	// 2026-11-12). Upcoming events have neither.
	const caption = (key: "events.caption.open" | "events.caption.attended") =>
		html`<span class="event-caption" aria-hidden="true">${i18n.t(key)}</span>`;
	const self = !extras.past
		? null
		: extras.you
			? html`<p class="event-toggle event-attended"><span class="event-mark">${CHECK}</span><span class="visually-hidden">${i18n.t("events.attended")}</span>${caption("events.caption.attended")}</p>`
			: html`<form method="post" action="${eventPath(event.event_id)}/self" class="event-toggle" data-swap><button class="event-button event-report" aria-label="${i18n.t("organiser.events.self")}"><span class="event-now">${PLUS}</span><span class="event-next">${CHECK}</span></button>${caption("events.caption.open")}</form>`;
	return html`<li class="organiser-event" id="${target ?? `event-${event.event_id}`}"><a href="${eventPath(event.event_id)}">
<span class="organiser-event-title">${i18n.formatDate(`${event.event_date}T00:00:00Z`)} · ${i18n.t(`rynke.source.${event.kind}`)}</span>
${event.name === null ? "" : html`<span class="organiser-event-name">${event.name}</span>`}
${people}${chips}</a>
${self}${changeRecord(i18n, event.changed_by_name, event.changed_at)}</li>`;
}

/** What the events page reads (feature 019 adds requests, intents, `you`). */
interface EventsRead {
	events: readonly TeamEventListRow[];
	requests: readonly OpenRequestRow[];
	intents: ReadonlyMap<number, number>;
	/** The events the viewing organiser attended. */
	attended: ReadonlySet<number>;
	listed: readonly ListedRiderRow[];
}

async function readEvents(
	ctx: Ctx,
	organiser: string,
	day: string,
): Promise<EventsRead> {
	const db = ctx.env.DB;
	const window = countingWindow(ctx.env);
	const [eventRows, requestRows, intentRows, attendedRows, listedRows] =
		await db.batch([
			listTeamEventsStatement(db, ctx.env.SEASON_START_DATE),
			listOpenRequestsStatement(db, day, window),
			countIntentsStatement(db, day, window),
			listAttendedEventsStatement(db, organiser),
			listListedRidersStatement(db),
		]);
	return {
		events: (eventRows?.results ?? []) as TeamEventListRow[],
		requests: (requestRows?.results ?? []) as OpenRequestRow[],
		intents: new Map(
			((intentRows?.results ?? []) as IntentCountRow[]).map((r) => [
				r.event_id,
				r.intents,
			]),
		),
		attended: new Set(
			((attendedRows?.results ?? []) as { event_id: number }[]).map(
				(r) => r.event_id,
			),
		),
		listed: (listedRows?.results ?? []) as ListedRiderRow[],
	};
}

/**
 * Where the organiser tour's steps point on its example (feature 020 FR-013):
 * the upcoming event and the past one.
 */
const EXAMPLE_TARGETS: ReadonlyMap<number, TourTarget> = new Map([
	[EXAMPLE_UPCOMING_EVENT_ID, "tour-later-event"],
	[EXAMPLE_PAST_EVENT_ID, "tour-past-event"],
]);

/** `GET /organiser`: the season's events, newest first, and a new one. */
export function handleOrganiserEvents(
	request: Request,
	ctx: Ctx,
	i18n: I18n,
): Promise<Response> {
	return organiserPage(request, ctx, i18n, LIST, async ({ rider, example }) => {
		const day = berlinDate(ctx.now());
		// On the organiser tour's steps, the example team's requests and events,
		// which can't be used, around the real new-event form (feature 020
		// FR-013, FR-014).
		const read: EventsRead = example
			? exampleTeam(countingWindow(ctx.env), day, currentRules(ctx.team.rules))
			: await readEvents(ctx, rider.athleteId, day);
		const { requests, intents, attended, listed } = read;
		const events = withStageNames(i18n, ctx.env, read.events);
		const inert = example ? html` inert` : null;
		const item = (e: TeamEventListRow) =>
			listItem(
				i18n,
				e,
				{
					past: hasTakenPlace(e.event_date, day),
					open: requests.filter((r) => r.event_id === e.event_id).length,
					intents: intents.get(e.event_id) ?? 0,
					you: attended.has(e.event_id),
				},
				example ? (EXAMPLE_TARGETS.get(e.event_id) ?? null) : null,
			);
		const upcoming = events
			.filter((e) => !hasTakenPlace(e.event_date, day))
			.reverse();
		const past = events.filter((e) => hasTakenPlace(e.event_date, day));
		const group = (heading: SafeHtml, list: readonly TeamEventListRow[]) =>
			list.length === 0
				? null
				: html`${heading}<ul class="organiser-events"${inert}>${list.map(item)}</ul>`;
		const list =
			events.length === 0
				? html`<p>${i18n.t("organiser.events.none")}</p>`
				: html`${group(html`<h3>${i18n.t("organiser.events.upcoming")}</h3>`, upcoming)}${group(html`<h3>${i18n.t("organiser.events.past")}</h3>`, past)}`;
		const today = {
			kind: TEAM_EVENT_KINDS[0],
			event_date: day,
			name: null,
		};
		const url = new URL(request.url);
		const notices = example
			? renderExampleNote(i18n, "tour.organiser.example")
			: html`${await decisionNotice(url, ctx, i18n, LIST)}${noticeFromQuery(url, i18n)}`;
		return html`${organiserSwitch(i18n, "events", requests.length)}${notices}${openRequestsBlock(i18n, requests, LIST, listed, example)}
<section class="organiser">
<h2>${i18n.t("organiser.events.new")}</h2>
<form method="post" action="/organiser/events" class="organiser-form" id="tour-new-event">
${eventFields(i18n, today, tourOf(ctx.env) !== null)}
<button class="button">${i18n.t("organiser.add")}</button>
</form>
<h2>${i18n.t("organiser.events.heading")}</h2>
${list}
</section>`;
	});
}

/** The tour day `eventId` is, with the stage before it's town, when it is one. */
async function tourStageOf(
	ctx: Ctx,
	eventId: number,
): Promise<{ stage: Stage; stages: readonly Stage[] } | null> {
	const tour = tourOf(ctx.env);
	if (tour === null) return null;
	const { results } = await tourDaysStatement(
		ctx.env.DB,
		tour,
	).all<TourDayRow>();
	const { stages } = stagesOf(
		tour,
		results,
		berlinDate(ctx.now()),
		countingWindow(ctx.env),
	);
	const stage = stages.find((s) => s.eventId === eventId);
	return stage ? { stage, stages } : null;
}

/** The facts every tour day page opens with: heading, date and kind, lock. */
function tourDayHead(
	i18n: I18n,
	heading: string,
	event: TeamEventRecordRow,
): SafeHtml {
	return html`<h2>${heading}</h2>
<dl class="tour-day-facts"><dt>${i18n.t("organiser.field.date")}</dt><dd>${i18n.formatDate(`${event.event_date}T00:00:00Z`)}</dd><dt>${i18n.t("organiser.field.kind")}</dt><dd>${i18n.t("rynke.source.tour_de_paris")}</dd></dl>
<p class="tour-day-lock">${i18n.t("organiser.tourDay.lock")}</p>`;
}

/**
 * A tour day's stage for an administrator: town and km, with where the stage
 * starts and how it will read on the Team page (feature 051 contracts/
 * tour-day-page.md). The name comes from the nearest earlier stage's town, else
 * the tour's start town.
 */
function stageForm(
	i18n: I18n,
	path: string,
	stage: Stage,
	stages: readonly Stage[],
	startTown: string,
): SafeHtml {
	const before = stages.slice(0, stage.day - 1).reverse();
	const earlier = before.find((s) => s.town !== null);
	const from = earlier?.town ?? startTown;
	const last = stage.day === stages.length;
	const start = earlier
		? i18n.t("organiser.stage.startAfter", { town: from, n: earlier.day })
		: i18n.t("organiser.stage.startFirst", { town: from });
	const hint = last ? `${start} · ${i18n.t("organiser.stage.finish")}` : start;
	const km =
		stage.km === null
			? i18n.t("units.km", { value: "–" })
			: i18n.t("units.km", {
					value: i18n.formatNumber(stage.km, { fractionDigits: 0 }),
				});
	const name = stage.name ?? i18n.t("stage.unnamed", { n: stage.day });
	const note =
		stage.km === null
			? i18n.t("organiser.stage.previewNoKm")
			: stage.town !== null && stage.town === from
				? i18n.t("organiser.stage.previewCity", { town: from })
				: i18n.t("organiser.stage.previewNote");
	return html`<form method="post" action="${path}/stage" class="organiser-form">
<label>${i18n.t("organiser.stage.town")}<input type="text" name="town" value="${stage.town ?? ""}" maxlength="60"><span class="field-hint">${hint}</span></label>
<label>${i18n.t("organiser.stage.km")}<input type="number" name="km" value="${stage.km ?? ""}" min="1" step="1" inputmode="numeric"><span class="field-hint">${i18n.t("organiser.stage.kmHint")}</span></label>
<div class="stage-preview"><span>${i18n.t("organiser.stage.preview")}</span><strong>${name} · ${km}</strong><span>${note}</span></div>
<button class="button">${i18n.t("organiser.save")}</button>
</form>`;
}

/**
 * A tour day: its date and kind as text, no way to move or delete it, and an
 * administrator's stage form; an organiser sees the stage without fields. An
 * old Tour de Paris event off the tour's dates has the facts only.
 */
async function tourDayPanel(
	ctx: Ctx,
	i18n: I18n,
	path: string,
	event: TeamEventRecordRow,
	administrator: boolean,
): Promise<SafeHtml> {
	const found = await tourStageOf(ctx, event.event_id);
	if (!found)
		return tourDayHead(i18n, i18n.t("rynke.source.tour_de_paris"), event);
	const { stage, stages } = found;
	const head = tourDayHead(
		i18n,
		i18n.t("organiser.tourDay.heading", { n: stage.day }),
		event,
	);
	if (administrator) {
		const startTown = tourOf(ctx.env)?.startTown ?? "";
		return html`${head}${stageForm(i18n, path, stage, stages, startTown)}`;
	}
	const km =
		stage.km === null
			? "–"
			: i18n.t("units.km", {
					value: i18n.formatNumber(stage.km, { fractionDigits: 0 }),
				});
	return html`${head}
<dl class="tour-day-facts"><dt>${i18n.t("organiser.stage.label")}</dt><dd>${stage.name ?? i18n.t("stage.unnamed", { n: stage.day })}</dd><dt>${i18n.t("organiser.stage.km")}</dt><dd>${km}</dd></dl>
<p class="tour-day-lock">${i18n.t("organiser.stage.readonly")}</p>`;
}

/**
 * `GET /organiser/events/{id}`: the edit form, the attendance checklist and the
 * delete confirmation; a tour day has its own panel and no delete.
 */
export function handleOrganiserEvent(
	request: Request,
	ctx: Ctx,
	i18n: I18n,
	eventId: number,
): Promise<Response> {
	const path = eventPath(eventId);
	return organiserPage(request, ctx, i18n, path, async ({ rider }) => {
		const event = await readTeamEventStatement(
			ctx.env.DB,
			eventId,
		).first<TeamEventRecordRow>();
		if (!event) return notFound(ctx, i18n, path);
		const { riders, attendees, reports } = await readAttendance(ctx, eventId);
		const future = isFutureEvent(ctx, event.event_date);
		const tourDay = event.kind === "tour_de_paris";
		const edit = tourDay
			? await tourDayPanel(ctx, i18n, path, event, rider.administrator)
			: html`<h2>${i18n.t("organiser.event.heading")}</h2>
<form method="post" action="${path}" class="organiser-form">
${eventFields(i18n, event, tourOf(ctx.env) !== null)}
<button class="button">${i18n.t("organiser.save")}</button>
</form>`;
		const remove = tourDay
			? null
			: html`<details class="organiser-confirm">
<summary>${i18n.t("organiser.event.delete")}</summary>
<p>${i18n.t("organiser.event.deleteWarning")}</p>
<form method="post" action="${path}/delete"><button class="danger">${i18n.t("organiser.event.deleteConfirm")}</button></form>
</details>`;
		return html`${attendanceNotice(new URL(request.url), i18n)}
<section class="organiser">
<p><a href="${LIST}">${i18n.t("organiser.back")}</a></p>
${edit}
${changeRecord(i18n, event.changed_by_name, event.changed_at)}
${attendanceSection(i18n, { eventId, future }, riders, attendees, reports)}
${remove}
</section>`;
	});
}

/** `POST /organiser/events`: a new event (FR-011). */
export async function handleCreateEvent(
	request: Request,
	ctx: Ctx,
	i18n: I18n,
): Promise<Response> {
	const rider = await requireOrganiserPost(request, ctx, i18n, LIST);
	if (rider instanceof Response) return rider;
	const event = await eventForm(request);
	const outside = outsideRefusal(ctx, event.kind, event.date);
	if (outside) return redirectWith(LIST, "error", outside);
	try {
		const { eventId } = await teamEventChange(ctx, {
			kind: "create-event",
			event,
			by: rider.athleteId,
		});
		return redirectWith(eventPath(eventId ?? 0), "done", "created");
	} catch (error) {
		if (error instanceof TeamEventRefused) {
			return redirectWith(LIST, "error", error.code);
		}
		throw error;
	}
}

/** `POST /organiser/events/{id}`: kind, date and name (FR-011, FR-012). */
export async function handleUpdateEvent(
	request: Request,
	ctx: Ctx,
	i18n: I18n,
	eventId: number,
): Promise<Response> {
	const path = eventPath(eventId);
	const rider = await requireOrganiserPost(request, ctx, i18n, path);
	if (rider instanceof Response) return rider;
	const event = await eventForm(request);
	const stored = await readTeamEventStatement(
		ctx.env.DB,
		eventId,
	).first<TeamEventRecordRow>();
	if (!stored) return redirectWith(LIST, "error", "event_missing");
	const outside =
		event.date !== stored.event_date || event.kind !== stored.kind
			? outsideRefusal(ctx, event.kind, event.date)
			: null;
	if (outside) return redirectWith(path, "error", outside);
	try {
		await teamEventChange(ctx, {
			kind: "update-event",
			eventId,
			event,
			by: rider.athleteId,
		});
		return redirectWith(path, "done", "saved");
	} catch (error) {
		if (error instanceof TeamEventRefused) {
			return error.code === "event_missing"
				? redirectWith(LIST, "error", error.code)
				: redirectWith(path, "error", error.code);
		}
		throw error;
	}
}

/** `POST /organiser/events/{id}/delete`: the event and its attendance (FR-013). */
export async function handleDeleteEvent(
	request: Request,
	ctx: Ctx,
	i18n: I18n,
	eventId: number,
): Promise<Response> {
	const rider = await requireOrganiserPost(
		request,
		ctx,
		i18n,
		`${eventPath(eventId)}/delete`,
	);
	if (rider instanceof Response) return rider;
	try {
		await teamEventChange(ctx, { kind: "delete-event", eventId });
		return redirectWith(LIST, "done", "deleted");
	} catch (error) {
		if (error instanceof TeamEventRefused) {
			return redirectWith(LIST, "error", error.code);
		}
		throw error;
	}
}

/**
 * `POST /organiser/events/{id}/stage`: an administrator's town and km of a tour
 * day, each emptied to clear it (feature 051 FR-014a).
 */
export async function handleSetStage(
	request: Request,
	ctx: Ctx,
	i18n: I18n,
	eventId: number,
): Promise<Response> {
	const path = eventPath(eventId);
	const rider = await requireOrganiserPost(request, ctx, i18n, `${path}/stage`);
	if (rider instanceof Response) return rider;
	if (!rider.administrator) return forbidden(ctx, i18n, `${path}/stage`);
	const event = await readTeamEventStatement(
		ctx.env.DB,
		eventId,
	).first<TeamEventRecordRow>();
	if (!event) return redirectWith(LIST, "error", "event_missing");
	if (!(await tourStageOf(ctx, eventId))) {
		return redirectWith(path, "error", "tour_day");
	}
	const form = await request.formData();
	const field = (key: string) => {
		const value = form.get(key);
		return typeof value === "string" ? value.trim() : "";
	};
	const town = field("town");
	const kmText = field("km");
	if (kmText !== "" && !/^\d{1,6}$/.test(kmText)) {
		return redirectWith(path, "error", "invalid_stage");
	}
	try {
		await teamEventChange(ctx, {
			kind: "set-stage",
			eventId,
			town: town === "" ? null : town,
			km: kmText === "" ? null : Number(kmText),
			by: rider.athleteId,
		});
		return redirectWith(path, "done", "saved");
	} catch (error) {
		if (error instanceof TeamEventRefused) {
			return error.code === "event_missing"
				? redirectWith(LIST, "error", error.code)
				: redirectWith(path, "error", error.code);
		}
		throw error;
	}
}

/**
 * `POST /organiser/events/{id}/self`: "Ich war auch dabei", the organiser's
 * own attendance at an event that has taken place (019 FR-036).
 */
export async function handleSelfAttendance(
	request: Request,
	ctx: Ctx,
	i18n: I18n,
	eventId: number,
): Promise<Response> {
	const rider = await requireOrganiserPost(
		request,
		ctx,
		i18n,
		`${eventPath(eventId)}/self`,
	);
	if (rider instanceof Response) return rider;
	const event = await readTeamEventStatement(
		ctx.env.DB,
		eventId,
	).first<TeamEventRecordRow>();
	if (!event) return redirectWith(LIST, "error", "event_missing");
	if (isFutureEvent(ctx, event.event_date)) {
		return redirectWith(LIST, "error", "future_event");
	}
	try {
		await teamEventChange(ctx, {
			kind: "add-attendance",
			eventId,
			athleteIds: [rider.athleteId],
			by: rider.athleteId,
		});
		return redirect(`${LIST}?done=attendance#event-${eventId}`, 303);
	} catch (error) {
		if (error instanceof TeamEventRefused) {
			return redirectWith(LIST, "error", error.code);
		}
		throw error;
	}
}
