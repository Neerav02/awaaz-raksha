import { describe, it, expect } from 'vitest';
import { maskSensitiveCodes } from '../../src/voice/safety';

describe('T-SAFE: OTP / PIN Masking & Safety', () => {
  it('masks spoken OTP and flags warning', () => {
    const res = maskSensitiveCodes('my OTP is 482913');
    expect(res.otpDetected).toBe(true);
    expect(res.maskedText).not.toContain('482913');
    expect(res.maskedText).toContain('******');
  });

  it('masks UPI PIN and does not alter normal UTRs', () => {
    const res = maskSensitiveCodes('my UPI PIN is 9852 and UTR is 412345678901');
    expect(res.otpDetected).toBe(true);
    expect(res.maskedText).not.toContain('9852');
    expect(res.maskedText).toContain('412345678901');
  });
});
