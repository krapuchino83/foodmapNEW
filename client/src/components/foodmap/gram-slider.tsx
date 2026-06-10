import { useCallback, useEffect, useRef } from "react";
import type { FodmapStatus } from "@/lib/fodmap-engine";
import { STATUS_META } from "@/lib/fodmap-engine";
import { clampPortion, snapPortion } from "@/lib/portion-utils";
import { cn } from "@/lib/utils";

type GramSliderProps = {
  value: number;
  min?: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  status?: FodmapStatus;
  className?: string;
};

export function GramSlider({
  value,
  min = 0,
  max,
  step = 1,
  onChange,
  status = "safe",
  className,
}: GramSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const color = STATUS_META[status].color;
  const span = Math.max(max - min, 1);
  const safeValue = clampPortion(value, min, max);
  const pct = (safeValue - min) / span;

  const setFromClientX = useCallback(
    (clientX: number) => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const ratio = clampPortion((clientX - rect.left) / rect.width, 0, 1);
      const raw = min + ratio * span;
      onChange(snapPortion(raw, step, min, max));
    },
    [min, max, step, onChange, span],
  );

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!dragging.current) return;
      setFromClientX(e.clientX);
      e.preventDefault();
    };
    const onUp = () => {
      dragging.current = false;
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
      style={{ cursor: dragging.current ? "grabbing" : "grab" }}
      onPointerDown={(e) => {
        dragging.current = true;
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
        className="absolute left-0 h-3 rounded-lg transition-[width,background-color] duration-150"
        style={{ width: `${pct * 100}%`, background: color }}
      />
      <div
        className="absolute top-1/2 flex h-[30px] w-[30px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 bg-[var(--fm-paper)] shadow-[0_2px_8px_rgba(28,28,30,0.22)]"
        style={{
          left: `${pct * 100}%`,
          borderColor: color,
          boxShadow: `0 2px 8px rgba(28,28,30,0.22), 0 0 0 5px ${color}`,
        }}
      >
        <div
          className="h-2 w-2 rounded-full"
          style={{ background: color }}
        />
      </div>
    </div>
  );
}
