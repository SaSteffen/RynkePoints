#!/usr/bin/env node
// Builds the rejection report's web page: page.html beside this file, with the
// figures of scripts/rejection-stats.mjs and the verdicts written for them.
//
//   node .claude/skills/rejection-report/build-page.mjs <stats.json> <findings.json>
//
// Writes rejection-reports/<date>.html (git-ignored) and prints its path.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const [statsPath, findingsPath] = process.argv.slice(2);
if (!statsPath || !findingsPath) {
	console.error("Usage: build-page.mjs <stats.json> <findings.json>");
	process.exit(2);
}
const here = fileURLToPath(new URL(".", import.meta.url));
const root = join(here, "..", "..", "..");
const stats = JSON.parse(readFileSync(statsPath, "utf8"));
const findings = JSON.parse(readFileSync(findingsPath, "utf8"));

// JSON inside a <script>: `<` escaped, so no value can close the element.
const inline = (value) => JSON.stringify(value).replaceAll("<", "\\u003c");
const page = readFileSync(join(here, "page.html"), "utf8")
	.replace('"__DATA__"', () => inline(stats))
	.replace('"__FINDINGS__"', () => inline(findings));

const dir = join(root, "rejection-reports");
mkdirSync(dir, { recursive: true });
const out = join(dir, `${stats.generated}.html`);
writeFileSync(out, page);
console.log(out);
