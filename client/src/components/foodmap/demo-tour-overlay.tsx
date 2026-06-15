import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { FmButton } from "@/components/foodmap/ui";
import { DEMO_TOUR_STEPS, type DemoTourStep } from "@/lib/demo-tour-steps";
import type { Lang } from "@/lib/i18n";

type Rect = { top: number; left: number; width: number; height: number };

const PAD = 8;
const NAV_RESERVE = 92;

function getPortalRoot(): HTMLElement | null {
  return document.querySelector(".mobile-container");
}

function measureTarget(selector: string, root: HTMLElement): Rect | null {
  const el = document.querySelector(selector);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const rootR = root.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return null;
  return {
    top: r.top - rootR.top - PAD,
    left: r.left - rootR.left - PAD,
    width: r.width + PAD * 2,
    height: r.height + PAD * 2,
  };
}

function computeTooltipTop(
  rect: Rect,
  tooltipH: number,
  containerH: number,
): number {
  const gap = 14;
  const above = rect.top - tooltipH - gap;
  const below = rect.top + rect.height + gap;
  const targetLow = rect.top > containerH * 0.38;

  if (targetLow && above >= 12) {
    return above;
  }
  if (below + tooltipH <= containerH - NAV_RESERVE) {
    return below;
  }
  if (above >= 12) {
    return above;
  }
  return 12;
}

function Spotlight({
  rect,
  width,
  height,
}: {
  rect: Rect;
  width: number;
  height: number;
}) {
  const bottom = rect.top + rect.height;
  const right = rect.left + rect.width;
  const panel = "absolute bg-[rgba(20,16,10,0.62)]";

  return (
    <div className="pointer-events-none absolute inset-0 z-[2]">
      <div
        className={panel}
        style={{ top: 0, left: 0, right: 0, height: Math.max(0, rect.top) }}
      />
      <div
        className={panel}
        style={{ top: bottom, left: 0, right: 0, height: Math.max(0, height - bottom) }}
      />
      <div
        className={panel}
        style={{
          top: rect.top,
          left: 0,
          width: Math.max(0, rect.left),
          height: rect.height,
        }}
      />
      <div
        className={panel}
        style={{
          top: rect.top,
          left: right,
          width: Math.max(0, width - right),
          height: rect.height,
        }}
      />
      <div
        className="pointer-events-none absolute rounded-[18px] border-[3px] border-[var(--fm-safe)] shadow-[0_0_0_4px_rgba(45,106,79,0.25)]"
        style={{
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
        }}
      />
    </div>
  );
}

function TapBlocker({
  rect,
  width,
  height,
}: {
  rect: Rect;
  width: number;
  height: number;
}) {
  const bottom = rect.top + rect.height;
  const right = rect.left + rect.width;
  const stop = (e: React.MouseEvent | React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const block = "pointer-events-auto absolute";

  return (
    <div className="absolute inset-0 z-[1]">
      <div
        className={block}
        style={{ top: 0, left: 0, right: 0, height: Math.max(0, rect.top) }}
        onPointerDown={stop}
      />
      <div
        className={block}
        style={{
          top: bottom,
          left: 0,
          right: 0,
          height: Math.max(0, height - bottom),
        }}
        onPointerDown={stop}
      />
      <div
        className={block}
        style={{
          top: rect.top,
          left: 0,
          width: Math.max(0, rect.left),
          height: rect.height,
        }}
        onPointerDown={stop}
      />
      <div
        className={block}
        style={{
          top: rect.top,
          left: right,
          width: Math.max(0, width - right),
          height: rect.height,
        }}
        onPointerDown={stop}
      />
    </div>
  );
}

function Tooltip({
  top,
  step,
  lang,
  index,
  onSkip,
  tooltipRef,
}: {
  top: number;
  step: DemoTourStep;
  lang: Lang;
  index: number;
  onSkip: () => void;
  tooltipRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div
      className="pointer-events-none absolute inset-x-4 z-[3]"
      style={{ top }}
    >
      <div
        ref={tooltipRef}
        className="pointer-events-auto max-w-full rounded-[22px] border border-[var(--fm-line)] bg-[var(--fm-paper)] p-5 shadow-[var(--fm-shadow-lift)]"
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="text-[12px] font-bold uppercase tracking-wide text-[var(--fm-safe-2)]">
            {lang === "en" ? "Step" : "Шаг"} {index + 1}/{DEMO_TOUR_STEPS.length}
          </span>
          <button
            type="button"
            onClick={onSkip}
            className="shrink-0 text-[13px] font-semibold text-[var(--fm-ink-3)]"
          >
            {lang === "en" ? "Skip" : "Пропустить"}
          </button>
        </div>
        <div className="font-display text-[22px] font-bold leading-tight text-[var(--fm-ink)]">
          {step.text[lang]}
        </div>
        {step.hint && (
          <p className="mt-2 text-[15px] leading-snug text-[var(--fm-ink-2)]">
            {step.hint[lang]}
          </p>
        )}
        {step.kind === "tap" && (
          <div className="mt-4 flex items-center gap-2 text-[13px] font-semibold text-[var(--fm-safe-2)]">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--fm-safe-bg)]">
              👆
            </span>
            <span>
              {lang === "en"
                ? "Tap the highlighted area"
                : "Нажмите на подсвеченное место"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function DoneCard({
  step,
  lang,
  onFinish,
  onSkip,
}: {
  step: DemoTourStep;
  lang: Lang;
  onFinish: () => void;
  onSkip: () => void;
}) {
  return (
    <div className="absolute inset-0 z-[20] flex items-center justify-center bg-[rgba(20,16,10,0.55)] px-6">
      <div className="pointer-events-auto w-full max-w-[340px] rounded-[24px] border border-[var(--fm-line)] bg-[var(--fm-paper)] p-6 shadow-[var(--fm-shadow-lift)]">
        <div className="mb-2 flex justify-end">
          <button
            type="button"
            onClick={onSkip}
            className="text-[13px] font-semibold text-[var(--fm-ink-3)]"
          >
            {lang === "en" ? "Skip" : "Пропустить"}
          </button>
        </div>
        <div className="mb-2 text-center text-4xl">✓</div>
        <div className="text-center font-display text-[24px] font-bold leading-tight text-[var(--fm-ink)]">
          {step.text[lang]}
        </div>
        {step.hint && (
          <p className="mt-3 text-center text-[15px] leading-relaxed text-[var(--fm-ink-2)]">
            {step.hint[lang]}
          </p>
        )}
        <div className="mt-6">
          <FmButton full variant="safe" status="safe" onClick={onFinish}>
            {lang === "en" ? "Go to home" : "На главную"}
          </FmButton>
        </div>
      </div>
    </div>
  );
}

export function DemoTourOverlay({
  active,
  stepIndex,
  location,
  lang,
  onAdvance,
  onSkip,
  onFinish,
}: {
  active: boolean;
  stepIndex: number;
  location: string;
  lang: Lang;
  onAdvance: () => void;
  onSkip: () => void;
  onFinish: () => void;
}) {
  const step = DEMO_TOUR_STEPS[stepIndex];
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);
  const [rect, setRect] = useState<Rect | null>(null);
  const [frame, setFrame] = useState({ width: 0, height: 0 });
  const [tooltipTop, setTooltipTop] = useState(12);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPortalRoot(getPortalRoot());
  }, [active, stepIndex]);

  const refresh = useCallback(() => {
    const root = getPortalRoot();
    if (!root || !step || step.kind !== "tap") {
      setRect(null);
      return;
    }
    setFrame({ width: root.clientWidth, height: root.clientHeight });
    const sel = `[data-tour="${step.target}"]`;
    const el = document.querySelector(sel);
    el?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    setRect(measureTarget(sel, root));
  }, [step]);

  useLayoutEffect(() => {
    if (!active || !step) return;
    refresh();
    const t1 = window.setTimeout(refresh, 150);
    const t2 = window.setTimeout(refresh, 450);
    const t3 = window.setTimeout(refresh, 700);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [active, step, stepIndex, location, refresh]);

  useLayoutEffect(() => {
    if (!rect || !tooltipRef.current) return;
    const h = tooltipRef.current.offsetHeight;
    setTooltipTop(computeTooltipTop(rect, h, frame.height));
  }, [rect, frame.height, step, lang]);

  useEffect(() => {
    if (!active || !step || step.kind !== "tap") return;
    const onLayout = () => refresh();
    window.addEventListener("resize", onLayout);
    window.addEventListener("scroll", onLayout, true);
    return () => {
      window.removeEventListener("resize", onLayout);
      window.removeEventListener("scroll", onLayout, true);
    };
  }, [active, step, refresh]);

  useEffect(() => {
    if (!active || !step || step.kind !== "tap") return;
    if (step.advanceOn === "external") return;

    const sel = `[data-tour="${step.target}"]`;
    const el = document.querySelector(sel);
    if (!el) return;

    const onTap = () => window.setTimeout(onAdvance, 0);
    el.addEventListener("click", onTap);

    return () => el.removeEventListener("click", onTap);
  }, [active, step, onAdvance, location]);

  if (!active || !step || !portalRoot) return null;

  if (step.kind === "done") {
    return createPortal(
      <DoneCard step={step} lang={lang} onFinish={onFinish} onSkip={onSkip} />,
      portalRoot,
    );
  }

  return createPortal(
    <div className="pointer-events-none absolute inset-0 z-[200] overflow-hidden">
      {rect && (
        <>
          <TapBlocker rect={rect} width={frame.width} height={frame.height} />
          <Spotlight rect={rect} width={frame.width} height={frame.height} />
        </>
      )}
      <Tooltip
        top={tooltipTop}
        step={step}
        lang={lang}
        index={stepIndex}
        onSkip={onSkip}
        tooltipRef={tooltipRef}
      />
    </div>,
    portalRoot,
  );
}
