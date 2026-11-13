// Builds code.js from the design system's tokens.json and component READMEs.
// Usage: node build.mjs <path-to-design-system-project-folder>
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const projectDir = process.argv[2];
if (!projectDir) {
  console.error("usage: node build.mjs <design-system project folder>");
  process.exit(1);
}

const tokens = JSON.parse(readFileSync(join(projectDir, "tokens.json"), "utf8"));

const colors = tokens.color.tokens.map((t) => ({ name: t.name, value: t.value }));
const spacing = tokens.spacing.tokens.map((t) => ({ name: t.name, value: t.value }));
const radius = tokens.radius.tokens.map((t) => ({ name: t.name, value: t.value }));
const type = [];
for (const group of tokens.type.groups) {
  for (const s of group.styles) {
    type.push({
      group: group.name,
      family: group.family,
      name: s.name,
      fontSize: s.fontSize,
      lineHeight: s.lineHeight,
      fontWeight: s.fontWeight,
    });
  }
}

const compDir = join(projectDir, "components");
const components = [];
for (const name of readdirSync(compDir).sort()) {
  const folder = join(compDir, name);
  if (!statSync(folder).isDirectory() || name === "Cover") continue;
  const readme = join(folder, "README.md");
  const preview = join(folder, "preview.html");
  if (!existsSync(readme)) continue;
  const text = readFileSync(readme, "utf8").trim();
  const summary = text.split(/\n\s*\n/)[0].split(/(?<=\.)\s/)[0].replace(/\s+/g, " ");
  let group = "Components";
  if (existsSync(preview)) {
    const m = readFileSync(preview, "utf8").match(/@dsCard group="([^"]+)"/);
    if (m) group = m[1];
  }
  components.push({ name, group, summary });
}

const payload = { colors, spacing, radius, type, components };
const template = readFileSync(join(here, "code.template.js"), "utf8");
const out = template.replace("__PAYLOAD__", JSON.stringify(payload, null, 2));
writeFileSync(join(here, "code.js"), out);
console.log(`code.js written: ${colors.length} colors, ${type.length} text styles, ${spacing.length + radius.length} spacing/radius, ${components.length} components`);
