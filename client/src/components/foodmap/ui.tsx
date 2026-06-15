import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  FODMAP_GROUPS,
  loadColor,
  statusOf,
  STATUS_META,
  type FodmapStatus,
} from "@/lib/fodmap-engine";
import type { FodmapGroup } from "@/data/foods";
import type { Lang } from "@/lib/i18n";
import { FmIcon, MEAL_ICON, NAV_ICON, type FmIconName } from "@/components/foodmap/icons";

export function Logo({ size = 20 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className="inline-block shrink-0 bg-[var(--fm-safe)] shadow-[inset_-2px_-3px_0_rgba(0,0,0,0.10)]"
        style={{
          width: size * 0.82,
          height: size * 0.82,
          borderRadius: "50% 50% 50% 4px",
          transform: "rotate(-8deg)",
        }}
      />
      <span
        className="font-display font-bold tracking-tight text-[var(--fm-ink)]"
        style={{ fontSize: size }}
      >
        foodmap
      </span>
    </span>
  );
}

export function Card({
  children,
  className,
  lift,
  pad = "p-[18px]",
  onClick,
}: {
  children: ReactNode;
  className?: string;
  lift?: boolean;
  pad?: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "rounded-[var(--fm-r-card)] bg-[var(--fm-paper)]",
        lift ? "shadow-[var(--fm-shadow-lift)]" : "shadow-[var(--fm-shadow)]",
        pad,
        className,
      )}
    >
      {children}
    </div>
  );
}

export function SectionLabel({
  children,
  right,
  onRight,
}: {
  children: ReactNode;
  right?: string;
  onRight?: () => void;
}) {
  return (
    <div className="mb-3 flex items-center justify-between px-1">
      <span className="text-[13px] font-bold uppercase tracking-[0.06em] text-[var(--fm-ink-3)]">
        {children}
      </span>
      {right && (
        <button
          type="button"
          onClick={onRight}
          className="text-sm font-semibold text-[var(--fm-safe-2)]"
        >
          {right}
        </button>
      )}
    </div>
  );
}

export function StatusPill({
  pct,
  lang,
  big,
}: {
  pct: number;
  lang: Lang;
  big?: boolean;
}) {
  const st = statusOf(pct);
  const s = STATUS_META[st];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-[7px] rounded-full font-bold",
        big ? "px-3.5 py-2 text-[15px]" : "px-[11px] py-[5px] text-[13px]",
      )}
      style={{ background: s.bg, color: s.color2 }}
    >
      <span
        className="rounded-full"
        style={{
          width: big ? 9 : 7,
          height: big ? 9 : 7,
          background: s.color,
        }}
      />
      {lang === "en" ? s.en : s.ru}
    </span>
  );
}

export function LoadBar({
  label,
  pct,
  culprit = false,
}: {
  label: string;
  pct: number;
  culprit?: boolean;
}) {
  const st = statusOf(pct);
  const col = STATUS_META[st].color;
  const w = Math.max(3, Math.min(100, pct));

  return (
    <div className="flex items-center gap-3">
      <span
        className="flex w-[84px] shrink-0 items-center gap-1.5 text-sm font-semibold"
        style={{ color: culprit ? col : "var(--fm-ink-2)" }}
      >
        {culprit && (
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ background: col }}
          />
        )}
        {label}
      </span>
      <div className="relative h-2.5 flex-1 overflow-hidden rounded-md bg-[var(--fm-line)]">
        <div
          className="absolute inset-y-0 opacity-35"
          style={{
            left: "71.4%",
            width: 1.5,
            background: "var(--fm-ink-3)",
          }}
        />
        <div
          className="absolute inset-y-0 left-0 rounded-md transition-all duration-300"
          style={{
            width: `${w * 0.714}%`,
            background: col,
          }}
        />
      </div>
      <span
        className="tnum w-[42px] shrink-0 text-right text-[13.5px] font-bold"
        style={{ color: col }}
      >
        {Math.round(pct)}%
      </span>
    </div>
  );
}

export function TopBar({
  title,
  sub,
  onBack,
  right,
}: {
  title: string;
  sub?: string;
  onBack?: () => void;
  right?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 px-1 pb-3.5 pt-1">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full border border-[var(--fm-line)] bg-[var(--fm-paper)] shadow-[var(--fm-shadow)]"
        >
          <FmIcon name="chevL" size={22} stroke="var(--fm-ink)" />
        </button>
      )}
      <div className="min-w-0 flex-1">
        {sub && (
          <div className="text-[12.5px] font-semibold text-[var(--fm-ink-3)]">
            {sub}
          </div>
        )}
        <div className="truncate font-display text-[22px] font-semibold tracking-tight text-[var(--fm-ink)]">
          {title}
        </div>
      </div>
      {right}
    </div>
  );
}

export function FmButton({
  children,
  onClick,
  variant = "primary",
  full,
  className,
  status,
  loadPct,
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "safe";
  full?: boolean;
  className?: string;
  status?: FodmapStatus;
  /** Smooth green → yellow → red (same as slider / rings) */
  loadPct?: number;
  disabled?: boolean;
}) {
  const styles: Record<string, string> = {
    primary: "bg-[var(--fm-ink)] text-[var(--fm-bone)]",
    safe: "bg-[var(--fm-safe)] text-white",
    secondary:
      "border-[1.5px] border-[var(--fm-line-2)] bg-transparent text-[var(--fm-ink)]",
  };
  const dynamicStyle =
    loadPct != null
      ? { background: loadColor(loadPct), color: "#fff" }
      : status
        ? { background: STATUS_META[status].color, color: "#fff" }
        : undefined;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex h-[54px] items-center justify-center gap-2 rounded-full px-[22px] text-[17px] font-bold tracking-tight transition-[transform,background-color] duration-[450ms] ease-in-out active:scale-[0.97]",
        full && "w-full",
        loadPct == null && !status && styles[variant],
        disabled && "pointer-events-none opacity-70",
        className,
      )}
      style={dynamicStyle}
    >
      {children}
    </button>
  );
}

export function MealHeader({
  totals,
  lang,
}: {
  totals: Record<FodmapGroup, number>;
  lang: Lang;
}) {
  let maxKey: FodmapGroup = FODMAP_GROUPS[0].key;
  let maxVal = -1;
  for (const g of FODMAP_GROUPS) {
    if (totals[g.key] > maxVal) {
      maxVal = totals[g.key];
      maxKey = g.key;
    }
  }
  const st = statusOf(maxVal);
  const s = STATUS_META[st];
  const group = FODMAP_GROUPS.find((g) => g.key === maxKey)!;

  return (
    <div
      className="overflow-hidden rounded-[var(--fm-r-card)] px-[22px] py-5"
      style={{ background: s.bg }}
    >
      <div className="flex items-start justify-between">
        <div>
          <div
            className="text-[13px] font-semibold opacity-85"
            style={{ color: s.color2 }}
          >
            {lang === "en" ? "Meal status" : "Статус приёма"}
          </div>
          <div
            className="mt-1 font-display text-[30px] font-bold leading-tight tracking-tight"
            style={{ color: s.color2 }}
          >
            {lang === "en" ? s.en : s.ru}
          </div>
        </div>
        <div className="text-right">
          <div
            className="tnum font-display text-[38px] font-bold leading-none tracking-tight"
            style={{ color: s.color }}
          >
            {Math.round(maxVal)}
            <span className="text-lg">%</span>
          </div>
          <div
            className="mt-0.5 text-[12.5px] opacity-80"
            style={{ color: s.color2 }}
          >
            {lang === "en" ? group.en : group.ru}
          </div>
        </div>
      </div>
    </div>
  );
}

const NAV_ICONS = NAV_ICON;

export function BottomNav({
  active,
  onNav,
  lang,
}: {
  active: string;
  onNav: (key: string) => void;
  lang: Lang;
}) {
  const items = [
    { key: "home", label: lang === "en" ? "Home" : "Главная" },
    { key: "catalog", label: lang === "en" ? "Catalog" : "Каталог" },
    {
      key: "protocol",
      label: lang === "en" ? "Protocol" : "Протокол",
    },
    { key: "profile", label: lang === "en" ? "Profile" : "Профиль" },
  ];

  return (
    <div className="shrink-0 bg-gradient-to-t from-[var(--fm-bone)] from-38% to-transparent px-3.5 pb-[26px] pt-2">
      <div className="flex items-center justify-around rounded-full border border-[var(--fm-line)] bg-[var(--fm-paper)] px-2 py-2 shadow-[var(--fm-shadow-lift)]">
        {items.map((it) => {
          const on = active === it.key;
          const iconName = NAV_ICONS[it.key];
          return (
            <button
              key={it.key}
              type="button"
              onClick={() => onNav(it.key)}
              className={cn(
                "flex flex-1 flex-col items-center gap-[3px] rounded-full px-3.5 py-[7px] transition-colors",
                on ? "text-[var(--fm-safe-2)]" : "text-[var(--fm-ink-3)]",
              )}
            >
              <FmIcon
                name={iconName}
                size={24}
                sw={on ? 2 : 1.7}
                stroke="currentColor"
              />
              <span
                className={cn(
                  "text-[11px] tracking-tight",
                  on ? "font-bold" : "font-semibold",
                )}
              >
                {it.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function QuickActionPrimary({
  title,
  onClick,
}: {
  title: string;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className="text-left">
      <div className="h-full rounded-[var(--fm-r-card)] bg-[var(--fm-ink)] p-[18px] pb-4 shadow-[var(--fm-shadow)]">
        <div className="mb-[30px] flex h-[42px] w-[42px] items-center justify-center rounded-[14px] bg-white/10">
          <FmIcon name="plus" size={24} sw={2} stroke="var(--fm-bone)" />
        </div>
        <div className="font-display text-[17px] font-semibold leading-tight text-[var(--fm-bone)]">
          {title}
        </div>
      </div>
    </button>
  );
}

export function QuickActionSecondary({
  title,
  onClick,
  dataTour,
}: {
  title: string;
  onClick: () => void;
  dataTour?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-tour={dataTour}
      className="w-full text-left"
    >
      <div className="h-full rounded-[var(--fm-r-card)] border border-[var(--fm-line)] bg-[var(--fm-paper)] p-[18px] pb-4 shadow-[var(--fm-shadow)]">
        <div className="mb-[30px] flex h-[42px] w-[42px] items-center justify-center rounded-[14px] bg-[var(--fm-safe-bg)]">
          <FmIcon name="search" size={23} sw={2} stroke="var(--fm-safe-2)" />
        </div>
        <div className="font-display text-[17px] font-semibold leading-tight text-[var(--fm-ink)]">
          {title}
        </div>
      </div>
    </button>
  );
}

export function MealRow({
  title,
  sub,
  pct,
  lang,
  empty,
  mealKey,
  onClick,
}: {
  title: string;
  sub: string;
  pct: number;
  lang: Lang;
  empty: boolean;
  mealKey?: string;
  onClick: () => void;
}) {
  const st = statusOf(pct);
  const s = STATUS_META[st];
  const mealIcon: FmIconName | undefined = mealKey
    ? MEAL_ICON[mealKey]
    : undefined;

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3.5 rounded-[18px] border border-[var(--fm-line)] bg-[var(--fm-paper)] p-3.5 pl-[14px] text-left shadow-[var(--fm-shadow)]"
    >
      <div
        className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[14px] font-display text-[13px] font-bold"
        style={{
          background: empty ? "var(--fm-bone-2)" : s.bg,
          color: empty ? "var(--fm-ink-3)" : s.color2,
        }}
      >
        {empty && mealIcon ? (
          <FmIcon name={mealIcon} size={22} stroke="var(--fm-ink-3)" sw={1.8} />
        ) : empty ? (
          "—"
        ) : (
          `${Math.round(pct)}%`
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-base font-bold text-[var(--fm-ink)]">{title}</div>
        <div className="mt-0.5 text-[13.5px] text-[var(--fm-ink-3)]">{sub}</div>
      </div>
      {!empty && <StatusPill pct={pct} lang={lang} />}
      <FmIcon name="chevR" size={20} stroke="var(--fm-ink-3)" className="shrink-0" />
    </button>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder,
  onClear,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  onClear?: () => void;
}) {
  return (
    <div className="mb-5 flex h-[54px] items-center gap-2.5 rounded-2xl border border-[var(--fm-line)] bg-[var(--fm-paper)] px-4 shadow-[var(--fm-shadow)]">
      <FmIcon name="search" size={22} stroke="var(--fm-ink-3)" className="shrink-0" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 border-none bg-transparent text-[16.5px] text-[var(--fm-ink)] outline-none placeholder:text-[var(--fm-ink-3)]"
      />
      {value && onClear && (
        <button type="button" onClick={onClear} className="text-[var(--fm-ink-3)]">
          ×
        </button>
      )}
    </div>
  );
}

export function SegControl<T extends string>({
  options,
  value,
  onChange,
  lang,
}: {
  options: { key: T; ru: string; en: string }[];
  value: T;
  onChange: (v: T) => void;
  lang: Lang;
}) {
  return (
    <div className="flex gap-1 rounded-[14px] bg-[var(--fm-bone-2)] p-1">
      {options.map((o) => {
        const on = o.key === value;
        return (
          <button
            key={o.key}
            type="button"
            onClick={() => onChange(o.key)}
            className={cn(
              "flex-1 rounded-[11px] px-2 py-[11px] text-[13.5px] font-bold transition-all",
              on
                ? "bg-[var(--fm-paper)] text-[var(--fm-ink)] shadow-[var(--fm-shadow)]"
                : "bg-transparent text-[var(--fm-ink-3)]",
            )}
          >
            {lang === "en" ? o.en : o.ru}
          </button>
        );
      })}
    </div>
  );
}
