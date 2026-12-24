// The badge art inputs (feature 013, specs/013-badges-achievements/data-model.md):
// checks art/badges/badges.json and puts a badge's Gemini prompt together from
// art/badges/prompt.txt, and checks a team's own scenes in
// teams/<team>/art/badges/badges.json. No `node:` imports, so the tests load it in the
// Workers runtime; badge-art.mjs and badge-build.mjs read the files and call it.

const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const GROUPS = new Set(["personal", "team"]);
const PLACEHOLDER = /{{(\w+)}}/g;
// A badge's own prompt template instead of prompt.txt, beside it in art/badges.
const PROMPT_FILE = /^prompt-[a-z0-9]+(-[a-z0-9]+)*\.txt$/;

/** Problems with the badge list, one line each; empty when it is valid. */
export function validateBadges(data) {
	const problems = [];
	const snippets = data?.snippets ?? {};
	const badges = data?.badges;
	if (!Array.isArray(badges)) return ["badges.json: no badges list"];

	const seen = new Set();
	const lastThreshold = new Map();
	const groupOf = new Map();
	for (const [i, b] of badges.entries()) {
		const id = typeof b?.id === "string" ? b.id : "";
		const where = id || `badge #${i + 1}`;
		if (!ID.test(id))
			problems.push(`${where}: id must be lower-case words joined by dashes`);
		else if (id.endsWith("-ribbon"))
			problems.push(
				`${id}: ids can't end in -ribbon (the ribbon files' suffix)`,
			);
		else if (seen.has(id)) problems.push(`${id}: duplicate id`);
		seen.add(id);

		if (!GROUPS.has(b?.group))
			problems.push(`${where}: group must be "personal" or "team"`);

		const category = typeof b?.category === "string" ? b.category : "";
		if (!category) problems.push(`${where}: no category`);

		const t = b?.threshold;
		if (typeof t !== "number" || !(t > 0))
			problems.push(`${where}: threshold must be a number above 0`);
		else if (category) {
			const last = lastThreshold.get(category);
			if (last !== undefined && !(t > last))
				problems.push(
					`${where}: thresholds in ${category} must increase (${t} after ${last})`,
				);
			lastThreshold.set(category, t);
		}

		if (category && GROUPS.has(b?.group)) {
			const group = groupOf.get(category);
			if (group && group !== b.group)
				problems.push(
					`${where}: category ${category} is in more than one group`,
				);
			groupOf.set(category, b.group);
		}

		problems.push(...sceneProblems(where, b?.scene, snippets));
		problems.push(...fitProblems(where, b?.fit));
		if (
			b?.prompt !== undefined &&
			!(typeof b.prompt === "string" && PROMPT_FILE.test(b.prompt))
		)
			problems.push(
				`${where}: prompt must name a file like prompt-tour.txt in art/badges`,
			);
	}
	return problems;
}

/**
 * Problems with a team's own scenes for badges whose shared picture shows
 * another team's motifs (feature 026 FR-024), teams/<team>/art/badges/badges.json:
 * each names a badge of the shared list once and may use its snippets.
 */
export function validateTeamBadges(data, shared) {
	const badges = data?.badges;
	if (!Array.isArray(badges)) return ["badges.json: no badges list"];
	const known = new Set((shared?.badges ?? []).map((b) => b?.id));
	const snippets = shared?.snippets ?? {};
	const problems = [];
	const seen = new Set();
	for (const [i, b] of badges.entries()) {
		const id = typeof b?.id === "string" ? b.id : "";
		const where = id || `badge #${i + 1}`;
		if (!known.has(id)) problems.push(`${where}: no such badge in art/badges`);
		else if (seen.has(id)) problems.push(`${id}: duplicate id`);
		seen.add(id);
		problems.push(...sceneProblems(where, b?.scene, snippets));
		problems.push(...fitProblems(where, b?.fit));
	}
	return problems;
}

/**
 * How far a badge's `fit` may move its picture (percent of the window's width)
 * and scale it: enough to frame a scene better, not so much that the canvas's
 * edge comes into the window.
 */
export const FIT_LIMITS = { shift: 6, zoom: [0.88, 1.15] };

function fitProblems(where, fit) {
	if (fit === undefined) return [];
	if (typeof fit !== "object" || fit === null || Array.isArray(fit))
		return [`${where}: fit must be an object with x, y and/or zoom`];
	const problems = [];
	for (const key of Object.keys(fit))
		if (!["x", "y", "zoom"].includes(key))
			problems.push(`${where}: fit has an unknown key ${key}`);
	for (const key of ["x", "y"]) {
		const v = fit[key];
		if (v === undefined) continue;
		if (typeof v !== "number" || !(Math.abs(v) <= FIT_LIMITS.shift))
			problems.push(
				`${where}: fit.${key} must be a number from -${FIT_LIMITS.shift} to ${FIT_LIMITS.shift}`,
			);
	}
	const [low, high] = FIT_LIMITS.zoom;
	if (
		fit.zoom !== undefined &&
		!(typeof fit.zoom === "number" && fit.zoom >= low && fit.zoom <= high)
	)
		problems.push(`${where}: fit.zoom must be a number from ${low} to ${high}`);
	return problems;
}

function sceneProblems(where, value, snippets) {
	const scene = typeof value === "string" ? value : "";
	const problems = [];
	if (!scene.trim()) problems.push(`${where}: empty scene`);
	for (const [, name] of scene.matchAll(PLACEHOLDER)) {
		if (name === "scene") problems.push(`${where}: scene contains {{scene}}`);
		else if (!Object.hasOwn(snippets, name))
			problems.push(`${where}: unknown snippet {{${name}}}`);
	}
	return problems;
}

/** The badge's prompt: the template with its scene and snippets filled in. */
export function buildPrompt(template, snippets, badge) {
	if (!template.includes("{{scene}}"))
		throw new Error("prompt template has no {{scene}}");
	const scene = badge.scene.replace(PLACEHOLDER, (_, name) => {
		if (!Object.hasOwn(snippets, name))
			throw new Error(`${badge.id}: unknown snippet {{${name}}}`);
		return snippets[name];
	});
	return template.replace("{{scene}}", () => scene);
}
