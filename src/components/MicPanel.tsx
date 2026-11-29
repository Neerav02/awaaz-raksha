import { useState } from 'react';
import type { TranslationBundle } from '../engine/i18n';
import { SAMPLE_COMPLAINTS } from '../data/samples';
import { AlertIcon, MicIcon, StopIcon } from './Icons';

export type MicState = 'idle' | 'listening' | 'processing' | 'speaking' | 'error';

interface MicPanelProps {
  micState: MicState;
  statusMessage: string | null;
  transcript: string;
  otpWarning: boolean;
  recognitionSupported: boolean;
  isChromeLike: boolean;
  t: TranslationBundle;
  onToggleMic: () => void;
  onSubmitText: (text: string) => void;
  onSelectSample: (sampleTranscript: string) => void;
}

export function MicPanel({
  micState,
  statusMessage,
  transcript,
  otpWarning,
  recognitionSupported,
  isChromeLike,
  t,
  onToggleMic,
  onSubmitText,
  onSelectSample,
}: MicPanelProps) {
  const [textInput, setTextInput] = useState('');
  const isListening = micState === 'listening';

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    onSubmitText(textInput.trim());
    setTextInput('');
  };

  return (
    <section
      aria-label="Voice and Text Input"
      className="bg-surface border border-border rounded-xl p-6 space-y-5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-surface-low border border-border rounded-full">
          <span
            className={`w-2 h-2 rounded-full ${isListening ? 'bg-alert' : 'bg-marigold'}`}
            aria-hidden="true"
          />
          <span role="status" aria-live="polite" className="text-xs font-semibold text-ink">
            {t.micStates[micState]}
          </span>
        </div>
        <span className="text-xs text-ink-muted">Multilingual Voice</span>
      </div>

      {!isChromeLike && (
        <div className="bg-surface-low border border-border rounded-lg px-3.5 py-2.5 text-xs font-medium text-ink">
          {t.bestInChrome}
        </div>
      )}

      {!recognitionSupported && (
        <div
          role="status"
          className="bg-alert-fixed border border-alert rounded-lg px-3.5 py-2.5 text-sm font-medium text-ink flex items-start gap-2"
        >
          <AlertIcon width={18} height={18} className="text-alert shrink-0 mt-0.5" />
          <span>
            Voice input is unavailable in this browser. Type your details or use a sample below.
          </span>
        </div>
      )}

      <div className="flex flex-col items-center justify-center py-3 gap-3">
        <button
          type="button"
          onClick={onToggleMic}
          aria-label={isListening ? t.tapToStop : t.tapToSpeak}
          aria-pressed={isListening}
          className="w-24 h-24 rounded-full bg-marigold text-marigold-ink flex flex-col items-center justify-center font-semibold text-xs border border-ink"
        >
          {isListening ? <StopIcon width={32} height={32} /> : <MicIcon width={32} height={32} />}
        </button>
        <p className="text-sm font-semibold text-ink text-center">
          {isListening ? t.tapToStop : `${t.tapToSpeak} — Describe what happened`}
        </p>
        <p className="text-xs text-ink-muted text-center max-w-xs">{t.micPermissionNote}</p>
      </div>

      {statusMessage && (
        <div
          role="alert"
          className="w-full bg-surface-low border border-border rounded-lg px-3.5 py-2.5 text-sm font-medium text-ink"
        >
          {statusMessage}
        </div>
      )}

      {otpWarning && (
        <div
          role="alert"
          className="w-full bg-alert-fixed border border-alert rounded-lg px-3.5 py-2.5 text-sm font-semibold text-alert flex items-start gap-2"
        >
          <AlertIcon width={18} height={18} className="text-alert shrink-0 mt-0.5" />
          <span>{t.otpWarning}</span>
        </div>
      )}

      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1.5">
          Live Voice Transcript
        </div>
        <div
          aria-live="polite"
          className="min-h-[96px] p-3.5 bg-surface-low border border-border rounded-lg text-sm text-ink whitespace-pre-wrap leading-relaxed"
        >
          {transcript || 'Your spoken or typed words will appear here...'}
        </div>
      </div>

      <form onSubmit={handleTextSubmit} className="space-y-2.5">
        <label htmlFor="manual-fraud-input" className="block text-sm font-semibold text-ink">
          Or type / paste what happened
        </label>
        <textarea
          id="manual-fraud-input"
          rows={3}
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder={t.typeFallbackPlaceholder}
          className="w-full p-3 bg-surface text-ink border border-border rounded-lg text-sm"
        />
        <button
          type="submit"
          className="min-h-[56px] px-5 py-2 bg-ink text-surface font-semibold text-sm rounded-lg"
        >
          {t.submitText}
        </button>
      </form>

      <div className="pt-3 border-t border-border">
        <div className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2">
          Try a Sample Complaint (labelled Sample)
        </div>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_COMPLAINTS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onSelectSample(sample.transcript)}
              className="min-h-[56px] px-3 py-2 bg-surface-low text-ink text-xs font-semibold border border-border rounded-lg text-left hover:bg-cream-dark"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
