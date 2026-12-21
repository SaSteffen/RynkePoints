// The tracer shared by `pnpm illustrations` and `pnpm badge-build` (feature 013
// research R5): turns an image generator's raster original into flat layers of
// paths in the coin palette. Like icons.mjs it shells out to tools that aren't
// project dependencies, ImageMagick (`magick` or `convert`) and potrace.
//
// Per image: scale down to at most 2048 px, flood the white paper in from the
// edges and drop it, snap every other pixel to the nearest coin colour, smooth
// away anti-aliasing fringes, then trace one layer per colour with potrace.
// Each layer covers its own colour plus every colour stacked above it, so the
// layers overlap instead of leaving hairline gaps between them. A free-standing
// picture (`cutout`) puts the outline first as the whole silhouette instead, so
// no fill reaches past it.
import { execFileSync } from "node:child_process";
import { availableParallelism } from "node:os";
import { Worker } from "node:worker_threads";

// The coin's colours (`--rp-coin-*` in src/http/style.ts), bottom to top, plus
// a light sage for sofas, which black made too heavy next to the badge's
// ribbon (feature 013 part D/E), and a red and a dark blue for what a seasonal scene names (the Nikolaus boot,
// the Europe Day flag). Ink comes last: the outlines sit on top of
// every fill.
export const PALETTE = palette([
	{ name: "cream", hex: "#fffdf5" },
	{ name: "yellow", hex: "#fbe122" },
	{ name: "gold", hex: "#c99a2e" },
	{ name: "fur", hex: "#c8641e" },
	{ name: "muzzle", hex: "#f0a868" },
	{ name: "blue", hex: "#8cc4f0" },
	{ name: "sage", hex: "#b5d6a7" },
	{ name: "red", hex: "#e32636" },
	{ name: "navy", hex: "#003399" },
	{ name: "ink", hex: "#1c1b13" },
]);

const MAX_SIZE = 2048;
// Paper: near-white and light grey, which includes the soft edge pixels around
// the outlines. Only paper connected to the image's border is removed, so
// cream areas inside an outline stay. A pale colour with a clear tint (a pale
// sky behind the scene) is not paper: it belongs to the picture.
const PAPER_MIN = 170;
const PAPER_CHROMA = 18;
const isPaperColour = (r, g, b) => {
	const lo = Math.min(r, g, b);
	return lo >= PAPER_MIN && Math.max(r, g, b) - lo <= PAPER_CHROMA;
};
// Side of the majority filter's window; removes 1–2 px colour fringes.
const SMOOTH = 5;
// Radius of the blur each layer's mask gets before tracing (cut back to a
// mask at half): rounds off the pixel steps and small dents that potrace would
// otherwise follow as wobbles in the curves.
const SOFTEN = 1;
// potrace: drop specks up to this many pixels, smooth corners, simplify curves.
const POTRACE = ["-t", "48", "-a", "1", "-O", "0.4", "-u", "4"];

const magick = (() => {
	for (const bin of ["magick", "convert"]) {
		try {
			execFileSync(bin, ["-version"], { stdio: "ignore" });
			return bin;
		} catch {}
	}
	throw new Error("ImageMagick (magick or convert) is required");
})();

function readImage(file) {
	const args = [file, "-auto-orient", "-resize", `${MAX_SIZE}x${MAX_SIZE}>`];
	const [w, h] = execFileSync(magick, [...args, "-format", "%w %h", "info:"])
		.toString()
		.trim()
		.split(" ")
		.map(Number);
	const rgba = execFileSync(
		magick,
		[...args, "-alpha", "set", "-depth", "8", "rgba:-"],
		{ maxBuffer: w * h * 4 + 1024 },
	);
	return { w, h, rgba };
}

/** "Redmean" colour distance: cheap and closer to perception than RGB. */
function redmean(r, g, b, [pr, pg, pb]) {
	const mean = (r + pr) / 2;
	const dr = r - pr;
	const dg = g - pg;
	const db = b - pb;
	return (
		(2 + mean / 256) * dr * dr +
		4 * dg * dg +
		(2 + (255 - mean) / 256) * db * db
	);
}

/** 1 for the paper connected to the image's border, which is removed. */
function paperMask({ w, h, rgba }) {
	const n = w * h;
	const isPaper = (i) => {
		const [r, g, b, a] = rgba.subarray(i * 4, i * 4 + 4);
		return a < 128 || isPaperColour(r, g, b);
	};

	const paper = new Uint8Array(n);
	const stack = new Int32Array(n);
	let top = 0;
	const seed = (i) => {
		if (!paper[i] && isPaper(i)) {
			paper[i] = 1;
			stack[top++] = i;
		}
	};
	for (let x = 0; x < w; x++) {
		seed(x);
		seed((h - 1) * w + x);
	}
	for (let y = 0; y < h; y++) {
		seed(y * w);
		seed(y * w + w - 1);
	}
	while (top > 0) {
		const i = stack[--top];
		const x = i % w;
		if (x > 0) seed(i - 1);
		if (x < w - 1) seed(i + 1);
		if (i >= w) seed(i - w);
		if (i < n - w) seed(i + w);
	}
	return paper;
}

/**
 * 0 for removed paper, else 1 + the palette index of the nearest colour. A
 * palette colour's `also` lists more colours that snap onto it.
 */
function labels(image, palette = PALETTE) {
	const { w, h, rgba } = image;
	const paper = paperMask(image);
	const out = new Uint8Array(w * h);
	for (let i = 0; i < w * h; i++) {
		if (paper[i]) continue;
		const [r, g, b] = rgba.subarray(i * 4, i * 4 + 3);
		let best = 0;
		let bestDist = Number.POSITIVE_INFINITY;
		for (let p = 0; p < palette.length; p++) {
			for (const rgb of [palette[p].rgb, ...(palette[p].also ?? [])]) {
				const dist = redmean(r, g, b, rgb);
				if (dist < bestDist) {
					bestDist = dist;
					best = p;
				}
			}
		}
		out[i] = best + 1;
	}
	return out;
}

/** Each pixel takes the most common label in its SMOOTH × SMOOTH window. */
function smooth(src, w, h, colours = PALETTE.length) {
	const out = new Uint8Array(src.length);
	const counts = new Uint16Array(colours + 1);
	const r = SMOOTH >> 1;
	for (let y = 0; y < h; y++) {
		for (let x = 0; x < w; x++) {
			counts.fill(0);
			for (let yy = Math.max(0, y - r); yy <= Math.min(h - 1, y + r); yy++) {
				for (let xx = Math.max(0, x - r); xx <= Math.min(w - 1, x + r); xx++) {
					counts[src[yy * w + xx]]++;
				}
			}
			let best = src[y * w + x];
			for (let l = 0; l < counts.length; l++) {
				if (counts[l] > counts[best]) best = l;
			}
			out[y * w + x] = best;
		}
	}
	return out;
}

/**
 * The mask blurred (three box passes each way, close to a Gaussian) and cut
 * at half. Blurring keeps containment, so a fill inside the silhouette stays
 * inside it.
 */
function soften(inside, w, h) {
	let a = new Float32Array(w * h);
	for (let i = 0; i < w * h; i++) a[i] = inside(i) ? 1 : 0;
	const n = 2 * SOFTEN + 1;
	const pass = (src, across) => {
		const out = new Float32Array(w * h);
		const len = across ? w : h;
		for (let o = 0; o < (across ? h : w); o++) {
			const at = (k) =>
				across
					? o * w + Math.min(len - 1, Math.max(0, k))
					: Math.min(len - 1, Math.max(0, k)) * w + o;
			let sum = 0;
			for (let k = -SOFTEN; k <= SOFTEN; k++) sum += src[at(k)];
			for (let k = 0; k < len; k++) {
				out[at(k)] = sum / n;
				sum += src[at(k + SOFTEN + 1)] - src[at(k - SOFTEN)];
			}
		}
		return out;
	};
	for (let t = 0; t < 3; t++) a = pass(pass(a, true), false);
	return (i) => a[i] >= 0.5;
}

/** potrace's binary PBM: a set bit is a pixel to trace. */
function pbm(inside, w, h) {
	const rowBytes = Math.ceil(w / 8);
	const head = Buffer.from(`P4\n${w} ${h}\n`);
	const body = Buffer.alloc(rowBytes * h);
	for (let y = 0; y < h; y++) {
		for (let x = 0; x < w; x++) {
			if (inside(y * w + x)) body[y * rowBytes + (x >> 3)] |= 0x80 >> (x & 7);
		}
	}
	return Buffer.concat([head, body]);
}

function trace(bitmap) {
	const svg = execFileSync(
		"potrace",
		["-b", "svg", "--flat", ...POTRACE, "-o", "-"],
		{
			input: bitmap,
			maxBuffer: 64 * 1024 * 1024,
		},
	).toString();
	const transform = svg.match(/<g transform="([^"]+)"/)?.[1];
	const d = svg
		.match(/<path d="([^"]+)"/)?.[1]
		.replace(/\s+/g, " ")
		.trim();
	return transform && d ? { transform, d } : null;
}

/** `{ name, hex }` colours, bottom to top, as `traceImage` takes them. */
export function palette(colours) {
	return colours.map((c) => ({
		...c,
		rgb: [1, 3, 5].map((i) => Number.parseInt(c.hex.slice(i, i + 2), 16)),
	}));
}

// A badge's own colours (`pictureColours`): how far, in redmean, a colour of
// the picture may be from a coin colour and still be snapped onto it. Wide for
// Rynke's own colours, so his fur, muzzle and jersey never drift. Narrow for
// cream, so a pale sky or a pale moon keeps its own colour.
const PULL = {
	cream: 2500,
	yellow: 9000,
	gold: 5000,
	fur: 9000,
	muzzle: 6000,
	blue: 5000,
	sage: 3000,
	red: 6000,
	navy: 4000,
	ink: 3000,
};
// At most this many scenery colours of the picture's own.
const SCENERY = 5;
// The picture is looked at this small to find them, in this many clusters.
const SCENERY_SIZE = 384;
const CLUSTERS = 16;
// A cluster is dropped below this share of the drawn pixels, when more than
// this share of it touches an outline (a blend along the edges), when it is
// darker and greyer than these (it goes to the outline), or when it is an
// off-white that goes to cream: this close to it and either warm (a beige wheel
// disc) or with no more tint than TINT (a whitish grey). A cool pale colour (a
// pale sky) and anything further from cream, like a light grey stone or a pale
// yellow moon, stays its own colour. Clusters closer than SAME are one colour.
const MIN_SHARE = 0.008;
const MAX_FRINGE = 0.7;
const DARK = 75;
const GREY = 40;
const NEAR_CREAM = 12000;
const TINT = 24;
const SAME = 4000;
// More colours than this and an original is not yet snapped.
const SNAPPED_MAX = 16;

const hex = (rgb) =>
	`#${rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

/**
 * The coin palette with `extra` colours (hex) between its fills and the ink;
 * the off-whites in `toCream` (rgb) snap onto cream.
 */
const withScenery = (extra, toCream = []) =>
	palette([
		...PALETTE.slice(0, -1),
		...[...extra].sort().map((c, i) => ({ name: `scenery-${i + 1}`, hex: c })),
		PALETTE.at(-1),
	]).map((c) => (c.name === "cream" ? { ...c, also: toCream } : c));

/**
 * The colours a badge's picture is snapped to and traced in: the coin's, plus
 * up to SCENERY of the picture's own for what the coin has no colour for (a
 * grey road, a green tree). An original already snapped keeps the colours it
 * has, so building again changes nothing; for a new one they are found by
 * clustering the colours no coin colour pulls in.
 */
export function pictureColours(file) {
	const { w, h, rgba } = readImage(file);
	const seen = new Set();
	for (let i = 0; i < w * h && seen.size <= SNAPPED_MAX; i++) {
		if (rgba[i * 4 + 3] < 128) continue;
		seen.add((rgba[i * 4] << 16) | (rgba[i * 4 + 1] << 8) | rgba[i * 4 + 2]);
	}
	const coin = new Set(PALETTE.map((c) => c.hex));
	if (seen.size <= SNAPPED_MAX) {
		const own = [...seen]
			.map((v) => hex([v >> 16, (v >> 8) & 255, v & 255]))
			.filter((c) => c !== "#ffffff" && !coin.has(c));
		return withScenery(own);
	}
	const { scenery, toCream } = findScenery(file);
	return withScenery(scenery, toCream);
}

/**
 * Up to SCENERY colours of an unsnapped original (hex), as `pictureColours`,
 * and the off-white colours (rgb) that go to cream.
 */
function findScenery(file) {
	const n = SCENERY_SIZE;
	const rgba = execFileSync(
		magick,
		[
			file,
			"-auto-orient",
			"-resize",
			`${n}x${n}!`,
			"-alpha",
			"set",
			"-depth",
			"8",
			"rgba:-",
		],
		{ maxBuffer: n * n * 4 + 1024 },
	);
	const paper = paperMask({ w: n, h: n, rgba });
	const rgb = (i) => [...rgba.subarray(i * 4, i * 4 + 3)];
	const ink = PALETTE.at(-1);
	const isInk = new Uint8Array(n * n);
	const free = [];
	let drawn = 0;
	for (let i = 0; i < n * n; i++) {
		if (paper[i]) continue;
		const [r, g, b] = rgb(i);
		drawn++;
		if (redmean(r, g, b, ink.rgb) < PULL.ink) isInk[i] = 1;
		if (!PALETTE.some((c) => redmean(r, g, b, c.rgb) < PULL[c.name]))
			free.push(i);
	}
	if (free.length <= 200) return { scenery: [], toCream: [] };
	// Next to an outline: an ink pixel among the eight around it.
	const nearInk = (i) => {
		const x = i % n;
		const y = (i - x) / n;
		for (let dy = -1; dy <= 1; dy++)
			for (let dx = -1; dx <= 1; dx++) {
				const xx = x + dx;
				const yy = y + dy;
				if (xx >= 0 && xx < n && yy >= 0 && yy < n && isInk[yy * n + xx])
					return true;
			}
		return false;
	};
	const points = free.map(rgb);
	const { centres, label } = kmeans(points, CLUSTERS);
	const kept = [];
	const toCream = [];
	for (const [j, c] of centres.entries()) {
		let size = 0;
		let fringe = 0;
		for (const [p, l] of label.entries()) {
			if (l !== j) continue;
			size++;
			if (nearInk(free[p])) fringe++;
		}
		const lo = Math.min(...c);
		const mean = (c[0] + c[1] + c[2]) / 3;
		if (size / drawn < MIN_SHARE) continue;
		if (fringe / size > MAX_FRINGE) continue;
		if (mean < DARK && Math.max(...c) - lo < GREY) continue;
		if (
			redmean(...c, PALETTE[0].rgb) < NEAR_CREAM &&
			(c[0] >= c[2] || Math.max(...c) - lo <= TINT)
		) {
			toCream.push(c.map(Math.round));
			continue;
		}
		kept.push({ share: size / drawn, c });
	}
	kept.sort((a, b) => b.share - a.share);
	const merged = [];
	for (const k of kept) {
		const same = merged.find((m) => redmean(...k.c, m.c) < SAME);
		if (same) same.share += k.share;
		else merged.push({ ...k });
	}
	merged.sort((a, b) => b.share - a.share);
	return {
		scenery: merged.slice(0, SCENERY).map((m) => hex(m.c)),
		toCream,
	};
}

/** k-means in RGB from k distinct starting points picked by a fixed seed. */
function kmeans(points, k) {
	let seed = 1;
	const random = () => {
		seed = (seed * 1103515245 + 12345) % 2 ** 31;
		return seed / 2 ** 31;
	};
	const start = new Set();
	while (start.size < k) start.add(Math.floor(random() * points.length));
	let centres = [...start].map((i) => [...points[i]]);
	const label = new Uint8Array(points.length);
	for (let round = 0; round < 30; round++) {
		for (const [p, [r, g, b]] of points.entries()) {
			let best = 0;
			let bestDist = Number.POSITIVE_INFINITY;
			for (const [j, [cr, cg, cb]] of centres.entries()) {
				const d = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2;
				if (d < bestDist) {
					bestDist = d;
					best = j;
				}
			}
			label[p] = best;
		}
		const sums = centres.map(() => [0, 0, 0, 0]);
		for (const [p, l] of label.entries()) {
			for (let t = 0; t < 3; t++) sums[l][t] += points[p][t];
			sums[l][3]++;
		}
		centres = centres.map((c, j) =>
			sums[j][3] ? sums[j].slice(0, 3).map((v) => v / sums[j][3]) : c,
		);
	}
	return { centres, label };
}

/**
 * Recolours every region of colour `from` that lies wholly inside `box`
 * ([x0, y0, x1, y1]) and, if given, inside `ring` ([centre x, centre y,
 * inner radius, outer radius]), both in the original's pixels before any
 * scaling down, to the colour `to`: a fix the image generator wouldn't make.
 * Regions reaching outside, like a background, keep their colour.
 */
function recolour(label, w, h, scale, colours, { box, ring, from, to }) {
	const index = (name) => {
		const i = colours.findIndex((c) => c.name === name) + 1;
		if (!i) throw new Error(`Unknown colour ${name}`);
		return i;
	};
	const source = index(from);
	const target = index(to);
	const [x0, y0, x1, y1] = box.map((v) => Math.round(v * scale));
	const [cx, cy, r0, r1] = (ring ?? [0, 0, 0, Number.POSITIVE_INFINITY]).map(
		(v) => v * scale,
	);
	const inRing = (x, y) => {
		const d = Math.hypot(x - cx, y - cy);
		return d >= r0 && d <= r1;
	};
	const seen = new Uint8Array(label.length);
	for (let y = y0; y <= y1; y++) {
		for (let x = x0; x <= x1; x++) {
			const start = y * w + x;
			if (label[start] !== source || seen[start]) continue;
			const region = [start];
			seen[start] = 1;
			let inside = true;
			for (let k = 0; k < region.length; k++) {
				const i = region[k];
				const ix = i % w;
				const iy = (i - ix) / w;
				if (ix < x0 || ix > x1 || iy < y0 || iy > y1 || !inRing(ix, iy)) {
					inside = false;
				}
				for (const j of [
					ix > 0 ? i - 1 : -1,
					ix < w - 1 ? i + 1 : -1,
					iy > 0 ? i - w : -1,
					iy < h - 1 ? i + w : -1,
				]) {
					if (j >= 0 && !seen[j] && label[j] === source) {
						seen[j] = 1;
						region.push(j);
					}
				}
			}
			if (inside) for (const i of region) label[i] = target;
		}
	}
}

/**
 * Drops the region of one colour around each of `holes` ([x, y] in the
 * original's pixels) as paper: background the drawing closes in, like the gap
 * between the legs, which the flood from the edges can't reach.
 */
function cutHoles(label, w, h, scale, holes) {
	for (const [hx, hy] of holes) {
		const start = Math.round(hy * scale) * w + Math.round(hx * scale);
		const source = label[start];
		if (!source) continue;
		const region = [start];
		label[start] = 0;
		for (let k = 0; k < region.length; k++) {
			const i = region[k];
			const ix = i % w;
			const iy = (i - ix) / w;
			for (const j of [
				ix > 0 ? i - 1 : -1,
				ix < w - 1 ? i + 1 : -1,
				iy > 0 ? i - w : -1,
				iy < h - 1 ? i + w : -1,
			]) {
				if (j >= 0 && label[j] === source) {
					label[j] = 0;
					region.push(j);
				}
			}
		}
	}
}

/**
 * Drops, as paper, every shape (touching pixels of any colour) that lies
 * wholly inside one of the `boxes` ([x0, y0, x1, y1] in the original's
 * pixels): stray doodles the image generator added beside the picture.
 */
function eraseShapes(label, w, h, scale, boxes) {
	for (const box of boxes) {
		const [x0, y0, x1, y1] = box.map((v) => Math.round(v * scale));
		const seen = new Uint8Array(label.length);
		for (let y = y0; y <= y1; y++) {
			for (let x = x0; x <= x1; x++) {
				const start = y * w + x;
				if (!label[start] || seen[start]) continue;
				const shape = [start];
				seen[start] = 1;
				let inside = true;
				for (let k = 0; k < shape.length; k++) {
					const i = shape[k];
					const ix = i % w;
					const iy = (i - ix) / w;
					if (ix < x0 || ix > x1 || iy < y0 || iy > y1) inside = false;
					for (const j of [
						ix > 0 ? i - 1 : -1,
						ix < w - 1 ? i + 1 : -1,
						iy > 0 ? i - w : -1,
						iy < h - 1 ? i + w : -1,
					]) {
						if (j >= 0 && !seen[j] && label[j]) {
							seen[j] = 1;
							shape.push(j);
						}
					}
				}
				if (inside) for (const i of shape) label[i] = 0;
			}
		}
	}
}

/**
 * Traces an original into one `<g>` of layered paths, 100 units wide over the
 * full canvas (so images made on the same canvas keep their relative scale).
 * `colours` replaces the coin palette (from `palette()`), `fixes` recolours
 * regions after snapping (see `recolour`), `holes` drops enclosed regions as
 * paper (see `cutHoles`), `erase` drops stray shapes (see `eraseShapes`), and
 * colours named in `omit` are snapped to but not drawn (a line drawing's
 * paper). `cutout` traces a picture that stands free on the page, like the
 * quote monkeys, with smoothed layers inside its outline; the badges keep the
 * plain stacked layers. All are optional.
 */
export function traceImage(
	file,
	{
		colours = PALETTE,
		fixes = [],
		holes = [],
		erase = [],
		omit = [],
		cutout = false,
	} = {},
) {
	const image = readImage(file);
	const { w, h } = image;
	const label = smooth(labels(image, colours), w, h, colours.length);
	if (fixes.length > 0 || holes.length > 0 || erase.length > 0) {
		const original = Number(
			execFileSync(magick, [file, "-auto-orient", "-format", "%w", "info:"])
				.toString()
				.trim(),
		);
		for (const fix of fixes) recolour(label, w, h, w / original, colours, fix);
		cutHoles(label, w, h, w / original, holes);
		eraseShapes(label, w, h, w / original, erase);
	}

	const used = new Uint32Array(colours.length + 1);
	for (const l of label) used[l]++;

	const top = colours.length;
	const drawn = (l) => l > 0 && !omit.includes(colours[l - 1].name);
	let transform = "";
	const paths = [];
	const add = (hex, inside) => {
		const layer = trace(pbm(inside, w, h));
		if (!layer) return;
		transform = layer.transform;
		paths.push(`<path fill="${hex}" d="${layer.d}"/>`);
	};
	if (!cutout) {
		// Each layer covers its own colour plus every colour stacked above it.
		for (let p = 0; p < top; p++) {
			if (!used[p + 1] || omit.includes(colours[p].name)) continue;
			add(colours[p].hex, (i) => label[i] > p);
		}
	} else {
		// The top colour (the outline) goes first, as one smoothed silhouette of
		// everything drawn, and the smoothed fills stack on it without it.
		// Traced on their own, a fill's outer edge and the outline's never quite
		// match, so a fill covering the outline would peek out past it as a
		// hairline of its colour: on a dark page, where the picture stands free.
		const ink = used[top] && drawn(top);
		if (ink)
			add(
				colours[top - 1].hex,
				soften((i) => drawn(label[i]), w, h),
			);
		for (let p = 0; p < top - 1; p++) {
			if (!used[p + 1] || omit.includes(colours[p].name)) continue;
			add(
				colours[p].hex,
				soften((i) => label[i] > p && label[i] !== top, w, h),
			);
		}
		// The outline's own pixels once more on top, unsmoothed: the fills' soft
		// edges close thin lines between them, which would blur a busy picture.
		if (ink) add(colours[top - 1].hex, (i) => label[i] === top);
	}

	// 100 user units across, like the coin's symbols.
	const s = 100 / w;
	return {
		height: Math.round(h * s * 100) / 100,
		markup: `<g transform="scale(${s.toFixed(6)}) ${transform}">${paths.join("")}</g>`,
	};
}

/**
 * Writes the original snapped to the palette (paper white) as an indexed PNG of
 * at most 2048 px: what tracing needs, a fraction of the original's size
 * (research R7). `colours` replaces the coin palette, as for `traceImage`.
 */
export function snapToPalette(file, out, colours = PALETTE) {
	const image = readImage(file);
	const { w, h } = image;
	const label = labels(image, colours);
	const rgb = Buffer.alloc(w * h * 3, 255);
	for (let i = 0; i < w * h; i++) {
		const l = label[i];
		if (l) rgb.set(colours[l - 1].rgb, i * 3);
	}
	execFileSync(
		magick,
		[
			"-size",
			`${w}x${h}`,
			"-depth",
			"8",
			"rgb:-",
			"-strip",
			"-define",
			"png:compression-level=9",
			`PNG8:${out}`,
		],
		{ input: rgb },
	);
}

/**
 * Snaps each job's `original` to its `colours` (the coin palette if left out,
 * or with `ownColours` the picture's own, see `pictureColours`) as `png`, in
 * place and only if that changes the file, then traces it with `options` (see
 * `traceImage`): on every core at once, one worker thread per core. Resolves
 * to `traceImage`'s results in the jobs' order; `done(i)` runs as each job
 * finishes.
 */
export function snapAndTrace(jobs, done = () => {}) {
	const results = new Array(jobs.length);
	let next = 0;
	let left = jobs.length;
	if (left === 0) return Promise.resolve(results);
	return new Promise((resolve, reject) => {
		const workers = [];
		const stop = () => {
			for (const w of workers) w.terminate();
		};
		const give = (worker) => {
			if (next >= jobs.length) return;
			const index = next++;
			worker.postMessage({
				index,
				job: {
					...jobs[index],
					colours:
						jobs[index].colours ?? (jobs[index].ownColours ? null : PALETTE),
					options: jobs[index].options ?? {},
				},
			});
		};
		const count = Math.min(availableParallelism(), jobs.length);
		for (let n = 0; n < count; n++) {
			const worker = new Worker(new URL("./trace-worker.mjs", import.meta.url));
			workers.push(worker);
			worker.on("error", (error) => {
				stop();
				reject(error);
			});
			worker.on("message", ({ index, result, error }) => {
				if (error) {
					stop();
					reject(new Error(`${jobs[index].png}: ${error}`));
					return;
				}
				results[index] = result;
				done(index);
				if (--left === 0) {
					stop();
					resolve(results);
				} else give(worker);
			});
			give(worker);
		}
	});
}
