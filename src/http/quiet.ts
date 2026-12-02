import type { I18n } from "../i18n/i18n";
import type { CountingWindow } from "../rynke/rules";
import { html, type SafeHtml } from "./html";

/**
 * When the Rynke parts of the Team page and the You page's elevation gauge are quiet (feature 051 research R5): before
 * the qualification window opens, with its first day, and after the deadline,
 * with the deadline; null in between, the deadline day included.
 */
export interface Quiet {
	kind: "before" | "after";
	date: string;
}

export function quietOf(window: CountingWindow, today: string): Quiet | null {
	if (today < window.windowStart) {
		return { kind: "before", date: window.windowStart };
	}
	if (today > window.deadline) return { kind: "after", date: window.deadline };
	return null;
}

/**
 * A quiet Rynke part: it stays in place, faded and out of reach, under a note
 * saying when it fills, or that it stopped on the deadline.
 */
export function renderQuiet(
	i18n: I18n,
	quiet: Quiet,
	part: SafeHtml,
): SafeHtml {
	const note =
		quiet.kind === "before" ? "team.beforeWindow" : "team.afterDeadline";
	return html`<div class="before-window"><div class="before-window-card" inert aria-hidden="true">${part}</div><p class="before-window-note">${i18n.t(note, { date: i18n.formatDate(quiet.date) })}</p></div>
`;
}
