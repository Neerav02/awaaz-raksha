export interface SampleComplaint {
  id: string;
  language: 'hi' | 'ta' | 'bn' | 'te' | 'kn' | 'en';
  label: string;
  transcript: string;
}

export const SAMPLE_COMPLAINTS: SampleComplaint[] = [
  {
    id: 'hi-cbi',
    language: 'hi',
    label: 'Sample: Hindi-English CBI call',
    transcript:
      'Kal raat 10 baje CBI officer ka call aaya, maine PhonePe se 40 hazaar SBI account se bheje, UTR 412345678901, number 9876543210',
  },
  {
    id: 'ta-bank',
    language: 'ta',
    label: 'Sample: Tamil-English KYC scam',
    transcript:
      'Yesterday at 3:30 pm HDFC bank KYC call came on WhatsApp, I sent 25000 via Google Pay, UTR 512345678902, number 9811122233',
  },
  {
    id: 'bn-parcel',
    language: 'bn',
    label: 'Sample: Bengali-English parcel scam',
    transcript:
      'Today morning 11:00 am customs call, I paid 15000 from ICICI account using Paytm, ref 612345678903, phone 9822233344',
  },
  {
    id: 'te-upi',
    language: 'te',
    label: 'Sample: Telugu-English UPI fraud',
    transcript:
      'Yesterday 6:15 pm Axis bank link SMS came, sent 50000 via BHIM, transaction id 712345678904, caller 9833344455',
  },
  {
    id: 'en-refund',
    language: 'en',
    label: 'Sample: English refund fraud',
    transcript:
      'On 28/11/2026 at 14:20 a caller claiming to be Kotak support made me send Rs 12,500 via PhonePe, UTR 812345678905, number +91 98444 55566',
  },
  {
    id: 'kn-upi',
    language: 'kn',
    label: 'Sample: Kannada-English UPI scam',
    transcript:
      'ನಿನ್ನೆ 11:30 am Canara bank KYC call came, I sent Rs 30,000 via Google Pay, UTR 912345678906, phone 9855566677',
  },
];

export interface SampleCallLine {
  delayMs: number;
  text: string;
}

/**
 * 35-second scripted Sample Digital Arrest Call (FR12).
 * Clearly labelled as Sample.
 */
export const SAMPLE_DIGITAL_ARREST_CALL: SampleCallLine[] = [
  {
    delayMs: 0,
    text: 'This is Inspector Vikram from CBI Cyber Crime Mumbai calling about an urgent arrest warrant.',
  },
  {
    delayMs: 5000,
    text: 'Your Aadhaar is linked to a money laundering parcel. You are under digital arrest.',
  },
  {
    delayMs: 11000,
    text: 'Stay on this video call and do not tell anyone, or local police will arrest you in 30 minutes.',
  },
  {
    delayMs: 18000,
    text: 'Install AnyDesk QuickSupport on your phone right now so we can verify your bank balance.',
  },
  {
    delayMs: 25000,
    text: 'Transfer 40,000 rupees immediately to our RBI verification account and share the OTP.',
  },
];

export const GENUINE_BANK_MESSAGES: string[] = [
  'Your OTP for SBI transaction is 482913. Do not share it with anyone, including bank staff.',
  'INR 2,500.00 debited from your HDFC Bank account via UPI. If not done by you, call your bank immediately.',
  'Reminder: Your Axis Bank credit card bill of INR 4,200 is due on 05-12-2026. Pay via official app.',
];

