import { useEffect, useState } from 'react';
import type { FraudReportFields } from '../engine/extract';
import type { TranslationBundle } from '../engine/i18n';
import { formatINR } from '../engine/numbers';
import {
  buildBankDisputeText,
  createBankDisputePdf,
  createComplaintPdf,
} from '../pdf/generator';
import {
  CheckIcon,
  ClockIcon,
  CopyIcon,
  DownloadIcon,
  ShareIcon,
  TrashIcon,
} from './Icons';

interface ResultsPanelProps {
  fields: FraudReportFields;
  transcript: string;
  t: TranslationBundle;
  aiConfigured: boolean;
  onSaveLocal: () => void;
  onDeleteAll: () => void;
  savedLocally: boolean;
}

const GOLDEN_HOUR_ITEMS = [
  { id: 'call-1930', label: 'Call 1930 (National Cybercrime Helpline)' },
  { id: 'call-bank', label: "Call your bank's official number on the back of your card" },
  { id: 'block-card', label: 'Block compromised card, UPI ID, or netbanking' },
  { id: 'note-utr', label: 'Keep your Transaction ID / UTR and screenshots ready' },
  { id: 'file-portal', label: 'File the complaint on https://cybercrime.gov.in/' },
];

export function ResultsPanel({
  fields,
  transcript,
  t,
  aiConfigured,
  onSaveLocal,
  onDeleteAll,
  savedLocally,
}: ResultsPanelProps) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsElapsed((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const mins = String(Math.floor(secondsElapsed / 60)).padStart(2, '0');
  const secs = String(secondsElapsed % 60).padStart(2, '0');

  const handleDownloadComplaint = () => {
    const doc = createComplaintPdf(fields, transcript);
    doc.save('awaaz-raksha-complaint.pdf');
  };

  const handleDownloadBankDispute = () => {
    const doc = createBankDisputePdf(fields);
    doc.save('awaaz-raksha-bank-dispute.pdf');
  };

  const bankDisputeText = buildBankDisputeText(fields);

  const handleCopyDispute = async () => {
    try {
      await navigator.clipboard.writeText(bankDisputeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  const amountText =
    fields.amount.value !== null ? `INR ${formatINR(fields.amount.value)}` : 'an amount';
  const familyMessage = encodeURIComponent(
    `Urgent: I think I faced a cyber fraud involving ${amountText} (${fields.bank.value ?? 'bank'}). I am calling 1930 and my bank now. Please help me check my account.`
  );

  return (
    <section aria-label={t.resultsTitle} className="space-y-6">
      <div className="bg-surface border border-border rounded-card p-5 space-y-4 shadow-hard-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-ink">{t.resultsTitle}</h2>
          <span className="text-xs font-semibold px-2.5 py-1 bg-cream-dark border border-border rounded-card text-ink-muted">
            {aiConfigured ? 'Optional AI key detected' : 'AI key not set, using local extraction'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleDownloadComplaint}
            className="inline-flex items-center justify-center gap-2 min-h-[56px] px-4 py-3 bg-ink text-surface font-semibold rounded-btn text-sm"
          >
            <DownloadIcon width={18} height={18} />
            <span>{t.downloadComplaintPdf}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadBankDispute}
            className="inline-flex items-center justify-center gap-2 min-h-[56px] px-4 py-3 bg-cream text-ink font-semibold border border-border rounded-btn text-sm"
          >
            <DownloadIcon width={18} height={18} />
            <span>{t.downloadBankDisputePdf}</span>
          </button>
        </div>

        <div className="pt-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-ink-muted">
              Generic Bank Dispute Request (not an official bank form)
            </span>
            <button
              type="button"
              onClick={handleCopyDispute}
              className="inline-flex items-center gap-2 min-h-[56px] px-4 bg-cream text-ink font-semibold border border-border rounded-btn text-xs"
            >
              <CopyIcon width={16} height={16} />
              <span>{copied ? t.copied : t.copyBankDispute}</span>
            </button>
          </div>
          <pre className="p-3 bg-cream border border-border rounded-btn text-xs overflow-x-auto whitespace-pre-wrap font-sans text-ink">
            {bankDisputeText}
          </pre>
        </div>
      </div>

      <div className="bg-surface border border-border rounded-card p-5 space-y-4 shadow-hard-sm">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-ink">{t.goldenHourTitle}</h3>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-marigold text-ink font-semibold text-sm rounded-card">
            <ClockIcon width={16} height={16} />
            <span>
              {mins}:{secs}
            </span>
          </div>
        </div>

        <ul className="space-y-2">
          {GOLDEN_HOUR_ITEMS.map((item) => {
            const isDone = Boolean(checked[item.id]);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isDone}
                  onClick={() =>
                    setChecked((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                  }
                  className={`w-full min-h-[56px] px-4 py-3 border border-border rounded-btn flex items-center gap-3 text-left text-sm font-semibold ${
                    isDone ? 'bg-cream-dark line-through text-ink-muted' : 'bg-cream text-ink'
                  }`}
                >
                  <span className="w-5 h-5 border border-ink rounded-card flex items-center justify-center shrink-0 bg-surface">
                    {isDone && <CheckIcon width={14} height={14} />}
                  </span>
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="bg-surface border border-border rounded-card p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2.5">
          <a
            href={`https://wa.me/?text=${familyMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 min-h-[56px] px-4 bg-marigold text-ink font-semibold rounded-btn text-sm"
          >
            <ShareIcon width={18} height={18} />
            <span>{t.tellFamily} (WhatsApp)</span>
          </a>
          <a
            href={`sms:?body=${familyMessage}`}
            className="inline-flex items-center gap-2 min-h-[56px] px-4 bg-cream text-ink font-semibold border border-border rounded-btn text-sm"
          >
            <ShareIcon width={18} height={18} />
            <span>{t.tellFamily} (SMS)</span>
          </a>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onSaveLocal}
            className="min-h-[56px] px-4 bg-cream text-ink font-semibold border border-border rounded-btn text-sm"
          >
            {savedLocally ? t.savedLocally : t.saveLocally}
          </button>
          <button
            type="button"
            onClick={onDeleteAll}
            className="inline-flex items-center gap-2 min-h-[56px] px-4 bg-surface text-alert font-semibold border border-alert rounded-btn text-sm"
          >
            <TrashIcon width={18} height={18} />
            <span>{t.deleteEverything}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
