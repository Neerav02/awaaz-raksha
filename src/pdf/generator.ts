import { jsPDF } from 'jspdf';
import type { FraudReportFields } from '../engine/extract';
import { formatINR } from '../engine/numbers';

export const COMPLAINT_FOOTER =
  'Prepared with Awaaz Raksha, an independent tool. Please file on https://cybercrime.gov.in/';

function valOrNotProvided(val: string | null | undefined): string {
  return val && val.trim() ? val.trim() : 'Not provided';
}

export function buildComplaintDocumentData(
  fields: FraudReportFields,
  transcript: string,
  createdAt = new Date()
) {
  const amountText =
    fields.amount.value !== null ? `INR ${formatINR(fields.amount.value)}` : 'Not provided';

  const rows: Array<[string, string]> = [
    ['Amount Lost', amountText],
    ['Date of Incident', valOrNotProvided(fields.date.value)],
    ['Time of Incident', valOrNotProvided(fields.time.value)],
    ['Bank Name', valOrNotProvided(fields.bank.value)],
    ['Transaction ID / UTR', valOrNotProvided(fields.transactionId.value)],
    ['Payment / UPI App', valOrNotProvided(fields.upiApp.value)],
    ['Scammer Phone Number', valOrNotProvided(fields.scammerPhone.value)],
    ['Contact Method', valOrNotProvided(fields.contactMethod.value)],
  ];

  const timeline = [
    `1. Incident occurred on ${valOrNotProvided(fields.date.value)} at ${valOrNotProvided(fields.time.value)} via ${valOrNotProvided(fields.contactMethod.value)}.`,
    `2. Transaction of ${amountText} processed through ${valOrNotProvided(fields.upiApp.value)} (${valOrNotProvided(fields.bank.value)}), UTR: ${valOrNotProvided(fields.transactionId.value)}.`,
    `3. Report prepared on ${createdAt.toISOString().slice(0, 16).replace('T', ' ')} UTC.`,
  ];

  return { rows, timeline, transcript: transcript.trim() || 'Not provided' };
}

/**
 * Generates the Cybercrime Complaint PDF (FR8a, T-PDF).
 * Max 2 pages, confirmed details only, timeline, and required footer.
 */
export function createComplaintPdf(
  fields: FraudReportFields,
  transcript: string,
  createdAt = new Date()
): jsPDF {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const data = buildComplaintDocumentData(fields, transcript, createdAt);

  let y = 50;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('Cyber-Fraud Incident Summary', 45, y);

  y += 20;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    'Citizen-prepared summary for filing at https://cybercrime.gov.in/ or calling 1930.',
    45,
    y
  );

  y += 28;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Confirmed Incident Details', 45, y);
  y += 16;

  doc.setFontSize(10);
  for (const [label, value] of data.rows) {
    doc.setFont('helvetica', 'bold');
    doc.text(`${label}:`, 45, y);
    doc.setFont('helvetica', 'normal');
    doc.text(value, 210, y);
    y += 18;
  }

  y += 16;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Incident Timeline', 45, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  for (const line of data.timeline) {
    const wrapped = doc.splitTextToSize(line, 500);
    doc.text(wrapped, 45, y);
    y += wrapped.length * 14 + 6;
  }

  y += 12;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Statement Summary (Sanitized)', 45, y);
  y += 16;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const statementLines = doc.splitTextToSize(data.transcript, 500).slice(0, 14);
  doc.text(statementLines, 45, y);

  // Footer on page 1 (and guaranteed max 2 pages)
  doc.setFontSize(9);
  doc.text(COMPLAINT_FOOTER, 45, 800);

  return doc;
}

export function buildBankDisputeText(fields: FraudReportFields): string {
  const amountText =
    fields.amount.value !== null ? `INR ${formatINR(fields.amount.value)}` : 'Not provided';

  return [
    'GENERIC BANK DISPUTE REQUEST TEMPLATE (NOT AN OFFICIAL BANK FORM)',
    '',
    `To: The Branch Manager / Fraud Dispute Desk, ${valOrNotProvided(fields.bank.value)}`,
    'Subject: Urgent Unauthorized / Fraudulent Transaction Dispute Request',
    '',
    'Dear Sir/Madam,',
    '',
    'I am writing to report a suspected cyber-fraud transaction from my account and request an urgent dispute/chargeback review as per RBI guidelines.',
    '',
    `- Amount: ${amountText}`,
    `- Date & Time: ${valOrNotProvided(fields.date.value)} at ${valOrNotProvided(fields.time.value)}`,
    `- Transaction ID / UTR: ${valOrNotProvided(fields.transactionId.value)}`,
    `- Payment Channel / App: ${valOrNotProvided(fields.upiApp.value)}`,
    `- Suspected Fraudster Phone: ${valOrNotProvided(fields.scammerPhone.value)}`,
    '',
    'I have also initiated a cybercrime report via helpline 1930 / https://cybercrime.gov.in/.',
    'Please block any compromised credentials if required and provide a dispute reference number.',
    '',
    'Sincerely,',
    '[Your Name]',
    '[Your Account / Card Last 4 Digits]',
    '[Your Registered Mobile Number]',
    '',
    COMPLAINT_FOOTER,
  ].join('\n');
}

export function createBankDisputePdf(fields: FraudReportFields): jsPDF {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const text = buildBankDisputeText(fields);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const lines = doc.splitTextToSize(text, 500);
  doc.text(lines, 45, 50);
  return doc;
}

