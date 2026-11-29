import { useEffect, useRef, useState } from 'react';
import { Call1930Bar, type NavScreen } from './components/Call1930Bar';
import { CallCheckView } from './components/CallCheckView';
import { DashboardView } from './components/DashboardView';
import { LandingView } from './components/LandingView';
import { ReportFlowView } from './components/ReportFlowView';
import { SignupOnboardingView } from './components/SignupOnboardingView';
import {
  createProfile,
  deleteFraudCase,
  deleteUserData,
  getActiveProfile,
  listProfiles,
  listUserCallChecks,
  listUserCases,
  setActiveProfile,
  updateProfileLanguage,
  type FraudCaseRecord,
  type PrimaryNeed,
  type UserProfile,
  type UserRole,
} from './db/localDb';
import { getBundle, getSpeechLang, LANGUAGES, type LangCode } from './engine/i18n';
import { speakText } from './voice/speech';

export function App() {
  const [activeProfile, setProfileState] = useState<UserProfile | null>(() => getActiveProfile());
  const [lang, setLang] = useState<LangCode>(() => getActiveProfile()?.language ?? 'en');
  const [screen, setScreen] = useState<NavScreen>(() =>
    getActiveProfile() ? 'dashboard' : 'landing'
  );
  const [selectedCase, setSelectedCase] = useState<FraudCaseRecord | null>(null);
  const [, setDbTick] = useState(0);
  const hasSpokenWelcome = useRef(false);

  const refreshDb = () => setDbTick((n) => n + 1);
  const t = getBundle(lang);

  useEffect(() => {
    if (hasSpokenWelcome.current) return;
    hasSpokenWelcome.current = true;
    const meta = LANGUAGES.find((l) => l.code === lang);
    if (meta) {
      speakText(meta.welcomePrompt, meta.speechLang);
    }
  }, [lang]);

  const handleSelectLanguage = (nextLang: LangCode) => {
    setLang(nextLang);
    if (activeProfile) {
      const updated = updateProfileLanguage(activeProfile.id, nextLang);
      if (updated) setProfileState(updated);
    }
    const meta = LANGUAGES.find((l) => l.code === nextLang);
    if (meta) {
      speakText(meta.welcomePrompt, getSpeechLang(nextLang));
    }
  };

  const handleCompleteSignup = (input: {
    name: string;
    phone?: string;
    emergencyContact?: string;
    language: LangCode;
    role: UserRole;
    primaryNeed: PrimaryNeed;
  }) => {
    const created = createProfile(input);
    setProfileState(created);
    setLang(created.language);
    setScreen('dashboard');
    refreshDb();
  };

  const handleSelectExistingProfile = (profile: UserProfile) => {
    setActiveProfile(profile.id);
    setProfileState(profile);
    setLang(profile.language);
    setScreen('dashboard');
    refreshDb();
  };

  const handleSwitchProfile = () => {
    setActiveProfile(null);
    setProfileState(null);
    setScreen('signup');
    refreshDb();
  };

  const handleWipeUserData = () => {
    if (!activeProfile) return;
    deleteUserData(activeProfile.id);
    refreshDb();
  };

  const handleNavigate = (target: NavScreen) => {
    if (target === 'report') setSelectedCase(null);
    setScreen(target);
  };

  const profiles = listProfiles();
  const userCases = activeProfile ? listUserCases(activeProfile.id) : [];
  const userCallChecks = activeProfile ? listUserCallChecks(activeProfile.id) : [];

  return (
    <div className="min-h-screen bg-cream text-ink flex flex-col">
      <Call1930Bar
        t={t}
        lang={lang}
        activeScreen={screen}
        hasProfile={Boolean(activeProfile)}
        userName={activeProfile?.name}
        onSelectLanguage={handleSelectLanguage}
        onNavigate={handleNavigate}
      />

      <main className="flex-1 max-w-[1120px] w-full mx-auto px-4 sm:px-5 py-8">
        {screen === 'landing' && (
          <LandingView
            lang={lang}
            t={t}
            existingProfiles={profiles}
            onSelectLanguage={handleSelectLanguage}
            onStartSignup={() => setScreen('signup')}
            onSelectExistingProfile={handleSelectExistingProfile}
            onQuickReport={() => {
              setSelectedCase(null);
              setScreen('report');
            }}
            onQuickCallCheck={() => setScreen('call-check')}
          />
        )}

        {screen === 'signup' && (
          <SignupOnboardingView
            initialLang={lang}
            t={t}
            existingProfiles={profiles}
            onBack={() => setScreen('landing')}
            onCompleteSignup={handleCompleteSignup}
            onSelectExisting={handleSelectExistingProfile}
          />
        )}

        {screen === 'dashboard' && activeProfile && (
          <DashboardView
            profile={activeProfile}
            t={t}
            cases={userCases}
            callChecks={userCallChecks}
            onChangeLanguage={handleSelectLanguage}
            onStartNewReport={() => {
              setSelectedCase(null);
              setScreen('report');
            }}
            onOpenExistingCase={(record) => {
              setSelectedCase(record);
              setScreen('report');
            }}
            onDeleteCase={(caseId) => {
              deleteFraudCase(caseId);
              refreshDb();
            }}
            onStartCallCheck={() => setScreen('call-check')}
            onSwitchProfile={handleSwitchProfile}
            onWipeUserData={handleWipeUserData}
          />
        )}

        {screen === 'report' && (
          <ReportFlowView
            lang={lang}
            t={t}
            profile={activeProfile}
            initialCase={selectedCase}
            backLabel={activeProfile ? 'Back to Dashboard' : t.backHome}
            onBack={() => setScreen(activeProfile ? 'dashboard' : 'landing')}
            onDatabaseChanged={refreshDb}
          />
        )}

        {screen === 'call-check' && (
          <CallCheckView
            lang={lang}
            t={t}
            profile={activeProfile}
            backLabel={activeProfile ? 'Back to Dashboard' : t.backHome}
            onBack={() => setScreen(activeProfile ? 'dashboard' : 'landing')}
            onDatabaseChanged={refreshDb}
          />
        )}
      </main>

      <footer className="w-full bg-surface-low border-t border-border py-5 mt-8">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-muted">
          <span>Awaaz Raksha &bull; Independent Civic Cyber-Fraud Assistance (Not a government app)</span>
          <span>National Cyber Crime Helpline: 1930</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
