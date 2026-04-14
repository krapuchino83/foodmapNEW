import { useEffect, useRef } from "react";
import { Switch, Route, useLocation } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { Home, Search, ChefHat, FileText, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { LangProvider, useLang, t } from "@/lib/i18n";

// Components
import HomeScreen from "@/pages/home";
import CatalogScreen from "@/pages/catalog";
import FoodListScreen from "@/pages/food-list";
import FoodDetailScreen from "@/pages/food-detail";
import MealBuilderScreen from "@/pages/meal-builder";
import ProtocolScreen from "@/pages/protocol";
import ProfileScreen from "@/pages/profile";
import SettingsScreen from "@/pages/settings";

function MobileLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { lang } = useLang();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, [location]);

  const tabs = [
    { icon: Home, label: t("home", lang), path: "/" },
    { icon: Search, label: t("catalogTab", lang), path: "/catalog" },
    { icon: ChefHat, label: t("constructorTab", lang), path: "/builder" },
    { icon: FileText, label: t("protocolTab", lang), path: "/protocol" },
    { icon: User, label: t("profileTab", lang), path: "/profile" },
  ];

  // Hide bottom bar on food detail screen for more space
  const shouldShowTabBar = !location.startsWith("/food/");

  return (
    <div className="mobile-container">
      {/* Main Content Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto no-scrollbar relative bg-[#FBF9F6]">
        {children}
      </div>

      {/* Bottom Tab Bar */}
      {shouldShowTabBar && (
        <div className="h-14 bg-white/80 backdrop-blur-xl border-t border-white flex items-center justify-around px-4 pb-1 select-none z-50 shadow-[0_-10px_40px_rgba(0,0,0,0.02)]">
          {tabs.map((tab) => {
            // Simple logic to highlight active tab for nested routes too
            const isActive = location === tab.path || (tab.path === '/catalog' && location.startsWith('/catalog'));
            return (
              <button
                key={tab.path}
                onClick={() => setLocation(tab.path)}
                className={cn(
                  "flex flex-col items-center justify-center w-14 h-14 rounded-3xl transition-all duration-500",
                  isActive ? "text-primary bg-orange-50/50" : "text-slate-400 hover:text-[#1A1A1A]"
                )}
              >
                <tab.icon
                  size={22}
                  className={cn(
                    "transition-all duration-500",
                    isActive ? "stroke-[2.5px] drop-shadow-sm" : "stroke-[2px]"
                  )}
                />
              </button>
            );
          })}
        </div>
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

function App() {
  return (
    <LangProvider>
      <QueryClientProvider client={queryClient}>
        <MobileLayout>
          <Router />
        </MobileLayout>
        <Toaster />
      </QueryClientProvider>
    </LangProvider>
  );
}

export default App;
