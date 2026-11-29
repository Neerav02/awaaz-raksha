import { normalizeDigits } from '../engine/numbers';

export interface MaskResult {
  maskedText: string;
  otpDetected: boolean;
}

/**
 * FR10 / T-SAFE:
 * The app never asks for OTP or PIN.
 * If the user speaks an OTP, PIN, or CVV, mask the digits in the transcript
 * and return otpDetected = true so a clear warning banner is shown.
 */
export function maskSensitiveCodes(input: string): MaskResult {
  if (!input) return { maskedText: '', otpDetected: false };

  let otpDetected = false;
  let masked = normalizeDigits(input);

  // Match "OTP is 482913", "my pin 1234", "upi pin is 456789", "cvv 321"
  masked = masked.replace(
    /\b(otp|upi\s*pin|pin|cvv|password)\b(\s*(?:is|was|hai|:)?\s*)(\d{3,8})\b/gi,
    (_m, label, sep, digits) => {
      otpDetected = true;
      return `${label}${sep}${'*'.repeat(digits.length)}`;
    }
  );

  // Also catch reverse order: "482913 is my OTP"
  masked = masked.replace(
    /\b(\d{4,8})\b(\s+(?:is|was|hai)\s+(?:my\s+)?(?:otp|upi\s*pin|pin))\b/gi,
    (_m, digits, rest) => {
      otpDetected = true;
      return `${'*'.repeat(digits.length)}${rest}`;
    }
  );

  return { maskedText: masked, otpDetected };
}
