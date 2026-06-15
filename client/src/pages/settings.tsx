import { useLocation } from "wouter";
import { Card, SegControl, TopBar } from "@/components/foodmap/ui";
import { FmIcon } from "@/components/foodmap/icons";
import { useTheme } from "@/context/theme";
import { useProfile } from "@/hooks/use-profile";
import { useLang } from "@/lib/i18n";
import type { AppTheme } from "@/lib/theme-storage";

function SettingRow({
  icon,
  label,
  hint,
  onClick,
}: {
  icon: "day" | "user" | "leaf";
  label: string;
  hint?: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3.5 rounded-2xl px-1 py-3 text-left"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--fm-bone-2)]">
        <FmIcon name={icon} size={20} stroke="var(--fm-ink-2)" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-base font-semibold text-[var(--fm-ink)]">
          {label}
        </div>
        {hint && (
          <div className="text-[13px] text-[var(--fm-ink-3)]">{hint}</div>
        )}
      </div>
      <FmIcon name="chevR" size={18} stroke="var(--fm-ink-3)" />
    </button>
  );
}

export default function SettingsScreen() {
  const { lang, setLang } = useLang();
  const { theme, setTheme } = useTheme();
  const [, setLocation] = useLocation();
  const { name, setName, daysOnDiet } = useProfile();

  const themeOptions: { key: AppTheme; ru: string; en: string }[] = [
    { key: "light", ru: "Светлая", en: "Light" },
    { key: "midnight", ru: "Midnight", en: "Midnight" },
  ];

  return (
    <div className="fade-in px-[18px] pb-3 pt-2">
      <TopBar
        title={lang === "en" ? "Settings" : "Настройки"}
        onBack={() => setLocation("/profile")}
      />

      <Card lift className="mb-4 p-[18px]">
        <div className="mb-3 text-base font-semibold text-[var(--fm-ink)]">
          {lang === "en" ? "Theme" : "Тема"}
        </div>
        <SegControl
          options={themeOptions}
          value={theme}
          onChange={setTheme}
          lang={lang}
        />
      </Card>

      <Card lift className="mb-4 p-[18px]">
        <div className="mb-3 text-base font-semibold text-[var(--fm-ink)]">
          {lang === "en" ? "Language" : "Язык"}
        </div>
        <SegControl
          options={[
            { key: "ru" as const, ru: "Русский", en: "Русский" },
            { key: "en" as const, ru: "English", en: "English" },
          ]}
          value={lang}
          onChange={setLang}
          lang={lang}
        />
      </Card>

      <Card className="mb-4 border border-[var(--fm-line)] p-[18px]">
        <div className="mb-2 text-base font-semibold text-[var(--fm-ink)]">
          {lang === "en" ? "Display name" : "Имя в профиле"}
        </div>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-2xl border border-[var(--fm-line)] bg-[var(--fm-bone-2)] px-4 py-3 text-base text-[var(--fm-ink)] outline-none focus:border-[var(--fm-safe)]"
          placeholder={lang === "en" ? "Your name" : "Ваше имя"}
        />
      </Card>

      <Card className="mb-4 border border-[var(--fm-line)] p-2">
        <SettingRow
          icon="leaf"
          label={lang === "en" ? "Days on plan" : "Дней на диете"}
          hint={`${daysOnDiet} ${lang === "en" ? "days" : "дн."}`}
        />
        <div className="mx-3 h-px bg-[var(--fm-line)]" />
        <SettingRow
          icon="day"
          label={lang === "en" ? "Notifications" : "Уведомления"}
          hint={lang === "en" ? "Coming soon" : "Скоро"}
        />
        <div className="mx-3 h-px bg-[var(--fm-line)]" />
        <SettingRow
          icon="user"
          label={lang === "en" ? "Account" : "Аккаунт"}
          hint={lang === "en" ? "Coming soon" : "Скоро"}
        />
      </Card>

      <Card className="border border-[var(--fm-line)] p-2">
        <button
          type="button"
          className="flex w-full items-center gap-3.5 rounded-2xl px-4 py-3.5 text-left"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--fm-over-bg)]">
            <FmIcon name="arrowR" size={20} stroke="var(--fm-over)" />
          </div>
          <span className="text-base font-semibold text-[var(--fm-over)]">
            {lang === "en" ? "Log out" : "Выйти"}
          </span>
        </button>
      </Card>
    </div>
  );
}
