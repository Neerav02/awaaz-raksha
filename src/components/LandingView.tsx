import type { UserProfile } from '../db/localDb';
import { LANGUAGES, type LangCode, type TranslationBundle } from '../engine/i18n';
import { CheckIcon, MicIcon, PhoneIcon } from './Icons';

interface LandingViewProps {
  lang: LangCode;
  t: TranslationBundle;
  existingProfiles: UserProfile[];
  onSelectLanguage: (lang: LangCode) => void;
  onStartSignup: () => void;
  onSelectExistingProfile: (profile: UserProfile) => void;
  onQuickReport: () => void;
  onQuickCallCheck: () => void;
}

export function LandingView({
  lang,
  t,
  existingProfiles,
  onSelectLanguage,
  onStartSignup,
  onSelectExistingProfile,
  onQuickReport,
  onQuickCallCheck,
}: LandingViewProps) {
  return (
    <div className="space-y-8">
      {/* Hero Section (Stitch 12-col layout) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 flex flex-col gap-5">
          <div className="inline-flex items-center gap-2 self-start px-3 py-1.5 bg-surface border border-border rounded-lg">
            <span className="w-2 h-2 rounded-full bg-alert" aria-hidden="true" />
            <span className="text-xs font-semibold text-ink uppercase tracking-wider">
              {t.independentNotice}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-ink tracking-tight">
            {t.homeTitle} — Report Cyber Fraud by Voice in Your Language
          </h1>

          <p className="text-lg text-ink-muted max-w-2xl leading-relaxed">
            {t.homeSubtitle}
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onQuickReport}
              className="min-h-[56px] px-6 bg-marigold text-marigold-ink rounded-lg font-semibold text-sm flex items-center justify-center gap-2"
            >
              <MicIcon width={18} height={18} />
              <span>{t.reportFraudTitle}</span>
            </button>

            <button
              type="button"
              onClick={onStartSignup}
              className="min-h-[56px] px-6 bg-surface border border-border text-ink rounded-lg font-semibold text-sm flex items-center justify-center gap-2 hover:bg-cream-dark"
            >
              <span>Get Started &amp; Personalize</span>
            </button>

            <button
              type="button"
              onClick={onQuickCallCheck}
              className="min-h-[56px] px-5 bg-surface border border-border text-ink rounded-lg font-semibold text-sm flex items-center justify-center gap-2 hover:bg-cream-dark"
            >
              <span>{t.checkCallTitle}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-surface border border-border rounded-xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-marigold text-marigold-ink flex items-center justify-center">
                  <MicIcon width={20} height={20} />
                </div>
                <div>
                  <div className="font-semibold text-sm text-ink">Voice-First Intake</div>
                  <div className="text-xs text-ink-muted">No typing required</div>
                </div>
              </div>
              <span className="px-2.5 py-1 bg-cream-dark rounded-lg text-xs font-semibold text-ink">
                24/7 Ready
              </span>
            </div>

            {/* Clean inline civic voice SVG (zero external image URLs) */}
            <div className="bg-surface-low border border-border rounded-lg p-5 flex items-center justify-center">
              <svg
                width="220"
                height="92"
                viewBox="0 0 220 92"
                fill="none"
                aria-hidden="true"
              >
                <rect x="10" y="16" width="52" height="60" rx="8" fill="var(--color-surface)" stroke="var(--color-ink)" strokeWidth="2" />
                <circle cx="36" cy="46" r="14" fill="var(--color-marigold)" stroke="var(--color-ink)" strokeWidth="2" />
                <line x1="78" y1="46" x2="78" y2="46" stroke="var(--color-ink)" strokeWidth="4" strokeLinecap="round" />
                <line x1="92" y1="30" x2="92" y2="62" stroke="var(--color-marigold)" strokeWidth="4" strokeLinecap="round" />
                <line x1="106" y1="20" x2="106" y2="72" stroke="var(--color-ink)" strokeWidth="4" strokeLinecap="round" />
                <line x1="120" y1="34" x2="120" y2="58" stroke="var(--color-marigold)" strokeWidth="4" strokeLinecap="round" />
                <line x1="134" y1="26" x2="134" y2="66" stroke="var(--color-ink)" strokeWidth="4" strokeLinecap="round" />
                <rect x="152" y="22" width="58" height="48" rx="6" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="2" />
                <line x1="162" y1="36" x2="198" y2="36" stroke="var(--color-ink)" strokeWidth="3" strokeLinecap="round" />
                <line x1="162" y1="46" x2="190" y2="46" stroke="var(--color-ink-muted)" strokeWidth="3" strokeLinecap="round" />
                <line x1="162" y1="56" x2="184" y2="56" stroke="var(--color-alert)" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-surface-low border border-border rounded-lg">
                <div className="text-xs text-ink-muted">Supported Scams</div>
                <div className="font-semibold text-sm text-ink mt-0.5">UPI, OTP &amp; Bank</div>
              </div>
              <div className="p-3 bg-surface-low border border-border rounded-lg">
                <div className="text-xs text-ink-muted">Output Format</div>
                <div className="font-semibold text-sm text-ink mt-0.5">8-Field Ledger</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Preferred Language Card */}
      <section
        aria-label={t.chooseLanguage}
        className="bg-surface border border-border rounded-xl p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-ink">{t.chooseLanguage}</h2>
          <span className="text-xs text-ink-muted">
            Selected: {LANGUAGES.find((l) => l.code === lang)?.nativeName}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {LANGUAGES.map((item) => {
            const active = lang === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => onSelectLanguage(item.code)}
                aria-pressed={active}
                className={`min-h-[56px] px-4 rounded-lg border font-semibold text-sm flex items-center justify-center transition-colors ${
                  active
                    ? 'bg-ink border-ink text-surface'
                    : 'bg-surface border-border text-ink hover:bg-cream-dark'
                }`}
              >
                {item.nativeName}
              </button>
            );
          })}
        </div>
      </section>

      {/* Returning Local Profiles */}
      {existingProfiles.length > 0 && (
        <section
          aria-label="Saved Local Profiles"
          className="bg-surface border border-border rounded-xl p-6 space-y-3"
        >
          <h2 className="text-lg font-semibold text-ink">Continue with a Saved Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {existingProfiles.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectExistingProfile(p)}
                className="min-h-[60px] p-4 bg-surface-low border border-border rounded-lg text-left hover:bg-cream-dark"
              >
                <span className="block font-semibold text-sm text-ink">{p.name}</span>
                <span className="block text-xs text-ink-muted capitalize mt-0.5">
                  {p.role} workspace &bull; {p.language.toUpperCase()}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* How Awaaz Raksha Works (3 numbered cards) */}
      <section className="space-y-4">
        <div>
          <span className="text-xs font-semibold text-ink-muted uppercase tracking-wider">
            Step-by-Step Civic Guide
          </span>
          <h2 className="text-2xl font-semibold text-ink mt-1">How Awaaz Raksha Works</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-surface border border-border rounded-xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <span className="w-8 h-8 rounded-lg bg-marigold text-marigold-ink font-bold text-sm flex items-center justify-center">
                1
              </span>
              <MicIcon width={20} height={20} className="text-ink" />
            </div>
            <h3 className="text-lg font-semibold text-ink">Speak in your language</h3>
            <p className="text-sm text-ink-muted">
              Describe what happened in Hindi, Tamil, Bengali, Telugu, or English. Our assistant listens calmly and asks short follow-up questions.
            </p>
          </div>

          <div className="bg-surface border border-border rounded-xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <span className="w-8 h-8 rounded-lg bg-marigold text-marigold-ink font-bold text-sm flex items-center justify-center">
                2
              </span>
              <CheckIcon width={20} height={20} className="text-ink" />
            </div>
            <h3 className="text-lg font-semibold text-ink">Review your 8-field Incident Ledger</h3>
            <p className="text-sm text-ink-muted">
              Your account is organized into an 8-field summary—capturing amounts, UTRs, bank details, and timestamps for official reporting.
            </p>
          </div>

          <div className="bg-surface border border-border rounded-xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <span className="w-8 h-8 rounded-lg bg-marigold text-marigold-ink font-bold text-sm flex items-center justify-center">
                3
              </span>
              <PhoneIcon width={20} height={20} className="text-alert" />
            </div>
            <h3 className="text-lg font-semibold text-ink">Call 1930 &amp; alert family</h3>
            <p className="text-sm text-ink-muted">
              Dial 1930 with your PDF ready, generate a generic bank dispute template, and alert a trusted family member.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom 1930 Helpline Card */}
      <section className="bg-surface border border-border rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-lg bg-alert text-surface flex items-center justify-center shrink-0">
            <PhoneIcon width={22} height={22} />
          </div>
          <div>
            <span className="text-xs font-semibold text-alert uppercase tracking-wider">
              National Cyber Crime Helpline
            </span>
            <h2 className="text-xl font-semibold text-ink">Immediate 24/7 Assistance: Dial 1930</h2>
            <p className="text-sm text-ink-muted max-w-2xl mt-1">
              The Golden Hour after financial fraud is critical. Reporting quickly helps authorities freeze fraudulent transactions.
            </p>
          </div>
        </div>
        <a
          href="tel:1930"
          className="min-h-[56px] px-6 bg-alert text-surface rounded-lg font-semibold text-sm flex items-center justify-center gap-2 shrink-0 w-full md:w-auto"
        >
          <PhoneIcon width={18} height={18} />
          <span>Call 1930 Now</span>
        </a>
      </section>

      {/* NFR6: Privacy Note */}
      <section
        aria-label="Privacy and Safety Notice"
        className="bg-surface-low border border-border rounded-xl px-5 py-3.5 text-sm text-ink-muted"
      >
        {t.privacyNote}
      </section>
    </div>
  );
}
