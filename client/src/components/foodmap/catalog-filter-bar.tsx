import { CATALOG_FILTER_OPTIONS, type CatalogFilter } from "@/lib/catalog-filters";
import { STATUS_META } from "@/lib/fodmap-engine";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function CatalogFilterBar({
  value,
  onChange,
  lang,
  className,
}: {
  value: CatalogFilter;
  onChange: (next: CatalogFilter) => void;
  lang: Lang;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-3 flex gap-2 overflow-x-auto pb-0.5 no-scrollbar",
        className,
      )}
    >
      {CATALOG_FILTER_OPTIONS.map((opt) => {
        const on = value === opt.key;
        const dotColor = opt.dot ? STATUS_META[opt.dot].color : undefined;
        return (
          <button
            key={opt.key}
            type="button"
            onClick={() => onChange(opt.key)}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition-colors",
              on
                ? "bg-[var(--fm-ink)] text-[var(--fm-bone)]"
                : "border border-[var(--fm-line)] bg-[var(--fm-paper)] text-[var(--fm-ink-2)]",
            )}
          >
            {dotColor && (
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: dotColor }}
              />
            )}
            {opt.key === "favorites" && !dotColor && <span>❤️</span>}
            {lang === "en" ? opt.en : opt.ru}
          </button>
        );
      })}
    </div>
  );
}
