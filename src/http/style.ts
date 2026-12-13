// The site's whole stylesheet, linked from every page by `layout()` (feature
// 011 research R4, issue #183), in Team Rynkeby's yellow, black and green
// (issue #51). The tokens of contracts/design-tokens.md come first; every
// other rule takes its colours from them through `var(--…)` (FR-031). No
// `url(` to another origin and no `@import` (FR-037).

import { BADGE_RIBBON_MASK } from "../badges/outline";
import { THEMES } from "./themes";
import { TOUR_TARGETS } from "./tour-targets";

/**
 * The Rynke coin's own colours (feature 012), the same in both schemes: the
 * coin looks like the coin. Listed in both so both define the same names.
 */
const COIN =
	"--rp-coin-rim:#c99a2e;--rp-coin-ink:#1c1b13;--rp-coin-face:#fffdf5;--rp-coin-yellow:#fbe122;--rp-ribbon-text:#f7e27c;--rp-badge-shine:rgba(255,253,245,.8);--rp-ribbon-glow:0 0 2px rgba(247,226,124,.25);--rp-coin-fur:#c8641e;--rp-coin-muzzle:#f0a868;--rp-coin-sky:#a9d6f2;--rp-coin-glass:#e8f3fb;--rp-coin-brick:#b5562f;--rp-coin-water:#3a8fd0;--rp-coin-team:#8cc4f0";

/**
 * The Team page's fixed accents (feature 016, the Claude Design draft): the
 * team total and the other gold-rimmed hero cards sit on a warm dark a step
 * softer than the coin's ink, so they don't read as a black hole, and the quote is a white speech bubble in
 * both schemes. Feature 019's green
 * "Bin dabei", its red "Doch nicht dabei" and the count of open reports keep
 * theirs too. The hero's text and accent and the primary text are named here
 * so each theme can set its own (feature 022 contracts/themes.md).
 */
const TEAM =
	"--rp-hero:#24221a;--rp-hero-label:#e6d9a8;--rp-hero-week:#bfe3c6;--rp-push-accent:#e8833a;--rp-ok-accent:#2e8b57;--rp-bubble:#ffffff;--rp-yes:#1d6b35;--rp-no:#b3261e;--rp-on-yes-no:#ffffff;--rp-on-hero:var(--rp-coin-face);--rp-hero-accent:var(--rp-coin-yellow);--rp-primary-text:var(--md-sys-color-primary);--rp-selected-edge:var(--md-sys-color-primary-container);--rp-auto-light:#fffdf5;--rp-auto-dark:#12110c;";

/** A fixed sequence, so the background is the same on every page. */
const seeded = (n: number) => {
	const x = Math.sin(n * 9301 + 49297) * 233280;
	return x - Math.floor(x);
};

/** An SVG as a CSS url, its pieces placed in % of a tile one screen high. */
const svgLayer = (pieces: string[]) =>
	`url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg'>${pieces.join("")}</svg>`
		.replaceAll("%", "%25")
		.replaceAll("<", "%3C")
		.replaceAll(">", "%3E")
		.replaceAll("#", "%23")}")`;

/** Where piece `n` sits, kept off the tile's edges so none is cut. */
const spot = (n: number) => ({
	x: `${(2 + seeded(n) * 96).toFixed(1)}%`,
	y: `${(3 + seeded(n + 1) * 94).toFixed(1)}%`,
});

/** Konfetti's background: 50 dots and 20 tilted strips per screen (contracts/fun-decorations.md). */
const FUN_CONFETTI = svgLayer([
	...Array.from({ length: 50 }, (_, i) => {
		const { x, y } = spot(i * 3 + 1);
		const colour = ["#ff4566", "#ffb31a", "#3fa9ff", "#c45cff", "#2bea7c"][
			i % 5
		];
		const r = [2.5, 3, 3.5][Math.floor(seeded(i * 3 + 3) * 3)];
		return `<circle cx='${x}' cy='${y}' r='${r}' fill='${colour}'/>`;
	}),
	...Array.from({ length: 20 }, (_, i) => {
		const colour = ["#ff8fab", "#7bdff2", "#ffd166", "#b8f2a1"][i % 4];
		const turn = Math.round(seeded(i * 3 + 202) * 180 - 90);
		const { x, y } = spot(i * 3 + 200);
		return `<svg x='${x}' y='${y}' overflow='visible'><rect x='-7' y='-1.2' width='14' height='2.4' transform='rotate(${turn})' fill='${colour}'/></svg>`;
	}),
]);

/** Disco's background: 45 specks of star glitter per screen. */
const FUN_DISCO = svgLayer(
	Array.from({ length: 45 }, (_, i) => {
		const { x, y } = spot(i * 3 + 400);
		const colour = ["#fff", "#ffe61a", "#7bdff2", "#ff8fd1", "#b8f2a1"][i % 5];
		const r = (1 + seeded(i * 3 + 402)).toFixed(1);
		return `<circle cx='${x}' cy='${y}' r='${r}' fill='${colour}'/>`;
	}),
);

/**
 * The fun themes' decoration colours (feature 022 contracts/fun-decorations.md),
 * the same in both schemes like the coin's, so both define the same names.
 */
const FUN = `--rp-fun-spark-1:#ffe61a;--rp-fun-spark-2:#ffffff;--rp-fun-spark-3:#ff8fd1;--rp-fun-spark-4:#7bdff2;--rp-fun-burst-1:#ff4566;--rp-fun-burst-2:#3fa9ff;--rp-fun-burst-3:#2bea7c;--rp-fun-burst-4:#c45cff;--rp-fun-glow-a:0 0 18px rgba(255,92,184,.45),0 0 2px #fff inset;--rp-fun-glow-b:0 0 22px rgba(58,134,255,.5),0 0 2px #fff inset;--rp-fun-confetti-badge:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 18 18' fill='none' stroke-width='1.3' stroke-linecap='round'%3E%3Cpath d='M1.4 13A7.6 7.6 0 0 1 16.6 13' stroke='%23ff4566'/%3E%3Cpath d='M2.65 13A6.35 6.35 0 0 1 15.35 13' stroke='%23ff7a2e'/%3E%3Cpath d='M3.9 13A5.1 5.1 0 0 1 14.1 13' stroke='%23ffe61a'/%3E%3Cpath d='M5.15 13A3.85 3.85 0 0 1 12.85 13' stroke='%232bea7c'/%3E%3Cpath d='M6.4 13A2.6 2.6 0 0 1 11.6 13' stroke='%233fa9ff'/%3E%3Cpath d='M7.65 13A1.35 1.35 0 0 1 10.35 13' stroke='%23c45cff'/%3E%3C/svg%3E") center/100% no-repeat,#eaf6ff;--rp-fun-disco-badge:radial-gradient(circle at 35% 30%,#ffffff 0 10%,transparent 32%),repeating-linear-gradient(0deg,rgba(40,20,70,.55) 0 1px,transparent 1px 4px),repeating-linear-gradient(90deg,rgba(40,20,70,.55) 0 1px,transparent 1px 4px),linear-gradient(135deg,#f4f4fb,#8f8fa3);--rp-fun-badge-glow:0 0 8px rgba(255,92,184,.7);--rp-show-bands:#fffcf7 0 12%,#c45cff 12% 19%,#8a7dff 19% 26%,#3fa9ff 26% 33%,#1fd0ff 33% 40%,#14e6cf 40% 47%,#2bea7c 47% 54%,#a6f21f 54% 61%,#ffe61a 61% 68%,#ffb31a 68% 75%,#ff7a2e 75% 82%,#ff4566 82% 89%,#ff4fb4 89% 95%,#ff85dc 95% 100%;--rp-show-room:radial-gradient(ellipse at 50% 12%,#3a1f6b 0,#120a22 55%,#07040f 100%);--rp-show-wire:linear-gradient(#cdbde8,#9a88bf);--rp-show-ball:#9a9aa8;--rp-show-ball-glow:0 0 30px rgba(255,255,255,.35),0 0 60px rgba(255,92,184,.35);--rp-show-facets:linear-gradient(rgba(20,10,40,.55) 1px,transparent 1px),linear-gradient(90deg,rgba(20,10,40,.55) 1px,transparent 1px),linear-gradient(90deg,#d9d9e3 0 25%,#8f8fa3 25% 50%,#f4f4fb 50% 75%,#b3b3c4 75% 100%);--rp-show-shade:radial-gradient(circle at 35% 30%,rgba(255,255,255,.7) 0 8%,transparent 30%),radial-gradient(circle at 50% 50%,transparent 45%,rgba(10,5,25,.75) 72%);--rp-show-beams:repeating-conic-gradient(from 0deg,rgba(255,92,184,.55) 0 3deg,transparent 3deg 18deg,rgba(123,223,242,.5) 18deg 21deg,transparent 21deg 36deg,rgba(255,226,74,.5) 36deg 39deg,transparent 39deg 54deg,rgba(184,242,161,.45) 54deg 57deg,transparent 57deg 72deg);--rp-show-beams-mask:radial-gradient(circle,transparent 0 60px,#000 90px 55%,transparent 72%);--rp-show-floor:radial-gradient(ellipse,rgba(255,92,184,.75) 0,rgba(123,223,242,.35) 45%,transparent 70%);--rp-show-coin-training:radial-gradient(circle at 38% 34%,rgba(255,255,255,.85) 0 14%,transparent 16%),radial-gradient(circle,#fbe122 0 50%,#e0b52a 51% 60%,#c99a2e 62% 100%);--rp-show-coin-team:radial-gradient(circle at 38% 34%,rgba(255,255,255,.85) 0 14%,transparent 16%),radial-gradient(circle,#8cc4f0 0 50%,#5aa2dc 51% 60%,#c99a2e 62% 100%);--rp-show-confetti-1:#ff4566;--rp-show-confetti-2:#ffb31a;--rp-show-confetti-3:#ffe61a;--rp-show-confetti-4:#2bea7c;--rp-show-confetti-5:#3fa9ff;--rp-show-confetti-6:#c45cff;--rp-show-confetti-7:#ff8fd1;--rp-show-confetti-8:#7bdff2;--rp-show-spot-1:#ff5cb8;--rp-show-spot-2:#7bdff2;--rp-show-spot-3:#ffe61a;--rp-show-spot-4:#b8f2a1;--rp-show-spot-5:#ffffff;--rp-show-spot-6:#d7a6ec;--rp-fun-disco-glow:radial-gradient(ellipse at 50% -10%,rgba(255,92,184,.22),transparent 60%);--rp-fun-confetti:${FUN_CONFETTI};--rp-fun-disco:${FUN_DISCO}`;

/** The colour roles of the dark scheme, for the system setting and a choice. */
const DARK = `--rp-badge-edge:drop-shadow(2px 0 0 #fffdf5) drop-shadow(-2px 0 0 #fffdf5) drop-shadow(0 2px 0 #fffdf5) drop-shadow(0 -2px 0 #fffdf5) drop-shadow(0 2px 2px rgba(0,0,0,.6));--rp-badge-lift:drop-shadow(2px 0 0 #fffdf5) drop-shadow(-2px 0 0 #fffdf5) drop-shadow(0 2px 0 #fffdf5) drop-shadow(0 -2px 0 #fffdf5) drop-shadow(0 6px 6px rgba(0,0,0,.6));--rp-quote-art-shadow:drop-shadow(0 0 .6px rgba(0,0,0,.8)) drop-shadow(0 3px 5px rgba(0,0,0,.55));--md-sys-color-surface:#12110c;--md-sys-color-surface-container-low:#1a1913;--md-sys-color-surface-container:#201f18;--md-sys-color-surface-container-high:#2b2a21;--md-sys-color-on-surface:#eeebdd;--md-sys-color-on-surface-variant:#cec9b3;--md-sys-color-outline:#979279;--md-sys-color-outline-variant:#4a4633;--md-sys-color-primary:#fbe122;--md-sys-color-on-primary:#1c1b13;--md-sys-color-primary-container:#fbe122;--md-sys-color-on-primary-container:#1c1b13;--md-sys-color-secondary-container:#fbe122;--md-sys-color-on-secondary-container:#1c1b13;--md-sys-color-error:#ffb4ab;--md-sys-color-error-container:#93000a;--md-sys-color-on-error-container:#ffdad6;--rp-ok-container:#173a22;--rp-on-ok-container:#bfe3c6;--rp-neutral-container:#2e2c22;--rp-on-neutral-container:#cec9b3;--rp-part-1:#fbe122;--rp-part-2:#8cc4f0;--rp-part-3:#ff9a4d;--rp-part-4:#6fd1c2;--rp-part-5:#d7a6ec;--rp-part-6:#a8a6a0;--rp-reached:#fbe122;--rp-track:#3a382c;--rp-push-container:#3a2614;--rp-on-push-container:#f6d2b0;--rp-road:#0a0906;--rp-bar:#6b6650;--rp-line-training:#a88e00;--rp-graph-1:#7db3ff;--rp-graph-2:#ff9a66;--rp-graph-3:#4fc9c2;--rp-graph-4:#cc9aeb;--rp-graph-5:#d9b24a;--rp-graph-6:#f27ab0;--rp-graph-7:#7ccf7f;--rp-graph-8:#a9b1bd;--rp-graph-grey:#9b9682;--rp-graph-average:#fffdf5;--rp-graph-total:#d3cdb2;--rp-graph-halo:#7a6500;--rp-graph-band:rgba(251,225,34,.3);--rp-graph-shadow:0 8px 28px rgba(0,0,0,.6);--rp-line-team:#4a94d2;--rp-line-outside:#a77fd0;--rp-line-threshold:#d64651;--rp-line-pace:#24a684;--rp-bar-training:var(--rp-coin-yellow);--rp-bar-team:var(--rp-coin-team);--rp-bar-warning:#e8833a;--rp-bar-edge:transparent;${TEAM}${COIN};${FUN}`;

/** Strava's images come in both variants; the scheme shows one (R13). */
const SHOW_DARK = (root: string) =>
	`${root} .pbs-light,${root} .cws-light{display:none}${root} .pbs-dark,${root} .cws-dark{display:inline}`;

const SYSTEM_DARK = ":root:not([data-scheme=light])";

/**
 * Each tour target clears the top bar when the step's link scrolls to it, and
 * is outlined while its step shows (feature 020 FR-003).
 */
const TOUR_TARGET_RULES = (() => {
	const ids = TOUR_TARGETS.map((id) => `#${id}`).join(",");
	const pointed = TOUR_TARGETS.map(
		(id) => `body:has(.tour[data-target=${id}]) #${id}`,
	).join(",");
	return `${ids}{scroll-margin-top:calc(var(--rp-topbar-height) + env(safe-area-inset-top) + var(--rp-space-4))}
${pointed}{outline:2px solid var(--md-sys-color-primary);outline-offset:4px;border-radius:var(--md-shape-xs)}
@media (prefers-reduced-motion:no-preference){${pointed}{animation:tour-point 1.6s ease-in-out infinite}}`;
})();
const FIXED_DARK = ":root[data-scheme=dark]";

/**
 * Each theme's tokens over its base scheme, and each menu tile's own colours
 * (feature 022 research R1, R4, contracts/theme-menu.md). The contrast themes
 * underline text buttons and edge chips, tracks and cards.
 */
const THEME_RULES = (() => {
	const decls = (tokens: Record<string, string>) =>
		Object.entries(tokens)
			.map(([name, value]) => `${name}:${value}`)
			.join(";");
	const overrides = THEMES.filter((t) => Object.keys(t.tokens).length > 0).map(
		(t) => `:root[data-theme=${t.id}]{${decls(t.tokens)}}`,
	);
	const previews = THEMES.map(
		({ id, preview: p }) =>
			`[data-theme-preview=${id}]{--preview-bg:${p.bg};--preview-hero:${p.hero};--preview-pc:${p.pc};--preview-primary:${p.primary};--preview-card:${p.card};--preview-text:${p.text}}`,
	);
	const contrast = THEMES.filter((t) => t.group === "contrast").map(
		({ id }) => `:root[data-theme=${id}]`,
	);
	const each = (selector: string) =>
		contrast.map((root) => `${root} ${selector}`).join(",");
	return [
		...overrides,
		...previews,
		`${each(".button-text")}{text-decoration:underline}`,
		`${each(".chip")},${each(".status-chip")},${each(".gauge-bar")},${each(".usage-mark")}{border:var(--rp-outline-width) solid currentColor}`,
		`${each(".threshold-track")}{opacity:1;stroke:var(--md-sys-color-on-surface);stroke-width:1;vector-effect:non-scaling-stroke}`,
		`${each(".card")},${each(".ride-card")},${each(".event-card")},${each(".settings-list")},${each(".settings-profile")},${each(".badge-card")},${each(".rider-row")},${each(".organiser-event")},${each(".leaderboard")},${each(".group-tile")}{border:var(--rp-outline-width) solid var(--md-sys-color-on-surface)}`,
		`${each(".theme-menu")}{border:var(--rp-outline-width) solid var(--md-sys-color-on-surface)}`,
	].join("\n");
})();

/** The palette button's menu (feature 022 contracts/theme-menu.md "Look"). */
const MENU_RULES = `.theme-menu{position:fixed;top:calc(var(--rp-topbar-height) + env(safe-area-inset-top) - 4px);right:8px;z-index:13;width:330px;max-width:calc(100vw - 16px);max-height:min(760px,calc(100dvh - 76px));overflow-y:auto;padding:16px;border:1px solid var(--md-sys-color-outline-variant);border-radius:16px;background:var(--md-sys-color-surface-container-high);color:var(--md-sys-color-on-surface);box-shadow:var(--rp-menu-shadow)}
.theme-menu-head{display:flex;align-items:center;justify-content:space-between;gap:var(--rp-space-2);margin:0 0 8px}
.theme-menu-head h2{margin:0;font:600 16px/24px var(--md-ref-typeface)}
.theme-menu-head .icon-button{margin:-10px -10px -10px 0}
.theme-menu-head .icon-button svg{width:20px;height:20px}
.theme-choices{margin:0;padding:0;border:0;min-width:0}
.theme-choices input{position:absolute;opacity:0;pointer-events:none}
.theme-auto{display:flex;align-items:center;gap:12px;min-height:56px;padding:8px 12px;border-radius:12px;cursor:pointer}
.theme-auto:has(:checked){background:var(--md-sys-color-primary-container);color:var(--md-sys-color-on-primary-container)}
.theme-auto-swatch{flex:none;width:36px;height:36px;border:1px solid var(--md-sys-color-outline);border-radius:var(--md-shape-full);background:linear-gradient(135deg,var(--rp-auto-light) 50%,var(--rp-auto-dark) 50%)}
.theme-auto-text{display:flex;flex:1;flex-direction:column;min-width:0}
.theme-auto-name{font:600 15px/20px var(--md-ref-typeface)}
.theme-auto-hint{font:400 13px/18px var(--md-ref-typeface)}
.theme-check{display:inline-flex;flex:none;width:20px;height:20px;visibility:hidden}
.theme-check svg{width:100%;height:100%}
.theme-auto:has(:checked) .theme-check,.theme-tile:has(:checked) .theme-check{visibility:visible}
.theme-group{margin:16px 0 8px;font:600 12px/16px var(--md-ref-typeface);letter-spacing:.06em;text-transform:uppercase;color:var(--md-sys-color-on-surface-variant)}
.theme-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.theme-tile{position:relative;display:flex;flex-direction:column;gap:6px;padding:6px;border-radius:14px;cursor:pointer}
.theme-tile:has(:checked){box-shadow:0 0 0 3px var(--rp-primary-text)}
.theme-auto:has(:focus-visible),.theme-tile:has(:focus-visible){outline:2px solid var(--md-sys-color-primary);outline-offset:2px}
.theme-preview{display:flex;flex-direction:column;gap:4px;height:64px;padding:6px;border-radius:10px;background:var(--preview-bg)}
.theme-preview>span{height:12px;border-radius:var(--md-shape-full)}
.theme-preview>span:nth-child(1){width:70%;background:var(--preview-hero)}
.theme-preview>span:nth-child(2){width:90%;background:var(--preview-pc)}
.theme-preview>span:nth-child(3){display:flex;gap:4px;height:14px}
.theme-preview>span:nth-child(3)>span{border-radius:var(--md-shape-full)}
.theme-preview>span:nth-child(3)>span:first-child{width:40%;background:var(--preview-primary)}
.theme-preview>span:nth-child(3)>span:last-child{width:30%;background:var(--preview-card)}
[data-theme-preview^=contrast] .theme-preview{border:2px solid var(--preview-text)}
.theme-name{display:flex;align-items:center;justify-content:space-between;gap:4px;min-height:22px;font:600 14px/20px var(--md-ref-typeface)}
.theme-name .theme-check{width:18px;height:18px}
.theme-sparkle{position:absolute;top:2px;right:2px;padding:1px 6px;border-radius:var(--md-shape-full);background:var(--rp-rainbow);color:var(--rp-coin-ink);font:700 11px/16px var(--md-ref-typeface)}
.theme-note{margin:16px 0 0;font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}`;

/**
 * The fun themes' decorations (feature 022 US3, contracts/fun-decorations.md,
 * board Fun): CSS on Konfetti and Disco only, behind or beside the content,
 * never catching a tap, and still under reduced motion.
 */
const FUN_RULES = (() => {
	const confetti = ":root[data-theme=confetti]";
	const disco = ":root[data-theme=disco]";
	const fun = (...selectors: string[]) =>
		[confetti, disco]
			.flatMap((root) => selectors.map((s) => `${root} ${s}`))
			.join(",");
	const heroes = [".hero", ".team-total", ".overview-deadline", ".qualified"];
	const shimmer =
		"background:var(--rp-rainbow-loop) 0 0/200% 100%;animation:shimmer 4s linear infinite";
	const star =
		"polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%)";
	/** Everything that moves, stopped again under reduced motion. */
	const moving = [
		fun("body::before"),
		fun("header.top-bar::after"),
		fun(...heroes.map((s) => `${s}::before`)),
		fun(".fun-sparkles>span"),
		fun(".fun-bursts>span"),
		fun(".gauge-fill"),
		fun(".badges-reveal"),
		`${disco} ${heroes.join(`,${disco} `)}`,
		`${disco} .button`,
		`${disco} .theme-badge`,
	];
	return `.fun-sparkles,.fun-bursts,.theme-badge{display:none}
.theme-button{position:relative}
${fun("body::before")}{content:"";position:fixed;left:0;right:0;top:-100vh;height:200vh;z-index:-1;pointer-events:none;animation:drift 60s linear infinite}
${confetti} body::before{opacity:.75;background:var(--rp-fun-confetti) 0 0/100% 100vh repeat-y}
${disco} body::before{background:var(--rp-fun-disco) 0 0/100% 100vh repeat-y}
${disco} body::after{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:var(--rp-fun-disco-glow)}
${fun("header.top-bar::after")}{content:"";position:absolute;left:0;right:0;top:100%;height:4px;pointer-events:none;${shimmer}}
${fun(...heroes)}{position:relative;overflow:hidden;isolation:isolate;border-color:transparent;background-clip:padding-box}
${fun(...heroes.map((s) => `${s}::before`))}{content:"";position:absolute;inset:0 0 auto;height:6px;pointer-events:none;${shimmer}}
${disco} ${heroes.join(`,${disco} `)}{animation:glow 3s ease-in-out infinite alternate}
${disco} .button{animation:glow 3s ease-in-out infinite alternate}
${fun(".fun-sparkles")}{display:block;position:absolute;left:var(--rp-space-4);top:50%;width:128px;height:128px;margin-top:-64px;pointer-events:none}
${fun(".fun-sparkles>span")}{position:absolute;width:16px;height:16px;clip-path:${star};animation:twinkle 2.4s ease-in-out infinite}
${fun(".fun-sparkles>span:nth-child(1)")}{left:-6px;top:-4px;background:var(--rp-fun-spark-1)}
${fun(".fun-sparkles>span:nth-child(2)")}{right:-8px;top:14px;width:12px;height:12px;background:var(--rp-fun-spark-2);animation-delay:.6s}
${fun(".fun-sparkles>span:nth-child(3)")}{left:10px;bottom:-6px;width:14px;height:14px;background:var(--rp-fun-spark-3);animation-delay:1.2s}
${fun(".fun-sparkles>span:nth-child(4)")}{right:0;bottom:2px;width:10px;height:10px;background:var(--rp-fun-spark-4);animation-delay:1.8s}
${fun(".fun-bursts")}{display:block;position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
${fun(".fun-bursts>span")}{position:absolute;top:0;width:8px;height:14px;border-radius:2px;animation:fall 3.6s ease-in infinite}
${fun(".fun-bursts>span:nth-child(1)")}{left:7%;background:var(--rp-fun-burst-1)}
${fun(".fun-bursts>span:nth-child(2)")}{left:33%;background:var(--rp-fun-burst-2);animation-delay:.9s}
${fun(".fun-bursts>span:nth-child(3)")}{left:62%;background:var(--rp-fun-burst-3);animation-delay:1.8s}
${fun(".fun-bursts>span:nth-child(4)")}{left:85%;background:var(--rp-fun-burst-4);animation-delay:2.7s}
${fun(".gauge-fill")}{${shimmer}}
${fun(".badges-reveal")}{${shimmer};color:var(--rp-coin-ink)}
${fun("nav.app-nav a[aria-current=page] .nav-icon")}{background:var(--rp-rainbow);color:var(--rp-coin-ink)}
${fun(".theme-badge")}{display:block;position:absolute;top:3px;right:1px;width:20px;height:20px;border-radius:var(--md-shape-full);pointer-events:none}
${confetti} .theme-badge{background:var(--rp-fun-confetti-badge);box-shadow:0 0 0 2px var(--md-sys-color-surface-container)}
${disco} .theme-badge{background:var(--rp-fun-disco-badge);box-shadow:0 0 0 2px var(--md-sys-color-surface-container),var(--rp-fun-badge-glow);animation:discobadge 1.2s linear infinite}
@media (max-width:399.98px){${fun(".fun-sparkles")}{left:var(--rp-space-3);width:96px;height:96px;margin-top:-48px}}
@media (min-width:600px){${fun("nav.app-nav a[aria-current=page]")}{background:var(--rp-rainbow);color:var(--rp-coin-ink)}${fun("nav.app-nav a[aria-current=page] .nav-icon")}{background:none}}
@media (prefers-reduced-motion:reduce){${moving.join(",")}{animation:none}${fun(".fun-bursts")}{display:none;animation:none}}`;
})();

/**
 * The page-switch shows of the fun themes (feature 022 US4,
 * contracts/page-switch-show.md, board Transitions): `public/app.js` mounts
 * the overlay, over everything, for 2.7 s, and the page changes at its end.
 */
const SHOW_RULES = (() => {
	const star =
		"polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%)";
	const rainbow = "max(2000px,220vmax)";
	const play = "2.7s";
	return `.show{position:fixed;inset:0;z-index:20;overflow:hidden;--show-rynke:max(170px,33vh);--show-coin:min(300px,72vw,40vh)}
.show>*{position:absolute;pointer-events:none}
.show img{display:block;width:100%;height:auto}
.show-rainbow{left:calc(50% - ${rainbow} / 2);top:calc(100% - ${rainbow} / 2);width:${rainbow};height:${rainbow};border-radius:50%;background:radial-gradient(circle,var(--rp-show-bands));transform:scale(0);animation:show-rainbow ${play} cubic-bezier(.5,0,.3,1) forwards}
.show-pop{left:50%;top:50%;width:var(--show-coin);height:var(--show-coin);margin:calc(var(--show-coin) / -2) 0 0 calc(var(--show-coin) / -2);opacity:0;animation:show-pop ${play} ease-in-out forwards}
.show-pop{perspective:1200px}
.show-pop-turn{position:absolute;inset:0;transform-style:preserve-3d;animation:show-spin 1.1s linear infinite}
.show-pop img{position:absolute;inset:0;width:100%;height:100%;-webkit-backface-visibility:hidden;backface-visibility:hidden}
.show-pop .show-pop-front{transform:translateZ(calc(var(--show-coin) * 13 / 300))}
.show-pop .show-pop-back{transform:rotateY(180deg) translateZ(calc(var(--show-coin) * 13 / 300))}
.show-pop-edge{position:absolute;inset:1px;border-radius:50%;background:repeating-conic-gradient(var(--rp-coin-rim) 0 3deg,color-mix(in srgb,var(--rp-coin-rim) 62%,var(--rp-coin-ink)) 3deg 6deg);transform:translateZ(calc(var(--z) * var(--show-coin) / 300))}
.show-pop-edge:first-of-type,.show-pop-edge:nth-of-type(26){background:color-mix(in srgb,var(--rp-coin-rim) 70%,var(--rp-coin-face))}
.show-piece{top:-24px;border-radius:2px;animation:show-fall linear both;animation-timing-function:cubic-bezier(.3,.1,.6,1)}
.show-piece.round,.show-piece.coin{border-radius:50%}
.show-piece.coin{width:20px;height:20px;animation-name:show-coin-fall}
.show-piece.training{background:var(--rp-show-coin-training)}
.show-piece.team{background:var(--rp-show-coin-team)}
.show-unicorn{z-index:1;left:0;top:0;width:var(--show-rynke);transform:translate(calc(-30px - var(--show-rynke)),85vh) rotate(-14deg);animation:show-unicorn ${play} linear forwards}
.show-unicorn img{transform-origin:50% 90%;animation:show-gallop .45s ease-in-out infinite alternate}
.show-room{inset:0;opacity:0;background:var(--rp-show-room);animation:show-room ${play} ease-in-out forwards}
.show-beams{left:calc(50% - 700px);top:-570px;width:1400px;height:1400px;border-radius:50%;opacity:0;background:var(--rp-show-beams);-webkit-mask:var(--rp-show-beams-mask);mask:var(--rp-show-beams-mask);animation:show-beams ${play} ease-in-out forwards,show-turn 4s linear infinite}
.show-wire{left:calc(50% - 1px);top:0;width:2px;height:70px;background:var(--rp-show-wire);transform:translateY(-240px);animation:show-drop ${play} cubic-bezier(.5,0,.3,1.2) forwards}
.show-ball{left:calc(50% - 60px);top:70px;width:120px;height:120px;transform:translateY(-240px);animation:show-drop ${play} cubic-bezier(.5,0,.3,1.2) forwards}
.show-ball>span{position:absolute}
.show-ball-face{inset:0;border-radius:50%;overflow:hidden;background:var(--rp-show-ball);box-shadow:var(--rp-show-ball-glow)}
.show-facets{position:absolute;inset:0;background:var(--rp-show-facets);background-size:100% 12px,12px 100%,48px 100%;animation:show-facets .9s linear infinite}
.show-shade{position:absolute;inset:0;border-radius:50%;background:var(--rp-show-shade)}
.show-glint{width:18px;height:18px;background:var(--rp-fun-spark-2);clip-path:${star};animation:show-glint 1.2s ease-in-out infinite}
.show-glint:nth-child(2){left:18px;top:20px}
.show-glint:nth-child(3){left:76px;top:36px;animation-delay:.4s}
.show-glint:nth-child(4){left:40px;top:80px;animation-delay:.8s}
.show-spot{width:var(--size);height:var(--size);border-radius:50%;opacity:0;filter:blur(1.5px);animation:show-spot ${play} ease-in-out forwards,show-sweep 1.6s linear infinite}
.show-floor{left:calc(50% - var(--show-rynke) * .75);bottom:70px;width:calc(var(--show-rynke) * 1.5);height:calc(var(--show-rynke) * .33);border-radius:50%;opacity:0;background:var(--rp-show-floor);animation:show-dancer ${play} ease-in-out forwards}
.show-dancer{left:calc(50% - var(--show-rynke) / 2);bottom:calc(70px + var(--show-rynke) * .15);width:var(--show-rynke);opacity:0;animation:show-dancer ${play} ease-in-out forwards}
.show-dancer img{transform-origin:50% 95%;animation:show-groove .5s ease-in-out infinite alternate}
.show-fade{inset:0;opacity:0;background:var(--md-sys-color-surface);animation:show-fade .5s ease-in-out forwards}`;
})();

/** The disclosure's chevron, a mask in the text's colour (022 contracts/controls.md). */
const CHEVRON = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`;

export const STYLE = `:root{color-scheme:light dark;--md-sys-color-surface:#fffdf5;--md-sys-color-surface-container-low:#fcf9ec;--md-sys-color-surface-container:#f6f2e0;--md-sys-color-surface-container-high:#efead3;--md-sys-color-on-surface:#1c1b13;--md-sys-color-on-surface-variant:#4a4633;--md-sys-color-outline:#7a755c;--md-sys-color-outline-variant:#d3cdb2;--md-sys-color-primary:#1c1b13;--md-sys-color-on-primary:#fbe122;--md-sys-color-primary-container:#fbe122;--md-sys-color-on-primary-container:#1c1b13;--md-sys-color-secondary-container:#fbe122;--md-sys-color-on-secondary-container:#1c1b13;--md-sys-color-error:#ba1a1a;--md-sys-color-error-container:#ffdad6;--md-sys-color-on-error-container:#410002;--rp-ok-container:#e7eee8;--rp-on-ok-container:#0f4f25;--rp-neutral-container:#efead3;--rp-on-neutral-container:#4a4633;--rp-part-1:#fbe122;--rp-part-2:#8cc4f0;--rp-part-3:#ff9a4d;--rp-part-4:#6fd1c2;--rp-part-5:#d7a6ec;--rp-part-6:#a8a6a0;--rp-reached:#1c1b13;--rp-track:#e3dcc0;--rp-push-container:#fdebd9;--rp-on-push-container:#6a3208;--rp-road:#1c1b13;--rp-bar:#7a755c;--rp-badge-edge:drop-shadow(2px 0 0 #fffdf5) drop-shadow(-2px 0 0 #fffdf5) drop-shadow(0 2px 0 #fffdf5) drop-shadow(0 -2px 0 #fffdf5) drop-shadow(0 2px 2px rgba(28,27,19,.3));--rp-badge-lift:drop-shadow(2px 0 0 #fffdf5) drop-shadow(-2px 0 0 #fffdf5) drop-shadow(0 2px 0 #fffdf5) drop-shadow(0 -2px 0 #fffdf5) drop-shadow(0 6px 6px rgba(28,27,19,.3));--rp-quote-art-shadow:drop-shadow(0 0 .6px rgba(28,27,19,.7)) drop-shadow(0 3px 4px rgba(28,27,19,.28));--rp-line-training:#8a6e00;--rp-graph-1:#1f5fbf;--rp-graph-2:#d9480f;--rp-graph-3:#0b7a75;--rp-graph-4:#8e3fb5;--rp-graph-5:#a16207;--rp-graph-6:#c2185b;--rp-graph-7:#2f7d32;--rp-graph-8:#5b6472;--rp-graph-grey:#7a755c;--rp-graph-average:#1c1b13;--rp-graph-total:#4a4633;--rp-graph-halo:#fbe122;--rp-graph-band:rgba(251,225,34,.4);--rp-graph-shadow:0 8px 28px rgba(0,0,0,.28);--rp-share-scrim:rgba(28,27,19,.55);--rp-share-shadow:0 2px 8px rgba(0,0,0,.25);--rp-line-team:#1f6fb2;--rp-line-outside:#7b4fa0;--rp-line-threshold:#a6344f;--rp-line-pace:#2b9667;--rp-bar-training:var(--rp-coin-yellow);--rp-bar-team:var(--rp-coin-team);--rp-bar-warning:#b4540c;--rp-bar-edge:var(--md-sys-color-on-surface);${TEAM}${COIN};${FUN}}
@media (prefers-color-scheme:dark){${SYSTEM_DARK}{color-scheme:dark;${DARK}}${SHOW_DARK(SYSTEM_DARK)}}
${FIXED_DARK}{color-scheme:dark;${DARK}}
:root[data-scheme=light]{color-scheme:light}
${THEME_RULES}
:root{--md-ref-typeface:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;--md-type-display:600 36px/44px var(--md-ref-typeface);--md-type-headline:600 28px/34px var(--md-ref-typeface);--md-type-title-large:600 22px/28px var(--md-ref-typeface);--md-type-title:600 16px/24px var(--md-ref-typeface);--md-type-body-large:400 16px/24px var(--md-ref-typeface);--md-type-body:400 14px/20px var(--md-ref-typeface);--md-type-label:500 14px/20px var(--md-ref-typeface);--md-type-label-small:500 12px/16px var(--md-ref-typeface);--md-type-caption:400 13px/18px var(--md-ref-typeface);--rp-type-control:600 14px/20px var(--md-ref-typeface);--rp-type-status:600 12px/16px var(--md-ref-typeface);--rp-outline-width:1px;--rp-menu-shadow:0 8px 28px rgba(0,0,0,.28);--rp-coin-pair-shadow:drop-shadow(0 4px 6px rgba(0,0,0,.25));--rp-rainbow:linear-gradient(90deg,#ff4566,#ff7a2e,#ffb31a,#ffe61a,#a6f21f,#2bea7c,#14e6cf,#1fd0ff,#3fa9ff,#8a7dff,#c45cff,#ff4fb4);--rp-rainbow-loop:linear-gradient(90deg,#ff4566,#ff7a2e,#ffb31a,#ffe61a,#a6f21f,#2bea7c,#14e6cf,#1fd0ff,#3fa9ff,#8a7dff,#c45cff,#ff4fb4,#ff4566,#ff7a2e,#ffb31a,#ffe61a,#a6f21f,#2bea7c,#14e6cf,#1fd0ff,#3fa9ff,#8a7dff,#c45cff,#ff4fb4,#ff4566);--rp-space-1:4px;--rp-space-2:8px;--rp-space-3:12px;--rp-space-4:16px;--rp-space-5:24px;--rp-space-6:32px;--rp-page-padding:16px;--rp-content-max:1040px;--rp-tap:44px;--rp-nav-height:80px;--rp-topbar-height:64px;--md-shape-xs:4px;--md-shape-sm:8px;--md-shape-md:12px;--md-shape-lg:16px;--md-shape-full:9999px;--rp-motion:150ms ease-out}
*,*::before,*::after{box-sizing:border-box}
body{margin:0;font:var(--md-type-body-large);font-variant-numeric:tabular-nums;font-feature-settings:"tnum";color:var(--md-sys-color-on-surface);background:var(--md-sys-color-surface);-webkit-text-size-adjust:100%}
a{color:var(--rp-primary-text)}
:focus-visible{outline:2px solid var(--md-sys-color-primary);outline-offset:2px}
h1{font:var(--md-type-headline);margin:var(--rp-space-4) 0}
h2{font:var(--md-type-title);margin:0 0 var(--rp-space-2)}
p{margin:0 0 var(--rp-space-3)}
button{font:inherit;color:inherit;cursor:pointer}
input[type=checkbox]{width:20px;height:20px;margin:0 var(--rp-space-2) 0 0;vertical-align:middle;accent-color:var(--md-sys-color-primary)}
.pbs-dark,.cws-dark{display:none}
.pbs-light,.cws-light{display:inline}
${SHOW_DARK(FIXED_DARK)}
html{scroll-padding-top:calc(var(--rp-topbar-height) + env(safe-area-inset-top) + var(--rp-space-2))}
header.top-bar{position:sticky;top:0;z-index:9;display:flex;align-items:center;gap:var(--rp-space-2);min-height:calc(var(--rp-topbar-height) + env(safe-area-inset-top));padding:env(safe-area-inset-top) var(--rp-page-padding) 0;background:var(--md-sys-color-surface-container)}
@supports (animation-timeline:scroll()){header.top-bar{animation:top-bar-lift linear both;animation-timeline:scroll();animation-range:0 8px}}
header form{display:flex}
.wordmark{display:inline-flex;align-items:center;font:var(--md-type-title-large);margin-right:auto;color:var(--md-sys-color-on-surface)}
.wordmark-name>span{margin-left:2px;padding:0 var(--rp-space-1);border-radius:var(--md-shape-xs);background:var(--md-sys-color-primary-container);color:var(--md-sys-color-on-primary-container)}
.wordmark-name{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
h1.section-title{flex:1;margin:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font:var(--md-type-title-large)}
main{max-width:40rem;margin:0 auto;padding:var(--rp-space-4) var(--rp-page-padding);overflow-wrap:break-word}
main:has(>.overview-grid){max-width:var(--rp-content-max)}
main:has(>.badges),main:has(>#rides>.ride-list){max-width:none}
main *{min-width:0}
footer{padding:var(--rp-space-5) var(--rp-page-padding);text-align:center}
footer img{height:24px}
.card{margin:0 0 var(--rp-space-3);padding:var(--rp-space-4);border-radius:var(--md-shape-lg);background:var(--md-sys-color-surface-container)}
.card-outlined{border:1px solid var(--md-sys-color-outline-variant);background:var(--md-sys-color-surface-container-low)}
.verdict{background:var(--md-sys-color-primary-container);color:var(--md-sys-color-on-primary-container)}
.rynke-deadline-date{font:var(--md-type-label);opacity:.8}
.rynke-summary .rynke-deadline-count{font:700 32px/38px var(--md-ref-typeface);margin-bottom:var(--rp-space-3)}
.rynke-summary .rynke-deadline-start{font:var(--md-type-body-large);margin-bottom:var(--rp-space-3)}
.rynke-verdict{font:var(--md-type-label)}
.rynke-summary{display:flex;align-items:flex-start;gap:var(--rp-space-4)}
.rynke-summary>div{flex:1;min-width:0}
.rynke-summary p{margin:0 0 var(--rp-space-2)}
.status-art{flex:none;border-radius:var(--md-shape-full);background:var(--rp-coin-face)}
.status-art-banner{width:128px;height:128px}
ul.rynke-missing{display:flex;flex-wrap:wrap;gap:var(--rp-space-2);list-style:none;margin:0 0 var(--rp-space-3);padding:0}
.verdict .chip{background:var(--rp-coin-ink);color:var(--rp-coin-face)}
.rynke-breakdown h3{font:var(--md-type-label);margin:var(--rp-space-5) 0 var(--rp-space-2)}
.breakdown-table{width:100%;border-collapse:collapse}
.breakdown-table th,.breakdown-table td{padding:var(--rp-space-2) 0;border-bottom:1px solid var(--md-sys-color-outline-variant);text-align:right}
.breakdown-table thead th,.breakdown-table thead td{padding-top:0}
.breakdown-table th[scope=row]{text-align:left;font:var(--md-type-label)}
.breakdown-table tbody td{width:4.5em;font-weight:700}
.breakdown-detail{display:block;font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.rynke-events .event-not-counting{color:var(--md-sys-color-on-surface-variant)}
.greeting{font:var(--md-type-title-large)}
.notice{margin:0 0 var(--rp-space-3);padding:var(--rp-space-3) var(--rp-space-4);border-radius:var(--md-shape-lg);background:var(--md-sys-color-surface-container)}
.notice-error{background:var(--md-sys-color-error-container);color:var(--md-sys-color-on-error-container)}
.notice-error a.button{background:var(--md-sys-color-error);color:var(--md-sys-color-error-container)}
.overview-grid{display:grid;gap:var(--rp-space-3)}
.overview-grid>*{margin:0}
.rynke-gauges .card{margin:0 0 var(--rp-space-3)}
.waiting{display:flex;flex-direction:column;align-items:center;gap:var(--rp-space-4);padding:var(--rp-space-6);text-align:center}
.coin-flip{position:relative;perspective:600px}
.waiting .coin-flip{width:192px;height:192px}
.coin-flip-turn{position:absolute;inset:0;transform-style:preserve-3d;animation:coin-flip 3.2s cubic-bezier(.45,0,.55,1) infinite}
.coin-flip .coin-art{position:absolute;inset:0;width:100%;height:100%;-webkit-backface-visibility:hidden;backface-visibility:hidden}
.coin-flip .coin-flip-back{transform:rotateY(180deg)}
.team-total{display:flex;align-items:center;gap:var(--rp-space-4);border:2px solid var(--rp-coin-rim);border-radius:24px;background:var(--rp-hero);color:var(--rp-on-hero)}
.team-total .coin-pair{flex:none;width:150px;height:132px}
.team-total .coin-pair .coin-pair-back{left:0;right:auto;top:auto;bottom:0;width:116px;height:116px}
.team-total .coin-pair .coin-pair-front{left:auto;right:0;top:0;width:80px;height:80px}
.team-total-text{display:flex;flex-direction:column;gap:2px;min-width:0}
.team-total p{margin:0}
.team-total-label{font:var(--md-type-body);color:var(--rp-hero-label)}
.team-total-value{font:600 16px/22px var(--md-ref-typeface);color:var(--rp-hero-accent)}
.team-total-value .rynke-amount{font:700 28px/34px var(--md-ref-typeface)}
.team-total-kind{font:var(--md-type-body)}
.team-total-week{padding-top:6px;font:var(--md-type-caption);color:var(--rp-hero-week)}
nav.kind-switch,nav.organiser-switch{display:flex;margin:0 0 var(--rp-space-3)}
.kind-switch .segmented,.organiser-switch .segmented{flex:1}
.kind-switch .segmented,.organiser-switch .segmented{gap:6px}
nav.organiser-switch .segmented svg{flex:none;width:20px;height:20px}
.my-place{display:flex;align-items:center;gap:var(--rp-space-3);padding:var(--rp-space-3) var(--rp-space-4);background:var(--md-sys-color-primary-container);color:var(--md-sys-color-on-primary-container)}
.place-badge{flex:none;display:flex;align-items:center;justify-content:center;width:48px;height:48px;border-radius:var(--md-shape-full);background:var(--rp-coin-ink);color:var(--rp-coin-yellow);font:700 20px/1 var(--md-ref-typeface)}
.my-place p{margin:0}
.my-place .place{font:600 16px/22px var(--md-ref-typeface)}
.my-place .place-next{padding-top:2px;font:var(--md-type-body)}
.quote-monkey{display:flex;align-items:flex-end;gap:10px;margin:0 0 -22px;padding-right:var(--rp-space-1)}
.quote-monkey-art{position:relative;z-index:1;flex:none;width:120px;height:120px;filter:var(--rp-quote-art-shadow)}
.quote{--rp-quote-edge:var(--rp-coin-ink);--rp-quote-fill:var(--rp-bubble);position:relative;flex:1;min-width:0;margin:0 0 30px;padding:12px 16px;border:2px solid var(--rp-quote-edge);border-radius:24px 24px 24px 8px;background:var(--rp-quote-fill);color:var(--rp-coin-ink)}
.quote::before,.quote::after{content:"";position:absolute;left:-24px;bottom:6px;width:26px;height:32px;-webkit-mask:var(--rp-quote-tail) center/100% 100% no-repeat;mask:var(--rp-quote-tail) center/100% 100% no-repeat}
.quote::before{--rp-quote-tail:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 26 32'%3E%3Cpath d='M36,32 C25,26 14,22 2,8 C16,12 26,9 36,8 Z' stroke='%23000' stroke-width='4' stroke-linejoin='round'/%3E%3C/svg%3E");background:var(--rp-quote-edge)}
.quote::after{--rp-quote-tail:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 26 32'%3E%3Cpath d='M36,32 C25,26 14,22 2,8 C16,12 26,9 36,8 Z'/%3E%3C/svg%3E");background:var(--rp-quote-fill)}
.quote p{margin:0}
.quote p:last-child{font:600 16px/22px var(--md-ref-typeface)}
.badge-hints{margin:var(--rp-space-4) 0 var(--rp-space-1)}
.badge-hint{display:flex;align-items:flex-end;gap:10px;max-width:640px;padding-right:var(--rp-space-1);color:inherit;text-decoration:none}
.badge-hint .quote-monkey-art{width:104px;height:104px}
.badge-hint .quote{display:block;margin:0 0 26px}
.badge-hint-label{display:block;margin:0 0 2px;font:700 12px/16px var(--md-ref-typeface);letter-spacing:.06em;text-transform:uppercase;opacity:.75}
.badge-hint-text{display:block;font:600 16px/22px var(--md-ref-typeface)}
.badge-hint-more{display:inline-flex;align-items:center;gap:2px;margin-top:6px;font:600 14px/20px var(--md-ref-typeface);text-decoration:underline;text-underline-offset:3px}
.badge-hint-more svg{width:18px;height:18px}
.badge-card{scroll-margin-top:calc(var(--rp-topbar-height) + env(safe-area-inset-top) + 128px)}
.badge-card:target{outline:4px solid var(--md-sys-color-primary-container);outline-offset:2px;box-shadow:0 0 0 7px var(--md-sys-color-on-surface);animation:rp-hint-target 2.4s ease-in forwards}
@keyframes rp-hint-target{0%,70%{outline-color:var(--md-sys-color-primary-container);box-shadow:0 0 0 7px var(--md-sys-color-on-surface)}100%{outline-color:transparent;box-shadow:0 0 0 7px transparent}}
@media (prefers-reduced-motion:reduce){.badge-card:target{animation-timing-function:steps(1,end)}}
.peloton,.team-chart{margin-inline:0}
.peloton figcaption,.team-chart figcaption{display:flex;align-items:baseline;justify-content:space-between;gap:var(--rp-space-2);font:var(--md-type-title)}
.team-chart-kind{font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.team-hint{margin:var(--rp-space-1) 0 var(--rp-space-3);font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.before-window{position:relative;margin:0 0 var(--rp-space-3)}.before-window .card{margin:0}.before-window-card{filter:blur(1.5px) grayscale(.7);opacity:.4;pointer-events:none;user-select:none}.before-window-note{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:max-content;max-width:calc(100% - 2 * var(--rp-space-4));margin:0;padding:var(--rp-space-3) var(--rp-space-4);border-radius:var(--md-shape-lg);border:1px solid var(--md-sys-color-outline-variant);background:var(--md-sys-color-surface);color:var(--md-sys-color-on-surface);font:var(--md-type-body);text-align:center;box-shadow:var(--rp-share-shadow)}
.rank-controls{margin:0 0 var(--rp-space-3)}.rank-controls .rank-label{margin:0 0 var(--rp-space-1)}.rank-controls .rank-label~.rank-label{margin-top:var(--rp-space-2)}.rank-controls nav.list-scope{margin:0}
.chart-axis{display:flex;justify-content:space-between;gap:var(--rp-space-2);margin:6px 0 0;font:400 12px/16px var(--md-ref-typeface);color:var(--md-sys-color-on-surface-variant)}
.peloton-road{display:block;width:100%;height:auto;overflow:visible}
.peloton-coin{cursor:pointer;outline:0;-webkit-tap-highlight-color:transparent}
.peloton-bubble{display:none;pointer-events:none}
.peloton-coin:hover .peloton-bubble,.peloton-coin:focus .peloton-bubble{display:inline}
.peloton-bubble rect,.peloton-bubble path{fill:var(--md-sys-color-on-surface)}
.peloton-bubble text{fill:var(--md-sys-color-surface);font:700 11px var(--md-ref-typeface)}
.peloton-road .road{fill:var(--rp-road)}
.peloton-road .road-middle{fill:none;stroke:var(--rp-coin-yellow);stroke-width:2;stroke-dasharray:6 4;opacity:.6}
.peloton-road .road-gap{fill:var(--md-sys-color-surface-container)}
.peloton-road .road-gap-edge{fill:none;stroke:var(--rp-coin-yellow);stroke-width:1.5}
.rtp{display:grid;gap:var(--rp-space-3)}
.rtp-title{margin:0 0 var(--rp-space-3);font:var(--md-type-title)}
.rtp-road{margin-bottom:var(--rp-space-3)}
.rtp-road .rtp-done{fill:none;stroke:var(--rp-coin-yellow);stroke-width:5;stroke-linecap:round}
.rtp-road .rtp-stop{fill:var(--rp-road);stroke:var(--rp-coin-yellow);stroke-width:1.5;opacity:.7}
.rtp-road .rtp-stop.done{fill:var(--rp-coin-yellow);opacity:1}
.rtp-road .rtp-place{fill:var(--rp-coin-face);opacity:.75;font:600 10px var(--md-ref-typeface)}
.rtp-road .peloton-you path{fill:var(--rp-coin-yellow)}
.rtp-figures{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:var(--rp-space-2)}
.rtp-figure{display:flex;flex-direction:column;min-width:0;padding:10px 9px;border-radius:12px;background:var(--md-sys-color-surface-container-low)}
.rtp-value{font:700 18px/24px var(--md-ref-typeface);overflow-wrap:break-word;hyphens:auto}
.rtp-sub{hyphens:auto;font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.rtp-you{margin:var(--rp-space-3) 0 0;font:var(--md-type-body)}
.rtp-list-title{margin:0 0 var(--rp-space-2);font:600 14px/20px var(--md-ref-typeface)}
.rtp-legs{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:minmax(56px,max-content) 1fr auto 26px;gap:2px 8px}
.rtp-leg{display:grid;grid-column:1/-1;grid-template-columns:subgrid;align-items:center;gap:8px;padding:7px 8px;border-radius:10px}
.rtp-day{display:flex;flex-direction:column;align-items:flex-start;gap:3px;font:600 12px/16px var(--md-ref-typeface);color:var(--md-sys-color-on-surface-variant)}
.rtp-name{display:flex;flex-direction:column;min-width:0;font:var(--md-type-body)}
.rtp-name small{font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.rtp-km{font:600 14px/20px var(--md-ref-typeface);white-space:nowrap}
.rtp-km.muted{font-weight:400;color:var(--md-sys-color-on-surface-variant)}
.rtp-check{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--rp-coin-yellow);color:var(--rp-coin-ink);font:700 13px/1 var(--md-ref-typeface)}
.rtp-check.empty{background:none;border:1.5px dashed var(--md-sys-color-outline-variant)}
.rtp-leg.now{background:var(--rp-coin-yellow);color:var(--rp-coin-ink)}
.rtp-leg.now .rtp-day,.rtp-leg.now small,.rtp-leg.now .rtp-km.muted{color:var(--rp-coin-ink)}
.rtp-leg.now .rtp-check.empty{border-color:var(--rp-coin-ink)}
.rtp-now-tag{padding:2px 6px;border-radius:8px;background:var(--rp-coin-ink);color:var(--rp-coin-yellow);font:700 10px/14px var(--md-ref-typeface)}
@media (min-width:840px){.rtp{grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);column-gap:var(--rp-space-5,28px)}.rtp-value{font-size:20px;line-height:26px}}
.peloton-you rect{fill:var(--rp-coin-yellow)}
.peloton-you text{fill:var(--rp-coin-ink);font:700 11px var(--md-ref-typeface)}
.week-bars{display:block;width:100%;height:120px;border-bottom:1px solid var(--md-sys-color-outline)}
.week-bars rect{fill:var(--rp-bar)}
.week-bars rect.current{fill:var(--rp-coin-yellow);stroke:var(--md-sys-color-on-surface);stroke-width:1.5}
.week-bars path{fill:none;stroke:var(--md-sys-color-on-surface);stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
.chart-best{margin:var(--rp-space-3) 0;padding:var(--rp-space-2) var(--rp-space-3);border-radius:var(--md-shape-md);background:var(--rp-ok-container);color:var(--rp-on-ok-container);font:var(--md-type-caption)}
.leaderboard{padding:var(--rp-space-4) var(--rp-space-2) var(--rp-space-2);border:1px solid var(--md-sys-color-outline-variant);background:var(--md-sys-color-surface-container-low)}
.leaderboard-head{display:flex;align-items:baseline;justify-content:space-between;gap:var(--rp-space-2);padding:0 var(--rp-space-2);font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.leaderboard h2{margin:0;font:var(--md-type-title);color:var(--md-sys-color-on-surface)}
.leaderboard .team-hint{margin:var(--rp-space-1) var(--rp-space-2) var(--rp-space-2)}
nav.list-scope{display:flex;gap:var(--rp-space-2);margin:0 var(--rp-space-2) 10px}
.leaderboard ol{display:grid;gap:var(--rp-space-1);margin:0;padding:0;list-style:none}
li.row{display:flex;align-items:center;gap:10px;min-height:52px;padding:var(--rp-space-1) var(--rp-space-3) var(--rp-space-1) var(--rp-space-2);border-radius:var(--md-shape-md)}
li.row.you{background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container)}
.row-place{flex:none;width:36px;text-align:center;font:700 22px/28px var(--md-ref-typeface)}
.row-line{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}
.row-you{font:700 13px/18px var(--md-ref-typeface)}
.row-figures{flex:none;display:flex;flex-direction:column;align-items:flex-end}
.row-total{display:inline-flex;align-items:center;gap:6px;font:700 18px/24px var(--md-ref-typeface)}
.row-total .coin-mini{width:18px;height:18px}
.row-other{display:inline-flex;align-items:center;gap:4px;font:400 12px/16px var(--md-ref-typeface);opacity:.8}
.row-other .coin-mini{width:12px;height:12px}
.sparkline{display:block;width:96px;height:22px}
.sparkline polyline,.sparkline path{fill:none;stroke:var(--md-sys-color-on-surface-variant);stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
li.row.you .sparkline polyline,li.row.you .sparkline path{stroke:currentColor}
.rank-label{margin:var(--rp-space-3) var(--rp-space-2) var(--rp-space-1);font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
nav.rank-by,nav.rank-period{flex-wrap:wrap;gap:var(--rp-space-2) 4px}
nav.rank-by .segmented,nav.rank-period .segmented{flex:1 1 auto;display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:0 6px}
.ride-team-line{margin:var(--rp-space-3) var(--rp-space-2);font:600 13px/18px var(--md-ref-typeface);color:var(--md-sys-color-on-surface-variant)}
.ride-bar{display:block;height:8px;margin-top:6px;border-radius:4px;background:color-mix(in srgb,currentColor 14%,transparent);overflow:hidden}
.ride-bar>span{display:block;height:100%;border-radius:4px;background:currentColor}
.my-place .place-typical{padding-top:var(--rp-space-2);font:600 14px/20px var(--md-ref-typeface)}
.list-hidden{margin:var(--rp-space-1) 0;text-align:center;font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.chart-table table{width:100%;border-collapse:collapse;font:var(--md-type-caption);font-variant-numeric:tabular-nums}
.chart-table th,.chart-table td{padding:var(--rp-space-1) var(--rp-space-2);border-bottom:1px solid var(--md-sys-color-outline-variant);text-align:right}
.chart-table th:first-child,.chart-table td:first-child{text-align:left}
.organiser-form{display:grid;gap:var(--rp-space-3);margin:0 0 var(--rp-space-5)}
.organiser-form label{display:grid;gap:var(--rp-space-1);font:var(--md-type-label)}
.organiser-form input,.organiser-form select,input.rider-search,.org-graphs-panel input[type=search],.org-graphs-date input{box-sizing:border-box;width:100%;min-height:var(--rp-tap);padding:0 var(--rp-space-3);border:1px solid var(--md-sys-color-outline);border-radius:var(--md-shape-xs);background:var(--md-sys-color-surface);color:var(--md-sys-color-on-surface);font:var(--md-type-body-large)}
.organiser-form button{justify-self:start}
.organiser-form .field-hint{font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.tour-day-facts{display:grid;grid-template-columns:auto 1fr;gap:var(--rp-space-1) var(--rp-space-4);margin:0 0 var(--rp-space-2);font:var(--md-type-body-large);max-width:40rem}
.tour-day-facts dt{font:var(--md-type-label);color:var(--md-sys-color-on-surface-variant);align-self:center}
.tour-day-facts dd{margin:0}
.tour-day-lock{margin:0 0 var(--rp-space-4);font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant);max-width:40rem}
.leg-preview{padding:var(--rp-space-3) var(--rp-space-4);border-radius:var(--md-shape-lg);background:var(--md-sys-color-surface-container);display:grid;gap:var(--rp-space-1)}
.leg-preview span{font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.leg-preview strong{font:var(--md-type-title)}
ul.organiser-events{margin:0;padding:0;list-style:none}
.organiser-event{margin:0 0 var(--rp-space-3);padding:var(--rp-space-3) var(--rp-space-4);border-radius:var(--md-shape-lg);background:var(--md-sys-color-surface-container)}
.organiser-event>a{display:grid;min-height:var(--rp-tap);color:inherit;text-decoration:none}
.organiser-event:has(>.event-toggle){display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:var(--rp-space-3);align-items:center}
.organiser-event>.event-toggle{grid-column:2;grid-row:1/span 2}
.organiser-event>.change-record{grid-column:1}
.organiser-event-title{font:var(--md-type-title);color:var(--rp-primary-text)}
.organiser-event-name{overflow-wrap:anywhere}
.change-record{margin:var(--rp-space-1) 0 0;font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
ul.attendance-list{margin:0 0 var(--rp-space-4);padding:0;list-style:none}
.attendance-rider{display:flex;flex-wrap:wrap;align-items:center;gap:var(--rp-space-2);min-height:var(--rp-tap)}
.attendance-rider label{display:flex;flex:1;align-items:center;min-height:var(--rp-tap);cursor:pointer}
.organiser-confirm{margin:var(--rp-space-5) 0 0}
.organiser-confirm>summary{color:var(--md-sys-color-error)}
.chip,.status-chip{display:inline-flex;align-items:center;min-height:28px;padding:0 10px;border-radius:var(--md-shape-sm);font:var(--rp-type-status);background:var(--rp-neutral-container);color:var(--rp-on-neutral-container)}
.ride-counting .chip{background:var(--rp-ok-container);color:var(--rp-on-ok-container)}
.ride-not-counting .chip{background:var(--md-sys-color-error-container);color:var(--md-sys-color-on-error-container)}
.ride-not-yet .chip,.ride-no-longer .chip{background:var(--rp-push-container);color:var(--rp-on-push-container)}
ol.ride-list{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr));gap:var(--rp-space-3)}
.ride-card{min-width:0;padding:var(--rp-space-3) var(--rp-space-4);border-radius:var(--md-shape-lg);background:var(--md-sys-color-surface-container)}
.ride-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--rp-space-2)}
.ride-head>*{min-width:0}
.ride-date{font:var(--md-type-title)}
dl.ride-figures{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--rp-space-2);margin:var(--rp-space-2) 0}
dl.ride-figures>div{min-width:0}
dl.ride-figures dt{font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
dl.ride-figures dd{margin:0;font:var(--md-type-title);white-space:nowrap}
.ride-card p{margin:var(--rp-space-1) 0}
.ride-meta,.ride-note{font:var(--md-type-body);color:var(--md-sys-color-on-surface-variant)}
.ride-why{font:var(--md-type-body)}
summary,.more>summary,.ride-why>summary{display:flex;align-items:center;gap:var(--rp-space-2);min-height:var(--rp-tap);cursor:pointer;list-style:none;color:var(--rp-primary-text);font:var(--rp-type-control)}
summary::-webkit-details-marker{display:none}
summary::after{content:"";flex:none;width:14px;height:14px;background:currentColor;-webkit-mask:${CHEVRON} center/contain no-repeat;mask:${CHEVRON} center/contain no-repeat;transition:transform var(--rp-motion)}
details[open]>summary::after{transform:rotate(180deg)}
.ride-why ul,.ride-why ol,.ride-why p{margin:var(--rp-space-1) 0}
.ride-fix ol{padding-left:20px}
.ride-fix li+li{margin-top:var(--rp-space-1)}
a.strava-activity{font-weight:700;text-decoration:underline}
.ride-name{overflow-wrap:anywhere;color:var(--md-sys-color-on-surface)}
.ride-reasons{padding-left:20px}
.tap{display:inline-flex;align-items:center;min-height:var(--rp-tap);min-width:var(--rp-tap)}
.button,.button-outlined,.button-text,.danger,button:not([class],[role=switch]){display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:var(--rp-tap);min-width:var(--rp-tap);padding:0 20px;text-align:center;border:var(--rp-outline-width) solid transparent;border-radius:var(--md-shape-full);font:var(--rp-type-control);text-decoration:none;cursor:pointer}
.button{border:0;background:var(--md-sys-color-primary);color:var(--md-sys-color-on-primary)}
.button-outlined,button:not([class],[role=switch]){border-color:var(--md-sys-color-outline);background:none;color:var(--rp-primary-text)}
.button-text{padding:0 var(--rp-space-3);border:0;background:none;color:var(--rp-primary-text)}
.button>svg,.button-outlined>svg{flex:none;width:18px;height:18px}
.danger{border-color:var(--md-sys-color-error);background:none;color:var(--md-sys-color-error)}
button:has(>img.cws){display:inline-block;min-height:0;padding:0;border:0;border-radius:0;background:none}
.cws{height:48px}
.button,.button-outlined,.button-text,.danger,.segmented,.segmented-group label,.icon-button{position:relative;overflow:hidden;-webkit-tap-highlight-color:transparent;transition:transform var(--rp-motion)}
.button::before,.button-outlined::before,.button-text::before,.danger::before,.segmented::before,.segmented-group label::before,.icon-button::before{content:"";position:absolute;inset:0;border-radius:inherit;background:currentColor;opacity:0;pointer-events:none;transition:opacity var(--rp-motion)}
@media (hover:hover){.button:hover::before,.button-outlined:hover::before,.button-text:hover::before,.danger:hover::before,.segmented:hover::before,.segmented-group label:hover::before,.icon-button:hover::before{opacity:.08}.button:hover{box-shadow:0 1px 3px var(--md-sys-color-outline)}.button:hover::before{opacity:.18}}
:root:not(.ripples) .button:active::before,:root:not(.ripples) .button-outlined:active::before,:root:not(.ripples) .button-text:active::before,:root:not(.ripples) .danger:active::before,:root:not(.ripples) .segmented:active::before,:root:not(.ripples) .segmented-group label:active::before,:root:not(.ripples) .icon-button:active::before{opacity:.12}
:root:not(.ripples) .button:active::before{opacity:.24}
@media (prefers-reduced-motion:no-preference){.button:active,.button-outlined:active,.button-text:active,.danger:active,.icon-button:active{transform:scale(.96)}}
.ripple{position:absolute;border-radius:50%;background:currentColor;opacity:.16;pointer-events:none;transform:scale(0)}
.button .ripple{opacity:.28}
.button[aria-busy=true],.button-outlined[aria-busy=true],.danger[aria-busy=true],.segmented[aria-busy=true]{pointer-events:none}
.button[aria-busy=true]::after,.button-outlined[aria-busy=true]::after,.danger[aria-busy=true]::after,.segmented[aria-busy=true]::after{content:"";flex:none;width:16px;height:16px;margin-left:var(--rp-space-2);border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:busy-spin .8s linear infinite}
.segmented,.segmented-group label{display:inline-flex;align-items:center;justify-content:center;min-height:var(--rp-tap);min-width:var(--rp-tap);padding:0 var(--rp-space-4);border:var(--rp-outline-width) solid var(--md-sys-color-outline);background:none;color:var(--md-sys-color-on-surface);font:var(--rp-type-control);text-decoration:none;cursor:pointer}
.segmented+.segmented,.segmented-group label+label{margin-left:calc(-1 * var(--rp-outline-width))}
.segmented:first-of-type,.segmented-group label:first-of-type{border-radius:var(--md-shape-full) 0 0 var(--md-shape-full)}
.segmented:last-of-type,.segmented-group label:last-of-type{border-radius:0 var(--md-shape-full) var(--md-shape-full) 0}
.segmented[aria-current],.segmented[aria-pressed=true],.segmented-group label:has(:checked){background:var(--md-sys-color-primary-container);color:var(--md-sys-color-on-primary-container)}
.segmented-group{display:flex;margin:0 0 var(--rp-space-2);padding:0;border:0}
.segmented-group input{position:absolute;opacity:0;pointer-events:none}
.segmented-group label:has(:focus-visible){outline:2px solid var(--md-sys-color-primary);outline-offset:2px}
.chip[aria-pressed],.segmented-group.badges-filter label,.list-scope .segmented{min-height:var(--rp-tap);margin:0;padding:0 var(--rp-space-3);border:solid transparent;border-width:4px 0;border-radius:var(--md-shape-sm)/12px;background:none;box-shadow:inset 0 0 0 var(--rp-outline-width) var(--md-sys-color-outline);color:var(--md-sys-color-on-surface);font:var(--rp-type-control);cursor:pointer}
.chip[aria-pressed=true],.segmented-group.badges-filter label:has(:checked),.list-scope .segmented[aria-current]{background:var(--md-sys-color-primary-container) padding-box;box-shadow:inset 0 0 0 var(--rp-outline-width) var(--rp-selected-edge);color:var(--md-sys-color-on-primary-container)}
.segmented-group.badges-filter label::before,.list-scope .segmented::before{border-radius:var(--md-shape-sm)}
[role=switch]{position:relative;min-height:var(--rp-tap);min-width:var(--rp-tap);width:60px;padding:0;border:0;background:none}
[role=switch]::before{content:"";position:absolute;left:4px;top:6px;width:52px;height:32px;border:calc(2 * var(--rp-outline-width)) solid var(--md-sys-color-outline);border-radius:var(--md-shape-full);background:var(--md-sys-color-surface-container-high)}
[role=switch]::after{content:"";position:absolute;left:12px;top:14px;width:16px;height:16px;border-radius:var(--md-shape-full);background:var(--md-sys-color-outline);transition:left var(--rp-motion)}
[role=switch][aria-checked=true]::before{border-color:var(--md-sys-color-primary);background:var(--md-sys-color-primary)}
[role=switch][aria-checked=true]::after{left:32px;top:10px;width:24px;height:24px;background:var(--md-sys-color-on-primary)}
.settings-page,.settings-col{display:flex;flex-direction:column;gap:var(--rp-space-5)}
.settings-profile{display:grid;grid-template-columns:auto minmax(0,1fr);gap:var(--rp-space-3) var(--rp-space-4);align-items:center;padding:var(--rp-space-4);border-radius:var(--md-shape-lg);background:var(--md-sys-color-surface-container)}
.settings-avatar{width:56px;height:56px;border-radius:var(--md-shape-full);display:grid;place-items:center;background:var(--md-sys-color-primary-container);color:var(--md-sys-color-on-primary-container);font:var(--md-type-headline)}
.settings-name{margin:0;font:var(--md-type-title-large)}
.settings-chip{display:inline-flex;align-items:center;gap:6px;margin-top:var(--rp-space-1);padding:2px 10px 2px 8px;border-radius:var(--md-shape-full);font:var(--rp-type-status);background:var(--rp-ok-container);color:var(--rp-on-ok-container)}
.settings-chip::before{content:"";width:8px;height:8px;border-radius:50%;background:currentColor}
.settings-chip.is-warn{background:var(--md-sys-color-error-container);color:var(--md-sys-color-on-error-container)}
.settings-profile-text{grid-column:1/-1;margin:0;font:var(--md-type-body);color:var(--md-sys-color-on-surface-variant)}
.settings-profile-actions{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:var(--rp-space-2);margin:0}
.settings-section>h2{margin:0 0 var(--rp-space-2) var(--rp-space-4);font:var(--md-type-label);color:var(--md-sys-color-on-surface-variant)}
.settings-note{margin:var(--rp-space-2) var(--rp-space-4) 0;font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.settings-list{margin:0;padding:0;list-style:none;border-radius:var(--md-shape-lg);background:var(--md-sys-color-surface-container);overflow:hidden}
.settings-list>li{margin:-1px 0 0;border-top:1px solid var(--md-sys-color-outline-variant)}
.settings-list form{margin:0}
.settings-row{display:flex;align-items:center;gap:var(--rp-space-4);box-sizing:border-box;width:100%;min-height:64px;padding:var(--rp-space-2) var(--rp-space-4);border:0;border-radius:0;background:none;color:var(--md-sys-color-on-surface);font:var(--md-type-body-large);text-align:start;text-decoration:none;cursor:pointer}
summary.settings-row::after{margin-left:calc(-1 * var(--rp-space-2));color:var(--md-sys-color-on-surface-variant)}
.settings-row:hover{background:color-mix(in srgb,var(--md-sys-color-on-surface) 6%,transparent)}
.settings-row.is-static{cursor:default}
.settings-row.is-static:hover{background:none}
.settings-icon{flex:none;width:40px;height:40px;border-radius:var(--md-shape-full);display:grid;place-items:center;background:var(--md-sys-color-surface-container-high);color:var(--md-sys-color-on-surface-variant)}
.settings-icon svg{width:22px;height:22px}
.settings-text{flex:1;min-width:0;display:flex;flex-direction:column}
.settings-title{font:var(--md-type-body-large);font-weight:500}
.settings-sub{margin:0;font:var(--md-type-body);color:var(--md-sys-color-on-surface-variant)}
.settings-sub.is-warn{color:var(--md-sys-color-error)}
.settings-value{flex:none;font:var(--md-type-label);color:var(--md-sys-color-on-surface-variant)}
.settings-row>[role=switch]{flex:none;margin-right:-8px}
.settings-panel{padding:0 var(--rp-space-4) var(--rp-space-4) calc(var(--rp-space-4) * 2 + 40px);font:var(--md-type-body)}
.settings-panel p{margin:0 0 var(--rp-space-2)}
.settings-panel>:last-child,.settings-panel .notice p:last-child{margin-bottom:0}
.settings-panel .notice{margin:0;padding:0;background:none}
.settings-panel.is-wide{padding-left:var(--rp-space-3);padding-right:var(--rp-space-3)}
.settings-panel .lang-list{grid-template-columns:repeat(2,minmax(0,1fr))}
.settings-danger .settings-row{color:var(--md-sys-color-error)}
.settings-danger .settings-icon{background:var(--md-sys-color-error-container);color:var(--md-sys-color-on-error-container)}
.lang-menu{position:relative}
.lang-menu>summary.lang-button{gap:6px;padding:0 var(--rp-space-2);border-radius:var(--md-shape-full);color:var(--md-sys-color-on-surface)}
.lang-button svg{flex:none;width:20px;height:20px}
.lang-menu[open]>.lang-list{position:absolute;right:0;top:100%;z-index:13;width:220px;max-width:calc(100vw - 16px);max-height:min(560px,calc(100dvh - 76px));overflow-y:auto;padding:8px;border:1px solid var(--md-sys-color-outline-variant);border-radius:16px;background:var(--md-sys-color-surface-container-high);box-shadow:var(--rp-menu-shadow)}
.lang-list{display:grid;gap:2px;margin:0}
.lang-option{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-height:var(--rp-tap);padding:0 12px;border:0;border-radius:var(--md-shape-sm);background:none;color:var(--md-sys-color-on-surface);font:var(--rp-type-control);text-align:start;cursor:pointer}
.lang-option:hover{background:color-mix(in srgb,var(--md-sys-color-on-surface) 8%,transparent)}
.lang-option[aria-current=true]{background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container);font-weight:600}
.lang-option svg{flex:none;width:18px;height:18px}
[hidden]{display:none!important}
.page-loading{position:fixed;top:env(safe-area-inset-top);left:0;right:0;height:4px;overflow:hidden;background:var(--md-sys-color-outline-variant);pointer-events:none;z-index:12}
.page-loading::before{content:"";position:absolute;top:0;bottom:0;left:0;width:40%;background:var(--md-sys-color-primary);animation:page-loading 1.2s cubic-bezier(.4,0,.2,1) infinite}
@media (prefers-reduced-motion:reduce){.page-loading::before{width:100%;animation:none}}
.sprite{position:absolute;width:0;height:0;overflow:hidden}
.coin{display:inline-block;flex:none;vertical-align:middle}
.coin-mark{width:32px;height:32px;margin-right:var(--rp-space-2)}
.coin-hero{width:160px;height:160px}
.coin-large{width:144px;height:144px}
.coin-mini{width:20px;height:20px}
.coin-team{--rp-coin-mini-face:var(--rp-coin-team)}
.c-rim{fill:var(--rp-coin-rim)}
.c-ink{fill:var(--rp-coin-ink)}
.c-face{fill:var(--rp-coin-face)}
.c-chain{fill:none;stroke:var(--rp-coin-rim)}
.c-star{fill:var(--rp-coin-yellow)}
.c-yellow{fill:var(--rp-coin-yellow);stroke:var(--rp-coin-ink)}
.c-fur{fill:var(--rp-coin-fur);stroke:var(--rp-coin-ink)}
.c-muzzle{fill:var(--rp-coin-muzzle)}
.c-line{fill:none;stroke:var(--rp-coin-ink)}
.c-sky{fill:var(--rp-coin-sky)}
.c-glass{fill:var(--rp-coin-glass);stroke:var(--rp-coin-ink)}
.c-brick{fill:var(--rp-coin-brick);stroke:var(--rp-coin-ink)}
.c-water{fill:var(--rp-coin-water)}
.c-mini{fill:var(--rp-coin-mini-face,var(--rp-coin-yellow));stroke:var(--rp-coin-ink)}
.hero{display:flex;align-items:center;gap:var(--rp-space-4);padding:var(--rp-space-4);border:2px solid var(--rp-coin-rim);border-radius:24px;background:var(--rp-hero);color:var(--rp-on-hero)}
.hero .coin-hero{width:128px;height:128px}
.hero p{margin:0}
.hero .greeting{font:var(--md-type-body)}
.hero-total{font:var(--md-type-label);color:var(--rp-hero-accent)}
.rynke-amount{display:block;font:700 24px/28px var(--md-ref-typeface)}
.hero-team{color:var(--rp-coin-team)}
.celebrate{display:flex;align-items:center;gap:var(--rp-space-3);padding:var(--rp-space-3) var(--rp-space-4);border-radius:var(--md-shape-lg);background:var(--rp-ok-container);color:var(--rp-on-ok-container)}
.celebrate p{margin:0;font-weight:600}
.celebrate-coins{display:flex}
.celebrate-coins .coin-mini{width:28px;height:28px;animation:coin-drop 700ms cubic-bezier(.3,1.4,.5,1) both}
.celebrate-coins .coin-mini+.coin-mini{margin-left:-12px;animation-delay:150ms}
.coin-row{display:flex;gap:var(--rp-space-1);margin:0 0 var(--rp-space-2)}
.coin-row .coin-mini{width:24px;height:24px}
.coin-slot{width:24px;height:24px;border:2px dashed var(--md-sys-color-outline);border-radius:var(--md-shape-full)}
.chip .coin-mini{margin-right:6px}
dl.ride-figures dd .coin-mini{width:18px;height:18px;vertical-align:-3px}
#rides .coin-large{display:block;width:96px;height:96px;margin:var(--rp-space-4) auto}
.landing-hero{display:flex;flex-direction:column;align-items:center;gap:var(--rp-space-2);margin:var(--rp-space-4) 0;text-align:center}
.landing-hero h1{margin:0}
.team-name{margin:0;font:var(--md-type-title-large);font-weight:700}
.coin-pair{position:relative;width:250px;height:170px}
.coin-pair .coin-art{position:absolute;width:160px;height:160px;filter:var(--rp-coin-pair-shadow)}
.coin-pair-front{left:0;top:0}
.coin-pair-back{right:0;top:10px}
.wizard{scroll-margin-top:calc(var(--rp-topbar-height) + env(safe-area-inset-top) + var(--rp-space-3))}
.wizard-progress{margin:0 0 var(--rp-space-1);font:var(--md-type-label-small);color:var(--md-sys-color-on-surface-variant)}
.wizard h2{margin:0 0 var(--rp-space-3)}
.wizard h2:focus{outline:0}
.wizard-nav{display:flex;gap:var(--rp-space-2);margin-top:var(--rp-space-4)}
.wizard-nav:empty{display:none}
.wizard-nav [data-wizard-next]{margin-left:auto}
.wizard-nav .button:disabled{opacity:.38;cursor:default;box-shadow:none}
.strava-notice{margin:0 0 var(--rp-space-4);padding:var(--rp-space-4);border:2px solid var(--rp-coin-ink);border-radius:var(--md-shape-lg);background:var(--rp-coin-yellow);color:var(--rp-coin-ink)}
.strava-notice h3{margin:0 0 var(--rp-space-2);font:var(--md-type-title);font-weight:700}
.strava-notice ol{margin:0;padding-left:20px}
.strava-notice li+li{margin-top:var(--rp-space-2)}
.strava-notice [data-wizard-ok][hidden]{display:none}
button:disabled:has(>img.cws){opacity:.38;filter:grayscale(1);cursor:default}
.strava-notice [data-wizard-ok]{display:flex;width:100%;margin-top:var(--rp-space-4);background:var(--rp-coin-ink);color:var(--rp-coin-yellow)}
.club-link{display:flex;align-items:center;justify-content:center;gap:var(--rp-space-2);box-sizing:border-box;width:100%;min-height:var(--rp-tap);padding:0 20px;border:2px solid var(--rp-coin-ink);border-radius:var(--md-shape-full);background:var(--rp-coin-yellow);color:var(--rp-coin-ink);font:700 15px/1.2 var(--md-ref-typeface);text-align:center;text-decoration:none}
.club-link svg{flex:none}
.reference-note{margin:var(--rp-space-2) 0;color:var(--md-sys-color-on-surface-variant);font-size:13px;line-height:18px}
.consent-tick{display:flex;gap:var(--rp-space-3);align-items:flex-start;padding:var(--rp-space-3);border:2px solid var(--md-sys-color-outline-variant);border-radius:12px;background:var(--md-sys-color-surface);cursor:pointer}
.consent-tick:has(input:checked){border-color:var(--md-sys-color-primary);background:var(--md-sys-color-primary-container);color:var(--md-sys-color-on-primary-container)}
.wizard-hint{margin:var(--rp-space-2) 0 0;color:var(--md-sys-color-on-surface-variant);font:var(--md-type-caption)}
.consent-tick input{flex:none;width:22px;height:22px;margin:0;accent-color:var(--rp-coin-ink)}
.rides-total,.rides-newest{margin:0 0 var(--rp-space-2)}
.rides-more{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:var(--rp-space-2);min-height:var(--rp-tap);margin-top:var(--rp-space-3)}
.rides-status{margin:0;color:var(--md-sys-color-on-surface-variant)}
.rides-more[data-state=loading] .rides-status::before{content:"";display:inline-block;width:16px;height:16px;margin-right:var(--rp-space-2);vertical-align:-3px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:busy-spin .8s linear infinite}
@media (prefers-reduced-motion:reduce){.rides-more[data-state=loading] .rides-status::before{animation:none}}
.rides-more[data-state=added] .rides-status{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
figure.gauge{display:block;width:100%;margin:0}
figure.gauge figcaption{display:flex;align-items:center;gap:var(--rp-space-2);margin:0 0 var(--rp-space-2);font:var(--md-type-body)}
.gauge-step{white-space:nowrap}
.gauge-step .coin-mini{width:18px;height:18px;margin-left:4px;vertical-align:-4px}
.gauge-bar{display:flex;height:12px;background:var(--rp-track);border-radius:var(--md-shape-sm);overflow:hidden}
.gauge-part,.gauge-fill{display:block;height:100%}
.gauge-part+.gauge-part{border-left:2px solid var(--md-sys-color-surface-container)}
.gauge-fill,.gauge-part-1{background:var(--rp-part-1)}
.gauge-part-2{background:var(--rp-part-2)}
.gauge-part-3{background:var(--rp-part-3)}
.gauge-part-4{background:var(--rp-part-4)}
.gauge-part-5{background:var(--rp-part-5)}
.gauge-part-6{background:var(--rp-part-6)}
.gauge-reached .gauge-fill{background:var(--rp-reached)}
.gauge-card-training{border-left:6px solid var(--rp-coin-yellow)}
.gauge-card-team{border-left:6px solid var(--rp-coin-team)}
.progress-rules,.progress-help{font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.progress-periods{display:flex;flex-wrap:wrap;align-items:center;gap:var(--rp-space-2);margin:0 0 var(--rp-space-3)}
.progress-chart{margin:0 0 var(--rp-space-3);padding:var(--rp-space-3);border-radius:var(--md-shape-md);background:var(--md-sys-color-surface)}
.progress-training{border-left:6px solid var(--rp-coin-yellow)}
.progress-team{border-left:6px solid var(--rp-coin-team)}
.progress-chart figcaption{display:flex;align-items:center;gap:var(--rp-space-2);margin:0 0 var(--rp-space-2);font:var(--md-type-label)}
.progress-plot{position:relative;height:11rem}
.progress-plot canvas{display:block;width:100%;height:100%;touch-action:pan-y!important;border-radius:var(--md-shape-xs)}
.progress-legend{display:flex;flex-wrap:wrap;gap:var(--rp-space-1) var(--rp-space-4);margin:var(--rp-space-2) 0 0;padding:0;list-style:none;font:var(--md-type-label-small);color:var(--md-sys-color-on-surface-variant)}
.progress-legend li{display:inline-flex;align-items:center;gap:var(--rp-space-2)}
.progress-key{flex:none;width:24px;height:0;border-top:2px solid var(--md-sys-color-on-surface-variant)}
.progress-training .key-curve{border-top:3px solid var(--rp-line-training)}
.progress-team .key-curve{border-top:3px solid var(--rp-line-team)}
.key-threshold{border-top-color:var(--rp-line-threshold)}
.key-pace{border-top-color:var(--rp-line-pace)}
.key-outside{border-top:3px solid var(--rp-line-outside)}
.key-needed{border-top-color:var(--rp-line-outside)}
.progress-readout{min-height:40px;margin:0 0 var(--rp-space-2);font:var(--md-type-body)}
.progress-readout-line{display:block}
.progress-table-scroll{overflow-x:auto}
.progress-table table{width:100%;border-collapse:collapse;font:var(--md-type-body)}
.progress-table th,.progress-table td{padding:var(--rp-space-1) var(--rp-space-2);border-bottom:1px solid var(--md-sys-color-outline-variant);text-align:right;white-space:nowrap}
.progress-table th[scope=row]{text-align:left;font-weight:400}
.progress-table thead th{font:var(--md-type-label-small);color:var(--md-sys-color-on-surface-variant)}
.gauge-legend{display:flex;flex-wrap:wrap;gap:0 var(--rp-space-4);list-style:none;margin:var(--rp-space-2) 0 0;padding:0;font:var(--md-type-caption)}
.gauge-key{display:inline-block;width:12px;height:12px;margin-right:var(--rp-space-1);border:1px solid var(--rp-track);border-radius:var(--md-shape-xs);vertical-align:middle}
.icon-button{display:inline-flex;align-items:center;justify-content:center;min-width:var(--rp-tap);min-height:var(--rp-tap);padding:0;border:0;background:none;border-radius:var(--md-shape-full);color:var(--md-sys-color-on-surface-variant)}
.icon-button[aria-expanded=true]{background:var(--md-sys-color-primary-container);color:var(--md-sys-color-on-primary-container)}
nav.app-nav{position:fixed;left:0;right:0;bottom:0;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);height:calc(var(--rp-nav-height) + env(safe-area-inset-bottom));padding-bottom:env(safe-area-inset-bottom);background:var(--md-sys-color-surface-container);z-index:10}
nav.app-nav a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--rp-space-1);min-height:var(--rp-tap);color:var(--md-sys-color-on-surface-variant);text-decoration:none;font:var(--md-type-label-small)}
nav.app-nav .nav-icon{display:flex;align-items:center;justify-content:center;width:64px;max-width:100%;height:32px;border-radius:var(--md-shape-full);transition:background-color var(--rp-motion)}
nav.app-nav .nav-label{max-width:100%;padding:0 2px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
nav.app-nav .nav-label-full{display:none}
nav.app-nav:has(a:nth-child(7)) .nav-label{padding:0;font-size:10px;letter-spacing:0}
nav.app-nav a[aria-current=page]{color:var(--md-sys-color-on-surface);font-weight:600}
nav.app-nav a[aria-current=page] .nav-icon{background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container)}
body.shell{padding-bottom:calc(var(--rp-nav-height) + env(safe-area-inset-bottom))}
.app-prompt{position:fixed;left:var(--rp-page-padding);right:var(--rp-page-padding);bottom:calc(var(--rp-nav-height) + env(safe-area-inset-bottom) + var(--rp-space-3));max-width:calc(40rem - 2 * var(--rp-page-padding));margin:0 auto;padding:var(--rp-space-3) calc(var(--rp-tap) + var(--rp-space-2)) var(--rp-space-3) var(--rp-space-4);border-radius:var(--md-shape-lg);background:var(--md-sys-color-surface-container-high);color:var(--md-sys-color-on-surface);border:1px solid var(--md-sys-color-outline-variant);box-shadow:0 2px 6px var(--md-sys-color-outline);z-index:11}
.app-prompt p{margin:0 0 var(--rp-space-2)}
.install-wait{display:none;margin:var(--rp-space-2) 0 0;font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
[data-install=prompt]:not([hidden])+.install-wait{display:block}
.app-prompt [data-action=close]{position:absolute;top:var(--rp-space-1);right:var(--rp-space-1)}
.app-prompt [data-install=prompt],.app-prompt-actions{display:flex;flex-wrap:wrap-reverse;justify-content:flex-end;gap:var(--rp-space-2);margin:var(--rp-space-3) calc(-1 * (var(--rp-tap) + var(--rp-space-2) - var(--rp-space-4))) 0 0}
.tour{position:fixed;left:var(--rp-page-padding);right:var(--rp-page-padding);bottom:calc(var(--rp-nav-height) + env(safe-area-inset-bottom) + var(--rp-space-3));max-width:calc(40rem - 2 * var(--rp-page-padding));margin:0 auto;padding:var(--rp-space-3) var(--rp-space-4);border-radius:var(--md-shape-lg);background:var(--md-sys-color-surface-container-high);color:var(--md-sys-color-on-surface);border:2px solid var(--md-sys-color-primary);box-shadow:0 2px 6px var(--md-sys-color-outline);z-index:11}
.tour p{margin:0 0 var(--rp-space-2)}
.tour .tour-progress{font:var(--md-type-label-small);color:var(--md-sys-color-on-surface-variant)}
.tour form{display:flex;flex-wrap:wrap;gap:var(--rp-space-2)}
body:has(.tour) .app-prompt{display:none}
nav.app-nav a.tour-target .nav-icon,body:has(.tour) nav.organiser-switch [aria-current]{outline:2px solid var(--md-sys-color-primary);outline-offset:2px}
@media (prefers-reduced-motion:no-preference){nav.app-nav a.tour-target .nav-icon,nav.app-nav a.tour-target,body:has(.tour) nav.organiser-switch [aria-current]{animation:tour-point 1.6s ease-in-out infinite}}
${TOUR_TARGET_RULES}
${MENU_RULES}
.visually-hidden{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
main:has(>.team-overview){max-width:var(--rp-content-max)}
.team-overview h3{margin:0;font:600 17px/24px var(--md-ref-typeface)}
.overview-deadline{display:flex;align-items:center;gap:var(--rp-space-4);margin:0 0 var(--rp-space-3);padding:var(--rp-space-4);border:2px solid var(--rp-coin-rim);border-radius:24px;background:var(--rp-hero);color:var(--rp-on-hero)}
.overview-deadline .coin-large{width:128px;height:128px}
.overview-deadline p{margin:0;font:var(--md-type-body)}
.overview-deadline .overview-deadline-date{color:var(--rp-hero-label)}
.overview-deadline .overview-deadline-count{font:700 32px/38px var(--md-ref-typeface);color:var(--rp-hero-accent)}
.overview-before-window{margin:0 0 var(--rp-space-3);font:var(--md-type-body);color:var(--md-sys-color-on-surface-variant)}
nav.group-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--rp-space-2);margin:0 0 var(--rp-space-2)}
.group-tile{position:relative;isolation:isolate;overflow:hidden;display:grid;grid-template-columns:minmax(0,1fr);align-content:center;align-items:center;gap:2px var(--rp-space-2);min-height:76px;padding:10px var(--rp-space-3);border:2px solid transparent;border-radius:var(--md-shape-lg);background:var(--md-sys-color-surface-container);color:var(--md-sys-color-on-surface);text-decoration:none}
.tile-count{font:700 26px/32px var(--md-ref-typeface)}
.tile-label{font:600 12px/16px var(--md-ref-typeface);-webkit-hyphens:auto;hyphens:auto}
.tile-count,.tile-label{grid-column:1}
.status-art-tile,.tile-requests::after{position:absolute;z-index:-1;right:-14px;bottom:-22px;width:96px;height:96px;border-radius:0;background:none;opacity:.6;pointer-events:none}
.tile-requests::after{content:"⏳";content:"⏳"/"";bottom:-34px;font-size:72px;line-height:96px;text-align:center}
.group-tile:has(.status-art-tile),.tile-requests{padding-right:64px}
.group-tile[aria-current]{border-color:var(--md-sys-color-primary);background:var(--md-sys-color-primary-container);color:var(--md-sys-color-on-primary-container)}
ul.rider-rows{margin:0 0 var(--rp-space-3);padding:0;list-style:none;border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-shape-lg);overflow:hidden}
.rider-row+.rider-row{border-top:1px solid var(--md-sys-color-outline-variant)}
.rider-row-line{display:flex;align-items:center;gap:var(--rp-space-2);min-height:52px;padding:4px var(--rp-space-3);cursor:pointer;list-style:none}
.rider-row-line::-webkit-details-marker{display:none}
.rider-row-line::after{display:none}
.rider-dot{flex:none;width:10px;height:10px;border:1px solid var(--md-sys-color-on-surface);border-radius:50%;background:var(--rp-push-accent)}
.status-on_track .rider-dot{background:var(--rp-ok-accent)}
.status-in .rider-dot{background:var(--rp-coin-yellow)}
.rider-row-name{flex:1;min-width:0;overflow:hidden;font:600 14px/20px var(--md-ref-typeface);text-overflow:ellipsis;white-space:nowrap}
.rider-row-report{flex:none;padding:0 6px;border-radius:var(--md-shape-sm);background:var(--md-sys-color-error-container);color:var(--md-sys-color-on-error-container);font:600 12px/20px var(--md-ref-typeface)}
.rider-mini{flex:none;display:block;width:64px}
.rider-mini-figure{display:block;font:700 12px/16px var(--md-ref-typeface);text-align:right}
.rider-mini .threshold-bar{height:8px}
.rider-mini.bar-team .threshold-fill{fill:var(--rp-bar-team)}
.rider-row-body{display:flex;flex-direction:column;gap:10px;padding:var(--rp-space-2) var(--rp-space-3) var(--rp-space-3);background:var(--md-sys-color-surface-container)}
.rider-search{box-sizing:border-box;width:100%;min-height:var(--rp-tap);margin:0 0 var(--rp-space-2)}
.rider-search-none{margin:0 0 var(--rp-space-2);font:var(--md-type-body);color:var(--md-sys-color-on-surface-variant)}
.requests-box{display:flex;flex-direction:column;gap:var(--rp-space-2);margin:0 0 var(--rp-space-3);padding:var(--rp-space-3) var(--rp-space-4);border:2px solid var(--md-sys-color-error);border-radius:var(--md-shape-lg)}
.requests-box h2{margin:0;font:var(--md-type-title-medium,600 16px/24px var(--md-ref-typeface))}
ul.requests-box-lines{display:flex;flex-direction:column;gap:var(--rp-space-2);margin:0;padding:0;list-style:none}
.requests-box-all{align-self:flex-start}
.overview-views{display:flex;margin:0 0 var(--rp-space-3)}
.overview-views .segmented{flex:1}
.org-graphs{display:flex;flex-direction:column;gap:var(--rp-space-3);margin:0 0 var(--rp-space-3);padding:var(--rp-space-4);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-shape-lg);background:var(--md-sys-color-surface-container-low)}
.org-graphs h2{margin:0}
.org-graphs-controls{display:flex;flex-wrap:wrap;align-items:flex-end;gap:var(--rp-space-3) var(--rp-space-4)}
.org-graphs-picker{position:relative;flex:0 1 320px;min-width:0}
.org-graphs-label,.org-graphs-date{display:block;margin:0 0 4px;font:600 12px/16px var(--md-ref-typeface);color:var(--md-sys-color-on-surface-variant)}
button.org-graphs-toggle{display:flex;align-items:center;justify-content:space-between;gap:var(--rp-space-2);box-sizing:border-box;width:100%;min-height:var(--rp-tap);padding:var(--rp-space-2) var(--rp-space-3);border:1px solid var(--md-sys-color-outline);border-radius:var(--md-shape-sm);background:var(--md-sys-color-surface);color:var(--md-sys-color-on-surface);font:600 14px/20px var(--md-ref-typeface);text-align:left;cursor:pointer}
.org-graphs-toggle svg{flex:none}
.org-graphs-panel{position:absolute;z-index:1;top:100%;left:0;box-sizing:border-box;width:min(640px,calc(100vw - 2*var(--rp-space-4)));margin-top:4px;padding:var(--rp-space-3);border:1px solid var(--md-sys-color-outline);border-radius:var(--md-shape-md);background:var(--md-sys-color-surface);color:var(--md-sys-color-on-surface);box-shadow:var(--rp-graph-shadow)}
.org-graphs-panel[hidden]{display:none}
.org-graphs-panel input[type=search]{box-sizing:border-box;width:100%;min-height:var(--rp-tap)}
.org-graphs-list{max-height:420px;margin-top:var(--rp-space-2);overflow-y:auto}
.org-graphs-options{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:0 var(--rp-space-2)}
.org-graphs-option{display:flex;align-items:center;gap:var(--rp-space-2);min-height:36px;padding:0 4px;border-radius:var(--md-shape-xs);font:var(--md-type-body);cursor:pointer}
.org-graphs-option[hidden]{display:none}
.org-graphs-option[data-team]{font-weight:600}
.org-graphs-option input{flex:none;width:18px;height:18px;margin:0}
.org-graphs-option .rider-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.org-graphs-none,.org-graphs-waiting{margin:var(--rp-space-2) 4px 0;font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.org-graphs-panel-foot{display:flex;gap:var(--rp-space-2);margin-top:var(--rp-space-2);padding-top:var(--rp-space-2);border-top:1px solid var(--md-sys-color-outline-variant)}
.org-graphs-panel-foot button{flex:1}
.org-graphs-range{display:flex;flex-wrap:wrap;align-items:flex-end;gap:var(--rp-space-2)}
.org-graphs-date input{display:block;box-sizing:border-box;min-height:var(--rp-tap);margin-top:4px}
.org-graphs-chips{display:flex;flex-wrap:wrap;gap:4px}
.org-graphs-tabs{display:flex;gap:4px}
.org-graphs-tabs .chip{flex:1;justify-content:center}
.org-graphs-hint,.org-graphs-note{margin:0;font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.org-graphs-hint-touch{display:none}
@media (pointer:coarse){.org-graphs-hint-mouse{display:none}.org-graphs-hint-touch{display:block}}
.org-graph{margin:0;padding:var(--rp-space-3);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-shape-md);background:var(--md-sys-color-surface)}
.org-graph[hidden]{display:none}
.org-graph figcaption{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:4px var(--rp-space-3);margin:0 0 var(--rp-space-2)}
.org-graph-title{font:600 16px/24px var(--md-ref-typeface)}
.org-graph-readout{font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.org-graph-plot{position:relative;height:13rem}
.org-graph-plot canvas{display:block;width:100%;height:100%;touch-action:pan-y!important;border-radius:var(--md-shape-xs)}
.org-graph-legend{display:flex;flex-wrap:wrap;gap:4px;margin-top:var(--rp-space-2)}
.org-legend-many{max-height:120px;overflow-y:auto}
button.org-legend-entry{display:flex;align-items:center;gap:6px;min-height:28px;padding:0 var(--rp-space-2);border:none;border-radius:var(--md-shape-sm);background:none;color:var(--md-sys-color-on-surface);font:var(--md-type-caption);cursor:pointer}
button.org-legend-entry[aria-pressed=true]{background:var(--md-sys-color-surface-container)}
@media (pointer:coarse){button.org-legend-entry{min-height:var(--rp-tap)}}
.org-legend-key{flex:none;width:14px;height:4px;border-radius:2px}
.org-legend-halo{outline:2px solid var(--rp-graph-halo)}
.org-legend-name{font-weight:600}
.rider-head{display:flex;flex-wrap:wrap;align-items:center;gap:var(--rp-space-2)}
.rider-head h3{flex:1}
.rider-head h3 a{color:inherit}
.rider-profile{display:inline-flex;align-items:center;min-height:var(--rp-tap);font:700 13px/18px var(--md-ref-typeface)}
.strava-name{display:inline-flex;align-items:center;gap:4px}
.strava-name>svg{flex:none;width:14px;height:14px;opacity:.7}
.import-note{display:inline-block;padding:1px var(--rp-space-2);border-radius:var(--md-shape-full);background:var(--md-sys-color-surface-container-high);color:var(--md-sys-color-on-surface-variant);font:var(--md-type-label-small);white-space:nowrap;vertical-align:middle}
.correction-cell{display:inline-flex;align-items:center;justify-content:flex-end;gap:8px;vertical-align:middle}
.correction-cell .coin-pair{width:auto;height:auto}
.correction-cell .icon-button{margin:-10px -6px -10px 0}
.rider-correct{margin-top:var(--rp-space-3)}
.status-chip{flex:none;gap:4px;padding-left:2px;white-space:nowrap;background:var(--rp-push-container);color:var(--rp-on-push-container)}
.status-on_track .status-chip{background:var(--rp-ok-container);color:var(--rp-on-ok-container)}
.status-in .status-chip{background:var(--rp-coin-ink);color:var(--rp-coin-yellow)}
.status-art-chip{width:20px;height:20px}
.rider-bars{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--rp-space-3)}
.amount p{display:flex;align-items:center;gap:6px;margin:0 0 var(--rp-space-1);font:var(--md-type-caption)}
.amount .coin-mini{width:16px;height:16px}
.threshold-bar{display:block;width:100%;height:12px;overflow:visible}
.usage-lage{margin:0 0 var(--rp-space-5)}
.lage-head{display:flex;flex-wrap:wrap;align-items:center;gap:var(--rp-space-3);margin:0 0 var(--rp-space-3)}
.lage-head h2{margin:0;font:var(--md-type-title-large)}
.lage-head form{margin:0}
.lage-text{flex:1;min-width:200px}
.lage-text .settings-sub{margin-top:var(--rp-space-1)}
.lage-badge{flex:none;width:48px;height:48px;border-radius:50%;display:grid;place-items:center}
.lage-badge svg{width:28px;height:28px}
.lage-badge.is-critical,.settings-icon.lvl-critical{background:var(--md-sys-color-error-container);color:var(--md-sys-color-on-error-container)}
.lage-badge.is-warning,.settings-icon.lvl-warning{background:var(--rp-push-container);color:var(--rp-on-push-container)}
.lage-badge.is-early,.lage-badge.is-hint,.settings-icon.lvl-early,.settings-icon.lvl-hint{background:var(--rp-neutral-container);color:var(--rp-on-neutral-container)}
.lage-badge.is-ok{background:var(--rp-ok-container);color:var(--rp-on-ok-container)}
.lage-chips{display:flex;flex-wrap:wrap;gap:var(--rp-space-2);margin:var(--rp-space-1) 0 0}
.lage-chips .usage-mark{padding:2px 10px;font:var(--rp-type-status)}
.lage-dismissable{display:flex;align-items:center;gap:var(--rp-space-2)}
.lage-dismissable>.settings-row{flex:1;min-width:0}
.settings-list .lage-dismiss{flex:none;margin:0 var(--rp-space-2) 0 0}
.usage-page .settings-section>h2{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:0 var(--rp-space-2);margin-right:var(--rp-space-4)}
.usage-page .settings-section>h2 small{font:var(--md-type-caption)}
.settings-note.is-warn{color:var(--md-sys-color-error)}
.settings-title .usage-mark{margin-left:6px;vertical-align:2px}
.meter .threshold-bar{height:8px;margin:6px 0 4px}
.meter .threshold-tick{stroke:var(--md-sys-color-on-surface-variant);stroke-width:1.5;opacity:.7}
.meter .settings-value{min-width:3.2em;font-variant-numeric:tabular-nums;text-align:end;color:var(--md-sys-color-on-surface)}
.meter.usage-critical .settings-value{color:var(--md-sys-color-error)}
.usage-levels{color:var(--md-sys-color-on-surface-variant)}
.settings-panel .usage-table{margin:var(--rp-space-2) 0}
.usage-detail{font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.usage-mark{padding:0 var(--rp-space-2);border-radius:var(--md-shape-full);font:var(--md-type-label-small);font-weight:600}
.usage-mark-warning{outline:2px solid currentColor;outline-offset:-2px;color:var(--md-sys-color-on-surface)}
.usage-mark-critical{background:var(--md-sys-color-error-container);color:var(--md-sys-color-on-error-container)}
.usage-mark-early{background:var(--rp-neutral-container);color:var(--rp-on-neutral-container)}
.meter .threshold-fill{stroke:none}
.usage-warning .threshold-fill{fill:var(--rp-bar-warning)}
.usage-critical .threshold-fill{fill:var(--md-sys-color-error)}
.usage-graph{position:relative;margin:var(--rp-space-2) 0 var(--rp-space-1);touch-action:pan-y}
.usage-chart{display:block;width:100%;height:96px}
.usage-bars{fill:var(--md-sys-color-primary)}
.usage-bars-warning{fill:var(--rp-bar-warning)}
.usage-bars-critical{fill:var(--md-sys-color-error)}
.usage-cursor{position:absolute;top:0;bottom:0;background:var(--md-sys-color-on-surface);opacity:.16;pointer-events:none}
.usage-tip{position:absolute;bottom:100%;z-index:1;margin:0 0 var(--rp-space-1);padding:2px var(--rp-space-2);border-radius:var(--md-shape-xs);background:var(--md-sys-color-on-surface);color:var(--md-sys-color-surface);font:var(--md-type-caption);white-space:nowrap;pointer-events:none}
.usage-chart line{stroke:var(--md-sys-color-error);stroke-width:1.5;stroke-dasharray:4 3;pointer-events:none}
.usage-axis{display:flex;justify-content:space-between;gap:var(--rp-space-2);margin:0;font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.usage-axis-limit{display:inline-flex;align-items:center;gap:var(--rp-space-1)}
.usage-axis-limit::before{content:"";width:14px;border-top:2px dashed var(--md-sys-color-error)}
.cpu-graph{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:var(--rp-space-2);margin:var(--rp-space-2) 0 0}
.cpu-graph .usage-graph{margin:0}
.cpu-scale{display:flex;flex-direction:column;justify-content:space-between;height:120px;font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant);text-align:right}
.cpu-chart{display:block;width:100%;height:120px}
.cpu-chart line{fill:none;pointer-events:none}
.cpu-grid{stroke:var(--md-sys-color-outline-variant);stroke-width:1}
.cpu-now{stroke:var(--md-sys-color-on-surface-variant);stroke-width:1;stroke-dasharray:2 3}
.cpu-limit{stroke:var(--md-sys-color-error);stroke-width:1.5;stroke-dasharray:4 3}
.cpu-line{fill:none;stroke-width:2.5;stroke-linejoin:round;stroke-linecap:round}
.cpu-own{stroke:var(--rp-graph-1)}
.cpu-others{stroke:var(--rp-graph-2);stroke-dasharray:7 4}
.cpu-shared{stroke:var(--rp-graph-3);stroke-dasharray:1.5 4}
.cpu-axis{grid-column:2;gap:0}
.cpu-axis span{flex:1;min-width:0;overflow:hidden;text-align:center}
.cpu-legend{display:flex;flex-wrap:wrap;gap:var(--rp-space-1) var(--rp-space-3);margin:var(--rp-space-1) 0 0;padding:0;list-style:none;font:var(--md-type-caption);color:var(--md-sys-color-on-surface)}
.cpu-legend li{display:inline-flex;align-items:center;gap:var(--rp-space-1)}
.cpu-legend svg{width:24px;height:8px}
.cpu-legend+.usage-detail{margin-top:var(--rp-space-2)}
.cpu-tip{white-space:pre-line;line-height:1.45}
.cpu-head{font-weight:400;font-size:.92em;color:var(--md-sys-color-on-surface-variant);white-space:nowrap}
.cpu-empty{margin:var(--rp-space-2) 0;padding:var(--rp-space-3);border-radius:var(--md-shape-xs);background:var(--md-sys-color-surface-container)}
.usage-table-link{display:inline-flex;align-items:center;min-height:var(--rp-tap);font:var(--md-type-label-small);font-weight:600}
.usage-table .progress-table-scroll{max-height:320px;overflow-y:auto}
.usage-table thead th:first-child{text-align:left}
.usage-gap td{color:var(--md-sys-color-on-surface-variant);text-align:left;font-style:italic}
.threshold-track{fill:var(--rp-track);opacity:.2}
.threshold-fill{fill:var(--rp-bar-training);stroke:var(--rp-bar-edge);stroke-width:1;vector-effect:non-scaling-stroke}
.amount-team .threshold-fill,.rider-table .bar-team .threshold-fill{fill:var(--rp-bar-team)}
.pace-mark{stroke:var(--md-sys-color-on-surface);stroke-width:2}
ul.rider-missing{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}
.rider-missing li{display:inline-flex;align-items:center;min-height:28px;padding:0 10px;border:var(--rp-outline-width) solid var(--md-sys-color-outline);border-radius:var(--md-shape-sm);font:var(--rp-type-status)}
.rider-missing li.behind{border-color:var(--rp-push-accent);background:var(--rp-push-container);color:var(--rp-on-push-container)}
.rider-breakdown{font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.rider-breakdown ul{margin:0 0 var(--rp-space-2);padding:0;list-style:none}
.rider-breakdown li{padding:6px 0;border-bottom:1px solid var(--md-sys-color-outline-variant)}
.table-scroll{max-height:560px;overflow:auto;margin:0 0 var(--rp-space-3);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-shape-lg)}
.rider-table{width:100%;border-collapse:collapse;font:var(--md-type-body);overflow-wrap:normal}
.rider-table thead tr{background:var(--md-sys-color-surface-container)}
.rider-table thead th{position:sticky;top:0;z-index:1;background:var(--md-sys-color-surface-container)}
.rider-table th,.rider-table td{padding:10px var(--rp-space-3);border-top:1px solid var(--md-sys-color-outline-variant);text-align:left;vertical-align:middle}
.rider-table .th-sub{display:block;font-weight:400;font-size:.85em}
.sessions-cell span,.sessions-cell .rider-sessions{margin:var(--rp-space-2) 0 0;font:600 14px/20px var(--md-ref-typeface)}
small.typical{display:block}
small.typical{font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant);white-space:nowrap}
.rider-table thead th{font:var(--md-type-label);white-space:nowrap;vertical-align:bottom}
.rider-table th:first-child{padding-left:var(--rp-space-4);white-space:nowrap}
.rider-table th:last-child,.rider-table td:last-child{padding-right:var(--rp-space-4)}
.rider-table .number{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.rider-table .bar-cell{min-width:160px;width:22%}
.bar-block+.bar-block{margin-top:6px}
.bar-figures{display:flex;align-items:baseline;justify-content:space-between;gap:var(--rp-space-2);white-space:nowrap;font-variant-numeric:tabular-nums}
.bar-figures .figure{font-weight:700}
.bar-figures .to-go{font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.bar-figures .to-go.behind{color:var(--rp-on-push-container);font-weight:600}
.rider-table td>.to-go{margin:4px 0 0;font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.rider-table td>.to-go.behind{color:var(--rp-on-push-container);font-weight:600}
.coin-pair{display:inline-flex;gap:var(--rp-space-3)}
.coin-pair>span{display:inline-flex;align-items:center;gap:4px}
.coin-pair .coin-mini{width:16px;height:16px}
@media (max-width:1279.98px){.rider-table th,.rider-table td{padding-left:6px;padding-right:6px}.rider-table .bar-cell{min-width:100px}}
.qualified{margin:0 0 var(--rp-space-3);padding:var(--rp-space-4);border:2px solid var(--rp-coin-rim);border-radius:24px;background:var(--rp-hero);color:var(--rp-on-hero)}
.qualified h2{margin:0 0 var(--rp-space-1);font:700 18px/24px var(--md-ref-typeface);color:var(--rp-hero-accent)}
.qualified p{margin:0;font:var(--md-type-caption);color:var(--rp-hero-label)}
.qualified ul{display:flex;flex-wrap:wrap;gap:var(--rp-space-2);margin:var(--rp-space-3) 0 0;padding:0;list-style:none}
.qualified li{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 var(--rp-space-3) 0 var(--rp-space-1);border-radius:18px;background:var(--rp-road);font:600 14px/20px var(--md-ref-typeface)}
.qualified .coin-mini{width:28px;height:28px}
.badges h2{margin:var(--rp-space-4) 0 var(--rp-space-1);font:var(--md-type-headline)}
.badges-reveal{display:flex;align-items:center;gap:var(--rp-space-3);margin:0 0 var(--rp-space-4);padding:var(--rp-space-3) var(--rp-space-4);border-radius:var(--md-shape-lg);background:var(--rp-ok-container);color:var(--rp-on-ok-container)}
.badges-reveal p{margin:0;font-weight:600}
.badges-reveal-pictures{display:flex;flex:none}
.badges-reveal-pictures img{width:48px;height:48px;animation:badge-slap 700ms ease-out both}
.badges-reveal-pictures img+img{margin-left:-20px;animation-delay:120ms}
.badges-switch{position:sticky;top:calc(var(--rp-topbar-height) + env(safe-area-inset-top));z-index:8;display:flex;flex-wrap:wrap;align-items:center;gap:var(--rp-space-2) var(--rp-space-3);margin:0 calc(-1 * var(--rp-page-padding)) var(--rp-space-3);padding:var(--rp-space-2) var(--rp-page-padding);background:var(--md-sys-color-surface)}
.badges-switch nav.kind-switch{flex:1 1 160px;max-width:420px;margin:0}
.segmented-group.badges-filter{gap:var(--rp-space-2);margin:0}
.badge-group{scroll-margin-top:72px}
.badge-group h3{margin:var(--rp-space-5) 0 var(--rp-space-3);font:var(--md-type-title)}
.badge-group:first-of-type h3{margin-top:var(--rp-space-2)}
.badges:has(.badges-filter [value=all]:checked) .badge-cards,.badges:has(.badges-filter [value=all]:checked) .badges-title-newest,.badges:not(:has(.badges-filter [value=all]:checked)) .badge-gallery,.badges:not(:has(.badges-filter [value=all]:checked)) .badges-title-all{display:none}
.badges-empty{margin:0 0 var(--rp-space-3)}
.badge-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(176px,calc(50% - var(--rp-space-3) / 2)),1fr));gap:var(--rp-space-3);margin:0;padding:0;list-style:none}
.badge-card{display:grid;grid-row:span 3;grid-template-rows:subgrid;justify-items:center;align-content:start;gap:var(--rp-space-2);padding:var(--rp-space-3);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-shape-lg);background:var(--md-sys-color-surface-container-low);text-align:center}
.badge-card h4{grid-row:1;margin:0;font:var(--md-type-label);font-weight:700}
.badge-card>.badge,.badge-card>.badge-slot{grid-row:2}
.badge-card>.badge-progress{grid-row:3}
.badge-about{margin:0;font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
button.badge{display:block;padding:0;border:0;border-radius:var(--md-shape-full);background:none;cursor:pointer}
.badge{position:relative;container-type:inline-size}
.badge-art{display:block;position:relative;filter:var(--rp-badge-edge)}
.badge img{display:block;width:100%;height:auto}
.badge-ribbon{position:absolute;inset:0;width:100%;height:100%}
button.badge{transform:rotate(var(--tilt,0deg));transition:transform var(--rp-motion)}
button.badge:hover,button.badge:focus-visible{transform:none}
@media (prefers-reduced-motion:no-preference){button.badge:active{transform:perspective(480px) rotateX(16deg) rotateY(-10deg) scale(1.05)}button.badge:hover::after,button.badge:focus-visible::after{animation:badge-shine 900ms ease-out}.badge-fresh::after{animation:badge-shine-new 1200ms ease-out 600ms}.badge-large:popover-open .badge::after{animation:badge-shine-new 1100ms ease-out 250ms}}
button.badge::after,.badge-large .badge::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;background:linear-gradient(115deg,transparent 38%,var(--rp-badge-shine) 50%,transparent 62%) 150% 0/250% 100% no-repeat}
button.badge:hover::after,button.badge:focus-visible::after,.badge-fresh::after{-webkit-mask:var(--badge-src) center/contain no-repeat;mask:var(--badge-src) center/contain no-repeat}
button.badge:hover:has(.badge-ribbon)::after,button.badge:focus-visible:has(.badge-ribbon)::after,.badge-fresh:has(.badge-ribbon)::after,.badge-large:popover-open .badge::after{-webkit-mask:var(--badge-src) center/contain no-repeat,${BADGE_RIBBON_MASK} center/contain no-repeat;mask:var(--badge-src) center/contain no-repeat,${BADGE_RIBBON_MASK} center/contain no-repeat}
.badge-sparkles{position:absolute;inset:-8%;pointer-events:none}
.badge-large .badge-sparkles{inset:-3%}
.badge-sparkles>span{position:absolute;width:12%;aspect-ratio:1;background:var(--rp-coin-yellow);clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%);filter:drop-shadow(0 0 1px var(--rp-coin-ink));animation:badge-twinkle 1.8s ease-in-out infinite}
.badge-sparkles>span:nth-child(1){top:2%;left:8%}
.badge-sparkles>span:nth-child(2){top:10%;right:2%;width:9%;animation-delay:.5s}
.badge-sparkles>span:nth-child(3){bottom:16%;left:0;width:8%;animation-delay:1s}
.badge-sparkles>span:nth-child(4){bottom:2%;right:12%;width:11%;animation-delay:1.3s}
button.badge:active .badge-art{filter:var(--rp-badge-lift)}
.badges-reveal-pictures img{filter:var(--rp-badge-edge)}
.badge-card .badge,.badge-card .badge-slot{width:100%;max-width:200px}
.badge-card{--rp-slot-ground:var(--md-sys-color-surface-container-low)}
.badge-card .badge-slot{display:flex;align-items:center;justify-content:center;aspect-ratio:1;box-sizing:border-box;padding:17% 16% 17%;container-type:inline-size}
.badge-card .badge-slot .badge-about{position:relative;font-size:15px;line-height:1.2;hyphens:auto;color:var(--md-sys-color-on-surface)}
@media (max-width:359.98px){.badge-card .badge-slot .badge-about{font-size:13px}}
.badge-card-empty[data-category$=surprise] .badge-slot .badge-about{font:700 clamp(24px,30cqi,64px)/1 var(--md-ref-typeface)}
.badge-ribbon-text{position:absolute;left:13%;top:70%;width:74%;height:14%;display:flex;align-items:center;justify-content:center;overflow:hidden;white-space:nowrap;color:var(--rp-ribbon-text);font:600 clamp(6px,calc(var(--rp-ribbon-size,8.5)*1cqi),26px)/1 var(--md-ref-typeface);letter-spacing:.04em;text-shadow:var(--rp-ribbon-glow)}
.badge-group-team .badge-ribbon-text,.badge-large-team .badge-ribbon-text{color:var(--rp-coin-ink);text-shadow:none}
.badge-progress{display:flex;flex-direction:column;gap:var(--rp-space-1);width:100%;margin-top:var(--rp-space-3)}
.badge-next{font:var(--md-type-label-small);font-weight:400;color:var(--md-sys-color-on-surface-variant)}
.badges .bar{display:block;height:10px;border-radius:var(--md-shape-full);background:var(--md-sys-color-surface-container-high);overflow:hidden}
.badges .bar>span{display:block;min-width:10px;height:100%;box-sizing:border-box;border:1.5px solid var(--rp-coin-ink);border-radius:var(--md-shape-full);background:var(--rp-coin-yellow)}
.badge-group-team .bar>span{background:var(--rp-coin-team)}
.badge-missing{font:var(--md-type-label-small);font-weight:400;color:var(--md-sys-color-on-surface-variant)}
.badge-gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(360px,100%),1fr));gap:0 var(--rp-space-6)}
.badge-gallery h4{margin:var(--rp-space-3) 0 0;font:var(--md-type-label);font-weight:700}
.badge-gallery .badge-about{margin-bottom:var(--rp-space-2)}
.badge-gallery ul{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:var(--rp-space-3);margin:0;padding:0;list-style:none}
.badge-gallery li{display:flex;flex-direction:column;align-items:center;gap:var(--rp-space-1)}
.badge-gallery .badge{width:96px}
.badge-slot{position:relative}
.badge-gallery li.badge-slot{width:96px;height:96px;justify-self:center}
.badge-shape-defs{position:absolute;overflow:hidden}
.badge-outline{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.badge-outline-edge{fill:none;stroke:var(--md-sys-color-outline);stroke-width:3.2;stroke-dasharray:4 3;stroke-linejoin:round}
.badge-outline-fill{fill:var(--rp-slot-ground,var(--md-sys-color-surface));stroke:none}
.badge-outline-plain .badge-outline-edge{stroke-width:1.6;stroke-dasharray:4 3}
.badge-value{font:var(--md-type-caption)}
.badge-large{width:min(312px,calc(100vw - 2 * var(--rp-space-4)));box-sizing:border-box;padding:var(--rp-space-4);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-shape-lg);background:var(--md-sys-color-surface);color:var(--md-sys-color-on-surface);text-align:center;box-shadow:0 2px 6px var(--md-sys-color-outline)}
.badge-large-close{position:absolute;top:var(--rp-space-1);right:var(--rp-space-1);z-index:1;padding:0;border:0;background:var(--md-sys-color-surface)}
.badge-large-hover{inset:auto;margin:0;pointer-events:none}
.badge-large-hover .badge-large-close{display:none}
.badge-large .badge{display:block;width:280px;max-width:100%;margin:0 auto}
.badge-large h4{margin:var(--rp-space-3) 0 var(--rp-space-1);font:var(--md-type-title-large)}
.badge-large p{margin:0;color:var(--md-sys-color-on-surface-variant)}
.badge-large .badge-share{margin-top:var(--rp-space-3)}
.badge-large-hover .badge-share{display:none}
.badge-share svg{width:20px;height:20px}
.share-icon-apple{display:none}
@supports (-webkit-touch-callout:none){.share-icon-apple{display:inline}.share-icon-dots{display:none}}
.badge-card,.badge-gallery li{position:relative}
.badge-share-mini{position:absolute;z-index:1;width:36px;height:36px;min-width:36px;min-height:36px;overflow:visible;border:1px solid var(--md-sys-color-outline-variant);background:var(--md-sys-color-surface);color:var(--md-sys-color-on-surface);box-shadow:0 1px 2px var(--md-sys-color-outline-variant)}
.badge-share-mini::after{content:"";position:absolute;inset:-5px;border-radius:inherit}
.badge-share-mini .ripple{display:none}
.badge-share-mini:active::before{opacity:.12}
.badge-share-mini svg{width:18px;height:18px}
.badge-card .badge-share-mini{top:var(--rp-space-1);right:var(--rp-space-1)}
.badge-card:has(.badge-share-mini) h4{padding-inline:26px;hyphens:auto;overflow-wrap:anywhere}
.badge-gallery .badge-share-mini{top:-6px;right:calc(50% - 48px - 4px)}
@media (hover:hover) and (pointer:fine){.badge-share-mini{opacity:0;transition:opacity .15s}.badge-card:hover .badge-share-mini,.badge-gallery li:hover .badge-share-mini,.badge-share-mini:focus-visible{opacity:1}}
.share-sheet{box-sizing:border-box;width:min(480px,100vw);max-width:100vw;max-height:100dvh;margin:auto;padding:var(--rp-space-4);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-shape-lg);background:var(--md-sys-color-surface-container-low);color:var(--md-sys-color-on-surface);overflow-y:auto}
.share-sheet::backdrop{background:var(--rp-share-scrim)}
@media (max-width:599.98px){.share-sheet{width:100vw;max-height:94dvh;margin:auto 0 0;border-width:1px 0 0;border-radius:var(--md-shape-lg) var(--md-shape-lg) 0 0;padding-bottom:calc(var(--rp-space-4) + env(safe-area-inset-bottom))}}
.share-sheet-head{display:flex;align-items:center;justify-content:space-between;gap:var(--rp-space-2);margin:0 0 var(--rp-space-3)}
.share-sheet-head h2{margin:0;font:var(--md-type-title-large)}
.roles-hint{margin:0 0 var(--rp-space-3);padding:0 var(--rp-space-4);color:var(--md-sys-color-on-surface-variant);font:var(--md-type-body)}
.roles .settings-avatar{width:40px;height:40px;flex:none;font:var(--md-type-title)}
.roles .settings-row>.button-outlined{flex:none;margin-left:auto}
.roles .settings-chip{margin-left:6px}
.roles input.rider-search{display:block;margin:0 0 var(--rp-space-2)}
.roles li[hidden]{display:none}
.roles .settings-sub.is-warn{font-weight:600}
.role-sheet{box-sizing:border-box;width:min(520px,100vw);max-width:100vw;max-height:100dvh;margin:auto;padding:var(--rp-space-4);border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-shape-lg);background:var(--md-sys-color-surface-container-low);color:var(--md-sys-color-on-surface);overflow-y:auto}
.role-sheet::backdrop{background:var(--rp-share-scrim)}
@media (max-width:699.98px){.role-sheet{width:100vw;max-height:94dvh;margin:auto 0 0;border-width:1px 0 0;border-radius:var(--md-shape-lg) var(--md-shape-lg) 0 0;padding-bottom:calc(var(--rp-space-4) + env(safe-area-inset-bottom))}}
.role-sheet h2{margin:0 0 var(--rp-space-3);font:var(--md-type-title-large)}
.role-choice{list-style:none;margin:0;padding:0;border-radius:var(--md-shape-lg);overflow:hidden;background:var(--md-sys-color-surface-container)}
.role-choice li+li{border-top:1px solid var(--md-sys-color-outline-variant)}
.role-choice label{display:flex;gap:12px;align-items:flex-start;padding:12px var(--rp-space-4);cursor:pointer}
.role-choice input{flex:none;width:20px;height:20px;margin:2px 0 0;accent-color:var(--md-sys-color-primary)}
.role-choice b{display:block;font-weight:600}
.role-choice span span{display:block;color:var(--md-sys-color-on-surface-variant);font:var(--md-type-body)}
.role-sheet-note{margin:var(--rp-space-3) 0 0;color:var(--md-sys-color-on-surface-variant);font:var(--md-type-body)}
.role-sheet .actions{display:flex;justify-content:flex-end;gap:var(--rp-space-2);margin-top:var(--rp-space-4)}
.role-sheet h3{margin:var(--rp-space-4) 0 var(--rp-space-2);font:var(--md-type-title)}
.role-sheet .actions .sheet-remove{margin-right:auto;color:var(--md-sys-color-error)}
.rider-facts{margin:0;padding:var(--rp-space-1) var(--rp-space-4);border-radius:var(--md-shape-lg);background:var(--md-sys-color-surface-container)}
.rider-facts div{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 var(--rp-space-3);padding:10px 0}
.rider-facts div+div{border-top:1px solid var(--md-sys-color-outline-variant)}
.rider-facts dt{color:var(--md-sys-color-on-surface-variant)}
.rider-facts dd{margin:0;text-align:end;font-variant-numeric:tabular-nums}
.rider-facts dd.warn{color:var(--md-sys-color-error);font-weight:600}
.role-notice{grid-column:1/-1;padding:var(--rp-space-3) var(--rp-space-4);border:2px solid var(--md-sys-color-primary);border-radius:var(--md-shape-lg);background:var(--md-sys-color-surface-container)}
.role-notice h2{margin:0 0 var(--rp-space-2);font:var(--md-type-title-large)}
.role-notice p{margin:0 0 var(--rp-space-2)}
.role-notice .actions{display:flex;flex-wrap:wrap;gap:var(--rp-space-2);margin-top:var(--rp-space-3)}
.share-formats{width:100%;margin:0 0 var(--rp-space-3)}
.share-formats label{flex:1 1 auto;padding-inline:var(--rp-space-2);text-align:center}
.share-preview{position:relative;display:flex;align-items:center;justify-content:center;height:min(52dvh,440px);border-radius:var(--md-shape-md);background:repeating-conic-gradient(var(--md-sys-color-surface-container-high) 0 25%,var(--md-sys-color-surface-container) 0 50%) 0 0/20px 20px;overflow:hidden;touch-action:none}
.share-preview canvas,.share-preview video,.share-preview img{max-width:100%;max-height:100%;box-shadow:var(--rp-share-shadow)}
.share-preview[data-format=photo] canvas{cursor:grab}
.share-frame{position:absolute;pointer-events:none;outline:2px dashed var(--md-sys-color-surface);box-shadow:0 0 0 1px var(--md-sys-color-on-surface),inset 0 0 0 1px var(--md-sys-color-on-surface)}
.share-turn{position:absolute;translate:-50% -50%;display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;background:none;color:var(--md-sys-color-on-primary-container);pointer-events:auto;cursor:nwse-resize;touch-action:none}
.share-turn::before{content:"";position:absolute;inset:8px;border-radius:50%;background:var(--md-sys-color-primary-container);box-shadow:0 0 0 2px var(--md-sys-color-on-primary-container)}
.share-turn svg{position:relative;width:18px;height:18px}
.share-turn:focus-visible{outline:none}.share-turn:focus-visible::before{box-shadow:0 0 0 2px var(--md-sys-color-on-primary-container),0 0 0 5px var(--md-sys-color-primary-container)}
.share-photo-unreadable{color:var(--md-sys-color-error)}
.share-busy{position:absolute;left:50%;bottom:var(--rp-space-3);transform:translateX(-50%);padding:var(--rp-space-1) var(--rp-space-3);border-radius:var(--md-shape-full);background:var(--rp-coin-ink);color:var(--rp-coin-yellow);font:var(--md-type-label-small);white-space:nowrap}
.share-hint{margin:var(--rp-space-2) 0 0;font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.share-options{display:flex;flex-wrap:wrap;align-items:center;gap:var(--rp-space-2) var(--rp-space-4);margin:var(--rp-space-3) 0 0}
.share-option{display:inline-flex;align-items:center;gap:var(--rp-space-2)}
.share-actions{display:flex;flex-wrap:wrap;gap:var(--rp-space-2);margin:var(--rp-space-4) 0 0}
.share-actions>*{flex:1 1 auto}
.share-actions svg{width:20px;height:20px}
.share-status{min-height:1.4em;margin:var(--rp-space-2) 0 0;font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant);text-align:center}
.count-badge{position:absolute;top:-4px;right:-6px;min-width:20px;height:20px;padding:0 5px;box-sizing:border-box;border:2px solid var(--md-sys-color-surface-container);border-radius:var(--md-shape-full);background:var(--rp-no);color:var(--rp-on-yes-no);display:inline-flex;align-items:center;justify-content:center;font:800 11px/1 var(--md-ref-typeface);font-variant-numeric:tabular-nums}
nav.app-nav .nav-icon,.segmented{position:relative}
nav.app-nav .count-badge{right:auto;left:calc(50% + 4px)}
.segmented .count-badge{position:static;margin-left:2px}
.events-head{display:flex;align-items:baseline;justify-content:space-between;gap:var(--rp-space-2);margin:0 0 var(--rp-space-3)}
.events-head h2{margin:0;font:var(--md-type-title-large)}
.events-head span{font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.events-note{background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container)}
.events-note p{margin:0}
.events-note-title{padding-bottom:var(--rp-space-1);font:var(--md-type-title)}
.events h3{margin:var(--rp-space-5) 0 var(--rp-space-2);font:700 18px/24px var(--md-ref-typeface);color:var(--md-sys-color-on-surface)}
ol.event-list{display:flex;flex-direction:column;gap:var(--rp-space-2);margin:0;padding:0;list-style:none}
.event-card{display:flex;gap:var(--rp-space-3);margin:0;padding:var(--rp-space-3)}
.event-date{flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;width:52px;height:60px;border:1px solid var(--md-sys-color-outline-variant);border-radius:var(--md-shape-md);background:var(--md-sys-color-surface);font:600 11px/14px var(--md-ref-typeface);color:var(--md-sys-color-on-surface-variant);text-transform:uppercase}
.event-date .event-day{font:700 22px/24px var(--md-ref-typeface);color:var(--md-sys-color-on-surface)}
.event-body{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
.event-body p{margin:0}
.event-kind{font:700 15px/20px var(--md-ref-typeface)}
.event-name{font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.event-amounts{display:flex;flex-wrap:wrap;gap:6px}
.event-amounts .chip{gap:4px;padding:0 10px 0 4px;background:var(--md-sys-color-surface)}
.event-amounts .coin-mini{width:16px;height:16px}
.event-toggle{flex:none;align-self:center;display:flex;flex-direction:column;align-items:center;gap:2px;width:56px;margin:0}
.event-caption{font:var(--rp-type-status);color:var(--md-sys-color-on-surface-variant);text-align:center;white-space:nowrap}
.event-button{display:inline-grid;place-items:center;width:48px;height:48px;min-height:var(--rp-tap);padding:0;border:var(--rp-outline-width) solid var(--md-sys-color-outline);border-radius:50%;background:transparent;color:var(--rp-primary-text);font:var(--rp-type-control);cursor:pointer}
.event-button svg,.event-mark svg{width:24px;height:24px}
.event-join{border-color:var(--rp-coin-ink);background:var(--rp-coin-yellow);color:var(--rp-coin-ink)}
.event-report{border-color:var(--rp-on-ok-container);color:var(--rp-on-ok-container)}
.event-joined,.event-reported{border-color:var(--rp-yes);background:var(--rp-yes);color:var(--rp-on-yes-no)}
.event-button>span{display:inline-flex}
.event-button>.event-now,.event-button>.event-next{grid-area:1/1}
.event-button .event-next{visibility:hidden}
.event-button:focus-visible .event-now{visibility:hidden}
.event-button:focus-visible .event-next{visibility:visible}
.event-join:focus-visible,.event-report:focus-visible{border-color:var(--rp-yes);background:var(--rp-yes);color:var(--rp-on-yes-no)}
.event-joined:focus-visible,.event-reported:focus-visible{border-color:var(--rp-no);background:var(--rp-no)}
@media (hover:hover){.event-button:hover .event-now{visibility:hidden}.event-button:hover .event-next{visibility:visible}.event-join:hover,.event-report:hover{border-color:var(--rp-yes);background:var(--rp-yes);color:var(--rp-on-yes-no)}.event-joined:hover,.event-reported:hover{border-color:var(--rp-no);background:var(--rp-no)}}
.event-mark{display:grid;place-items:center;width:48px;height:48px;border-radius:50%;background:var(--rp-ok-container);color:var(--rp-on-ok-container)}
.open-requests{margin:0 0 var(--rp-space-4);padding:var(--rp-space-3);border:2px solid var(--md-sys-color-error);border-radius:var(--md-shape-lg);background:var(--md-sys-color-error-container);color:var(--md-sys-color-on-error-container)}
.open-requests h2{margin:0;font:var(--md-type-title)}
.open-requests>p{margin:0 0 var(--rp-space-2);font:var(--md-type-body)}
.request-events{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:var(--rp-space-2);align-items:start}
.request-event{padding:0 var(--rp-space-3);border-radius:var(--md-shape-md);background:var(--md-sys-color-surface);color:var(--md-sys-color-on-surface)}
.request-event-head{display:flex;align-items:center;gap:var(--rp-space-2);min-height:52px}
.request-event-link{flex:1;min-width:0;padding:12px 0;color:inherit;font:700 14px/20px var(--md-ref-typeface)}
.request-event-head .request-form{flex:none}
ul.requests{margin:0;padding:0;list-style:none}
.request{display:flex;flex-wrap:wrap;align-items:center;gap:var(--rp-space-2);min-height:52px;border-top:1px solid var(--md-sys-color-outline-variant)}
.open-requests .request{min-height:48px;padding:6px 0}
.open-requests .request-event-head{padding:6px 0}
.rider-requests .request{border-top:0}
.request-rider{flex:1;min-width:0;font:600 15px/20px var(--md-ref-typeface)}
.request-form{display:inline-flex;margin:0}
.request-form.event-toggle{width:64px}
.request-confirm{border-color:var(--rp-on-ok-container);color:var(--rp-on-ok-container)}
.request-deny{color:var(--md-sys-color-on-surface-variant)}
.request-confirm:focus-visible{border-color:var(--rp-yes);background:var(--rp-yes);color:var(--rp-on-yes-no)}
.request-deny:focus-visible{border-color:var(--rp-no);background:var(--rp-no);color:var(--rp-on-yes-no)}
@media (hover:hover){.request-confirm:hover{border-color:var(--rp-yes);background:var(--rp-yes);color:var(--rp-on-yes-no)}.request-deny:hover{border-color:var(--rp-no);background:var(--rp-no);color:var(--rp-on-yes-no)}}
.request-chip{flex:1;min-width:0;display:inline-flex;align-items:center;min-height:var(--rp-tap);padding:2px 10px;border-radius:var(--md-shape-sm);background:var(--md-sys-color-error-container);color:var(--md-sys-color-on-error-container);font:var(--rp-type-status);text-decoration:none}
.requests-cell{min-width:340px}
.requests-cell .request{flex-wrap:nowrap;min-height:44px}
.event-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:var(--rp-space-1)}
.chip-alert{background:var(--md-sys-color-error-container);color:var(--md-sys-color-on-error-container)}
.chip-team{background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container)}
.notice-undo{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--rp-space-2)}
.notice-undo p,.notice-undo form{margin:0}
.notice-floating{position:fixed;left:var(--rp-page-padding);right:var(--rp-page-padding);bottom:calc(var(--rp-nav-height) + env(safe-area-inset-bottom) + var(--rp-space-3));max-width:calc(40rem - 2 * var(--rp-page-padding));margin:0 auto;border:1px solid var(--md-sys-color-outline-variant);box-shadow:0 2px 6px var(--md-sys-color-outline);z-index:12}
.group-tile.tile-alert:not([aria-current]){border-color:var(--md-sys-color-error);background:var(--md-sys-color-error-container);color:var(--md-sys-color-on-error-container)}
.attendance-head{display:flex;align-items:baseline;justify-content:space-between;gap:var(--rp-space-2)}
.attendance-head span{font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.tri-legend{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:0 0 var(--rp-space-3);padding:10px;border-radius:var(--md-shape-lg);background:var(--md-sys-color-surface-container);list-style:none}
.tri-legend li{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;font:400 12px/15px var(--md-ref-typeface)}
.tri-box{flex:none;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;box-sizing:border-box;border:2px solid var(--md-sys-color-outline);border-radius:6px;color:var(--md-sys-color-on-surface)}
.tri-requested,.tri-toggle[data-state=open] .tri-box{border-style:dashed;background:var(--md-sys-color-surface-container-high);color:var(--md-sys-color-outline)}
.tri-checked,.tri-toggle[data-state=yes] .tri-box{border-color:var(--md-sys-color-on-surface);background:var(--md-sys-color-on-surface);color:var(--md-sys-color-surface)}
.tri-requested::after,.tri-checked::after,.tri-toggle[data-state=open] .tri-box::after,.tri-toggle[data-state=yes] .tri-box::after{content:"";width:10px;height:5px;margin-top:-3px;border:solid currentColor;border-width:0 0 3px 3px;transform:rotate(-45deg)}
.attendance-requested{border-radius:var(--md-shape-md);background:var(--md-sys-color-surface-container-low)}
.tri-toggle{display:flex;flex:1;align-items:center;gap:var(--rp-space-3);min-height:var(--rp-tap);padding:0;border:0;background:transparent;color:inherit;font:600 16px/22px var(--md-ref-typeface);text-align:left;cursor:pointer}
.tri-tag{flex:none;padding:0 8px;border:1px solid var(--md-sys-color-outline);border-radius:var(--md-shape-full);font:700 11px/20px var(--md-ref-typeface);color:var(--md-sys-color-on-surface-variant)}
.tri-tag-yes{border-color:var(--rp-yes);color:var(--rp-on-ok-container)}
.tri-tag-no{border-color:var(--md-sys-color-error);color:var(--md-sys-color-error)}
.tri-summary{margin:var(--rp-space-2) 0 0;text-align:center;font:var(--md-type-caption);color:var(--md-sys-color-on-surface-variant)}
.confirm-all{margin:0 0 var(--rp-space-2)}
@media (max-width:1099.98px){.table-scroll{display:none}.rider-rows.default .rider-row:not(.status-push){display:none}.team-overview[data-view=graphs] .overview-list,.team-overview[data-view=graphs] .overview-qualified,.team-overview[data-view=riders] .org-graphs{display:none}.org-graphs-picker{flex-basis:100%}.org-graphs-panel{width:100%}.org-graphs-list{max-height:320px}.org-graphs-option{min-height:var(--rp-tap)}.org-graphs:not([data-custom=true]) .org-graphs-date{display:none}button.org-legend-entry{min-height:var(--rp-tap)}.org-legend-many{max-height:184px}.group-tiles.default .tile-push{border-color:var(--md-sys-color-primary);background:var(--md-sys-color-primary-container);color:var(--md-sys-color-on-primary-container)}.showing-wide{display:none}}
@media (min-width:840px){nav.app-nav .nav-label-short{display:none}nav.app-nav .nav-label-full{display:block}main:has(>.team-overview){max-width:none}main:has(>.team-grid),main:has(>.settings-page){max-width:var(--rp-content-max)}.team-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(4,auto) 1fr;column-gap:var(--rp-space-3);align-items:start}.team-grid>*{grid-column:1}.team-grid>.leaderboard,.team-grid>.team-ranking{grid-column:2;grid-row:1/-1}.settings-page{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:var(--rp-space-6);align-items:start}.settings-col{min-width:0}main:has(>.events),main:has(>section.organiser>ul.organiser-events){max-width:var(--rp-content-max)}ol.event-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(360px,100%),1fr))}ul.organiser-events{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(320px,100%),1fr));column-gap:var(--rp-space-3)}.organiser>.organiser-form{max-width:40rem}nav.group-tiles{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)}}
@media (min-width:1100px){.overview-views,.requests-box,.rider-search,.rider-search-none,ul.rider-rows,.org-graphs-tabs,.org-graphs [data-custom]{display:none}.group-tiles.default .tile-all{border-color:var(--md-sys-color-primary);background:var(--md-sys-color-primary-container);color:var(--md-sys-color-on-primary-container)}.showing-phone{display:none}}
@media (min-width:600px){.wordmark-name{position:static;width:auto;height:auto;overflow:visible;clip:auto}:root{--rp-page-padding:32px;--md-type-display:600 40px/48px var(--md-ref-typeface)}.overview-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.overview-grid>*{grid-column:1/-1}.overview-grid>.card-outlined{grid-column:auto}.rynke-gauges{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--rp-space-3)}.rynke-gauges>h2{grid-column:1/-1;margin:0}.rynke-gauges .card{margin:0}body.shell{position:relative;padding-bottom:0}.app-prompt,.notice-floating{bottom:calc(var(--rp-space-4) + env(safe-area-inset-bottom))}.tour{top:calc(var(--rp-topbar-height) + env(safe-area-inset-top) + var(--rp-space-2));bottom:auto;left:auto;max-width:24rem}nav.app-nav a.tour-target{outline:2px solid var(--md-sys-color-primary);outline-offset:2px}nav.app-nav a.tour-target .nav-icon{outline:0;animation:none}h1.section-title{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}nav.app-nav{position:fixed;top:calc((var(--rp-topbar-height) - var(--rp-tap)) / 2 + env(safe-area-inset-top));right:calc(var(--rp-page-padding) + 2 * var(--rp-tap) + 2 * var(--rp-space-2));left:auto;bottom:auto;display:flex;gap:var(--rp-space-1);height:auto;padding:0;background:none}nav.app-nav a{flex-direction:row;gap:var(--rp-space-1);padding:0 var(--rp-space-3);border-radius:var(--md-shape-full);font:var(--md-type-label)}nav.app-nav .nav-icon{width:auto;height:auto}nav.app-nav .count-badge{left:auto;right:-6px}nav.app-nav a[aria-current=page]{background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container)}nav.app-nav a[aria-current=page] .nav-icon{background:none}}
@media (min-width:600px){.overview-grid>.progress{grid-column:1/-1}.progress-plot{height:13rem}}
@media (min-width:600px) and (max-width:839.98px){body.shell .wordmark-name{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}}
@media (max-width:839.98px){.settings-list>li.is-quiet{display:none}}
@media (min-width:840px){.phone-only{display:none}}
@media (min-width:600px) and (max-width:1023.98px){nav.app-nav a:not([aria-current]) .nav-label{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip:rect(0 0 0 0)}}
@media (max-width:399.98px){:root{--rp-page-padding:12px}.hero,.team-total,.overview-deadline{gap:var(--rp-space-3);padding:var(--rp-space-3)}.hero .coin-hero{width:96px;height:96px}.team-total .coin-pair{width:112px;height:100px}.team-total .coin-pair .coin-pair-back{width:86px;height:86px}.team-total .coin-pair .coin-pair-front{width:58px;height:58px}.overview-deadline .coin-large{width:96px;height:96px}.overview-deadline .overview-deadline-count{font:700 28px/34px var(--md-ref-typeface)}.rynke-summary .rynke-deadline-count{font:700 28px/34px var(--md-ref-typeface)}.rynke-summary{gap:var(--rp-space-3)}.status-art-banner{width:96px;height:96px}.quote-monkey-art{width:100px;height:100px}.group-tile{padding:10px}dl.ride-figures{grid-template-columns:repeat(3,auto);justify-content:space-between}nav.app-nav .nav-icon{width:56px}}
@media (prefers-reduced-motion:reduce){nav.app-nav .nav-icon,[role=switch]::after,summary::after{transition:none}.button,.button-outlined,.button-text,.danger,.icon-button{transition:none}.button[aria-busy=true]::after,.button-outlined[aria-busy=true]::after,.danger[aria-busy=true]::after,.segmented[aria-busy=true]::after{animation:none}.celebrate-coins .coin-mini{animation:none}.badges-reveal-pictures img{animation:none}button.badge{transition:none}.badge-sparkles>span{animation:none}.coin-flip-turn{animation:none}}
${FUN_RULES}
${SHOW_RULES}
@keyframes top-bar-lift{from{box-shadow:none}to{box-shadow:0 1px 0 var(--md-sys-color-outline-variant)}}
@keyframes busy-spin{to{transform:rotate(360deg)}}
@keyframes tour-point{50%{outline-offset:5px}}
@keyframes coin-flip{0%,30%{transform:rotateY(0deg)}50%,80%{transform:rotateY(180deg)}100%{transform:rotateY(360deg)}}
@keyframes badge-shine{from{opacity:1;background-position:150% 0}to{opacity:1;background-position:-50% 0}}
@keyframes badge-shine-new{from{opacity:1;background-position:150% 0}to{opacity:1;background-position:-50% 0}}
@keyframes badge-twinkle{0%,100%{opacity:0;transform:scale(.3) rotate(0deg)}50%{opacity:1;transform:scale(1) rotate(45deg)}}
@keyframes badge-slap{from{transform:scale(1.8) rotate(-14deg);opacity:0}45%{transform:scale(.9) rotate(3deg);opacity:1}70%{transform:scale(1.05) rotate(-1deg)}to{transform:none;opacity:1}}
@keyframes coin-drop{from{transform:translateY(-40px) rotate(-180deg);opacity:0}to{transform:none;opacity:1}}
@keyframes page-loading{from{transform:translateX(-100%)}to{transform:translateX(250%)}}
@keyframes shimmer{to{background-position:200% 0}}
@keyframes twinkle{0%,100%{opacity:.15;transform:scale(.6) rotate(0deg)}50%{opacity:1;transform:scale(1) rotate(20deg)}}
@keyframes fall{0%{transform:translateY(-20px) rotate(0deg);opacity:0}15%{opacity:1}100%{transform:translateY(150px) rotate(420deg);opacity:0}}
@keyframes drift{to{transform:translateY(100vh)}}
@keyframes glow{from{box-shadow:var(--rp-fun-glow-a)}to{box-shadow:var(--rp-fun-glow-b)}}
@keyframes discobadge{to{background-position:0 0,0 0,4px 0,0 0}}
@keyframes show-rainbow{0%{transform:scale(0)}42%,58%{transform:scale(1)}100%{transform:scale(0)}}
@keyframes show-pop{0%{opacity:0;transform:scale(.2) rotate(-30deg)}10%{opacity:1;transform:scale(1.15) rotate(8deg)}16%{transform:scale(1) rotate(0deg)}58%{opacity:1;transform:scale(1) rotate(0deg)}70%,100%{opacity:0;transform:scale(.3) rotate(25deg)}}
@keyframes show-spin{to{transform:rotateY(360deg)}}
@keyframes show-fall{from{transform:translate3d(0,0,0) rotate(0deg)}to{transform:translate3d(var(--sway),calc(100vh + 60px),0) rotate(var(--spin))}}
@keyframes show-coin-fall{from{transform:translate3d(0,0,0) rotateY(0deg)}to{transform:translate3d(var(--sway),calc(100vh + 60px),0) rotateY(var(--spin))}}
@keyframes show-unicorn{0%{transform:translate(calc(-30px - var(--show-rynke)),85vh) rotate(-14deg)}50%{transform:translate(24vw,64vh) rotate(-10deg)}100%{transform:translate(calc(100vw + 20px),39vh) rotate(-6deg)}}
@keyframes show-gallop{from{transform:translateY(0) rotate(-3deg)}to{transform:translateY(-8px) rotate(2deg)}}
@keyframes show-room{0%{opacity:0}38%,60%{opacity:1}100%{opacity:0}}
@keyframes show-beams{0%,18%{opacity:0}40%,60%{opacity:1}88%,100%{opacity:0}}
@keyframes show-turn{to{rotate:360deg}}
@keyframes show-drop{0%{transform:translateY(-240px)}28%{transform:translateY(0)}34%{transform:translateY(-6px)}40%,62%{transform:translateY(0)}100%{transform:translateY(-260px)}}
@keyframes show-facets{to{background-position:0 0,12px 0,48px 0}}
@keyframes show-glint{0%,100%{opacity:0;transform:scale(.4) rotate(0deg)}50%{opacity:1;transform:scale(1) rotate(45deg)}}
@keyframes show-spot{0%,22%{opacity:0}40%,62%{opacity:.95}90%,100%{opacity:0}}
@keyframes show-sweep{to{translate:var(--dx) var(--dy)}}
@keyframes show-dancer{0%,22%{opacity:0;transform:translateY(40px)}40%,62%{opacity:1;transform:translateY(0)}86%,100%{opacity:0;transform:translateY(40px)}}
@keyframes show-groove{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}
@keyframes show-fade{50%{opacity:1}to{opacity:0}}`;
