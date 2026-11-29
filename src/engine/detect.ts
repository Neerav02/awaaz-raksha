export type SignCategory =
  | 'authority'
  | 'credentials'
  | 'threat'
  | 'transfer'
  | 'isolation'
  | 'remote_access';

export type RiskLevel = 'low' | 'medium' | 'high';

export interface DetectedSign {
  category: SignCategory;
  label: string;
  evidence: string;
}

export interface CallAnalysisResult {
  signs: DetectedSign[];
  risk: RiskLevel;
  shouldAlert: boolean;
  summaryMessage: string;
}

const NEGATIVE_WARNING_GUARD =
  /\b(?:never\s+share|do\s+not\s+share|don't\s+share|if\s+not\s+done\s+by\s+you|pay\s+via\s+official\s+app)\b/i;

interface SignRule {
  category: SignCategory;
  label: string;
  patterns: RegExp[];
  guard?: (text: string) => boolean;
}

const SIGN_RULES: SignRule[] = [
  {
    category: 'authority',
    label: 'Claims to be Police, CBI, Customs, or Bank',
    patterns: [
      /\b(?:cbi|cyber\s*crime|police|inspector|customs|narcotics|rbi|enforcement\s*directorate|ed\s+officer)\b/i,
      /\bcalling\s+from\s+(?:your\s+)?(?:bank|sbi|hdfc|icici|axis)\b/i,
    ],
    guard: (text) => !NEGATIVE_WARNING_GUARD.test(text),
  },
  {
    category: 'credentials',
    label: 'Asks for OTP, UPI PIN, or card details',
    patterns: [
      /\b(?:share|tell|give|send|enter|read|provide)\s+(?:me\s+)?(?:the\s+|your\s+)?(?:otp|upi\s*pin|pin|cvv|card\s*(?:number|details)|password)\b/i,
      /\b(?:otp|upi\s*pin|cvv)\s+(?:batao|bataiye|bhejo|do|dijiyega|share\s+karo)\b/i,
    ],
    guard: (text) => !/\b(?:never|do\s+not|don't|mat)\s+(?:share|tell|give)\b/i.test(text),
  },
  {
    category: 'threat',
    label: 'Arrest, warrant, or legal threat',
    patterns: [
      /\b(?:arrest\s+warrant|digital\s+arrest|under\s+arrest|money\s+laundering|jail|legal\s+action|fir\s+registered|freeze\s+your\s+account)\b/i,
    ],
  },
  {
    category: 'transfer',
    label: 'Urgent money transfer demand',
    patterns: [
      /\b(?:transfer|send|pay|deposit)\b.{0,40}\b(?:immediately|right\s+now|urgent|verification\s+account|safe\s+account|rbi\s+account|fine|penalty)\b/i,
      /\b(?:immediately|urgent|right\s+now)\b.{0,30}\b(?:transfer|send|pay)\b/i,
    ],
  },
  {
    category: 'isolation',
    label: 'Orders to stay on call or tell no one',
    patterns: [
      /\b(?:stay\s+on\s+(?:this|the)\s+(?:video\s+)?call|do\s+not\s+disconnect|don't\s+hang\s+up|tell\s+no\s+one|do\s+not\s+tell\s+anyone|don't\s+tell\s+anyone|kisi\s+ko\s+mat\s+batana)\b/i,
    ],
  },
  {
    category: 'remote_access',
    label: 'Asks to install remote-access app',
    patterns: [
      /\b(?:anydesk|teamviewer|quicksupport|rustdesk|screen\s*share\s+app)\b/i,
    ],
  },
];

/**
 * Analyzes a call transcript (or accumulated chunks) for the 6 suspicious call signs.
 * Never says "definitely a scam"; reports "warning signs found".
 */
export function analyzeCallTranscript(text: string): CallAnalysisResult {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      signs: [],
      risk: 'low',
      shouldAlert: false,
      summaryMessage: 'No warning signs found yet.',
    };
  }

  // Split into sentences/clauses so a genuine warning in one sentence doesn't mask a real threat elsewhere,
  // while protecting single-sentence genuine bank alerts.
  const sentences = trimmed.split(/(?<=[.!?])\s+|\n+/).filter(Boolean);
  const foundMap = new Map<SignCategory, DetectedSign>();

  for (const sentence of sentences) {
    for (const rule of SIGN_RULES) {
      if (foundMap.has(rule.category)) continue;
      if (rule.guard && !rule.guard(sentence)) continue;

      for (const pattern of rule.patterns) {
        const match = sentence.match(pattern);
        if (match) {
          foundMap.set(rule.category, {
            category: rule.category,
            label: rule.label,
            evidence: sentence.trim(),
          });
          break;
        }
      }
    }
  }

  const signs = Array.from(foundMap.values());
  const count = signs.length;

  if (count === 0) {
    return {
      signs,
      risk: 'low',
      shouldAlert: false,
      summaryMessage: 'No warning signs found.',
    };
  }

  if (count === 1) {
    return {
      signs,
      risk: 'low',
      shouldAlert: false,
      summaryMessage: 'One warning sign noticed, stay careful.',
    };
  }

  const risk: RiskLevel = count >= 3 ? 'high' : 'medium';
  return {
    signs,
    risk,
    shouldAlert: true,
    summaryMessage: `${count} warning signs found. This call looks suspicious.`,
  };
}

