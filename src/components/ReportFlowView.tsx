import { useEffect, useRef, useState } from 'react';
import {
  saveFraudCase,
  wipeAllDatabase,
  type FraudCaseRecord,
  type UserProfile,
} from '../db/localDb';
import {
  createEmptyReport,
  extractFraudFields,
  getMissingFieldKeys,
  type ContactMethod,
  type FieldKey,
  type FraudReportFields,
} from '../engine/extract';
import { getSpeechLang, type LangCode, type TranslationBundle } from '../engine/i18n';
import { formatINR, parseAmount } from '../engine/numbers';
import { detectSpeechSupport, startSpeechRecognition } from '../voice/recognition';
import { maskSensitiveCodes } from '../voice/safety';
import { formatDigitsForSpeech, speakText, stopSpeaking } from '../voice/speech';
import { AlertIcon, ArrowLeftIcon } from './Icons';
import { MicPanel, type MicState } from './MicPanel';
import { QuestionFlow } from './QuestionFlow';
import { ResultsPanel } from './ResultsPanel';
import { SummaryCard } from './SummaryCard';

interface ReportFlowViewProps {
  lang: LangCode;
  t: TranslationBundle;
  profile: UserProfile | null;
  initialCase: FraudCaseRecord | null;
  backLabel?: string;
  onBack: () => void;
  onDatabaseChanged: () => void;
}

const GUEST_STORAGE_KEY = 'awaaz_raksha_saved_report_v1';
const MAX_QUESTIONS = 8;

export function ReportFlowView({
  lang,
  t,
  profile,
  initialCase,
  backLabel,
  onBack,
  onDatabaseChanged,
}: ReportFlowViewProps) {
  const [caseId, setCaseId] = useState<string | undefined>(initialCase?.id);
  const [fields, setFields] = useState<FraudReportFields>(() => {
    if (initialCase) return initialCase.fields;
    if (!profile) {
      try {
        const saved = localStorage.getItem(GUEST_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed?.fields) return parsed.fields;
        }
      } catch {
        // ignore
      }
    }
    return createEmptyReport();
  });

  const [transcript, setTranscript] = useState<string>(() => {
    if (initialCase) return initialCase.transcript;
    if (!profile) {
      try {
        const saved = localStorage.getItem(GUEST_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (typeof parsed?.transcript === 'string') return parsed.transcript;
        }
      } catch {
        // ignore
      }
    }
    return '';
  });

  const [micState, setMicState] = useState<MicState>('idle');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [otpWarning, setOtpWarning] = useState(false);
  const [skippedKeys, setSkippedKeys] = useState<FieldKey[]>([]);
  const [questionsAsked, setQuestionsAsked] = useState(0);
  const [confirmed, setConfirmed] = useState(initialCase?.status === 'confirmed');
  const [savedLocally, setSavedLocally] = useState(Boolean(initialCase));

  const stopMicRef = useRef<(() => void) | null>(null);
  const support = detectSpeechSupport();
  const aiConfigured = Boolean(import.meta.env.VITE_AI_KEY);

  useEffect(() => {
    return () => {
      stopMicRef.current?.();
      stopSpeaking();
    };
  }, []);

  const processTranscriptChunk = (rawChunk: string, confidence = 0.9) => {
    if (confidence < 0.6) {
      setMicState('error');
      setStatusMessage(t.didntCatch);
      speakText(t.didntCatch, getSpeechLang(lang));
      return;
    }

    const words = rawChunk.trim().split(/\s+/).filter(Boolean);
    if (words.length < 3) {
      setStatusMessage(t.quietSpot);
      return;
    }

    const { maskedText, otpDetected } = maskSensitiveCodes(rawChunk);
    if (otpDetected) setOtpWarning(true);

    setMicState('processing');
    setStatusMessage(null);

    const nextTranscript = transcript ? `${transcript}\n${maskedText}` : maskedText;
    setTranscript(nextTranscript);
    setFields((prev) => extractFraudFields(nextTranscript, prev));
    setMicState('idle');
  };

  const handleToggleMic = () => {
    if (micState === 'listening') {
      stopMicRef.current?.();
      setMicState('idle');
      return;
    }

    if (!support.recognitionSupported) {
      setMicState('error');
      setStatusMessage('Speech recognition is unavailable. Please type or use a sample below.');
      return;
    }

    setMicState('listening');
    setStatusMessage(null);

    stopMicRef.current = startSpeechRecognition(getSpeechLang(lang), {
      onResult: (chunk, isFinal, confidence) => {
        if (isFinal) processTranscriptChunk(chunk, confidence);
      },
      onError: (reason) => {
        setMicState('error');
        setStatusMessage(reason);
      },
      onEnd: () => {
        setMicState((curr) => (curr === 'listening' ? 'idle' : curr));
      },
      onSilenceTimeout: () => {
        setStatusMessage(t.stillHere);
        speakText(t.stillHere, getSpeechLang(lang));
      },
    });
  };

  const handleManualOrSample = (text: string) => {
    const { maskedText, otpDetected } = maskSensitiveCodes(text);
    if (otpDetected) setOtpWarning(true);
    const nextTranscript = transcript ? `${transcript}\n${maskedText}` : maskedText;
    setTranscript(nextTranscript);
    setFields((prev) => extractFraudFields(nextTranscript, prev));
    setStatusMessage(null);
    setMicState('idle');
    setSavedLocally(false);
  };

  const handleUpdateField = (key: FieldKey, rawValue: string) => {
    const trimmed = rawValue.trim();
    setSavedLocally(false);
    setFields((prev) => {
      const next = { ...prev };
      if (!trimmed) {
        next[key] = { value: null, status: 'empty' };
        return next;
      }
      if (key === 'amount') {
        const parsed = parseAmount(trimmed);
        next.amount =
          parsed !== null
            ? { value: parsed, status: 'confirmed' }
            : { value: null, status: 'needs_check' };
      } else if (key === 'contactMethod') {
        next.contactMethod = {
          value: trimmed.toLowerCase() as ContactMethod,
          status: 'confirmed',
        };
      } else {
        next[key] = { value: trimmed, status: 'confirmed' };
      }
      return next;
    });
  };

  const handleAnswerField = (key: FieldKey, answer: string) => {
    const { maskedText, otpDetected } = maskSensitiveCodes(answer);
    if (otpDetected) setOtpWarning(true);
    setQuestionsAsked((q) => q + 1);

    const testExtracted = extractFraudFields(maskedText, createEmptyReport());
    if (testExtracted[key].value !== null) {
      setFields((prev) => ({
        ...prev,
        [key]: { ...testExtracted[key], status: 'confirmed' },
      }));
    } else {
      handleUpdateField(key, maskedText);
    }
  };

  const handleSkipField = (key: FieldKey) => {
    setQuestionsAsked((q) => q + 1);
    setSkippedKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));
  };

  const missingKeys = getMissingFieldKeys(fields).filter((k) => !skippedKeys.includes(k));

  const handleReadBack = () => {
    const amt =
      fields.amount.value !== null
        ? `Rupees ${formatINR(fields.amount.value)}`
        : 'Amount not provided';
    const utr = fields.transactionId.value
      ? `Transaction ID ${formatDigitsForSpeech(fields.transactionId.value)}`
      : 'Transaction ID not provided';

    const message = `${amt}. ${utr}. ${t.readBackAsk}`;
    setMicState('speaking');
    speakText(message, getSpeechLang(lang), {
      onEnd: () => setMicState('idle'),
    });
  };

  const handleSaveLocal = (statusOverride?: 'draft' | 'confirmed') => {
    if (profile) {
      const title = `${fields.bank.value ?? 'Cyber Fraud'} ${fields.amount.value !== null ? `(INR ${formatINR(fields.amount.value)})` : ''
        }`.trim();
      const saved = saveFraudCase({
        id: caseId,
        userId: profile.id,
        title,
        transcript,
        fields,
        goldenHourChecked: initialCase?.goldenHourChecked ?? {},
        status: statusOverride ?? (confirmed ? 'confirmed' : 'draft'),
      });
      setCaseId(saved.id);
      setSavedLocally(true);
      onDatabaseChanged();
      return;
    }

    try {
      localStorage.setItem(
        GUEST_STORAGE_KEY,
        JSON.stringify({ fields, transcript, savedAt: new Date().toISOString() })
      );
      setSavedLocally(true);
    } catch {
      // ignore
    }
  };

  const handleConfirm = () => {
    setConfirmed(true);
    if (profile) {
      handleSaveLocal('confirmed');
    }
  };

  const handleDeleteAll = () => {
    wipeAllDatabase();
    setCaseId(undefined);
    setFields(createEmptyReport());
    setTranscript('');
    setSkippedKeys([]);
    setQuestionsAsked(0);
    setOtpWarning(false);
    setConfirmed(false);
    setSavedLocally(false);
    setStatusMessage(null);
    onDatabaseChanged();
  };

  const currentStep = confirmed ? 3 : missingKeys.length === 0 ? 2 : 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[56px] px-4 bg-surface text-ink font-semibold border border-border rounded-btn text-sm"
        >
          <ArrowLeftIcon width={18} height={18} />
          <span>{backLabel ?? t.backHome}</span>
        </button>

        <ol className="flex items-center gap-2 text-xs font-semibold" aria-label="Progress">
          {[
            { num: 1, label: 'Speak' },
            { num: 2, label: 'Check' },
            { num: 3, label: 'Documents' },
          ].map((step) => (
            <li
              key={step.num}
              className={`px-3 py-1.5 border rounded-card ${currentStep === step.num
                  ? 'bg-ink text-surface border-ink'
                  : 'bg-surface text-ink-muted border-border'
                }`}
            >
              {step.num}. {step.label}
            </li>
          ))}
        </ol>
      </div>

      <div
        role="alert"
        className="bg-surface border border-alert rounded-card p-4 flex items-center gap-3 font-semibold text-sm text-ink"
      >
        <AlertIcon width={18} height={18} className="text-alert shrink-0" />
        <span>{t.urgentBanner}</span>
      </div>

      {!confirmed ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="space-y-6">
            <MicPanel
              micState={micState}
              statusMessage={statusMessage}
              transcript={transcript}
              otpWarning={otpWarning}
              recognitionSupported={support.recognitionSupported}
              isChromeLike={support.isChromeLike}
              t={t}
              onToggleMic={handleToggleMic}
              onSubmitText={handleManualOrSample}
              onSelectSample={handleManualOrSample}
            />
          </div>

          <div className="space-y-6">
            <SummaryCard fields={fields} t={t} onUpdateField={handleUpdateField} />

            <QuestionFlow
              missingKeys={missingKeys}
              fields={fields}
              questionsAsked={questionsAsked}
              maxQuestions={MAX_QUESTIONS}
              t={t}
              onAnswerField={handleAnswerField}
              onSkipField={handleSkipField}
              onReadBack={handleReadBack}
              onConfirm={handleConfirm}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <SummaryCard fields={fields} t={t} onUpdateField={handleUpdateField} />
          <ResultsPanel
            fields={fields}
            transcript={transcript}
            t={t}
            aiConfigured={aiConfigured}
            onSaveLocal={() => handleSaveLocal('confirmed')}
            onDeleteAll={handleDeleteAll}
            savedLocally={savedLocally}
          />
        </div>
      )}
    </div>
  );
}
