import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import Mustache from "mustache";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sample = JSON.parse(readFileSync(join(root, "scripts/sample-lead.json"), "utf8"));
const manifest = JSON.parse(readFileSync(join(root, "manifest.json"), "utf8"));

let failed = 0;
const fail = (msg) => { console.error("FAIL:", msg); failed++; };

for (const entry of manifest) {
  const file = join(root, "templates", entry.id, "index.html");
  if (!existsSync(file)) { fail(`${entry.id}: missing templates/${entry.id}/index.html`); continue; }
  const tpl = readFileSync(file, "utf8");
  let out;
  try { out = Mustache.render(tpl, sample); }
  catch (e) { fail(`${entry.id}: render error ${e.message}`); continue; }
  const leftovers = out.match(/\{\{[^}]+\}\}/g);
  if (leftovers) fail(`${entry.id}: leftover tokens ${[...new Set(leftovers)].join(", ")}`);
  if (!out.includes(sample.business_name)) fail(`${entry.id}: business_name not rendered`);
  for (const hook of ["<!-- CHAT_WIDGET -->", "<!-- VOICE_CTA -->", "<!-- TRACKING -->", "<!-- EXPIRY -->"]) {
    if (!out.includes(hook)) fail(`${entry.id}: missing reserved hook ${hook}`);
  }
}

const ids = new Set(manifest.map((m) => m.id));
for (const dir of readdirSync(join(root, "templates"), { withFileTypes: true })) {
  if (dir.isDirectory() && !ids.has(dir.name)) fail(`templates/${dir.name} not listed in manifest.json`);
}

if (failed) { console.error(`\n${failed} check(s) failed.`); process.exit(1); }
console.log(`OK — ${manifest.length} template(s) validated.`);
