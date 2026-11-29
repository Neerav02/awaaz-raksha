import { LANGUAGES, type LangCode, type TranslationBundle } from '../engine/i18n';
import { PhoneIcon } from './Icons';

export type NavScreen = 'landing' | 'signup' | 'dashboard' | 'report' | 'call-check';

interface Call1930BarProps {
  t: TranslationBundle;
  lang: LangCode;
  activeScreen: NavScreen;
  hasProfile: boolean;
  userName?: string | null;
  onSelectLanguage: (lang: LangCode) => void;
  onNavigate: (screen: NavScreen) => void;
}

export function Call1930Bar({
  t,
  lang,
  activeScreen,
  hasProfile,
  userName,
  onSelectLanguage,
  onNavigate,
}: Call1930BarProps) {
  const navItems: Array<{ id: NavScreen; label: string; show: boolean }> = [
    { id: 'landing', label: 'Home', show: true },
    { id: 'signup', label: 'Onboarding', show: true },
    { id: 'dashboard', label: 'Dashboard', show: hasProfile },
    { id: 'report', label: 'Report a Fraud', show: true },
    { id: 'call-check', label: 'Check Call', show: true },
  ];

  return (
    <header className="bg-surface border-b border-border">
      <div className="min-h-16 max-w-[1120px] mx-auto px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2.5 shrink-0 text-left"
        >
          <span className="w-8 h-8 rounded-lg bg-marigold text-marigold-ink flex items-center justify-center font-bold text-sm">
            AR
          </span>
          <span className="text-lg font-bold text-ink tracking-tight">
            Awaaz Raksha
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          {navItems
            .filter((item) => item.show)
            .map((item) => {
              const active = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[40px] px-3 py-1.5 text-sm rounded-lg transition-colors ${
                    active
                      ? 'bg-marigold text-marigold-ink font-bold'
                      : 'text-ink-muted font-semibold hover:text-ink'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <select
            aria-label="Select Language"
            value={lang}
            onChange={(e) => onSelectLanguage(e.target.value as LangCode)}
            className="min-h-[44px] px-2.5 bg-surface border border-border rounded-lg text-xs font-semibold text-ink"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.nativeName}
              </option>
            ))}
          </select>

          <a
            href="tel:1930"
            aria-label={`${t.call1930} — National Cybercrime Helpline`}
            className="inline-flex items-center gap-1.5 min-h-[56px] px-4 py-2 bg-alert text-surface font-semibold text-sm rounded-lg whitespace-nowrap"
          >
            <PhoneIcon width={17} height={17} />
            <span>{t.call1930}</span>
          </a>

          {userName && (
            <span
              title={userName}
              className="hidden sm:inline-flex w-8 h-8 rounded-full bg-ink text-surface items-center justify-center text-xs font-bold"
            >
              {userName.slice(0, 1).toUpperCase()}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
