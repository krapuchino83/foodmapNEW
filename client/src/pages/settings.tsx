import { Settings as SettingsIcon, ChevronRight, Bell, Shield, Moon, LogOut } from "lucide-react";

export default function SettingsScreen() {
  return (
    <div className="h-full px-6 pt-6 pb-24">
      <h1 className="text-2xl font-display font-bold mb-8">Настройки</h1>

      <div className="bg-white rounded-3xl shadow-sm p-2 space-y-1">
        <SettingItem icon={Bell} label="Уведомления" />
        <SettingItem icon={Shield} label="Безопасность" />
        <SettingItem icon={Moon} label="Тёмная тема" />
        <SettingItem icon={SettingsIcon} label="Общие" isLast />
      </div>

      <div className="mt-8 bg-white rounded-3xl shadow-sm p-2">
        <button className="w-full flex items-center gap-4 p-4 hover:bg-secondary/10 rounded-2xl transition-colors text-destructive">
            <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
              <LogOut size={20} />
            </div>
            <span className="font-medium flex-1 text-left">Выйти</span>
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
