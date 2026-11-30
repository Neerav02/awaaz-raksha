import { describe, it, expect } from 'vitest';
import { createEmptyReport, extractFraudFields, getMissingFieldKeys } from '../../src/engine/extract';
import { getBundle, type LangCode } from '../../src/engine/i18n';

describe('T-QA: Question Flow Rules', () => {
  it('asks at most 8 questions and 1 per missing field', () => {
    const empty = createEmptyReport();
    const missing = getMissingFieldKeys(empty);
    expect(missing).toHaveLength(8);
    expect(new Set(missing).size).toBe(8);
  });

  it('reduces missing questions as fields are extracted', () => {
    const partial = extractFraudFields('I lost 40,000 from SBI via PhonePe');
    const missing = getMissingFieldKeys(partial);
    expect(missing).not.toContain('amount');
    expect(missing).not.toContain('bank');
    expect(missing).not.toContain('upiApp');
    expect(missing.length).toBeLessThan(8);
  });

  it('keeps every spoken question <= 2 sentences and each sentence <= 15 words', () => {
    const langs: LangCode[] = ['en', 'hi', 'ta', 'bn', 'te', 'kn'];
    for (const lang of langs) {
      const bundle = getBundle(lang);
      for (const q of Object.values(bundle.questions)) {
        const sentences = q.split(/[.?!।]+/).map((s) => s.trim()).filter(Boolean);
        expect(sentences.length).toBeLessThanOrEqual(2);
        for (const s of sentences) {
          const words = s.split(/\s+/).filter(Boolean);
          expect(words.length).toBeLessThanOrEqual(15);
        }
      }
    }
  });
});

