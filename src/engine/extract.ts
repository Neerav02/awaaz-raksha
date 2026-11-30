import { extractAmountFromSentence, normalizeDigits } from './numbers';

export type FieldStatus = 'empty' | 'extracted' | 'needs_check' | 'confirmed';

export type ContactMethod = 'call' | 'sms' | 'whatsapp' | 'link' | 'other';

export interface ExtractedField<T> {
  value: T | null;
  status: FieldStatus;
  note?: string;
}

export interface FraudReportFields {
  amount: ExtractedField<number>;
  date: ExtractedField<string>;
  time: ExtractedField<string>;
  bank: ExtractedField<string>;
  transactionId: ExtractedField<string>;
  upiApp: ExtractedField<string>;
  scammerPhone: ExtractedField<string>;
  contactMethod: ExtractedField<ContactMethod>;
}

export type FieldKey = keyof FraudReportFields;

export function createEmptyReport(): FraudReportFields {
  return {
    amount: { value: null, status: 'empty' },
    date: { value: null, status: 'empty' },
    time: { value: null, status: 'empty' },
    bank: { value: null, status: 'empty' },
    transactionId: { value: null, status: 'empty' },
    upiApp: { value: null, status: 'empty' },
    scammerPhone: { value: null, status: 'empty' },
    contactMethod: { value: null, status: 'empty' },
  };
}

const BANK_PATTERNS: Array<{ pattern: RegExp; name: string }> = [
  { pattern: /\b(?:sbi|state bank(?: of india)?)\b/i, name: 'SBI' },
  { pattern: /\b(?:hdfc)\b/i, name: 'HDFC Bank' },
  { pattern: /\b(?:icici)\b/i, name: 'ICICI Bank' },
  { pattern: /\b(?:axis)\b/i, name: 'Axis Bank' },
  { pattern: /\b(?:pnb|punjab national)\b/i, name: 'PNB' },
  { pattern: /\b(?:bob|bank of baroda)\b/i, name: 'Bank of Baroda' },
  { pattern: /\b(?:kotak)\b/i, name: 'Kotak Mahindra Bank' },
  { pattern: /\b(?:canara)\b/i, name: 'Canara Bank' },
  { pattern: /\b(?:union bank)\b/i, name: 'Union Bank' },
  { pattern: /\b(?:yes bank)\b/i, name: 'Yes Bank' },
  { pattern: /\b(?:indusind)\b/i, name: 'IndusInd Bank' },
  { pattern: /\b(?:idfc)\b/i, name: 'IDFC First Bank' },
  { pattern: /\b(?:indian bank)\b/i, name: 'Indian Bank' },
  { pattern: /\b(?:bank of india|boi)\b/i, name: 'Bank of India' },
  { pattern: /\b(?:federal bank)\b/i, name: 'Federal Bank' },
];

const UPI_PATTERNS: Array<{ pattern: RegExp; name: string }> = [
  { pattern: /\b(?:phone\s*pe|phonepe)\b/i, name: 'PhonePe' },
  { pattern: /\b(?:g\s*pay|gpay|google\s*pay)\b/i, name: 'Google Pay' },
  { pattern: /\b(?:paytm)\b/i, name: 'Paytm' },
  { pattern: /\b(?:bhim)\b/i, name: 'BHIM UPI' },
  { pattern: /\b(?:amazon\s*pay)\b/i, name: 'Amazon Pay' },
  { pattern: /\b(?:cred)\b/i, name: 'CRED' },
  { pattern: /\b(?:whatsapp\s*pay)\b/i, name: 'WhatsApp Pay' },
  { pattern: /\b(?:net\s*banking|imps|neft|rtgs)\b/i, name: 'NetBanking' },
];

export function extractPhone(text: string): ExtractedField<string> {
  const cleaned = normalizeDigits(text);

  // Explicit phone context or +91 / 10-digit Indian mobile
  const explicitMatch = cleaned.match(
    /(?:\+91[\s-]?)?([6-9]\d{4}[\s-]?\d{5})\b/
  );
  if (explicitMatch) {
    const digits = explicitMatch[1].replace(/\D/g, '');
    if (digits.length === 10) {
      return { value: digits, status: 'extracted' };
    }
  }

  // Partial / short phone number mentioned with "number" / "phone" / "mobile" / "call"
  const shortMatch = cleaned.match(
    /(?:number|phone|mobile|no\.?|caller)\s*(?:is|was|hai|tha|:)?\s*(\+?\d[\d\s-]{5,12}\d)/i
  );
  if (shortMatch) {
    const digits = shortMatch[1].replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
    if (digits.length === 10 && /^[6-9]/.test(digits)) {
      return { value: digits, status: 'extracted' };
    }
    return {
      value: digits,
      status: 'needs_check',
      note: 'Phone number does not have 10 digits',
    };
  }

  return { value: null, status: 'empty' };
}

export function extractTransactionId(text: string): ExtractedField<string> {
  const cleaned = normalizeDigits(text);

  // 12-digit UTR (standard UPI/IMPS/NEFT reference)
  const utr12 = cleaned.match(
    /(?:utr|ref(?:erence)?|txn|transaction\s*(?:id|no|number)?)\s*(?:is|was|hai|:)?\s*([A-Za-z0-9]{12,22})\b/i
  );
  if (utr12) {
    return { value: utr12[1].toUpperCase(), status: 'extracted' };
  }

  // Standalone 12-digit number (not a +91 phone)
  const standalone12 = cleaned.match(/(?<!\d)(\d{12})(?!\d)/);
  if (standalone12) {
    return { value: standalone12[1], status: 'extracted' };
  }

  // Short / uncertain UTR mentioned explicitly
  const shortUtr = cleaned.match(
    /(?:utr|ref(?:erence)?|txn|transaction\s*(?:id|no|number)?)\s*(?:is|was|hai|:)?\s*(\d{4,11})\b/i
  );
  if (shortUtr) {
    return {
      value: shortUtr[1],
      status: 'needs_check',
      note: 'UTR is usually 12 digits',
    };
  }

  return { value: null, status: 'empty' };
}

export function extractTime(text: string): ExtractedField<string> {
  const cleaned = normalizeDigits(text);

  // 24h or 12h with colon: 10:30 pm, 22:15
  const colonMatch = cleaned.match(/\b(\d{1,2}):(\d{2})\s*(am|pm)?\b/i);
  if (colonMatch) {
    let hour = parseInt(colonMatch[1], 10);
    const min = colonMatch[2];
    const mer = colonMatch[3]?.toLowerCase();
    if (mer === 'pm' && hour < 12) hour += 12;
    if (mer === 'am' && hour === 12) hour = 0;
    if (hour >= 0 && hour <= 23) {
      return {
        value: `${String(hour).padStart(2, '0')}:${min}`,
        status: 'extracted',
      };
    }
  }

  // Spoken Hindi/English hour: "raat 10 baje", "subah 9 baje", "10 pm", "at 3 pm"
  const spokenMatch = cleaned.match(
    /(?:(raat|subah|dopahar|shaam|sham|night|morning|evening|afternoon)\s+)?(?:at\s+)?(\d{1,2})\s*(?:baje|o'clock|am|pm)\b/i
  );
  if (spokenMatch) {
    let hour = parseInt(spokenMatch[2], 10);
    const period = (spokenMatch[1] || '').toLowerCase();
    const rawLower = spokenMatch[0].toLowerCase();

    if (
      rawLower.includes('pm') ||
      period === 'raat' ||
      period === 'night' ||
      period === 'shaam' ||
      period === 'sham' ||
      period === 'evening' ||
      (period === 'dopahar' && hour < 12) ||
      (period === 'afternoon' && hour < 12)
    ) {
      if (hour < 12) hour += 12;
    } else if ((rawLower.includes('am') || period === 'subah' || period === 'morning') && hour === 12) {
      hour = 0;
    }

    if (hour >= 0 && hour <= 23) {
      const approx = rawLower.includes('baje');
      return {
        value: `${approx ? '~' : ''}${String(hour).padStart(2, '0')}:00`,
        status: approx ? 'needs_check' : 'extracted',
        note: approx ? 'Approximate time' : undefined,
      };
    }
  }

  return { value: null, status: 'empty' };
}

export function extractDate(text: string, referenceDate = new Date()): ExtractedField<string> {
  const cleaned = normalizeDigits(text);

  // Explicit DD/MM/YYYY or DD-MM-YYYY
  const dmy = cleaned.match(/\b(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})\b/);
  if (dmy) {
    const day = dmy[1].padStart(2, '0');
    const month = dmy[2].padStart(2, '0');
    const year = dmy[3].length === 2 ? `20${dmy[3]}` : dmy[3];
    return { value: `${year}-${month}-${day}`, status: 'extracted' };
  }

  // Relative dates: today / aaj / yesterday / kal / netru / kaal / ninna
  const lower = cleaned.toLowerCase();
  const formatISO = (d: Date) => d.toISOString().slice(0, 10);

  if (/(?:^|\s)(?:today|aaj|आज|இன்று|আজ|ఈరోజు|ಇಂದು)(?=\s|$|[.,!?])/i.test(lower)) {
    return {
      value: `${formatISO(referenceDate)} (approximate)`,
      status: 'needs_check',
      note: 'Relative date (today)',
    };
  }

  if (/(?:^|\s)(?:yesterday|kal|कल|நேற்று|গতকাল|నిన్న|ನಿನ್ನೆ)(?=\s|$|[.,!?])/i.test(lower)) {
    const y = new Date(referenceDate);
    y.setDate(y.getDate() - 1);
    return {
      value: `${formatISO(y)} (approximate)`,
      status: 'needs_check',
      note: 'Approximate date (yesterday)',
    };
  }

  return { value: null, status: 'empty' };
}

export function extractContactMethod(text: string): ExtractedField<ContactMethod> {
  const lower = text.toLowerCase();
  if (/\b(?:whatsapp|whats\s*app|watsapp)\b/i.test(lower)) {
    return { value: 'whatsapp', status: 'extracted' };
  }
  if (/\b(?:sms|text\s*message|message\s*aaya)\b/i.test(lower)) {
    return { value: 'sms', status: 'extracted' };
  }
  if (/\b(?:link|url|website|apk)\b/i.test(lower)) {
    return { value: 'link', status: 'extracted' };
  }
  if (/\b(?:call|phone\s*call|called|aaya\s*tha|ka\s*call|பேசி|ফোন|కాల్|ಕರೆ)\b/i.test(lower)) {
    return { value: 'call', status: 'extracted' };
  }
  return { value: null, status: 'empty' };
}

/**
 * Extracts all 8 structured fields from a transcript without guessing.
 * Unknown fields stay empty; uncertain/partial fields are marked 'needs_check'.
 */
export function extractFraudFields(
  transcript: string,
  existing: FraudReportFields = createEmptyReport(),
  referenceDate = new Date()
): FraudReportFields {
  const next: FraudReportFields = {
    amount: { ...existing.amount },
    date: { ...existing.date },
    time: { ...existing.time },
    bank: { ...existing.bank },
    transactionId: { ...existing.transactionId },
    upiApp: { ...existing.upiApp },
    scammerPhone: { ...existing.scammerPhone },
    contactMethod: { ...existing.contactMethod },
  };

  if (!transcript.trim()) return next;

  const amountVal = extractAmountFromSentence(transcript);
  if (amountVal !== null) {
    next.amount = { value: amountVal, status: 'extracted' };
  }

  const dateRes = extractDate(transcript, referenceDate);
  if (dateRes.value !== null) {
    next.date = dateRes;
  }

  const timeRes = extractTime(transcript);
  if (timeRes.value !== null) {
    next.time = timeRes;
  }

  for (const { pattern, name } of BANK_PATTERNS) {
    if (pattern.test(transcript)) {
      next.bank = { value: name, status: 'extracted' };
      break;
    }
  }

  for (const { pattern, name } of UPI_PATTERNS) {
    if (pattern.test(transcript)) {
      next.upiApp = { value: name, status: 'extracted' };
      break;
    }
  }

  const txnRes = extractTransactionId(transcript);
  if (txnRes.value !== null) {
    next.transactionId = txnRes;
  }

  const phoneRes = extractPhone(transcript);
  if (phoneRes.value !== null) {
    next.scammerPhone = phoneRes;
  }

  const contactRes = extractContactMethod(transcript);
  if (contactRes.value !== null) {
    next.contactMethod = contactRes;
  }

  return next;
}

/**
 * Returns the ordered list of missing or 'needs_check' field keys for Q&A (max 8).
 */
export function getMissingFieldKeys(fields: FraudReportFields): FieldKey[] {
  const order: FieldKey[] = [
    'amount',
    'date',
    'time',
    'bank',
    'transactionId',
    'upiApp',
    'scammerPhone',
    'contactMethod',
  ];
  return order.filter((k) => fields[k].status === 'empty');
}

