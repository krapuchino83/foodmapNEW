import { useCallback, useEffect, useRef, useState } from "react";
import { loadColor } from "@/lib/fodmap-engine";
import { clampPortion, snapPortion } from "@/lib/portion-utils";
import { cn } from "@/lib/utils";

type GramSliderProps = {
  value: number;
  min?: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  /** Peak FODMAP % at snapped grams (fallback when getLoadPct omitted) */
  loadPct?: number;
  /** Live load % while dragging — smoother color between gram steps */
  getLoadPct?: (grams: number) => number;
  className?: string;
};

export function GramSlider({
  value,
  min = 0,
  max,
  step = 1,
  onChange,
  loadPct = 0,
  getLoadPct,
  className,
}: GramSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragGrams, setDragGrams] = useState<number | null>(null);

  const colorGrams = dragGrams ?? value;
  const colorLoad =
    getLoadPct != null ? getLoadPct(colorGrams) : loadPct;
  const color = loadColor(colorLoad);

  const span = Math.max(max - min, 1);
  const safeValue = clampPortion(value, min, max);
  const thumbGrams = dragGrams ?? safeValue;
  const thumbPct = clampPortion((thumbGrams - min) / span, 0, 1);

  const setFromClientX = useCallback(
    (clientX: number) => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const ratio = clampPortion((clientX - rect.left) / rect.width, 0, 1);
      const raw = min + ratio * span;
      setDragGrams(raw);
      onChange(snapPortion(raw, step, min, max));
    },
    [min, max, step, onChange, span],
  );

  useEffect(() => {
    if (!dragging.current) setDragGrams(null);
  }, [value]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!dragging.current) return;
      setFromClientX(e.clientX);
      e.preventDefault();
    };
    const onUp = () => {
      dragging.current = false;
      setIsDragging(false);
      setDragGrams(null);
    };
    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [setFromClientX]);

  return (
    <div
      ref={trackRef}
      className={cn(
        "relative flex h-12 flex-1 touch-none select-none items-center",
        className,
      )}
      style={{ cursor: isDragging ? "grabbing" : "grab" }}
      onPointerDown={(e) => {
        dragging.current = true;
        setIsDragging(true);
        e.currentTarget.setPointerCapture(e.pointerId);
        setFromClientX(e.clientX);
      }}
      role="slider"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={safeValue}
      aria-label="Grams"
    >
      <div className="absolute inset-x-0 h-3 rounded-lg bg-[var(--fm-line)]" />
      <div
        className={cn(
          "absolute left-0 h-3 rounded-lg",
          isDragging
            ? "transition-none"
            : "transition-[background-color] duration-[450ms] ease-in-out",
        )}
        style={{ width: `${thumbPct * 100}%`, background: color }}
      />
      <div
        className={cn(
          "absolute top-1/2 flex h-[30px] w-[30px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 bg-[var(--fm-paper)] shadow-[0_2px_8px_rgba(28,28,30,0.22)]",
          isDragging
            ? "transition-none"
            : "transition-[border-color,box-shadow] duration-[450ms] ease-in-out",
        )}
        style={{
          left: `${thumbPct * 100}%`,
          borderColor: color,
          boxShadow: `0 2px 8px rgba(28,28,30,0.22), 0 0 0 5px ${color}`,
        }}
      >
        <div
          className={cn(
            "h-2 w-2 rounded-full",
            isDragging
              ? "transition-none"
              : "transition-[background-color] duration-[450ms] ease-in-out",
          )}
          style={{ background: color }}
        />
      </div>
    </div>
  );
}
