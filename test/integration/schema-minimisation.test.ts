import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";

// The stored columns are exactly those in data-model.md (FR-014, SC-007,
// FR-029a; feature 003 FR-015 for the Rynke tables). A new column means a
// data-model.md change and a reviewed update here, so nothing sensitive or a
// rider's language slips into D1 unnoticed.

const COLUMNS: Record<string, string[]> = {
	riders: [
		"athlete_id",
		"first_name",
		"status",
		"scope_read_all",
		"scopes",
		"connected_at",
		"scopes_updated_at",
		"membership_checked_at",
		"import_status",
		"reconnect_requested_at",
		"figures_version",
		"organiser",
		// Issue #90: when the rider and organiser tours were finished or skipped.
		"onboarded_at",
		"organiser_onboarded_at",
		// Feature 013: the badge catalog version the rider's badges follow (R18).
		"badges_version",
		// Feature 024: activities listed by the current import (research R7).
		"import_fetched",
		// Feature 025: the administrator flag and their own alert switch.
		"administrator",
		"admin_alerts",
		// Feature 036: when the hourly run last chose the rider for a check.
		"rechecked_at",
		// Feature 041: an administrator of another team, kept out of team counts.
		"guest",
		// Feature 003 (review L-18): how many evaluations stored the rider's
		// Rynke, so a batch from a stale read fails and starts again.
		"evaluations",
		// Issue #314: only a session cookie with this epoch is signed in.
		"session_epoch",
		// Feature 043: since when the role holds, and the unseen change's card.
		"role_since",
		"role_seen",
		"role_changed_by",
		"role_changed_at",
	],
	activities: [
		"strava_activity_id",
		"athlete_id",
		"sport_type",
		"start_date",
		"start_date_local",
		"timezone",
		"distance_m",
		"moving_time_s",
		"elapsed_time_s",
		"elevation_gain_m",
		"is_manual",
		"is_trainer",
		"is_flagged",
		"is_private",
		"refreshed_at",
		"name",
	],
	consent_records: ["athlete_id", "version", "accepted_at", "revision"],
	ride_results: [
		"strava_activity_id",
		"athlete_id",
		"counts",
		"reasons",
		"overlaps_activity_id",
		"distance_rynke",
		"elevation_dm",
		"is_virtual",
		"unknown_figures",
		"rules_version",
		"activity_refreshed_at",
	],
	rynke_balances: [
		"athlete_id",
		"distance_rynke",
		"elevation_dm",
		"elevation_rynke",
		"elevation_to_next_step_dm",
		"training_rynke",
		"team_rynke",
		"training_missing",
		"team_missing",
		"training_without_virtual",
		"virtual_share_missing",
		"qualified",
		"rules_version",
		"rules_effective_date",
		"computed_at",
		"team_event_breakdown",
	],
	// Issue #45: the last rise, for the notification text.
	rynke_rises: ["athlete_id", "training_rynke", "team_rynke", "risen_at"],
	rynke_seen: ["athlete_id", "training_rynke", "team_rynke"],
	// Issue #96: the Team page quotes a rider has seen, by quote id only.
	quote_seen: ["athlete_id", "quote_id"],
	team_event_kinds: ["kind"],
	// Feature 014: the change record of each organiser input (research R9).
	team_events: [
		"event_id",
		"kind",
		"event_date",
		"name",
		"changed_by",
		"changed_at",
		// Feature 051: a tour day's stage, team data set by an administrator.
		"stage_town",
		"stage_km",
	],
	attendances: ["event_id", "athlete_id", "changed_by", "changed_at"],
	// Feature 019: who reported which event, and when (data-model.md).
	participation_reports: ["event_id", "athlete_id", "reported_at"],
	corrections: [
		"correction_id",
		"athlete_id",
		"training",
		"team",
		"reason",
		"correction_date",
		"changed_by",
		"changed_at",
	],
	// Review L-12 (feature 016 data-model.md): who qualified when the deadline
	// passed, with both totals.
	deadline_results: [
		"athlete_id",
		"deadline",
		"qualified",
		"training_rynke",
		"team_rynke",
	],
	// Feature 013: outdoor runs, only what badges need (research R11).
	runs: [
		"strava_activity_id",
		"athlete_id",
		"start_date",
		"start_date_local",
		"distance_m",
		"is_private",
		"refreshed_at",
	],
	// Feature 013 part C: swims, the same as runs (research R26).
	swims: [
		"strava_activity_id",
		"athlete_id",
		"start_date",
		"start_date_local",
		"distance_m",
		"is_private",
		"refreshed_at",
	],
	rider_badges: ["athlete_id", "badge_id", "earned_on"],
	// Feature 030: derived per-rider figures, no name, id, route or duration.
	rider_summaries: [
		"athlete_id",
		"version",
		"days",
		"weeks",
		"run_days",
		"active",
		"attended",
		// Feature 029.
		"virtual_days",
		"own_days",
		// Feature 032.
		"rides",
		// Feature 013 part L: the winter days' own rule.
		"winter_days",
	],
	badge_reveals: ["athlete_id", "badge_id", "earned_on"],
	badge_rises: ["athlete_id", "badge_ids", "risen_at"],
	// Feature 024: waiting Strava work, identifiers and counts only
	// (data-model.md).
	strava_work: [
		"id",
		"athlete_id",
		"message",
		"kind",
		"attempts",
		"not_before",
		"stored_at",
	],
	strava_queues: [
		"athlete_id",
		"fresh",
		"turn",
		"events_total",
		"events_done",
		"show_progress",
		"start_training",
		"start_team",
		"held_badges",
		"created_at",
	],
	strava_held: ["owner_id", "recipient_id"],
	strava_turn: ["id", "wake_at"],
	// Feature 010: a device's push endpoint, nothing else (research R7).
	push_subscriptions: [
		"subscription_id",
		"endpoint",
		"athlete_id",
		"created_at",
	],
	// Feature 025: no rider data in the usage tables, and only the ID on the block
	// list (FR-017, FR-023, FR-024).
	usage_daily: [
		"day",
		"allowance",
		"team",
		"used",
		"limit_value",
		"team_used",
		"peak_15m",
		"recorded_at",
	],
	usage_source_state: ["source", "last_success_at", "last_failure_at"],
	usage_alerts: ["allowance", "period", "level", "fired_at"],
	// Feature 036: the re-check's counts per day, no rider identifiers.
	recheck_daily: [
		"day",
		"sent",
		"skipped",
		"failed",
		"unordered",
		"over_24h",
		"runs_held",
	],
	// Feature 025 User Story 6: Workers' CPU time per day and owner, no rider
	// identifiers.
	usage_cpu_daily: [
		"day",
		"owner",
		"runs",
		"cut_off",
		"cpu_p99_us",
		"recorded_at",
		// Feature 049: the daily median, NULL when none was recorded.
		"cpu_p50_us",
	],
	blocked_athletes: ["athlete_id"],
	removal_log: ["id", "removed_at", "administrator_id"],
	// Feature 041: the guest list holds IDs only; a withdrawal keeps the
	// encrypted token until it's settled (research R14).
	guests: ["athlete_id"],
	pending_revocations: ["athlete_id", "refresh_token_enc", "since"],
};

const FORBIDDEN = [
	"polyline",
	"latlng",
	"name",
	"title",
	"photo",
	"heartrate",
	"watts",
	"last_name",
	"email",
	"locale",
	"lang",
];

const DOCUMENTED = new Set([
	"riders.first_name",
	"team_events.name",
	"activities.name",
	"corrections.reason",
]);

async function columns(table: string): Promise<string[]> {
	const { results } = await env.DB.prepare(`PRAGMA table_info(${table})`).all<{
		name: string;
	}>();
	return results.map((r) => r.name);
}

describe("schema minimisation", () => {
	it.each(Object.entries(COLUMNS))(
		"%s has exactly the documented columns",
		async (table, expected) => {
			expect((await columns(table)).sort()).toEqual([...expected].sort());
		},
	);

	it("appends the team-event breakdown to rynke_balances (migration 0006)", async () => {
		expect((await columns("rynke_balances")).at(-1)).toBe(
			"team_event_breakdown",
		);
	});

	it.each(Object.keys(COLUMNS))(
		"%s has no column for location, media, health, contact or language",
		async (table) => {
			for (const column of await columns(table)) {
				// `first_name` and a team event's `name` don't come from a ride.
				// `activities.name` is 008's documented exception: the ride's name,
				// shown only to its rider (008 research R1). A correction's reason
				// is organiser-written text, like an event's name (014).
				if (DOCUMENTED.has(`${table}.${column}`)) continue;
				for (const word of FORBIDDEN) expect(column).not.toContain(word);
			}
		},
	);
});
