import { useState } from 'react';
import type { PrimaryNeed, UserProfile, UserRole } from '../db/localDb';
import { LANGUAGES, type LangCode, type TranslationBundle } from '../engine/i18n';
import { ArrowLeftIcon, PhoneIcon } from './Icons';

interface SignupOnboardingViewProps {
  initialLang: LangCode;
  t: TranslationBundle;
  existingProfiles: UserProfile[];
  onBack: () => void;
  onCompleteSignup: (input: {
    name: string;
    phone?: string;
    emergencyContact?: string;
    language: LangCode;
    role: UserRole;
    primaryNeed: PrimaryNeed;
  }) => void;
  onSelectExisting: (profile: UserProfile) => void;
}

const ROLE_OPTIONS: Array<{
  value: UserRole;
  title: string;
  desc: string;
  badge?: string;
}> = [
  {
    value: 'citizen',
    title: 'Citizen / Victim',
    desc: 'Standard protection, voice reporting, and 1930 quick-dial access.',
  },
  {
    value: 'senior',
    title: 'Senior Citizen (Voice-First)',
    badge: 'Larger Text',
    desc: 'Enables larger text, simplified step-by-step voice guidance, and one-tap family alerts.',
  },
  {
    value: 'helper',
    title: 'Family Helper / Caregiver',
    desc: 'Set up and monitor protection to assist elderly relatives or dependents.',
  },
];

const NEED_OPTIONS: Array<{ value: PrimaryNeed; label: string }> = [
  { value: 'report_fraud', label: 'Report a Cyber Fraud Now' },
  { value: 'check_call', label: 'Check a Suspicious Call' },
  { value: 'both', label: 'Both — Full Assistance Dashboard' },
];

export function SignupOnboardingView({
  initialLang,
  t,
  existingProfiles,
  onBack,
  onCompleteSignup,
  onSelectExisting,
}: SignupOnboardingViewProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [language, setLanguage] = useState<LangCode>(initialLang);
  const [role, setRole] = useState<UserRole>('citizen');
  const [primaryNeed, setPrimaryNeed] = useState<PrimaryNeed>('both');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name to create your local workspace.');
      return;
    }
    setError(null);
    onCompleteSignup({
      name: name.trim(),
      phone: phone.trim() || undefined,
      emergencyContact: emergencyContact.trim() || undefined,
      language,
      role,
      primaryNeed,
    });
  };

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 min-h-[56px] px-4 bg-surface text-ink font-semibold border border-border rounded-lg text-sm"
      >
        <ArrowLeftIcon width={18} height={18} />
        <span>{t.backHome}</span>
      </button>

      <div className="max-w-[720px] mx-auto space-y-6">
        <div className="bg-surface border border-border rounded-xl p-6 sm:p-8">
          <div className="pb-6 border-b border-border">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-surface-low border border-border mb-3">
              <span className="w-2 h-2 rounded-full bg-alert" aria-hidden="true" />
              <span className="text-xs font-semibold text-ink">
                1930 Helpline Ready &bull; Local-Only Profile Setup
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-ink">
              Set Up Your Assistance Dashboard
            </h1>
            <p className="text-sm text-ink-muted mt-2">
              Stored only in this browser&apos;s local database. No server account or OTP required.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="pt-6 space-y-6" noValidate>
            {error && (
              <div
                role="alert"
                className="p-3.5 bg-alert-fixed border border-alert rounded-lg font-semibold text-sm text-alert"
              >
                {error}
              </div>
            )}

            <div>
              <label htmlFor="signup-name" className="block text-sm font-semibold text-ink mb-2">
                1. Your Name <span className="text-alert">*</span>
              </label>
              <input
                id="signup-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Ramesh Sharma"
                className="w-full min-h-[56px] px-3.5 py-2.5 bg-surface border border-border rounded-lg text-base text-ink"
              />
            </div>

            <div>
              <label htmlFor="signup-phone" className="block text-sm font-semibold text-ink mb-2">
                2. Your Mobile (Optional)
              </label>
              <div className="flex items-stretch">
                <span className="inline-flex items-center px-3.5 bg-surface-low border border-r-0 border-border rounded-l-lg text-sm font-semibold text-ink">
                  +91
                </span>
                <input
                  id="signup-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98765 43210"
                  className="w-full min-h-[56px] px-3.5 py-2.5 bg-surface border border-border rounded-r-lg text-base text-ink"
                />
              </div>
            </div>

            <div className="p-4 sm:p-5 bg-surface-low border border-border rounded-xl space-y-3">
              <div>
                <h2 className="text-base font-semibold text-ink">
                  3. Trusted Family Member (Optional)
                </h2>
                <p className="text-xs text-ink-muted">
                  Pre-fills your emergency WhatsApp/SMS alert if you report a scam.
                </p>
              </div>
              <input
                id="signup-emergency"
                aria-label="Trusted Family Member Name / Phone (Optional)"
                type="text"
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                placeholder="e.g., Priya (Daughter) - 9811122233"
                className="w-full min-h-[56px] px-3.5 py-2.5 bg-surface border border-border rounded-lg text-base text-ink"
              />
            </div>

            <div>
              <label
                htmlFor="signup-lang"
                className="block text-sm font-semibold text-ink mb-2"
              >
                4. Preferred Language
              </label>
              <select
                id="signup-lang"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LangCode)}
                className="w-full min-h-[56px] px-3.5 py-2.5 bg-surface border border-border rounded-lg text-base text-ink"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className="text-sm font-semibold text-ink mb-2">
                5. Who is using Awaaz Raksha?
              </p>
              <div className="space-y-3" role="radiogroup" aria-label="Select Your Role">
                {ROLE_OPTIONS.map((opt) => {
                  const active = role === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setRole(opt.value)}
                      aria-pressed={active}
                      className={`w-full min-h-[64px] p-4 rounded-xl text-left border ${
                        active
                          ? 'border-2 border-ink bg-surface-low'
                          : 'border-border bg-surface hover:bg-surface-low'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-base text-ink">{opt.title}</span>
                        {opt.badge && (
                          <span className="px-2 py-0.5 rounded bg-marigold text-marigold-ink text-xs font-semibold">
                            {opt.badge}
                          </span>
                        )}
                      </div>
                      <span className="block text-xs text-ink-muted mt-1">{opt.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold text-ink mb-2">
                6. What do you need right now?
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {NEED_OPTIONS.map((opt) => {
                  const active = primaryNeed === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setPrimaryNeed(opt.value)}
                      aria-pressed={active}
                      className={`min-h-[56px] p-3 border rounded-lg font-semibold text-xs text-left ${
                        active
                          ? 'bg-alert text-surface border-alert'
                          : 'bg-surface text-ink border-border hover:bg-cream-dark'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="submit"
                className="w-full sm:flex-1 min-h-[56px] px-6 py-3 bg-ink text-surface font-semibold text-sm rounded-lg"
              >
                Create Profile &amp; Open Dashboard
              </button>
              <a
                href="tel:1930"
                className="inline-flex items-center justify-center gap-2 min-h-[56px] px-5 py-3 bg-alert text-surface font-semibold text-sm rounded-lg"
              >
                <PhoneIcon width={18} height={18} />
                <span>Call 1930</span>
              </a>
            </div>
          </form>
        </div>

        {existingProfiles.length > 0 && (
          <div className="bg-surface border border-border rounded-xl p-5 space-y-3">
            <h2 className="text-base font-bold text-ink">Existing Local Profiles</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {existingProfiles.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectExisting(p)}
                  className="min-h-[56px] p-3 bg-surface-low text-ink border border-border rounded-lg text-left font-semibold text-sm hover:bg-cream-dark"
                >
                  {p.name} ({p.role})
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
