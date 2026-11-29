import { useState } from 'react';
import type { FieldKey, FraudReportFields } from '../engine/extract';
import type { TranslationBundle } from '../engine/i18n';
import { formatINR } from '../engine/numbers';
import { VolumeIcon } from './Icons';

interface QuestionFlowProps {
  missingKeys: FieldKey[];
  fields: FraudReportFields;
  questionsAsked: number;
  maxQuestions: number;
  t: TranslationBundle;
  onAnswerField: (key: FieldKey, answer: string) => void;
  onSkipField: (key: FieldKey) => void;
  onReadBack: () => void;
  onConfirm: () => void;
}

export function QuestionFlow({
  missingKeys,
  fields,
  questionsAsked,
  maxQuestions,
  t,
  onAnswerField,
  onSkipField,
  onReadBack,
  onConfirm,
}: QuestionFlowProps) {
  const [answerText, setAnswerText] = useState('');
  const currentKey = missingKeys[0] ?? null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentKey) return;
    const trimmed = answerText.trim();
    if (!trimmed) return;
    if (/^(skip|i don't know|don't know|pata nahi|nahi pata)$/i.test(trimmed)) {
      onSkipField(currentKey);
    } else {
      onAnswerField(currentKey, trimmed);
    }
    setAnswerText('');
  };

  const amountSummary =
    fields.amount.value !== null ? `INR ${formatINR(fields.amount.value)}` : t.notProvided;
  const utrSummary = fields.transactionId.value || t.notProvided;

  return (
    <section
      aria-label="Follow-up Questions and Confirmation"
      className="bg-surface border border-border rounded-card p-5 space-y-4 shadow-hard-sm"
    >
      {currentKey && questionsAsked < maxQuestions ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-1 bg-marigold text-ink text-xs font-semibold rounded-card">
              Question {questionsAsked + 1} of{' '}
              {Math.min(maxQuestions, questionsAsked + missingKeys.length)}
            </span>
          </div>

          <p className="text-lg font-bold text-ink">{t.questions[currentKey]}</p>

          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="text"
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              aria-label={t.questions[currentKey]}
              placeholder="Type or speak your answer..."
              className="w-full min-h-[56px] px-3.5 py-2 bg-cream text-ink border border-border rounded-btn text-sm"
            />
            <div className="flex flex-wrap gap-2.5">
              <button
                type="submit"
                className="min-h-[56px] px-5 bg-ink text-surface font-semibold rounded-btn text-sm"
              >
                Save Answer
              </button>
              <button
                type="button"
                onClick={() => {
                  setAnswerText('');
                  onSkipField(currentKey);
                }}
                className="min-h-[56px] px-5 bg-cream text-ink font-semibold border border-border rounded-btn text-sm"
              >
                {t.skipQuestion} / {t.dontKnow}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-ink">Read-back &amp; Confirm</h3>
          <div className="bg-cream border border-border rounded-btn p-4 space-y-1.5 text-sm">
            <div>
              <strong>{t.fieldLabels.amount}:</strong> {amountSummary}
            </div>
            <div>
              <strong>{t.fieldLabels.transactionId}:</strong> {utrSummary}
            </div>
            <div className="font-semibold pt-1">{t.readBackAsk}</div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onReadBack}
              className="inline-flex items-center gap-2 min-h-[56px] px-4 bg-cream text-ink font-semibold border border-border rounded-btn text-sm"
            >
              <VolumeIcon width={18} height={18} />
              <span>Read Back Aloud</span>
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="min-h-[56px] px-6 bg-ink text-surface font-semibold rounded-btn text-sm"
            >
              {t.confirmDetails}
            </button>
          </div>
        </div>
      )}

      {currentKey && questionsAsked < maxQuestions && (
        <div className="pt-3 border-t border-border flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onReadBack}
            className="inline-flex items-center gap-2 min-h-[56px] px-4 bg-cream text-ink font-semibold border border-border rounded-btn text-sm"
          >
            <VolumeIcon width={18} height={18} />
            <span>Read Back Aloud</span>
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[56px] px-5 bg-ink text-surface font-semibold rounded-btn text-sm"
          >
            {t.confirmDetails}
          </button>
        </div>
      )}
    </section>
  );
}
