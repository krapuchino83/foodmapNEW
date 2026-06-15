import { useLocation } from "wouter";
import { Card, SectionLabel, SegControl, TopBar } from "@/components/foodmap/ui";
import { FmIcon } from "@/components/foodmap/icons";
import { useDemoTour } from "@/context/demo-tour";
import { useProfile } from "@/hooks/use-profile";
import { PHASE_OPTIONS } from "@/lib/profile-storage";
import { useLang } from "@/lib/i18n";

export default function ProfileScreen() {
  const { lang } = useLang();
  const [, setLocation] = useLocation();
  const { phase, setPhase, name, daysOnDiet, greenStreak, todayGreen } =
    useProfile();
  const { restartTour } = useDemoTour();

  return (
    <div className="fade-in px-[18px] pb-3 pt-2">
      <div className="mb-5 flex items-start justify-between px-1">
        <div className="font-display text-[28px] font-semibold tracking-tight text-[var(--fm-ink)]">
          {lang === "en" ? "Profile" : "Профиль"}
        </div>
        <button
          type="button"
          onClick={() => setLocation("/settings")}
          className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--fm-line)] bg-[var(--fm-paper)] shadow-[var(--fm-shadow)]"
          title={lang === "en" ? "Settings" : "Настройки"}
        >
          <FmIcon name="settings" size={20} stroke="var(--fm-ink-2)" />
        </button>
      </div>

      <Card lift className="mb-[18px] flex items-center gap-4">
        <div className="flex h-[62px] w-[62px] shrink-0 items-center justify-center rounded-full bg-[var(--fm-safe)] text-2xl font-bold text-white">
          {name.charAt(0).toUpperCase()}
        </div>
        <div>
          <div className="font-display text-[21px] font-semibold text-[var(--fm-ink)]">
            {name}
          </div>
          <div className="mt-0.5 text-[13.5px] text-[var(--fm-ink-3)]">
            {todayGreen.filled > 0
              ? `${todayGreen.green}/${todayGreen.filled} ${lang === "en" ? "meals in green today" : "приёмов в норме сегодня"}`
              : lang === "en"
                ? `${greenStreak} days in the green`
                : `${greenStreak} ${greenStreak === 1 ? "день" : greenStreak < 5 ? "дня" : "дней"} подряд в зелёном`}
          </div>
        </div>
      </Card>

      <Card className="mb-[18px] flex items-baseline justify-between border border-[var(--fm-line)] px-[22px] py-[22px]">
        <div>
          <div className="tnum font-display text-[52px] font-bold leading-[0.9] tracking-tight text-[var(--fm-safe-2)]">
            {daysOnDiet}
          </div>
          <div className="mt-2 text-sm text-[var(--fm-ink-3)]">
            {lang === "en" ? "days on plan" : "дней на диете"}
          </div>
        </div>
        <div className="flex h-[54px] w-[54px] items-center justify-center rounded-[18px] bg-[var(--fm-safe-bg)]">
          <FmIcon name="leaf" size={28} stroke="var(--fm-safe-2)" sw={2} />
        </div>
      </Card>

      <SectionLabel>
        {lang === "en" ? "Diet phase" : "Фаза диеты"}
      </SectionLabel>
      <div className="mb-[22px]">
        <SegControl
          options={PHASE_OPTIONS}
          value={phase}
          onChange={setPhase}
          lang={lang}
        />
      </div>

      <SectionLabel>
        {lang === "en" ? "Help" : "Помощь"}
      </SectionLabel>
      <button
        type="button"
        onClick={restartTour}
        className="mb-[18px] flex w-full items-center justify-between rounded-[var(--fm-r-card)] border border-[var(--fm-line)] bg-[var(--fm-paper)] px-[18px] py-4 text-left shadow-[var(--fm-shadow)]"
      >
        <div>
          <div className="text-base font-bold text-[var(--fm-ink)]">
            {lang === "en" ? "Interactive tour" : "Интерактивный тур"}
          </div>
          <div className="mt-0.5 text-[13px] text-[var(--fm-ink-3)]">
            {lang === "en"
              ? "Step-by-step: tap here, then there"
              : "Пошагово: нажмите сюда, потом сюда"}
          </div>
        </div>
        <FmIcon name="chevR" size={19} stroke="var(--fm-ink-3)" />
      </button>

      <SectionLabel>
        {lang === "en" ? "Settings" : "Настройки"}
      </SectionLabel>
      <Card className="border border-[var(--fm-line)] p-[18px]">
        <div className="mb-3.5 text-base font-semibold text-[var(--fm-ink)]">
          {lang === "en" ? "Language" : "Язык"}
        </div>
        <ProfileLangControl />
      </Card>
    </div>
  );
}

function ProfileLangControl() {
  const { lang, setLang } = useLang();
  return (
    <SegControl
      options={[
        { key: "ru" as const, ru: "Русский", en: "Русский" },
        { key: "en" as const, ru: "English", en: "English" },
      ]}
      value={lang}
      onChange={setLang}
      lang={lang}
    />
  );
}
