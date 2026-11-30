import { describe, it, expect } from 'vitest';
import { parseAmount, extractAmountFromSentence } from '../../src/engine/numbers';

describe('T-NUM: Multilingual Indian Number Engine', () => {
  it('parses Hinglish and Hindi-English amounts', () => {
    expect(parseAmount('chalis hazaar')).toBe(40000);
    expect(parseAmount('40 hazar')).toBe(40000);
    expect(parseAmount('paanch lakh')).toBe(500000);
    expect(parseAmount('ek lakh pachas hazaar')).toBe(150000);
  });

  it('parses currency symbols and English words', () => {
    expect(parseAmount('₹40,000')).toBe(40000);
    expect(parseAmount('four thousand')).toBe(4000);
  });

  it('parses Tamil, Bengali, Telugu, and Kannada amounts', () => {
    expect(parseAmount('நாற்பதாயிரம்')).toBe(40000);
    expect(parseAmount('চল্লিশ হাজার')).toBe(40000);
    expect(parseAmount('నలభై వేలు')).toBe(40000);
    expect(parseAmount('ನಲವತ್ತು ಸಾವಿರ')).toBe(40000);
  });

  it('handles voice correction "40,000 not 4,000"', () => {
    expect(parseAmount('40,000 not 4,000')).toBe(40000);
    expect(extractAmountFromSentence('the amount was 40,000, not 4,000')).toBe(40000);
  });
});

