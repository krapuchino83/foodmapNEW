import { useLocation } from "wouter";
import {
  Card,
  LoadBar,
  Logo,
  MealRow,
  QuickActionPrimary,
  QuickActionSecondary,
  SectionLabel,
} from "@/components/foodmap/ui";
import { useDayMeals } from "@/hooks/use-day-meals";
import { useProfile } from "@/hooks/use-profile";
import { phaseLabel } from "@/lib/profile-storage";
import {
  FODMAP_GROUPS,
  groupLabel,
  maxGroup,
  statusOf,
  STATUS_META,
  totalsForItems,
} from "@/lib/fodmap-engine";
import { setActiveSlot, type MealSlot } from "@/lib/meal-storage";
import { useLang } from "@/lib/i18n";

export default function HomeScreen() {
  const { lang } = useLang();
  const [, setLocation] = useLocation();
  const { day, meals } = useDayMeals();
  const { phase } = useProfile();

  const allItems = meals.flatMap((m) => day[m.key]);
  const tot = totalsForItems(allItems);
  const peak = maxGroup(tot);
  const st = statusOf(peak.val);
  const s = STATUS_META[st];

  function openMeal(slot: MealSlot) {
    setActiveSlot(slot);
    setLocation("/builder");
  }

  function openBuilder() {
    const target =
      meals.find((m) => day[m.key].length === 0)?.key ?? "dinner";
    setActiveSlot(target);
    setLocation("/builder");
  }

  return (
    <div className="fade-in px-[18px] pb-3 pt-2">
      <div className="mb-[18px] flex items-center justify-between px-1">
        <Logo size={20} />
        <div className="flex items-center gap-[7px] rounded-full bg-[var(--fm-safe-bg)] px-3 py-1.5">
          <span className="h-[7px] w-[7px] rounded-full bg-[var(--fm-safe)]" />
          <span className="text-[12.5px] font-bold text-[var(--fm-safe-2)]">
            {phaseLabel(phase, lang)}
          </span>
        </div>
      </div>

      <Card pad="p-0" lift className="mb-[18px] overflow-hidden">
        <div className="px-5 pb-[18px] pt-5" style={{ background: s.bg }}>
          <div className="flex items-start justify-between">
            <div>
              <div
                className="text-[13.5px] font-semibold opacity-85"
                style={{ color: s.color2 }}
              >
                {lang === "en" ? "Today's FODMAP" : "FODMAP за день"}
              </div>
              <div
                className="mt-1 font-display text-[32px] font-bold leading-tight tracking-tight"
                style={{ color: s.color2 }}
              >
                {lang === "en" ? s.en : s.ru}
              </div>
            </div>
            <div className="text-right">
              <div
                className="tnum font-display text-[40px] font-bold leading-none tracking-tight"
                style={{ color: s.color }}
              >
                {Math.round(peak.val)}
                <span className="text-lg">%</span>
              </div>
              <div
                className="mt-0.5 text-[12.5px] opacity-85"
                style={{ color: s.color2 }}
              >
                {groupLabel(peak.key, lang)}
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-[11px] px-5 py-[18px]">
          {FODMAP_GROUPS.map((g) => (
            <LoadBar
              key={g.key}
              label={lang === "en" ? g.en : g.ru}
              pct={tot[g.key]}
              culprit={g.key === peak.key && peak.val > 100}
            />
          ))}
        </div>
      </Card>

      <SectionLabel>
        {lang === "en" ? "Quick actions" : "Быстрые действия"}
      </SectionLabel>
      <div className="mb-6 grid grid-cols-2 gap-3">
        <QuickActionPrimary
          title={lang === "en" ? "Build a meal" : "Собрать приём"}
          onClick={openBuilder}
        />
        <QuickActionSecondary
          title={lang === "en" ? "Find a food" : "Найти продукт"}
          dataTour="find-food"
          onClick={() => setLocation("/catalog")}
        />
      </div>

      <SectionLabel>
        {lang === "en" ? "Meals today" : "Приёмы сегодня"}
      </SectionLabel>
      <div className="flex flex-col gap-2.5">
        {meals.map((meal) => {
          const items = day[meal.key];
          const empty = items.length === 0;
          const m = maxGroup(totalsForItems(items));
          return (
            <MealRow
              key={meal.key}
              mealKey={meal.key}
              title={lang === "en" ? meal.en : meal.ru}
              sub={
                empty
                  ? lang === "en"
                    ? "Empty"
                    : "Пусто"
                  : `${items.length} ${lang === "en" ? "foods" : "прод."} · ${meal.time}`
              }
              pct={m.val}
              lang={lang}
              empty={empty}
              onClick={() => openMeal(meal.key)}
            />
          );
        })}
      </div>
    </div>
  );
}
