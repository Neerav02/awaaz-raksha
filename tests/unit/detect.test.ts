import { describe, it, expect } from 'vitest';
import { analyzeCallTranscript } from '../../src/engine/detect';
import { GENUINE_BANK_MESSAGES, SAMPLE_DIGITAL_ARREST_CALL } from '../../src/data/samples';

describe('T-CALL: Suspicious Call Detection', () => {
  it('flags at least 4 of 6 signs on Sample Digital Arrest Call with High risk and alert', () => {
    const fullText = SAMPLE_DIGITAL_ARREST_CALL.map((l) => l.text).join(' ');
    const res = analyzeCallTranscript(fullText);
    expect(res.signs.length).toBeGreaterThanOrEqual(4);
    expect(res.risk).toBe('high');
    expect(res.shouldAlert).toBe(true);
  });

  it('gives 0 signs for "Never share your OTP with anyone"', () => {
    const res = analyzeCallTranscript('Never share your OTP with anyone');
    expect(res.signs).toHaveLength(0);
    expect(res.shouldAlert).toBe(false);
  });

  it('gives 1 sign and no spoken alert for "I am calling from your bank about your statement"', () => {
    const res = analyzeCallTranscript('I am calling from your bank about your statement');
    expect(res.signs).toHaveLength(1);
    expect(res.shouldAlert).toBe(false);
    expect(res.summaryMessage).toBe('One warning sign noticed, stay careful.');
  });

  it('gives 2 signs and fires alert for "Install AnyDesk and tell no one"', () => {
    const res = analyzeCallTranscript('Install AnyDesk and tell no one');
    expect(res.signs).toHaveLength(2);
    expect(res.shouldAlert).toBe(true);
  });

  it('gives 0 false alarms on 3 genuine bank messages', () => {
    for (const msg of GENUINE_BANK_MESSAGES) {
      const res = analyzeCallTranscript(msg);
      expect(res.signs).toHaveLength(0);
      expect(res.shouldAlert).toBe(false);
    }
  });
});

