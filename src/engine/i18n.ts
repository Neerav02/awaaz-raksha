import type { FieldKey } from './extract';

export type LangCode = 'en' | 'hi' | 'ta' | 'bn' | 'te';

export interface LanguageMeta {
  code: LangCode;
  nativeName: string;
  speechLang: string;
  welcomePrompt: string;
}

export const LANGUAGES: LanguageMeta[] = [
  {
    code: 'hi',
    nativeName: 'हिंदी',
    speechLang: 'hi-IN',
    welcomePrompt: 'आवाज़ रक्षा में आपका स्वागत है। अपनी भाषा चुनें।',
  },
  {
    code: 'ta',
    nativeName: 'தமிழ்',
    speechLang: 'ta-IN',
    welcomePrompt: 'ஆவாஸ் ரக்ஷாவிற்கு வரவேற்கிறோம். உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்.',
  },
  {
    code: 'bn',
    nativeName: 'বাংলা',
    speechLang: 'bn-IN',
    welcomePrompt: 'আওয়াজ রক্ষায় স্বাগতম। আপনার ভাষা বেছে নিন।',
  },
  {
    code: 'te',
    nativeName: 'తెలుగు',
    speechLang: 'te-IN',
    welcomePrompt: 'ఆవాజ్ రక్షకు స్వాగతం. మీ భాషను ఎంచుకోండి.',
  },
  {
    code: 'en',
    nativeName: 'English',
    speechLang: 'en-IN',
    welcomePrompt: 'Welcome to Awaaz Raksha. Choose your language.',
  },
];

export interface TranslationBundle {
  independentNotice: string;
  call1930: string;
  homeTitle: string;
  homeSubtitle: string;
  chooseLanguage: string;
  reportFraudTitle: string;
  reportFraudDesc: string;
  checkCallTitle: string;
  checkCallDesc: string;
  privacyNote: string;
  bestInChrome: string;
  urgentBanner: string;
  backHome: string;
  micPermissionNote: string;
  micStates: {
    idle: string;
    listening: string;
    processing: string;
    speaking: string;
    error: string;
  };
  tapToSpeak: string;
  tapToStop: string;
  didntCatch: string;
  quietSpot: string;
  stillHere: string;
  otpWarning: string;
  typeFallbackPlaceholder: string;
  submitText: string;
  skipQuestion: string;
  dontKnow: string;
  readBackAsk: string;
  confirmDetails: string;
  editField: string;
  needsCheck: string;
  notProvided: string;
  fieldLabels: Record<FieldKey, string>;
  questions: Record<FieldKey, string>;
  resultsTitle: string;
  downloadComplaintPdf: string;
  downloadBankDisputePdf: string;
  copyBankDispute: string;
  copied: string;
  goldenHourTitle: string;
  tellFamily: string;
  saveLocally: string;
  savedLocally: string;
  deleteEverything: string;
  callCheckHonestNote: string;
  playSampleCall: string;
  stopSampleCall: string;
  suspiciousSpokenAlert: string;
  riskLabels: {
    low: string;
    medium: string;
    high: string;
  };
}

const EN: TranslationBundle = {
  independentNotice: 'Independent citizen help — not a government app',
  call1930: 'Call 1930',
  homeTitle: 'Awaaz Raksha',
  homeSubtitle:
    'Speak in your own language. Turn what happened into a clear cybercrime complaint and bank dispute request, or check a suspicious call.',
  chooseLanguage: 'Choose your language',
  reportFraudTitle: 'Report a Fraud',
  reportFraudDesc:
    'Speak or type what happened to prepare your complaint and bank request.',
  checkCallTitle: 'Check a Suspicious Call',
  checkCallDesc:
    'Listen via speakerphone or mic to spot common scam warning signs.',
  privacyNote:
    "We do not save your audio. Your browser's speech service may process it. Never tell anyone your OTP or PIN. This app never asks for it.",
  bestInChrome:
    'Speech recognition works best in Chrome. You can still type or use samples here.',
  urgentBanner: 'Call 1930 and your bank now. Do not wait for this app.',
  backHome: 'Back to Home',
  micPermissionNote:
    'We use your microphone only when you tap Speak, to turn your words into text.',
  micStates: {
    idle: 'Ready',
    listening: 'Listening',
    processing: 'Processing',
    speaking: 'Speaking',
    error: 'Error',
  },
  tapToSpeak: 'Tap to Speak',
  tapToStop: 'Tap to Stop',
  didntCatch: "I didn't catch that, please repeat the last part.",
  quietSpot: 'Background noise is high. Try a quieter spot or type below.',
  stillHere: 'I am still here. Take your time.',
  otpWarning:
    'Warning: Never share an OTP or PIN. We masked those digits for your safety.',
  typeFallbackPlaceholder: 'Type or paste what happened here...',
  submitText: 'Add Details',
  skipQuestion: 'Skip',
  dontKnow: "I don't know",
  readBackAsk: 'Is this correct?',
  confirmDetails: 'Confirm & Generate Documents',
  editField: 'Edit',
  needsCheck: 'Needs check',
  notProvided: 'Not provided',
  fieldLabels: {
    amount: 'Amount Lost (INR)',
    date: 'Date of Incident',
    time: 'Time of Incident',
    bank: 'Your Bank',
    transactionId: 'Transaction ID / UTR',
    upiApp: 'Payment / UPI App',
    scammerPhone: 'Scammer Phone Number',
    contactMethod: 'Contact Method',
  },
  questions: {
    amount: 'How much money was taken? You can say skip.',
    date: 'On which date did this happen? Say today, yesterday, or a date.',
    time: 'Around what time did it happen?',
    bank: 'Which bank account was the money sent from?',
    transactionId: 'Do you have the 12-digit UTR or transaction ID?',
    upiApp: 'Which app did you use, like PhonePe, Google Pay, or Paytm?',
    scammerPhone: 'What phone number did the person call or message from?',
    contactMethod: 'Did they reach you by call, SMS, WhatsApp, or a link?',
  },
  resultsTitle: 'Your Documents & Urgent Checklist',
  downloadComplaintPdf: 'Download Complaint PDF',
  downloadBankDisputePdf: 'Download Bank Dispute PDF',
  copyBankDispute: 'Copy Bank Dispute Text',
  copied: 'Copied to clipboard',
  goldenHourTitle: 'Golden Hour Checklist',
  tellFamily: 'Tell My Family',
  saveLocally: 'Save on This Device',
  savedLocally: 'Saved on this device',
  deleteEverything: 'Delete Everything',
  callCheckHonestNote:
    'Works via your microphone or speakerphone. It cannot intercept cellular phone calls.',
  playSampleCall: 'Play Sample Digital Arrest Call',
  stopSampleCall: 'Stop Sample Call',
  suspiciousSpokenAlert:
    "This call looks suspicious. Do not share your OTP or transfer money. Hang up and call your bank's official number.",
  riskLabels: {
    low: 'Low',
    medium: 'Medium',
    high: 'High',
  },
};

const HI: TranslationBundle = {
  ...EN,
  independentNotice: 'स्वतंत्र नागरिक सहायता — सरकारी ऐप नहीं',
  call1930: '1930 पर कॉल करें',
  homeSubtitle:
    'अपनी भाषा में बोलें। साइबर ठगी की शिकायत और बैंक विवाद पत्र तैयार करें, या संदिग्ध कॉल जांचें।',
  chooseLanguage: 'अपनी भाषा चुनें',
  reportFraudTitle: 'धोखाधड़ी की रिपोर्ट करें',
  reportFraudDesc: 'अपनी शिकायत और बैंक पत्र तैयार करने के लिए बोलें या लिखें।',
  checkCallTitle: 'संदिग्ध कॉल जांचें',
  checkCallDesc: 'स्पीकरफोन या माइक से कॉल में धोखाधड़ी के संकेत पहचानें।',
  privacyNote:
    'हम आपका ऑडियो सेव नहीं करते। आपका ब्राउज़र इसे प्रोसेस कर सकता है। किसी को भी OTP या PIN न बताएं। यह ऐप कभी नहीं पूछता।',
  urgentBanner: 'अभी 1930 और अपने बैंक को कॉल करें। इस ऐप का इंतज़ार न करें।',
  backHome: 'होम पर वापस जाएं',
  micStates: {
    idle: 'तैयार',
    listening: 'सुन रहा है',
    processing: 'समझ रहा है',
    speaking: 'बोल रहा है',
    error: 'त्रुटि',
  },
  tapToSpeak: 'बोलने के लिए दबाएं',
  tapToStop: 'रोकने के लिए दबाएं',
  skipQuestion: 'छोड़ें',
  dontKnow: 'मुझे नहीं पता',
  readBackAsk: 'क्या यह सही है?',
  confirmDetails: 'पुष्टि करें और दस्तावेज़ बनाएं',
  needsCheck: 'जांचें',
  notProvided: 'जानकारी नहीं दी गई',
  questions: {
    amount: 'कितने पैसे गए? नहीं पता हो तो छोड़ें बोलें।',
    date: 'यह किस तारीख को हुआ? आज, कल या तारीख बताएं।',
    time: 'यह लगभग किस समय हुआ?',
    bank: 'पैसे किस बैंक खाते से गए?',
    transactionId: 'क्या आपके पास 12 अंकों का UTR या ट्रांज़ैक्शन नंबर है?',
    upiApp: 'आपने कौन सा ऐप इस्तेमाल किया, जैसे PhonePe या Google Pay?',
    scammerPhone: 'ठग ने किस फोन नंबर से संपर्क किया?',
    contactMethod: 'उन्होंने कॉल, SMS, WhatsApp या लिंक से संपर्क किया?',
  },
  tellFamily: 'परिवार को बताएं',
  deleteEverything: 'सब कुछ हटाएं',
  playSampleCall: 'सैंपल डिजिटल अरेस्ट कॉल चलाएं',
};

const TA: TranslationBundle = {
  ...EN,
  independentNotice: 'சுயாதீன குடிமக்கள் உதவி — அரசு செயலி அல்ல',
  call1930: '1930 அழைக்கவும்',
  homeSubtitle:
    'உங்கள் மொழியில் பேசுங்கள். சைபர் புகார் மற்றும் வங்கி கடிதம் தயாரிக்கவும், அல்லது சந்தேக அழைப்பை சரிபார்க்கவும்.',
  chooseLanguage: 'உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்',
  reportFraudTitle: 'மோசடியை புகாரளிக்கவும்',
  reportFraudDesc: 'புகார் மற்றும் வங்கி கடிதம் தயாரிக்க பேசவும் அல்லது தட்டச்சு செய்யவும்.',
  checkCallTitle: 'சந்தேக அழைப்பை சரிபார்க்கவும்',
  checkCallDesc: 'ஸ்பீக்கர்ஃபோன் மூலம் மோசடி அறிகுறிகளைக் கண்டறியவும்.',
  urgentBanner: 'இப்போதே 1930 மற்றும் உங்கள் வங்கியை அழைக்கவும். காத்திருக்க வேண்டாம்.',
  backHome: 'முகப்புக்குத் திரும்பு',
  tapToSpeak: 'பேச தட்டவும்',
  tapToStop: 'நிறுத்த தட்டவும்',
  skipQuestion: 'தவிர்',
  dontKnow: 'தெரியாது',
  readBackAsk: 'இது சரியா?',
  confirmDetails: 'உறுதிசெய்து ஆவணம் உருவாக்கு',
  tellFamily: 'குடும்பத்திற்கு தெரிவி',
  deleteEverything: 'அனைத்தையும் அழி',
  playSampleCall: 'மாதிரி டிஜிட்டல் அரெஸ்ட் அழைப்பை இயக்கு',
};

const BN: TranslationBundle = {
  ...EN,
  independentNotice: 'স্বাধীন নাগরিক সহায়তা — সরকারি অ্যাপ নয়',
  call1930: '1930 নম্বরে কল করুন',
  homeSubtitle:
    'নিজের ভাষায় বলুন। সাইবার অভিযোগ ও ব্যাংকের চিঠি তৈরি করুন, অথবা সন্দেহজনক কল যাচাই করুন।',
  chooseLanguage: 'আপনার ভাষা বেছে নিন',
  reportFraudTitle: 'প্রতারণার রিপোর্ট করুন',
  reportFraudDesc: 'অভিযোগ ও ব্যাংকের চিঠি তৈরি করতে বলুন বা লিখুন।',
  checkCallTitle: 'সন্দেহজনক কল যাচাই করুন',
  checkCallDesc: 'স্পিকারফোন বা মাইকের মাধ্যমে প্রতারণার লক্ষণ খুঁজুন।',
  urgentBanner: 'এখনই 1930 এবং আপনার ব্যাংকে কল করুন। অপেক্ষা করবেন না।',
  backHome: 'হোমে ফিরে যান',
  tapToSpeak: 'বলতে ট্যাপ করুন',
  tapToStop: 'থামাতে ট্যাপ করুন',
  skipQuestion: 'এড়িয়ে যান',
  dontKnow: 'জানি না',
  readBackAsk: 'এটা কি সঠিক?',
  confirmDetails: 'নিশ্চিত করুন ও নথি তৈরি করুন',
  tellFamily: 'পরিবারকে জানান',
  deleteEverything: 'সব মুছে ফেলুন',
  playSampleCall: 'নমুনা ডিজিটাল অ্যারেস্ট কল চালান',
};

const TE: TranslationBundle = {
  ...EN,
  independentNotice: 'స్వతంత్ర పౌర సహాయం — ప్రభుత్వ యాప్ కాదు',
  call1930: '1930 కు కాల్ చేయండి',
  homeSubtitle:
    'మీ భాషలో మాట్లాడండి. సైబర్ ఫిర్యాదు మరియు బ్యాంక్ లేఖ సిద్ధం చేయండి, లేదా అనుమానాస్పద కాల్‌ను తనిఖీ చేయండి.',
  chooseLanguage: 'మీ భాషను ఎంచుకోండి',
  reportFraudTitle: 'మోసాన్ని నివేదించండి',
  reportFraudDesc: 'ఫిర్యాదు మరియు బ్యాంక్ లేఖ కోసం మాట్లాడండి లేదా టైప్ చేయండి.',
  checkCallTitle: 'అనుమానాస్పద కాల్ తనిఖీ చేయండి',
  checkCallDesc: 'స్పీకర్‌ఫోన్ ద్వారా మోసపూరిత సంకేతాలను గుర్తించండి.',
  urgentBanner: 'వెంటనే 1930 మరియు మీ బ్యాంకుకు కాల్ చేయండి. వేచి ఉండకండి.',
  backHome: 'హోమ్‌కు వెళ్ళండి',
  tapToSpeak: 'మాట్లాడటానికి నొక్కండి',
  tapToStop: 'ఆపడానికి నొక్కండి',
  skipQuestion: 'దాటవేయి',
  dontKnow: 'తెలియదు',
  readBackAsk: 'ఇది సరైనదేనా?',
  confirmDetails: 'నిర్ధారించి పత్రాలు రూపొందించండి',
  tellFamily: 'కుటుంబానికి తెలియజేయండి',
  deleteEverything: 'అన్నీ తొలగించండి',
  playSampleCall: 'నమూనా డిజిటల్ అరెస్ట్ కాల్ ప్లే చేయండి',
};

const BUNDLES: Record<LangCode, TranslationBundle> = {
  en: EN,
  hi: HI,
  ta: TA,
  bn: BN,
  te: TE,
};

export function getBundle(lang: LangCode): TranslationBundle {
  return BUNDLES[lang] ?? EN;
}

export function getSpeechLang(lang: LangCode): string {
  return LANGUAGES.find((l) => l.code === lang)?.speechLang ?? 'en-IN';
}

