import { Switch, Route, useLocation } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { Home, Search, ChefHat, FileText, User } from "lucide-react";
import { cn } from "@/lib/utils";

// Placeholder components for screens
import HomeScreen from "@/pages/home";
import CatalogScreen from "@/pages/catalog";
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

  return (
    <div className="mobile-container">
      {/* Status Bar Area (Visual only) */}
      <div className="h-12 w-full flex items-center justify-between px-6 pt-2 select-none pointer-events-none z-50">
        <span className="text-sm font-bold">9:41</span>
        <div className="flex gap-1.5">
          <div className="w-4 h-4 rounded-full bg-foreground/10" />
          <div className="w-4 h-4 rounded-full bg-foreground/10" />
          <div className="w-6 h-4 rounded-[4px] border-2 border-foreground/10" />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto no-scrollbar relative bg-background">
        {children}
      </div>

      {/* Bottom Tab Bar */}
      <div className="h-20 bg-card/80 backdrop-blur-md border-t border-border/50 flex items-center justify-around px-2 pb-4 select-none z-50">
        {tabs.map((tab) => {
          const isActive = location === tab.path;
          return (
            <button
              key={tab.path}
              onClick={() => setLocation(tab.path)}
              className={cn(
                "flex flex-col items-center justify-center w-14 h-14 rounded-full transition-all duration-300",
                isActive ? "text-primary scale-110" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <tab.icon
                size={24}
                className={cn(
                  "mb-1 transition-all",
                  isActive ? "fill-primary/20 stroke-[2.5px]" : "stroke-[2px]"
                )}
              />
              {isActive && (
                <div className="absolute -bottom-1 w-1 h-1 bg-primary rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomeScreen} />
      <Route path="/catalog" component={CatalogScreen} />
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
