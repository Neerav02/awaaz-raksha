import type { CallCheckRecord, FraudCaseRecord, UserProfile } from '../db/localDb';
import { LANGUAGES, type LangCode, type TranslationBundle } from '../engine/i18n';
import { formatINR } from '../engine/numbers';
import {
  AlertIcon,
  CheckIcon,
  MicIcon,
  PhoneIcon,
  ShareIcon,
  TrashIcon,
} from './Icons';

interface DashboardViewProps {
  profile: UserProfile;
  t: TranslationBundle;
  cases: FraudCaseRecord[];
  callChecks: CallCheckRecord[];
  onChangeLanguage: (lang: LangCode) => void;
  onStartNewReport: () => void;
  onOpenExistingCase: (record: FraudCaseRecord) => void;
  onDeleteCase: (caseId: string) => void;
  onStartCallCheck: () => void;
  onSwitchProfile: () => void;
  onWipeUserData: () => void;
}

const ROLE_LABELS: Record<UserProfile['role'], string> = {
  citizen: 'Citizen',
  senior: 'Senior Citizen',
  helper: 'Family Helper',
};

export function DashboardView({
  profile,
  t,
  cases,
  callChecks,
  onChangeLanguage,
  onStartNewReport,
  onOpenExistingCase,
  onDeleteCase,
  onStartCallCheck,
  onSwitchProfile,
  onWipeUserData,
}: DashboardViewProps) {
  const confirmedCount = cases.filter((c) => c.status === 'confirmed').length;
  const totalGoldenDone = cases.reduce(
    (sum, c) => sum + Object.values(c.goldenHourChecked).filter(Boolean).length,
    0
  );

  const emergencyMsg = encodeURIComponent(
    `Hello${profile.emergencyContact ? ` ${profile.emergencyContact}` : ''}, I am using Awaaz Raksha to check a possible cyber-fraud issue. Please stay reachable.`
  );

  return (
    <div className="space-y-6">
      {/* Top Welcome Bar (Stitch style) */}
      <section className="w-full bg-surface border border-border rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">
              Welcome, {profile.name}
            </h1>
            <span className="px-2.5 py-1 bg-surface-low border border-border rounded-lg text-xs font-semibold text-ink">
              {ROLE_LABELS[profile.role]}
            </span>
            <span className="px-2.5 py-1 bg-surface-low border border-border rounded-lg text-xs font-semibold text-ink-muted">
              {LANGUAGES.find((l) => l.code === profile.language)?.nativeName ?? profile.language}
            </span>
          </div>
          <p className="text-sm text-ink-muted">
            Personal Cyber-Fraud Assistance &amp; 1930 Case Ledger &bull; Stored on this device only
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onStartNewReport}
            className="min-h-[56px] px-5 bg-marigold text-marigold-ink rounded-lg font-semibold text-sm flex items-center gap-2"
          >
            <MicIcon width={18} height={18} />
            <span>
              {profile.role === 'senior' ? 'Speak Now: Report a Fraud' : '+ New Voice Report'}
            </span>
          </button>

          <button
            type="button"
            onClick={onStartCallCheck}
            className="min-h-[56px] px-4 bg-surface border border-border text-ink rounded-lg font-semibold text-sm flex items-center gap-2 hover:bg-cream-dark"
          >
            <AlertIcon width={18} height={18} className="text-alert" />
            <span>{t.checkCallTitle}</span>
          </button>
        </div>
      </section>

      {/* Role-Specific Banner */}
      {profile.role === 'senior' && (
        <div className="bg-surface-low border border-border rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm sm:text-base font-medium text-ink">
            Senior Citizen Voice-First Mode: Take your time, speak calmly, or alert your trusted family contact.
          </p>
          <a
            href={`https://wa.me/?text=${emergencyMsg}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 min-h-[56px] px-4 bg-surface text-ink font-semibold text-sm border border-border rounded-lg"
          >
            <ShareIcon width={18} height={18} />
            <span>Alert Family Contact</span>
          </a>
        </div>
      )}

      {profile.role === 'helper' && (
        <div className="bg-surface-low border border-border rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm sm:text-base font-medium text-ink">
            Family Helper Mode: Record details on behalf of your relative, prepare bank dispute templates, and track Golden Hour steps.
          </p>
          <a
            href="tel:1930"
            className="inline-flex items-center gap-2 min-h-[56px] px-4 bg-alert text-surface font-semibold text-sm rounded-lg"
          >
            <PhoneIcon width={18} height={18} />
            <span>Call 1930 Together</span>
          </a>
        </div>
      )}

      {/* Activity KPI Row (Stitch 3-col) */}
      <section aria-label="Your Activity Summary" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-surface border border-border rounded-xl p-5 flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-ink-muted uppercase tracking-wider">
              Saved Fraud Reports
            </div>
            <div className="text-3xl font-bold text-ink mt-1">{cases.length}</div>
            <div className="text-xs text-ink-muted mt-1">{confirmedCount} confirmed in ledger</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-surface-low border border-border flex items-center justify-center shrink-0 text-ink">
            <CheckIcon width={20} height={20} />
          </div>
        </div>

        <div className="bg-surface border border-border rounded-xl p-5 flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-ink-muted uppercase tracking-wider">
              Call Checks Run
            </div>
            <div className="text-3xl font-bold text-alert mt-1">{callChecks.length}</div>
            <div className="text-xs text-ink-muted mt-1">Speakerphone &amp; text scans</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-alert-fixed border border-border flex items-center justify-center shrink-0 text-alert">
            <PhoneIcon width={20} height={20} />
          </div>
        </div>

        <div className="bg-surface border border-border rounded-xl p-5 flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-ink-muted uppercase tracking-wider">
              Trusted Family Contact
            </div>
            <div className="text-base font-bold text-ink mt-2">
              {profile.emergencyContact ?? 'Not set'}
            </div>
            <div className="text-xs text-ink-muted mt-1">
              Golden Hour tasks done: {totalGoldenDone}
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-surface-low border border-border flex items-center justify-center shrink-0 text-ink">
            <ShareIcon width={18} height={18} />
          </div>
        </div>
      </section>

      {/* Saved Fraud Reports Data Table (Stitch style) */}
      <section
        aria-label="Saved Fraud Cases"
        className="bg-surface border border-border rounded-xl overflow-hidden flex flex-col min-w-0"
      >
        <div className="p-5 border-b border-border flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-ink">Saved Fraud Reports</h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Review confirmed reports, download PDFs, or resume saved drafts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="dash-lang" className="sr-only">
              Language
            </label>
            <select
              id="dash-lang"
              value={profile.language}
              onChange={(e) => onChangeLanguage(e.target.value as LangCode)}
              className="min-h-[56px] px-3 bg-surface border border-border rounded-lg text-xs font-semibold text-ink"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onSwitchProfile}
              className="min-h-[56px] px-3.5 bg-surface-low text-ink font-semibold text-xs border border-border rounded-lg"
            >
              Switch / New Profile
            </button>

            <button
              type="button"
              onClick={onWipeUserData}
              className="inline-flex items-center gap-1.5 min-h-[56px] px-3.5 bg-surface text-alert font-semibold text-xs border border-alert rounded-lg"
            >
              <TrashIcon width={16} height={16} />
              <span>{t.deleteEverything}</span>
            </button>
          </div>
        </div>

        {cases.length === 0 ? (
          <div className="p-6 text-sm text-ink-muted">
            No saved reports yet. Click <strong>New Voice Report</strong> above to create and save your first incident ledger.
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-low border-b border-border">
                  <th className="py-3 px-5 text-xs font-semibold text-ink-muted uppercase tracking-wider">
                    Incident
                  </th>
                  <th className="py-3 px-5 text-xs font-semibold text-ink-muted uppercase tracking-wider">
                    Date
                  </th>
                  <th className="py-3 px-5 text-xs font-semibold text-ink-muted uppercase tracking-wider">
                    Bank / Channel
                  </th>
                  <th className="py-3 px-5 text-xs font-semibold text-ink-muted uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="py-3 px-5 text-xs font-semibold text-ink-muted uppercase tracking-wider">
                    Status
                  </th>
                  <th className="py-3 px-5 text-xs font-semibold text-ink-muted uppercase tracking-wider text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {cases.map((c) => (
                  <tr key={c.id} className="hover:bg-surface-low transition-colors">
                    <td className="py-3.5 px-5 font-semibold text-sm text-ink whitespace-nowrap">
                      {c.title}
                    </td>
                    <td className="py-3.5 px-5 text-xs text-ink-muted whitespace-nowrap">
                      {new Date(c.updatedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-5 text-sm text-ink whitespace-nowrap">
                      {c.fields.bank.value ?? 'Pending'} ({c.fields.upiApp.value ?? 'N/A'})
                    </td>
                    <td className="py-3.5 px-5 font-semibold text-sm text-ink whitespace-nowrap">
                      {c.fields.amount.value !== null
                        ? `INR ${formatINR(c.fields.amount.value)}`
                        : 'Pending'}
                    </td>
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold border border-border ${
                          c.status === 'confirmed'
                            ? 'bg-alert-fixed text-alert'
                            : 'bg-marigold-fixed text-marigold-ink'
                        }`}
                      >
                        {c.status === 'confirmed' ? 'Confirmed' : 'Draft'}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => onOpenExistingCase(c)}
                        className="min-h-[44px] px-3.5 bg-ink text-surface rounded-lg text-xs font-semibold"
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCase(c.id)}
                        aria-label={`Delete ${c.title}`}
                        className="min-h-[44px] px-3 bg-surface text-alert border border-alert rounded-lg text-xs font-semibold"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Call Check History */}
      <section
        aria-label="Call Check History"
        className="bg-surface border border-border rounded-xl p-5 space-y-3"
      >
        <h2 className="text-lg font-semibold text-ink">Recent Suspicious Call Checks</h2>
        {callChecks.length === 0 ? (
          <p className="text-sm text-ink-muted">
            No call checks recorded yet. Use Check a Suspicious Call to analyze a call or run the Sample Digital Arrest Call.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {callChecks.map((chk) => (
              <li key={chk.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between font-semibold text-xs uppercase text-ink">
                  <span>Risk: {chk.risk}</span>
                  <span className="text-ink-muted">{chk.signCount} warning signs</span>
                </div>
                <p className="text-sm text-ink-muted mt-1">{chk.transcript}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
