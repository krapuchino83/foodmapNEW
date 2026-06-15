import { useEffect, useRef, useState } from "react";
import { Switch, Route, useLocation } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { BottomNav } from "@/components/foodmap/ui";
import { LangProvider, useLang } from "@/lib/i18n";
import { ThemeProvider } from "@/context/theme";
import { DemoTourProvider, scheduleDemoTour } from "@/context/demo-tour";
import { isOnboarded, markOnboarded } from "@/lib/onboarding-storage";
import { ensureDietStartDate } from "@/lib/profile-storage";

import OnboardingScreen from "@/pages/onboarding";
import HomeScreen from "@/pages/home";
import CatalogScreen from "@/pages/catalog";
import FoodListScreen from "@/pages/food-list";
import FoodDetailScreen from "@/pages/food-detail";
import MealBuilderScreen from "@/pages/meal-builder";
import ProtocolScreen from "@/pages/protocol";
import ProfileScreen from "@/pages/profile";
import SettingsScreen from "@/pages/settings";

function tabFromPath(path: string) {
  if (path.startsWith("/catalog")) return "catalog";
  if (path.startsWith("/protocol")) return "protocol";
  if (path.startsWith("/profile") || path.startsWith("/settings"))
    return "profile";
  return "home";
}

function pathFromTab(tab: string) {
  if (tab === "catalog") return "/catalog";
  if (tab === "protocol") return "/protocol";
  if (tab === "profile") return "/profile";
  return "/";
}

function MobileLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { lang } = useLang();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, [location]);

  const shouldShowTabBar =
    !location.startsWith("/food/") && !location.startsWith("/builder");

  const activeTab = tabFromPath(location);

  return (
    <div className="mobile-container">
      <div
        ref={scrollRef}
        className="relative flex-1 overflow-y-auto bg-[var(--fm-bone)] no-scrollbar"
      >
        {children}
      </div>

      {shouldShowTabBar && (
        <BottomNav
          active={activeTab}
          lang={lang}
          onNav={(tab) => setLocation(pathFromTab(tab))}
        />
      )}
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomeScreen} />
      <Route path="/catalog" component={CatalogScreen} />
      <Route path="/catalog/:categoryId" component={FoodListScreen} />
      <Route path="/food/:id" component={FoodDetailScreen} />
      <Route path="/builder" component={MealBuilderScreen} />
      <Route path="/protocol" component={ProtocolScreen} />
      <Route path="/profile" component={ProfileScreen} />
      <Route path="/settings" component={SettingsScreen} />
      <Route>404 Not Found</Route>
    </Switch>
  );
}

function AppShell() {
  const [onboarded, setOnboarded] = useState(() => isOnboarded());

  useEffect(() => {
    if (onboarded) ensureDietStartDate();
  }, [onboarded]);

  function finishOnboarding() {
    markOnboarded();
    scheduleDemoTour();
    setOnboarded(true);
  }

  if (!onboarded) {
    return <OnboardingScreen onDone={finishOnboarding} />;
  }

  return (
    <DemoTourProvider>
      <MobileLayout>
        <Router />
      </MobileLayout>
    </DemoTourProvider>
  );
}

function App() {
  return (
    <ThemeProvider>
      <LangProvider>
        <QueryClientProvider client={queryClient}>
          <AppShell />
          <Toaster />
        </QueryClientProvider>
      </LangProvider>
    </ThemeProvider>
  );
}

export default App;
