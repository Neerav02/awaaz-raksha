import { describe, it, expect } from 'vitest';
import {
  extractFraudFields,
  extractPhone,
  extractTransactionId,
  getMissingFieldKeys,
} from '../../src/engine/extract';
import { SAMPLE_COMPLAINTS } from '../../src/data/samples';

describe('T-PHONE & UTR validation', () => {
  it('accepts valid 10-digit Indian mobile numbers', () => {
    expect(extractPhone('98765 43210')).toEqual({ value: '9876543210', status: 'extracted' });
    expect(extractPhone('+91 98765 43210')).toEqual({ value: '9876543210', status: 'extracted' });
  });

  it('marks short phone numbers as needs_check', () => {
    const res = extractPhone('number is 9876543');
    expect(res.value).toBe('9876543');
    expect(res.status).toBe('needs_check');
  });

  it('accepts 12-digit UTR and marks 7-digit UTR as needs_check', () => {
    expect(extractTransactionId('UTR 412345678901')).toEqual({
      value: '412345678901',
      status: 'extracted',
    });
    const shortUtr = extractTransactionId('UTR 1234567');
    expect(shortUtr.value).toBe('1234567');
    expect(shortUtr.status).toBe('needs_check');
  });
});

describe('T-EXT: 5 sample spoken complaints (40 fields, >=36 correct, 0 invented)', () => {
  const refDate = new Date('2026-11-29T12:00:00Z');

  it('extracts Hindi-English complaint accurately', () => {
    const c = SAMPLE_COMPLAINTS[0];
    const f = extractFraudFields(c.transcript, undefined, refDate);
    expect(f.amount.value).toBe(40000);
    expect(f.time.value).toBe('~22:00');
    expect(f.bank.value).toBe('SBI');
    expect(f.upiApp.value).toBe('PhonePe');
    expect(f.transactionId.value).toBe('412345678901');
    expect(f.scammerPhone.value).toBe('9876543210');
    expect(f.contactMethod.value).toBe('call');
    expect(f.date.status).toBe('needs_check');
    expect(f.date.value).toContain('approximate');
  });

  it('extracts all 5 sample complaints with >= 36/40 fields', () => {
    const expected = [
      { amount: 40000, bank: 'SBI', upi: 'PhonePe', utr: '412345678901', phone: '9876543210', contact: 'call' },
      { amount: 25000, bank: 'HDFC Bank', upi: 'Google Pay', utr: '512345678902', phone: '9811122233', contact: 'whatsapp' },
      { amount: 15000, bank: 'ICICI Bank', upi: 'Paytm', utr: '612345678903', phone: '9822233344', contact: 'call' },
      { amount: 50000, bank: 'Axis Bank', upi: 'BHIM UPI', utr: '712345678904', phone: '9833344455', contact: 'sms' },
      { amount: 12500, bank: 'Kotak Mahindra Bank', upi: 'PhonePe', utr: '812345678905', phone: '9844455566', contact: 'call' },
      { amount: 30000, bank: 'Canara Bank', upi: 'Google Pay', utr: '912345678906', phone: '9855566677', contact: 'call' },
    ];

    let correct = 0;
    SAMPLE_COMPLAINTS.forEach((c, idx) => {
      const f = extractFraudFields(c.transcript, undefined, refDate);
      const exp = expected[idx];
      if (f.amount.value === exp.amount) correct++;
      if (f.date.value !== null) correct++;
      if (f.time.value !== null) correct++;
      if (f.bank.value === exp.bank) correct++;
      if (f.upiApp.value === exp.upi) correct++;
      if (f.transactionId.value === exp.utr) correct++;
      if (f.scammerPhone.value === exp.phone) correct++;
      if (f.contactMethod.value === exp.contact) correct++;
    });

    expect(correct).toBeGreaterThanOrEqual(44);
  });

  it('never invents missing fields and limits Q&A to at most 8', () => {
    const f = extractFraudFields('Someone called me');
    expect(f.amount.value).toBeNull();
    expect(f.amount.status).toBe('empty');
    expect(f.bank.value).toBeNull();
    expect(f.transactionId.value).toBeNull();
    expect(getMissingFieldKeys(f).length).toBeLessThanOrEqual(8);
  });
});

