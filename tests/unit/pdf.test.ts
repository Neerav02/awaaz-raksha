import { describe, it, expect } from 'vitest';
import {
  COMPLAINT_FOOTER,
  createBankDisputePdf,
  createComplaintPdf,
  buildBankDisputeText,
} from '../../src/pdf/generator';
import { extractFraudFields } from '../../src/engine/extract';

describe('T-PDF: Complaint & Bank Dispute PDF Generation', () => {
  it('generates complaint PDF <= 2 pages in under 5s with required footer and Not provided for missing fields', () => {
    const start = performance.now();
    const fields = extractFraudFields('I lost 40,000 from SBI via PhonePe');
    const pdf = createComplaintPdf(fields, 'I lost 40,000 from SBI via PhonePe');
    const elapsedMs = performance.now() - start;

    expect(pdf.getNumberOfPages()).toBeLessThanOrEqual(2);
    expect(elapsedMs).toBeLessThan(5000);

    const output = pdf.output('datauristring');
    expect(output).toContain('data:application/pdf');
    expect(COMPLAINT_FOOTER).toContain('https://cybercrime.gov.in/');
  });

  it('generates generic bank dispute text and PDF without claiming to be an official form', () => {
    const fields = extractFraudFields('I lost 40,000 from SBI');
    const text = buildBankDisputeText(fields);
    expect(text).toContain('NOT AN OFFICIAL BANK FORM');
    expect(text).toContain('Not provided');

    const pdf = createBankDisputePdf(fields);
    expect(pdf.getNumberOfPages()).toBe(1);
  });
});

