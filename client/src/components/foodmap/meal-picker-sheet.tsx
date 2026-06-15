import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { MEAL_SLOTS } from "@/lib/fodmap-engine";
import type { MealSlot } from "@/lib/meal-storage";
import type { Lang } from "@/lib/i18n";

function getPortalRoot(): HTMLElement | null {
  return document.querySelector(".mobile-container");
}

export function MealPickerSheet({
  open,
  onClose,
  onPick,
  lang,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (slot: MealSlot) => void;
  lang: Lang;
}) {
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (open) setPortalRoot(getPortalRoot());
  }, [open]);

  if (!open || !portalRoot) return null;

  return createPortal(
    <div
      className="absolute inset-0 z-[190] flex items-end bg-[rgba(30,24,12,0.34)]"
      onClick={onClose}
    >
      <div
        className="fade-in w-full rounded-t-[28px] bg-[var(--fm-bone)] px-[18px] pb-[30px] pt-2.5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-[5px] w-10 rounded-[9px] bg-[var(--fm-line-2)]" />
        <div className="mb-4 px-1 font-display text-[19px] font-semibold text-[var(--fm-ink)]">
          {lang === "en" ? "Add to which meal?" : "В какой приём?"}
        </div>
        <div className="flex flex-col gap-2.5">
          {MEAL_SLOTS.map((meal) => (
            <button
              key={meal.key}
              type="button"
              data-tour={meal.key === "breakfast" ? "meal-breakfast" : undefined}
              onClick={() => onPick(meal.key)}
              className="flex items-center justify-between rounded-2xl border border-[var(--fm-line)] bg-[var(--fm-paper)] px-[18px] py-[15px] shadow-[var(--fm-shadow)]"
            >
              <span className="text-base font-bold text-[var(--fm-ink)]">
                {lang === "en" ? meal.en : meal.ru}
              </span>
              <span className="text-[13.5px] text-[var(--fm-ink-3)]">
                {meal.time}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>,
    portalRoot,
  );
}
