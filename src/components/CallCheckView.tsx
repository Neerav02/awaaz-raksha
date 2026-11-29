import { useEffect, useRef, useState } from 'react';
import { saveCallCheck, type UserProfile } from '../db/localDb';
import { SAMPLE_DIGITAL_ARREST_CALL } from '../data/samples';
import { analyzeCallTranscript } from '../engine/detect';
import { getSpeechLang, type LangCode, type TranslationBundle } from '../engine/i18n';
import { detectSpeechSupport, startSpeechRecognition } from '../voice/recognition';
import { speakText, stopSpeaking } from '../voice/speech';
import { AlertIcon, ArrowLeftIcon, MicIcon, StopIcon, VolumeIcon } from './Icons';

interface CallCheckViewProps {
  lang: LangCode;
  t: TranslationBundle;
  profile: UserProfile | null;
  backLabel?: string;
  onBack: () => void;
  onDatabaseChanged: () => void;
}

export function CallCheckView({
  lang,
  t,
  profile,
  backLabel,
  onBack,
  onDatabaseChanged,
}: CallCheckViewProps) {
  const [transcript, setTranscript] = useState('');
  const [manualText, setManualText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isPlayingSample, setIsPlayingSample] = useState(false);
  const [alertSpoken, setAlertSpoken] = useState(false);
  const [savedCheck, setSavedCheck] = useState(false);
  const stopMicRef = useRef<(() => void) | null>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const support = detectSpeechSupport();
  const analysis = analyzeCallTranscript(transcript);

  useEffect(() => {
    if (analysis.shouldAlert && !alertSpoken) {
      setAlertSpoken(true);
      speakText(t.suspiciousSpokenAlert, getSpeechLang(lang));
    }
  }, [analysis.shouldAlert, alertSpoken, lang, t.suspiciousSpokenAlert]);

  useEffect(() => {
    return () => {
      stopMicRef.current?.();
      timersRef.current.forEach(clearTimeout);
      stopSpeaking();
    };
  }, []);

  const toggleMic = () => {
    if (isListening) {
      stopMicRef.current?.();
      setIsListening(false);
      return;
    }
    setIsListening(true);
    stopMicRef.current = startSpeechRecognition(
      getSpeechLang(lang),
      {
        onResult: (chunk, isFinal) => {
          if (isFinal) {
            setSavedCheck(false);
            setTranscript((prev) => (prev ? `${prev}\n${chunk}` : chunk));
          }
        },
        onError: () => setIsListening(false),
        onEnd: () => setIsListening(false),
      },
      { continuous: true }
    );
  };

  const stopSample = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    stopSpeaking();
    setIsPlayingSample(false);
  };

  const playSampleCall = () => {
    stopSample();
    setTranscript('');
    setAlertSpoken(false);
    setSavedCheck(false);
    setIsPlayingSample(true);

    SAMPLE_DIGITAL_ARREST_CALL.forEach((line, idx) => {
      const timer = setTimeout(() => {
        setTranscript((prev) => (prev ? `${prev}\n${line.text}` : line.text));
        speakText(line.text, 'en-IN');
        if (idx === SAMPLE_DIGITAL_ARREST_CALL.length - 1) {
          setTimeout(() => setIsPlayingSample(false), 4000);
        }
      }, line.delayMs);
      timersRef.current.push(timer);
    });
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualText.trim()) return;
    setSavedCheck(false);
    setTranscript((prev) => (prev ? `${prev}\n${manualText.trim()}` : manualText.trim()));
    setManualText('');
  };

  const handleSaveToDb = () => {
    if (!profile || !transcript.trim()) return;
    saveCallCheck({
      userId: profile.id,
      transcript: transcript.trim(),
      risk: analysis.risk,
      signCount: analysis.signs.length,
    });
    setSavedCheck(true);
    onDatabaseChanged();
  };

  const activeBlocks =
    analysis.signs.length === 0
      ? 0
      : analysis.risk === 'high'
        ? 3
        : analysis.risk === 'medium'
          ? 2
          : 1;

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

        {profile && transcript.trim() && (
          <button
            type="button"
            onClick={handleSaveToDb}
            className="min-h-[56px] px-4 bg-ink text-surface font-semibold rounded-btn text-sm"
          >
            {savedCheck ? 'Saved to Dashboard' : 'Save Check to Dashboard'}
          </button>
        )}
      </div>

      <div className="bg-surface border border-border rounded-card p-5">
        <h1 className="text-2xl font-bold text-ink mb-1">{t.checkCallTitle}</h1>
        <p className="text-sm font-medium text-ink-muted">{t.callCheckHonestNote}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-surface border border-border rounded-card p-5 space-y-5 shadow-hard-sm">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={toggleMic}
              disabled={!support.recognitionSupported}
              className="w-[104px] h-[104px] rounded-full bg-marigold text-ink border border-ink flex flex-col items-center justify-center font-semibold text-xs disabled:opacity-50"
            >
              {isListening ? <StopIcon width={32} height={32} /> : <MicIcon width={32} height={32} />}
              <span className="mt-1">{isListening ? t.tapToStop : 'Listen'}</span>
            </button>

            <div className="space-y-2">
              <button
                type="button"
                onClick={isPlayingSample ? stopSample : playSampleCall}
                className="inline-flex items-center gap-2 min-h-[56px] px-4 bg-ink text-surface font-semibold rounded-btn text-sm"
              >
                <VolumeIcon width={18} height={18} />
                <span>{isPlayingSample ? t.stopSampleCall : t.playSampleCall}</span>
              </button>
              <p className="text-xs text-ink-muted">
                Labelled Sample: 35-second scripted fake CBI call (text + voice).
              </p>
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1.5">
              Heard / Scripted Call Lines
            </div>
            <div
              aria-live="polite"
              className="min-h-[120px] p-3 bg-cream border border-border rounded-btn text-sm whitespace-pre-wrap"
            >
              {transcript || 'Put the call on speakerphone and tap Listen, or play the Sample call.'}
            </div>
          </div>

          <form onSubmit={handleManualAdd} className="space-y-2">
            <label htmlFor="call-check-input" className="block text-sm font-semibold text-ink">
              Or paste what the caller said
            </label>
            <div className="flex gap-2">
              <input
                id="call-check-input"
                type="text"
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                placeholder="e.g., Install AnyDesk and tell no one"
                className="flex-1 min-h-[56px] px-3.5 bg-cream text-ink border border-border rounded-btn text-sm"
              />
              <button
                type="submit"
                className="min-h-[56px] px-4 bg-ink text-surface font-semibold rounded-btn text-sm"
              >
                Check
              </button>
            </div>
          </form>
        </section>

        <section
          aria-label="Warning Signs and Risk Meter"
          className="bg-surface border border-border rounded-card p-5 space-y-5 shadow-hard-sm"
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-bold text-ink">Risk Meter</h2>
              <span className="text-sm font-bold text-ink">
                {analysis.signs.length === 0 ? 'No signs' : t.riskLabels[analysis.risk]}
              </span>
            </div>
            <div
              className="grid grid-cols-3 gap-2"
              role="meter"
              aria-valuenow={activeBlocks}
              aria-valuemin={0}
              aria-valuemax={3}
            >
              <div
                className={`h-4 border border-border rounded-card ${
                  activeBlocks >= 1 ? 'bg-marigold' : 'bg-cream-dark'
                }`}
              />
              <div
                className={`h-4 border border-border rounded-card ${
                  activeBlocks >= 2 ? 'bg-marigold' : 'bg-cream-dark'
                }`}
              />
              <div
                className={`h-4 border border-border rounded-card ${
                  activeBlocks >= 3 ? 'bg-alert' : 'bg-cream-dark'
                }`}
              />
            </div>
          </div>

          {analysis.shouldAlert && (
            <div
              role="alert"
              className="bg-cream border border-alert rounded-btn p-4 text-ink text-sm font-semibold flex items-start gap-2.5"
            >
              <AlertIcon width={18} height={18} className="text-alert shrink-0 mt-0.5" />
              <div>{t.suspiciousSpokenAlert}</div>
            </div>
          )}

          <div>
            <h3 className="text-sm font-bold text-ink mb-2.5">{analysis.summaryMessage}</h3>
            {analysis.signs.length > 0 && (
              <ul className="space-y-2">
                {analysis.signs.map((sign) => (
                  <li
                    key={sign.category}
                    className="p-3 bg-cream border border-alert rounded-btn"
                  >
                    <div className="font-semibold text-sm text-ink flex items-center gap-2">
                      <AlertIcon width={16} height={16} className="text-alert shrink-0" />
                      <span>{sign.label}</span>
                    </div>
                    <p className="text-xs text-ink-muted mt-1">
                      Evidence: &ldquo;{sign.evidence}&rdquo;
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
