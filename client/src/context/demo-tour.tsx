import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useLocation } from "wouter";
import { DemoTourOverlay } from "@/components/foodmap/demo-tour-overlay";
import { DEMO_TOUR_STEPS } from "@/lib/demo-tour-steps";
import {
  isDemoTourDone,
  isDemoTourPending,
  markDemoTourDone,
  scheduleDemoTour,
} from "@/lib/demo-tour-storage";
import { useLang } from "@/lib/i18n";

type DemoTourContextValue = {
  active: boolean;
  stepId: string | null;
  restartTour: () => void;
  advanceFromStep: (id: string) => void;
};

const DemoTourContext = createContext<DemoTourContextValue>({
  active: false,
  stepId: null,
  restartTour: () => {},
  advanceFromStep: () => {},
});

export function useDemoTour() {
  return useContext(DemoTourContext);
}

export function DemoTourProvider({ children }: { children: ReactNode }) {
  const { lang } = useLang();
  const [location, setLocation] = useLocation();
  const [active, setActive] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (isDemoTourPending() && !isDemoTourDone()) {
      setActive(true);
      setStepIndex(0);
      if (location !== "/") setLocation("/");
    }
  }, []);

  const finish = useCallback(() => {
    markDemoTourDone();
    setActive(false);
    setStepIndex(0);
    setLocation("/");
  }, [setLocation]);

  const skip = useCallback(() => {
    finish();
  }, [finish]);

  const advance = useCallback(() => {
    setStepIndex((i) => {
      const next = i + 1;
      if (next >= DEMO_TOUR_STEPS.length) {
        markDemoTourDone();
        setActive(false);
        return 0;
      }
      return next;
    });
  }, []);

  const stepId = active ? (DEMO_TOUR_STEPS[stepIndex]?.id ?? null) : null;

  const advanceFromStep = useCallback(
    (id: string) => {
      if (!active) return;
      if (DEMO_TOUR_STEPS[stepIndex]?.id === id) advance();
    },
    [active, stepIndex, advance],
  );

  const restartTour = useCallback(() => {
    scheduleDemoTour();
    setStepIndex(0);
    setActive(true);
    setLocation("/");
  }, [setLocation]);

  const value = useMemo(
    () => ({ active, stepId, restartTour, advanceFromStep }),
    [active, stepId, restartTour, advanceFromStep],
  );

  return (
    <DemoTourContext.Provider value={value}>
      {children}
      <DemoTourOverlay
        active={active}
        stepIndex={stepIndex}
        location={location}
        lang={lang}
        onAdvance={advance}
        onSkip={skip}
        onFinish={finish}
      />
    </DemoTourContext.Provider>
  );
}

export { scheduleDemoTour };
