import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const CSV_PATH = process.argv[2];
if (!CSV_PATH) {
  console.error("Usage: node gen.mjs <path-to-csv>");
  process.exit(1);
}

const FOODS_PATH = path.join(__dirname, "client", "src", "data", "foods.ts");
const CAT_RULES_PATH = path.join(__dirname, "client", "src", "data", "cat-rules.json");

function readWin1251(filePath) {
  const buf = fs.readFileSync(filePath);
  const decoder = new TextDecoder("windows-1251");
  return decoder.decode(buf);
}

const catRulesRaw = JSON.parse(fs.readFileSync(CAT_RULES_PATH, "utf8"));
const catRules = catRulesRaw.map(([cat, patterns]) => [
  cat,
  patterns.map((p) => new RegExp(p, "i")),
]);

const catMeta = {
  fruits:           { nameEn: "Fruits",              nameRu: "Фрукты",              icon: "🍎", color: "bg-rose-50 text-rose-700" },
  vegetables:       { nameEn: "Vegetables",          nameRu: "Овощи",               icon: "🥦", color: "bg-green-50 text-green-700" },
  grains:           { nameEn: "Grains",              nameRu: "Злаки и крупы",       icon: "🌾", color: "bg-amber-50 text-amber-800" },
  dairy:            { nameEn: "Dairy",               nameRu: "Молочные продукты",   icon: "🧀", color: "bg-sky-50 text-sky-700" },
  protein:          { nameEn: "Protein",             nameRu: "Белковые продукты",   icon: "🍗", color: "bg-slate-50 text-slate-700" },
  nuts_seeds:       { nameEn: "Nuts & Seeds",        nameRu: "Орехи и семена",      icon: "🥜", color: "bg-yellow-50 text-yellow-800" },
  legumes:          { nameEn: "Legumes",             nameRu: "Бобовые",             icon: "🫘", color: "bg-lime-50 text-lime-800" },
  drinks:           { nameEn: "Drinks",              nameRu: "Напитки",             icon: "🍹", color: "bg-cyan-50 text-cyan-800" },
  condiments_spices:{ nameEn: "Condiments & Spices", nameRu: "Приправы и специи",   icon: "🧄", color: "bg-orange-50 text-orange-800" },
  sweets_snacks:    { nameEn: "Sweets & Snacks",     nameRu: "Сладости и снеки",    icon: "🍬", color: "bg-fuchsia-50 text-fuchsia-700" },
};

const csvText = readWin1251(CSV_PATH);
const csvLines = csvText.split("\n").filter((l) => l.trim());

const rows = [];
for (let i = 1; i < csvLines.length; i++) {
  const cols = csvLines[i].split(";");
  rows.push({
    nameEn:            (cols[1]  || "").trim(),
    nameRu:            (cols[2]  || "").trim(),
    tested_metric:     (cols[5]  || "").trim(),
    max_low_metric:    (cols[9]  || "").trim(),
    sorbitol_pct:      (cols[11] || "").trim(),
    mannitol_pct:      (cols[12] || "").trim(),
    fructans_pct:      (cols[13] || "").trim(),
    gos_pct:           (cols[14] || "").trim(),
    lactose_pct:       (cols[15] || "").trim(),
    excess_fructose_pct: (cols[16] || "").trim(),
  });
}

function parseNum(s) {
  if (!s || s === "no") return null;
  const m = s.replace(",", ".").match(/([\d.]+)/);
  return m ? parseFloat(m[1]) : null;
}

function nameToId(name) {
  return name
    .toLowerCase()
    .replace(/^c\s+/, "")
    .replace(/['\u2019`]/g, "")
    .replace(/\s*\/\s*/g, "_")
    .replace(/[,.:;()]+\s*/g, "_")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");
}

function getCategory(id) {
  for (const [cat, patterns] of catRules) {
    for (const re of patterns) {
      if (re.test(id)) return cat;
    }
  }
  return "condiments_spices";
}

function isSeafoodOrFish(id) {
  return /^fish|^seafood|salmon|tuna|trout|sardine|anchov|prawn|shrimp|mussel|oyster|clam|squid|octopus|crab|lobster/.test(id);
}

function esc(s) {
  return s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

const seen = new Set();
const foods = [];

for (const r of rows) {
  let nameEn = (r.nameEn || "").replace(/^c\s+/, "").trim();
  let nameRu = (r.nameRu || "").trim();
  if (!nameEn) continue;
  const id = nameToId(nameEn);
  if (!id || seen.has(id)) continue;
  seen.add(id);
  if (!nameRu) nameRu = nameEn;

  const cat = getCategory(id);
  const icon =
    cat === "protein" && isSeafoodOrFish(id)
      ? "🐟"
      : (catMeta[cat]?.icon || "🍽️");

  const maxPortion = parseNum(r.max_low_metric);
  const defaultPortion = parseNum(r.tested_metric);

  foods.push({
    id,
    nameEn,
    nameRu,
    category: cat,
    image: icon,
    fructans:  parseInt(r.fructans_pct) || 0,
    gos:       parseInt(r.gos_pct) || 0,
    lactose:   parseInt(r.lactose_pct) || 0,
    fructose:  parseInt(r.excess_fructose_pct) || 0,
    sorbitol:  parseInt(r.sorbitol_pct) || 0,
    mannitol:  parseInt(r.mannitol_pct) || 0,
    maxPortion:     maxPortion !== null ? maxPortion : 200,
    defaultPortion: defaultPortion !== null ? defaultPortion : 100,
    stepPortion: 5,
  });
}

const catOrder = [
  "fruits", "vegetables", "grains", "dairy", "protein",
  "nuts_seeds", "legumes", "drinks", "condiments_spices", "sweets_snacks",
];

let out = `export type FodmapGroup =
  | "fructans"
  | "gos"
  | "lactose"
  | "fructose"
  | "sorbitol"
  | "mannitol";

export type FodmapLimits = Partial<Record<FodmapGroup, number>>;

export type Food = {
  id: string;
  nameEn: string;
  nameRu: string;
  category: string;
  image: string;
  limits: FodmapLimits;
  stepPortion?: number;
  maxPortion?: number;
  defaultPortion?: number;
  notes?: string;
  source?: string;
  isFavorite?: boolean;
};

export type Category = {
  id: string;
  nameEn: string;
  nameRu: string;
  icon: string;
  color: string;
};

export const CATEGORIES: Category[] = [
`;

for (const cid of catOrder) {
  const m = catMeta[cid];
  out += `  { id: "${cid}", nameEn: "${m.nameEn}", nameRu: "${esc(m.nameRu)}", icon: "${m.icon}", color: "${m.color}" },\n`;
}

out += `];

export const FOODS: Food[] = [
`;

for (const f of foods) {
  out += `  {
    id: "${f.id}",
    nameEn: "${esc(f.nameEn)}",
    nameRu: "${esc(f.nameRu)}",
    category: "${f.category}",
    image: "${f.image}",
    limits: {
      fructans: ${f.fructans},
      gos: ${f.gos},
      lactose: ${f.lactose},
      fructose: ${f.fructose},
      sorbitol: ${f.sorbitol},
      mannitol: ${f.mannitol},
    },
    stepPortion: ${f.stepPortion},
    maxPortion: ${f.maxPortion},
    defaultPortion: ${f.defaultPortion},
  },
`;
}

out += `];\n`;

fs.writeFileSync(FOODS_PATH, out, "utf8");

const catCounts = {};
for (const f of foods) catCounts[f.category] = (catCounts[f.category] || 0) + 1;
const noRu = foods.filter((f) => f.nameRu === f.nameEn).length;

console.log("Done! Wrote " + foods.length + " products to foods.ts");
console.log("  With Russian name: " + (foods.length - noRu));
console.log("  Without Russian (fallback English): " + noRu);
console.log("By category:");
for (const [cat, cnt] of Object.entries(catCounts).sort((a, b) => b[1] - a[1])) {
  console.log("  " + cat + ": " + cnt);
}
