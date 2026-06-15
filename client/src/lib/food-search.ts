import type { Food } from "@/data/foods";

/** Lowercase, trim, unify Russian ё → е for matching. */
export function normalizeSearchText(text: string): string {
  return text.trim().toLowerCase().replace(/ё/g, "е");
}

/** Common RU ↔ EN search aliases (partial match). */
const SEARCH_ALIASES: Record<string, string[]> = {
  яблок: ["apple"],
  apple: ["яблок"],
  груш: ["pear"],
  pear: ["груш", "nashi"],
  банан: ["banana"],
  banana: ["банан"],
  апельсин: ["orange"],
  orange: ["апельсин"],
  виноград: ["grape"],
  grape: ["виноград"],
  клубник: ["strawberr"],
  strawberr: ["клубник"],
  малин: ["raspberr"],
  raspberr: ["малин"],
  черник: ["blueberr"],
  blueberr: ["черник"],
  помидор: ["tomato"],
  tomato: ["помидор", "томат"],
  томат: ["tomato"],
  огур: ["cucumber"],
  cucumber: ["огур"],
  картоф: ["potato"],
  potato: ["картоф"],
  морков: ["carrot"],
  carrot: ["морков"],
  лук: ["onion", "shallot", "leek", "scallion"],
  onion: ["лук"],
  чеснок: ["garlic"],
  garlic: ["чеснок"],
  хлеб: ["bread"],
  bread: ["хлеб"],
  рис: ["rice"],
  rice: ["рис"],
  макарон: ["pasta", "noodle"],
  pasta: ["макарон"],
  noodle: ["лапш", "макарон"],
  молок: ["milk"],
  milk: ["молок"],
  сыр: ["cheese"],
  cheese: ["сыр"],
  йогурт: ["yoghurt", "yogurt"],
  yoghurt: ["йогурт"],
  yogurt: ["йогурт"],
  куриц: ["chicken"],
  chicken: ["куриц"],
  говядин: ["beef"],
  beef: ["говядин"],
  рыб: ["fish", "salmon", "tuna"],
  fish: ["рыб"],
  орех: ["nut", "almond", "walnut", "cashew", "hazelnut"],
  nut: ["орех"],
  миндал: ["almond"],
  almond: ["миндал"],
  кофе: ["coffee", "espresso"],
  coffee: ["кофе"],
  чай: ["tea"],
  tea: ["чай"],
  шоколад: ["chocolate", "cacao", "cocoa"],
  chocolate: ["шоколад"],
  мед: ["honey"],
  honey: ["мед"],
};

function aliasTerms(query: string): string[] {
  const terms = [query];
  for (const [key, alts] of Object.entries(SEARCH_ALIASES)) {
    if (query.includes(key)) {
      terms.push(...alts);
    }
    for (const alt of alts) {
      if (query.includes(alt)) {
        terms.push(key);
      }
    }
  }
  return Array.from(new Set(terms));
}

function searchableFields(food: Food): string[] {
  return [
    food.nameRu,
    food.nameEn,
    food.id.replace(/_/g, " "),
    food.notes ?? "",
  ];
}

/** Match query against RU + EN names, id, notes, and common aliases. */
export function foodMatchesSearch(food: Food, rawQuery: string): boolean {
  const query = normalizeSearchText(rawQuery);
  if (!query) return true;

  const fields = searchableFields(food).map(normalizeSearchText);
  const terms = aliasTerms(query);

  return terms.some((term) =>
    fields.some(
      (field) => field.includes(term) || term.split(/\s+/).every((w) => field.includes(w)),
    ),
  );
}
