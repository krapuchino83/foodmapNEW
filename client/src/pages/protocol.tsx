import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { Card, StatusPill } from "@/components/foodmap/ui";
import { FmIcon } from "@/components/foodmap/icons";
import {
  maxGroup,
  MEAL_SLOTS,
  totalsForItems,
} from "@/lib/fodmap-engine";
import {
  getActiveDate,
  getMeal,
  setActiveDate,
  setActiveSlot,
  type MealSlot,
} from "@/lib/meal-storage";
import { useLang } from "@/lib/i18n";

function parseTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h + m / 60;
}

function isoAddDays(iso: string, delta: number) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + delta);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

function formatDayLabel(iso: string, lang: "ru" | "en") {
  const today = getActiveDate();
  if (iso === today) return lang === "en" ? "Today" : "Сегодня";
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(lang === "en" ? "en-US" : "ru-RU", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export default function ProtocolScreen() {
  const { lang } = useLang();
  const [, setLocation] = useLocation();
  const [dateISO, setDateISO] = useState(() => getActiveDate());
  const [tick, setTick] = useState(0);

  useEffect(() => {
    setActiveDate(dateISO);
  }, [dateISO]);

  useEffect(() => {
    const onUpdate = () => setTick((n) => n + 1);
    window.addEventListener("meal-updated", onUpdate);
    return () => window.removeEventListener("meal-updated", onUpdate);
  }, []);

  const chrono = useMemo(
    () => [...MEAL_SLOTS].sort((a, b) => parseTime(a.time) - parseTime(b.time)),
    [],
  );

  const isToday = dateISO === getActiveDate();
  void tick;

  function openSlot(slot: MealSlot) {
    if (!isToday) return;
    setActiveSlot(slot);
    setLocation("/builder");
  }

  return (
    <div className="fade-in px-[18px] pb-3 pt-2">
      <div className="mb-[18px] px-1">
        <div className="font-display text-[28px] font-semibold tracking-tight text-[var(--fm-ink)]">
          {lang === "en" ? "Day protocol" : "Протокол дня"}
        </div>
      </div>

      <div className="mb-5 flex items-center justify-between rounded-full border border-[var(--fm-line)] bg-[var(--fm-paper)] px-2 py-[7px] shadow-[var(--fm-shadow)]">
        <button
          type="button"
          onClick={() => setDateISO((d) => isoAddDays(d, -1))}
          className="flex h-10 w-10 items-center justify-center rounded-full"
        >
          <FmIcon name="chevL" size={22} stroke="var(--fm-ink)" />
        </button>
        <span className="font-display text-base font-semibold capitalize text-[var(--fm-ink)]">
          {formatDayLabel(dateISO, lang)}
        </span>
        <button
          type="button"
          onClick={() =>
            dateISO < getActiveDate() && setDateISO((d) => isoAddDays(d, 1))
          }
          className="flex h-10 w-10 items-center justify-center rounded-full"
          style={{ opacity: dateISO < getActiveDate() ? 1 : 0.3 }}
        >
          <FmIcon name="chevR" size={22} stroke="var(--fm-ink)" />
        </button>
      </div>

      <div className="relative">
        {chrono.map((meal, idx) => {
          const items = isToday ? getMeal(meal.key, dateISO) : [];
          const empty = items.length === 0;
          const m = maxGroup(totalsForItems(items));
          const next = chrono[idx + 1];
          const gap = next ? parseTime(next.time) - parseTime(meal.time) : null;
          const gapOk = gap !== null && gap >= 3;

          return (
            <div key={meal.key}>
              <button
                type="button"
                onClick={() => openSlot(meal.key)}
                className="w-full text-left"
              >
                <Card className="border border-[var(--fm-line)] p-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-[46px] shrink-0 text-center">
                      <div className="tnum text-sm font-semibold text-[var(--fm-ink-2)]">
                        {meal.time}
                      </div>
                    </div>
                    <div className="h-[38px] w-px bg-[var(--fm-line)]" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[16.5px] font-bold text-[var(--fm-ink)]">
                        {lang === "en" ? meal.en : meal.ru}
                      </div>
                      <div className="text-[13px] text-[var(--fm-ink-3)]">
                        {empty
                          ? lang === "en"
                            ? "Empty"
                            : "Пусто"
                          : `${items.length} ${lang === "en" ? "foods" : "прод."}`}
                      </div>
                    </div>
                    {!empty ? (
                      <StatusPill pct={m.val} lang={lang} />
                    ) : (
                      <span className="text-[13px] text-[var(--fm-ink-3)]">—</span>
                    )}
                  </div>
                </Card>
              </button>

              {gap !== null && (
                <div className="flex items-center gap-2 py-2 pl-[22px]">
                  <div className="h-[18px] w-0.5 rounded-sm bg-[var(--fm-line-2)]" />
                  <div
                    className="inline-flex items-center gap-[7px] rounded-full px-3 py-[5px] text-[12.5px] font-bold"
                    style={{
                      background: gapOk
                        ? "var(--fm-safe-bg)"
                        : "var(--fm-warn-bg)",
                      color: gapOk
                        ? "var(--fm-safe-2)"
                        : "var(--fm-warn-2)",
                    }}
                  >
                    <FmIcon name="clock" size={14} sw={2} stroke="currentColor" />
                    {lang === "en" ? "Gap" : "Пауза"}{" "}
                    {gap.toFixed(1).replace(".0", "")}{" "}
                    {lang === "en" ? "h" : "ч"} ·{" "}
                    {gapOk
                      ? lang === "en"
                        ? "≥3h — good"
                        : "≥3 ч — хорошо"
                      : lang === "en"
                        ? "Too early"
                        : "Рано"}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
