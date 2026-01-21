import { Switch, Route, useLocation } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { Home, Search, ChefHat, FileText, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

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

  const tabs = [
    { icon: Home, label: "Главная", path: "/" },
    { icon: Search, label: "Каталог", path: "/catalog" },
    { icon: ChefHat, label: "Конструктор", path: "/builder" },
    { icon: FileText, label: "Протокол", path: "/protocol" },
    { icon: User, label: "Профиль", path: "/profile" },
  ];

  // Hide bottom bar on food detail screen for more space
  const shouldShowTabBar = !location.startsWith("/food/");

  return (
    <div className="mobile-container">
      {/* Status Bar Area (Visual only) */}
      <div className="h-12 w-full flex items-center justify-between px-8 pt-2 select-none pointer-events-none z-50">
        <span className="text-[13px] font-black tracking-tight text-[#1A1A1A]">9:41</span>
        <div className="flex gap-1.5 items-center">
          <div className="w-4 h-2.5 rounded-[2px] bg-[#1A1A1A]" />
          <div className="w-3.5 h-3.5 rounded-full border-2 border-[#1A1A1A]/10 bg-[#1A1A1A]" />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto no-scrollbar relative bg-[#FBF9F6]">
        {children}
      </div>

      {/* Bottom Tab Bar */}
      {shouldShowTabBar && (
        <div className="h-24 bg-white/80 backdrop-blur-xl border-t border-white flex items-center justify-around px-4 pb-6 select-none z-50 shadow-[0_-10px_40px_rgba(0,0,0,0.02)]">
          {tabs.map((tab) => {
            // Simple logic to highlight active tab for nested routes too
            const isActive = location === tab.path || (tab.path === '/catalog' && location.startsWith('/catalog'));
            return (
              <button
                key={tab.path}
                onClick={() => setLocation(tab.path)}
                className={cn(
                  "relative flex flex-col items-center justify-center w-16 h-16 rounded-3xl transition-all duration-500",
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
                {isActive && (
                  <motion.div 
                    layoutId="activeTab"
                    className="absolute -bottom-1 w-5 h-1 bg-primary rounded-full"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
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
    <QueryClientProvider client={queryClient}>
      <MobileLayout>
        <Router />
      </MobileLayout>
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
