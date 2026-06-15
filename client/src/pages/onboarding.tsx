import { useRef, useState } from "react";
import { Card, FmButton, Logo } from "@/components/foodmap/ui";
import { FmIcon } from "@/components/foodmap/icons";
import { FodmapRing } from "@/components/foodmap/fodmap-ring";
import { FOODS } from "@/data/foods";
import {
  FODMAP_GROUPS,
  productTotals,
  STATUS_META,
  type FodmapStatus,
} from "@/lib/fodmap-engine";
import { useLang, type Lang } from "@/lib/i18n";

const SLIDES: Record<Lang, { title: string; body: string }[]> = {
  ru: [
    {
      title: "FODMAP — это сложно.\nНо не для вас.",
      body: "Шесть групп углеводов, ручные таблицы, бесконечный подсчёт. Из-за этого диету откладывают годами.",
    },
    {
      title: "Три фазы — один путь",
      body: "Элиминация, реинтродукция, персонализация. Мы ведём вас через каждую.",
    },
    {
      title: "Считаем всё за вас",
      body: "Добавьте продукт и граммы — приложение сразу посчитает все 6 показателей FODMAP.",
    },
    {
      title: "Зелёный. Жёлтый. Красный.",
      body: "Один взгляд — и понятно, укладываетесь ли вы в безопасные лимиты. Без стыда и без графиков.",
    },
  ],
  en: [
    {
      title: "FODMAP is hard.\nNot for you, though.",
      body: "Six carb groups, manual tables, endless tallying. The reason people put the diet off for years.",
    },
    {
      title: "Three phases, one path",
      body: "Elimination, reintroduction, personalization. We walk you through each one.",
    },
    {
      title: "We do all the math",
      body: "Add a food and its grams — we instantly compute all 6 FODMAP loads.",
    },
    {
      title: "Green. Yellow. Red.",
      body: "One glance tells you if you are inside the safe limits. No shame, no charts.",
    },
  ],
};

const DEMO_APPLE_GRAMS = 140;

function ObVisualSlide0({ lang }: { lang: Lang }) {
  const angles = [-22, 14, -8, 20, -16, 8];
  const positions: [number, number][] = [
    [18, 30],
    [150, 18],
    [60, 120],
    [180, 108],
    [30, 170],
    [150, 168],
  ];

  return (
    <div className="relative h-[240px] w-full">
      {FODMAP_GROUPS.map((g, k) => (
        <div
          key={g.key}
          className="absolute rounded-[14px] border border-[var(--fm-line)] bg-[var(--fm-paper)] px-4 py-2.5 text-[15px] font-bold text-[var(--fm-ink-2)] shadow-[var(--fm-shadow)]"
          style={{
            left: positions[k][0],
            top: positions[k][1],
            transform: `rotate(${angles[k]}deg)`,
            opacity: 0.55 + k * 0.07,
          }}
        >
          {lang === "en" ? g.en : g.ru}
        </div>
      ))}
      <div
        className="absolute bottom-0 right-2 flex h-[84px] w-[84px] items-center justify-center"
        style={{
          borderRadius: "50% 50% 50% 8px",
          background: "var(--fm-safe)",
          transform: "rotate(-8deg)",
          boxShadow:
            "inset -4px -6px 0 rgba(0,0,0,0.10), var(--fm-shadow-lift)",
        }}
      >
        <FmIcon name="check" size={40} stroke="#fff" sw={2.4} />
      </div>
    </div>
  );
}

function ObVisualSlide1({ lang }: { lang: Lang }) {
  const phases = [
    {
      ru: "Элиминация",
      en: "Elimination",
      d: { ru: "Убираем все FODMAP", en: "Remove all FODMAPs" },
      color: "var(--fm-over)",
    },
    {
      ru: "Реинтродукция",
      en: "Reintroduction",
      d: { ru: "Возвращаем по группам", en: "Reintroduce by group" },
      color: "var(--fm-warn-2)",
    },
    {
      ru: "Персонализация",
      en: "Personalization",
      d: { ru: "Ваш личный список", en: "Your personal list" },
      color: "var(--fm-safe)",
    },
  ];

  return (
    <div className="flex flex-col gap-3 py-3.5">
      {phases.map((p, k) => (
        <div
          key={k}
          className="flex items-center gap-3.5 rounded-[18px] border border-[var(--fm-line)] bg-[var(--fm-paper)] px-4 py-3.5 shadow-[var(--fm-shadow)]"
          style={{ transform: `translateX(${k * 18}px)` }}
        >
          <div
            className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
            style={{ background: p.color }}
          >
            {k + 1}
          </div>
          <div>
            <div className="font-display text-[15px] font-semibold text-[var(--fm-ink)]">
              {lang === "en" ? p.en : p.ru}
            </div>
            <div className="text-[13px] text-[var(--fm-ink-3)]">
              {lang === "en" ? p.d.en : p.d.ru}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ObVisualSlide2({ lang }: { lang: Lang }) {
  const apple =
    FOODS.find((f) => f.id === "apple_granny_smith_fresh") ?? FOODS[0];
  const pcts = productTotals(apple, DEMO_APPLE_GRAMS);
  const name = lang === "en" ? apple.nameEn : apple.nameRu;

  return (
    <div className="py-1">
      <Card lift pad="p-[18px]">
        <div className="mb-3.5 flex items-center justify-between">
          <span className="font-display text-base font-semibold text-[var(--fm-ink)]">
            {name}
          </span>
          <span className="tnum font-display text-xl font-bold text-[var(--fm-ink)]">
            {DEMO_APPLE_GRAMS}
            <span className="text-xs text-[var(--fm-ink-3)]">
              {lang === "en" ? "g" : "г"}
            </span>
          </span>
        </div>
        <div className="relative mb-[18px] h-3 overflow-hidden rounded-lg bg-[var(--fm-line)]">
          <div
            className="absolute inset-y-0 left-0 rounded-lg bg-[var(--fm-safe)]"
            style={{ width: "62%" }}
          />
          <div
            className="absolute top-1/2 h-[26px] w-[26px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--fm-safe)] bg-[var(--fm-paper)]"
            style={{
              left: "62%",
              boxShadow:
                "0 0 0 5px var(--fm-safe), 0 2px 6px rgba(0,0,0,.2)",
            }}
          />
        </div>
        <div className="grid grid-cols-3 justify-items-center gap-3">
          {FODMAP_GROUPS.map((g) => (
            <FodmapRing
              key={g.key}
              pct={pcts[g.key]}
              size={56}
              sw={6}
              label={lang === "en" ? g.en : g.ru}
            />
          ))}
        </div>
      </Card>
    </div>
  );
}

function ObVisualSlide3({ lang }: { lang: Lang }) {
  const rows: { st: FodmapStatus; pct: number }[] = [
    { st: "safe", pct: 64 },
    { st: "warn", pct: 122 },
    { st: "over", pct: 168 },
  ];

  const hint = (st: FodmapStatus) => {
    if (st === "safe")
      return lang === "en" ? "≤100% — go ahead" : "≤100% — можно";
    if (st === "warn")
      return lang === "en" ? "100–140% — watch it" : "100–140% — осторожно";
    return lang === "en" ? ">140% — skip it" : ">140% — лучше нет";
  };

  return (
    <div className="flex flex-col gap-3 py-1.5">
      {rows.map((r) => {
        const s = STATUS_META[r.st];
        return (
          <div
            key={r.st}
            className="flex items-center gap-3.5 rounded-[18px] px-[18px] py-4"
            style={{ background: s.bg }}
          >
            <div
              className="h-[34px] w-[34px] shrink-0 rounded-full"
              style={{ background: s.color, boxShadow: `0 2px 8px ${s.bg}` }}
            />
            <div className="min-w-0 flex-1">
              <div
                className="font-display text-[17px] font-semibold"
                style={{ color: s.color2 }}
              >
                {lang === "en" ? s.en : s.ru}
              </div>
              <div
                className="text-[13px] opacity-80"
                style={{ color: s.color2 }}
              >
                {hint(r.st)}
              </div>
            </div>
            <span
              className="tnum font-display text-2xl font-bold"
              style={{ color: s.color }}
            >
              {r.pct}%
            </span>
          </div>
        );
      })}
    </div>
  );
}

function ObVisual({ index, lang }: { index: number; lang: Lang }) {
  if (index === 0) return <ObVisualSlide0 lang={lang} />;
  if (index === 1) return <ObVisualSlide1 lang={lang} />;
  if (index === 2) return <ObVisualSlide2 lang={lang} />;
  return <ObVisualSlide3 lang={lang} />;
}

export default function OnboardingScreen({ onDone }: { onDone: () => void }) {
  const { lang, setLang } = useLang();
  const [index, setIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const drag = useRef({ active: false, startX: 0 });

  const slides = SLIDES[lang];
  const last = index === slides.length - 1;

  function goNext() {
    if (last) onDone();
    else setIndex((i) => i + 1);
  }

  function onPointerDown(e: React.PointerEvent) {
    drag.current = { active: true, startX: e.clientX };
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!drag.current.active) return;
    setDragX(e.clientX - drag.current.startX);
  }

  function onPointerUp() {
    if (!drag.current.active) return;
    const d = dragX;
    drag.current.active = false;
    setDragX(0);
    if (d < -55 && index < slides.length - 1) setIndex(index + 1);
    else if (d > 55 && index > 0) setIndex(index - 1);
  }

  return (
    <div className="mobile-container">
      <div className="flex h-full flex-col bg-[var(--fm-bone)] px-[26px] pb-[30px] pt-[58px]">
        <div className="flex items-center justify-between">
          <Logo size={20} />
          <button
            type="button"
            onClick={onDone}
            className="text-[15px] font-semibold text-[var(--fm-ink-3)]"
          >
            {lang === "en" ? "Skip" : "Пропустить"}
          </button>
        </div>

        <div
          className="flex flex-1 touch-pan-y flex-col justify-center"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
        >
          <div
            style={{
              transform: `translateX(${dragX * 0.25}px)`,
              transition: drag.current.active ? "none" : "transform 0.3s",
            }}
          >
            <div
              key={index}
              className="fade-in flex min-h-[240px] items-center"
            >
              <div className="w-full">
                <ObVisual index={index} lang={lang} />
              </div>
            </div>
            <div key={`t-${index}`} className="fade-in">
              <h1 className="mb-3.5 mt-7 whitespace-pre-line font-display text-[30px] font-bold leading-tight tracking-tight text-[var(--fm-ink)]">
                {slides[index].title}
              </h1>
              <p className="max-w-[320px] text-[16.5px] leading-relaxed text-[var(--fm-ink-2)]">
                {slides[index].body}
              </p>
            </div>
          </div>
        </div>

        <div className="mb-[22px] flex justify-center gap-[7px]">
          {slides.map((_, k) => (
            <button
              key={k}
              type="button"
              aria-label={`${k + 1}`}
              onClick={() => setIndex(k)}
              className="h-[7px] rounded-[9px] transition-all"
              style={{
                width: k === index ? 26 : 7,
                background:
                  k === index ? "var(--fm-safe)" : "var(--fm-line-2)",
              }}
            />
          ))}
        </div>

        <FmButton
          full
          variant={last ? "safe" : "primary"}
          status={last ? "safe" : undefined}
          onClick={goNext}
        >
          {last
            ? lang === "en"
              ? "Show me how"
              : "Показать как работает"
            : lang === "en"
              ? "Next"
              : "Далее"}
        </FmButton>

        <div className="mt-3.5 text-center">
          <button
            type="button"
            onClick={() => setLang(lang === "ru" ? "en" : "ru")}
            className="text-[13.5px] font-semibold text-[var(--fm-ink-3)]"
          >
            {lang === "en" ? "Русский" : "English"}
          </button>
        </div>
      </div>
    </div>
  );
}
