/**
 * Applies portion/limit fixes from fix_log.txt to client/src/data/foods.ts
 * Usage: node scripts/apply-food-fixes.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixLogPath = path.join(root, "fix_log.txt");
const foodsPath = path.join(root, "client", "src", "data", "foods.ts");

const FODMAP_GROUPS = new Set([
  "fructans",
  "gos",
  "lactose",
  "fructose",
  "sorbitol",
  "mannitol",
]);

const PORTION_FIELDS = new Set([
  "defaultPortion",
  "maxPortion",
  "stepPortion",
]);

function parseFixLine(line) {
  const m = line.match(
    /^([^:]+):\s+(\w+)\s+([\d.]+)\s+->\s+([\d.]+)\s*$/,
  );
  if (!m) return null;
  return { id: m[1].trim(), field: m[2], from: m[3], to: m[4] };
}

function formatNum(n) {
  const v = Number(n);
  if (Number.isInteger(v)) return String(v);
  return String(v);
}

function applyFix(src, { id, field, from, to }) {
  const idPattern = `id: "${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`;
  const idIdx = src.indexOf(idPattern);
  if (idIdx === -1) {
    return { src, ok: false, reason: "id not found" };
  }

  const nextObj = src.indexOf("\n  {", idIdx + idPattern.length);
  const end =
    nextObj === -1 ? src.length : nextObj;
  const block = src.slice(idIdx, end);

  let newBlock = block;
  if (PORTION_FIELDS.has(field)) {
    const re = new RegExp(`(${field}:\\s*)${from.replace(".", "\\.")}`);
    if (!re.test(block)) {
      return { src, ok: false, reason: `${field}=${from} not found in block` };
    }
    newBlock = block.replace(re, `$1${formatNum(to)}`);
  } else if (FODMAP_GROUPS.has(field)) {
    const re = new RegExp(`(${field}:\\s*)${from.replace(".", "\\.")}`);
    if (!re.test(block)) {
      return { src, ok: false, reason: `limits.${field}=${from} not found` };
    }
    newBlock = block.replace(re, `$1${formatNum(to)}`);
  } else {
    return { src, ok: false, reason: `unknown field ${field}` };
  }

  return {
    src: src.slice(0, idIdx) + newBlock + src.slice(end),
    ok: true,
  };
}

const lines = fs
  .readFileSync(fixLogPath, "utf8")
  .split("\n")
  .map((l) => l.trim())
  .filter(Boolean);

let src = fs.readFileSync(foodsPath, "utf8");
const report = { applied: 0, failed: [] };

for (const line of lines) {
  const fix = parseFixLine(line);
  if (!fix) {
    report.failed.push({ line, reason: "parse error" });
    continue;
  }
  const result = applyFix(src, fix);
  src = result.src;
  if (result.ok) {
    report.applied++;
  } else {
    report.failed.push({ line, reason: result.reason });
  }
}

if (report.applied > 0) {
  fs.writeFileSync(foodsPath, src, "utf8");
}

console.log(`Applied ${report.applied}/${lines.length} fixes.`);
if (report.failed.length) {
  console.log("Failed:");
  for (const f of report.failed) {
    console.log(`  ${f.line} — ${f.reason}`);
  }
  process.exitCode = 1;
}
