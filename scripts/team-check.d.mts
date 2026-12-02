// Types for scripts/team-check.mjs, for vitest.config.ts.

/** Whether a Wrangler block is a release sandbox's, `sandbox-<team>` (027). */
export function isSandbox(name: string): boolean;

/** JSONC to a value: comments and trailing commas out, strings untouched. */
export function parseJsonc(text: string): unknown;

/** All teams' ride re-checks a day together (feature 036 FR-008). */
export const RECHECK_READS: number;

/** Every problem with `teams` against the parsed wrangler.jsonc, one line each. */
export function teamProblems(
	teams: readonly unknown[],
	wrangler: unknown,
	options: {
		locales: readonly string[];
		publicFile: (file: string) => boolean;
	},
): string[];

/** The season and qualification window of one block's vars, one line each (feature 040). */
export function seasonDateProblems(vars: Record<string, string>): string[];

/** The tour of one block's vars, one line each, ready to print (feature 051). */
export function tourProblems(
	vars: Record<string, string>,
	team: { id: string; eventKinds?: readonly string[] },
): string[];

/** `--deployable <id>`: the team's placeholders, one line each. */
export function placeholderProblems(
	teams: readonly unknown[],
	id: string,
): string[];

/** The team registry, `TEAMS` of src/teams/index.ts, imported from Node. */
export function loadTeams(): Promise<readonly unknown[]>;
