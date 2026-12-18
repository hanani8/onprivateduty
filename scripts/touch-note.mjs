#!/usr/bin/env node
// Stamp a note's `updated` frontmatter with today's date (local calendar day).
//   npm run note:touch -- gan            (slug = file name without .md, any case)
//   npm run note:touch -- gan 2026-12-01 (explicit date)
// Use it for substantive revisions only; typo and styling fixes don't count.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const [slug, explicit] = process.argv.slice(2);
if (!slug) {
  console.error("usage: npm run note:touch -- <slug> [YYYY-MM-DD]");
  process.exit(1);
}
const dir = "src/content/notes";
const file = readdirSync(dir).find(
  (f) => /\.mdx?$/.test(f) && f.replace(/\.mdx?$/, "").toLowerCase() === slug.toLowerCase(),
);
if (!file) {
  console.error(`no note "${slug}" in ${dir}`);
  process.exit(1);
}
const now = new Date();
const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
  .map((n) => String(n).padStart(2, "0"))
  .join("-");
const date = explicit ?? today;
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
  console.error(`bad date "${date}", expected YYYY-MM-DD`);
  process.exit(1);
}

const path = join(dir, file);
const src = readFileSync(path, "utf8");
const m = src.match(/^---\n([\s\S]*?)\n---/);
if (!m) {
  console.error(`${file} has no frontmatter`);
  process.exit(1);
}
let fm = m[1];
if (/^updated:.*$/m.test(fm)) fm = fm.replace(/^updated:.*$/m, `updated: ${date}`);
else if (/^created:.*$/m.test(fm)) fm = fm.replace(/^(created:.*)$/m, `$1\nupdated: ${date}`);
else fm += `\nupdated: ${date}`;
writeFileSync(path, src.replace(m[0], `---\n${fm}\n---`));
console.log(`${file}: updated: ${date}`);
