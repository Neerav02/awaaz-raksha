import { useState } from 'react';
import type { ContactMethod, FieldKey, FraudReportFields } from '../engine/extract';
import type { TranslationBundle } from '../engine/i18n';
import { formatINR } from '../engine/numbers';
import { CheckIcon } from './Icons';

interface SummaryCardProps {
  fields: FraudReportFields;
  t: TranslationBundle;
  onUpdateField: (key: FieldKey, rawValue: string) => void;
}

const FIELD_ORDER: FieldKey[] = [
  'amount',
  'date',
  'time',
  'bank',
  'transactionId',
  'upiApp',
  'scammerPhone',
  'contactMethod',
];

export function SummaryCard({ fields, t, onUpdateField }: SummaryCardProps) {
  const [editingKey, setEditingKey] = useState<FieldKey | null>(null);
  const [draft, setDraft] = useState('');

  const startEdit = (key: FieldKey) => {
    const current = fields[key].value;
    setDraft(current !== null ? String(current) : '');
    setEditingKey(key);
  };

  const saveEdit = (key: FieldKey) => {
    onUpdateField(key, draft);
    setEditingKey(null);
  };

  return (
    <section
      aria-label="Fraud Report Summary"
      className="bg-surface border border-border rounded-xl overflow-hidden"
    >
      <div className="px-6 py-4 bg-surface-low border-b border-border flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-ink">Incident Ledger</h2>
          <p className="text-xs text-ink-muted">Structured 8-field record for 1930 escalation</p>
        </div>
        <span className="text-xs font-semibold text-ink-muted">8 Fields</span>
      </div>

      <div className="divide-y divide-border">
        {FIELD_ORDER.map((key, idx) => {
          const field = fields[key];
          const needsCheck = field.status === 'needs_check';
          const isConfirmed = field.status === 'confirmed';
          const isEditing = editingKey === key;

          let displayValue = t.notProvided;
          if (field.value !== null && String(field.value).trim() !== '') {
            displayValue =
              key === 'amount' && typeof field.value === 'number'
                ? `INR ${formatINR(field.value)}`
                : String(field.value);
          }

          return (
            <div
              key={key}
              className={`px-6 py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center ${
                needsCheck ? 'border-l-4 border-l-marigold' : ''
              }`}
            >
              <div className="sm:col-span-5">
                <div className="text-sm font-semibold text-ink">
                  {idx + 1}. {t.fieldLabels[key]}
                </div>
                {needsCheck && (
                  <span className="inline-block mt-1 px-2 py-0.5 text-xs font-semibold bg-marigold-fixed text-marigold-ink rounded-lg">
                    {t.needsCheck}
                  </span>
                )}
              </div>

              <div className="sm:col-span-7 flex items-center justify-between gap-2">
                {isEditing ? (
                  <div className="flex flex-wrap items-center gap-2 w-full">
                    {key === 'contactMethod' ? (
                      <select
                        value={draft}
                        onChange={(e) => setDraft(e.target.value as ContactMethod)}
                        aria-label={t.fieldLabels[key]}
                        className="min-h-[56px] px-3 py-2 bg-surface-low text-ink border border-border rounded-lg flex-1 text-sm"
                      >
                        <option value="">--</option>
                        <option value="call">call</option>
                        <option value="sms">sms</option>
                        <option value="whatsapp">whatsapp</option>
                        <option value="link">link</option>
                        <option value="other">other</option>
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        aria-label={t.fieldLabels[key]}
                        className="min-h-[56px] px-3 py-2 bg-surface-low text-ink border border-border rounded-lg flex-1 text-sm"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => saveEdit(key)}
                      className="min-h-[56px] px-4 bg-ink text-surface font-semibold rounded-lg text-sm"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-ink break-all">
                      {isConfirmed && <CheckIcon width={16} height={16} className="shrink-0" />}
                      <span
                        className={
                          field.value === null ? 'text-ink-muted font-normal' : 'text-ink'
                        }
                      >
                        {displayValue}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => startEdit(key)}
                      className="min-h-[56px] min-w-[60px] px-3 py-2 text-xs font-semibold bg-surface-low text-ink border border-border rounded-lg shrink-0 hover:bg-cream-dark"
                    >
                      {t.editField}
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
