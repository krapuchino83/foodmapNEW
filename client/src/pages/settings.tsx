import { Settings as SettingsIcon, ChevronRight, Bell, Shield, Moon, LogOut, Globe } from "lucide-react";
import { useLang, Lang, t } from "@/lib/i18n";

export default function SettingsScreen() {
  const { lang, setLang } = useLang();

  return (
    <div className="h-full px-6 pt-6 pb-4">
      <h1 className="text-2xl font-display font-bold mb-8">{t("settings", lang)}</h1>

      <div className="bg-white rounded-3xl shadow-sm p-2 space-y-1">
        <div className="flex items-center gap-4 p-4 rounded-2xl">
          <div className="w-10 h-10 rounded-full bg-secondary/20 text-foreground flex items-center justify-center">
            <Globe size={20} />
          </div>
          <span className="font-medium flex-1 text-left text-foreground">Язык / Language</span>
          <div className="flex rounded-2xl bg-slate-100 p-1">
            <button
              onClick={() => setLang("ru")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${lang === "ru" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}
            >
              RU
            </button>
            <button
              onClick={() => setLang("en")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${lang === "en" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}
            >
              EN
            </button>
          </div>
        </div>
        <SettingItem icon={Bell} label={t("notifications", lang)} />
        <SettingItem icon={Shield} label={t("security", lang)} />
        <SettingItem icon={Moon} label={t("darkTheme", lang)} />
        <SettingItem icon={SettingsIcon} label={t("general", lang)} isLast />
      </div>

      <div className="mt-8 bg-white rounded-3xl shadow-sm p-2">
        <button className="w-full flex items-center gap-4 p-4 hover:bg-secondary/10 rounded-2xl transition-colors text-destructive">
            <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
              <LogOut size={20} />
            </div>
            <span className="font-medium flex-1 text-left">{t("logout", lang)}</span>
        </button>
      </div>
    </div>
  );
}

function SettingItem({ icon: Icon, label, isLast }: { icon: any, label: string, isLast?: boolean }) {
  return (
    <button className="w-full flex items-center gap-4 p-4 hover:bg-secondary/10 rounded-2xl transition-colors group">
      <div className="w-10 h-10 rounded-full bg-secondary/20 text-foreground flex items-center justify-center group-hover:scale-110 transition-transform">
        <Icon size={20} />
      </div>
      <span className="font-medium flex-1 text-left text-foreground">{label}</span>
      <ChevronRight size={18} className="text-muted-foreground" />
    </button>
  );
}
