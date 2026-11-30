/**
 * Multilingual Indian Number & Amount Engine
 * Supports English, Hinglish/Hindi (Latin & Devanagari), Tamil, Bengali, Telugu,
 * currency symbols, commas, and voice corrections ("40,000 not 4,000").
 */

const NATIVE_DIGIT_MAP: Record<string, string> = {
  // Devanagari
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
  // Bengali
  '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
  '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
  // Tamil
  '௦': '0', '௧': '1', '௨': '2', '௩': '3', '௪': '4',
  '௫': '5', '௬': '6', '௭': '7', '௮': '8', '௯': '9',
  // Telugu
  '౦': '0', '౧': '1', '౨': '2', '౩': '3', '౪': '4',
  '౫': '5', '౬': '6', '౭': '7', '౮': '8', '౯': '9',
  // Kannada
  '೦': '0', '೧': '1', '೨': '2', '೩': '3', '೪': '4',
  '೫': '5', '೬': '6', '೭': '7', '೮': '8', '೯': '9',
};

export function normalizeDigits(input: string): string {
  return input.replace(/[०-९০-৯௦-௯౦-౯೦-೯]/g, (ch) => NATIVE_DIGIT_MAP[ch] ?? ch);
}

const WORD_VALUES: Record<string, number> = {
  // English
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15,
  sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60,
  seventy: 70, eighty: 80, ninety: 90,
  // Hinglish
  ek: 1, do: 2, teen: 3, char: 4, chaar: 4, paanch: 5, panch: 5,
  chhe: 6, che: 6, saat: 7, aath: 8, nau: 9, das: 10,
  gyarah: 11, barah: 12, terah: 13, chaudah: 14, pandrah: 15,
  solah: 16, satrah: 17, atharah: 18, unnis: 19,
  bees: 20, bis: 20, pachees: 25, pachis: 25,
  tees: 30, tis: 30, chalis: 40, chaalis: 40,
  pachas: 50, pachaas: 50, pachpan: 55, saath: 60, sath: 60,
  sattar: 70, assi: 80, nabbe: 90,
  // Devanagari Hindi
  'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'पाँच': 5,
  'छह': 6, 'सात': 7, 'आठ': 8, 'नौ': 9, 'दस': 10,
  'बीस': 20, 'पच्चीस': 25, 'तीस': 30, 'चालीस': 40, 'पचास': 50,
  'साठ': 60, 'सत्तर': 70, 'अस्सी': 80, 'नब्बे': 90,
  // Tamil
  'ஒன்று': 1, 'ஒரு': 1, 'இரண்டு': 2, 'மூன்று': 3, 'நான்கு': 4, 'ஐந்து': 5,
  'ஆறு': 6, 'ஏழு': 7, 'எட்டு': 8, 'ஒன்பது': 9, 'பத்து': 10,
  'இருபது': 20, 'முப்பது': 30, 'நாற்பது': 40, 'ஐம்பது': 50,
  'அறுபது': 60, 'எழுபது': 70, 'எண்பது': 80, 'தொண்ணூறு': 90,
  'நாற்பதாயிரம்': 40000, 'ஐம்பதாயிரம்': 50000, 'முப்பதாயிரம்': 30000,
  'இருபதாயிரம்': 20000, 'பத்தாயிரம்': 10000, 'ஐயாயிரம்': 5000,
  // Bengali
  'এক': 1, 'দুই': 2, 'তিন': 3, 'চার': 4, 'পাঁচ': 5, 'পাঁচটি': 5,
  'ছয়': 6, 'সাত': 7, 'আট': 8, 'নয়': 9, 'দশ': 10,
  'বিশ': 20, 'কুড়ি': 20, 'পঁচিশ': 25, 'ত্রিশ': 30, 'চল্লিশ': 40,
  'পঞ্চাশ': 50, 'ষাট': 60, 'সত্তর': 70, 'আশি': 80, 'নব্বই': 90,
  // Telugu
  'ఒక': 1, 'ఒకటి': 1, 'రెండు': 2, 'మూడు': 3, 'నాలుగు': 4, 'ఐదు': 5,
  'ఆరు': 6, 'ఏడు': 7, 'ఎనిమిది': 8, 'తొమ్మిది': 9, 'పది': 10,
  'ఇరవై': 20, 'ముప్పై': 30, 'నలభై': 40, 'యాభై': 50,
  'అరవై': 60, 'డెబ్బై': 70, 'ఎనభై': 80, 'తొంభై': 90,
  // Kannada
  'ಒಂದು': 1, 'ಎರಡು': 2, 'ಮೂರು': 3, 'ನಾಲ್ಕು': 4, 'ಐದು': 5,
  'ಆರು': 6, 'ಏಳು': 7, 'ಎಂಟು': 8, 'ಒಂಬತ್ತು': 9, 'ಹತ್ತು': 10,
  'ಇಪ್ಪತ್ತು': 20, 'ಮೂವತ್ತು': 30, 'ನಲವತ್ತು': 40, 'ಐವತ್ತು': 50,
  'ಅರವತ್ತು': 60, 'ಎಪ್ಪತ್ತು': 70, 'ಎಂಬತ್ತು': 80, 'ತೊಂಬತ್ತು': 90,
};

const SCALE_VALUES: Record<string, number> = {
  // English & Hinglish
  hundred: 100, sau: 100,
  thousand: 1000, hazaar: 1000, hazar: 1000, k: 1000,
  lakh: 100000, lakhs: 100000, lac: 100000, lacs: 100000,
  crore: 10000000, crores: 10000000, cr: 10000000,
  // Devanagari
  'सौ': 100, 'हज़ार': 1000, 'हजार': 1000, 'लाख': 100000, 'करोड़': 10000000,
  // Tamil
  'நூறு': 100, 'ஆயிரம்': 1000, 'லட்சம்': 100000, 'இலட்சம்': 100000, 'கோடி': 10000000,
  // Bengali
  'শো': 100, 'শত': 100, 'হাজার': 1000, 'লক্ষ': 100000, 'লাখ': 100000, 'কোটি': 10000000,
  // Telugu
  'వంద': 100, 'వందల': 100, 'వేయి': 1000, 'వేలు': 1000, 'లక్ష': 100000, 'లక్షల': 100000, 'కోటి': 10000000,
  // Kannada
  'ನೂರು': 100, 'ಸಾವಿರ': 1000, 'ಲಕ್ಷ': 100000, 'ಕೋಟಿ': 10000000,
};

/**
 * Parses a single phrase (no "not X" correction) into a numeric amount.
 */
function parseSimpleAmount(raw: string): number | null {
  const normalized = normalizeDigits(raw)
    .replace(/,/g, '')
    .replace(/[₹$]/g, ' ')
    .replace(/rs\.?/gi, ' ')
    .replace(/rupees?/gi, ' ')
    .replace(/rupaye?/gi, ' ')
    .trim();

  if (!normalized) return null;

  // Handle Tamil compound suffix like "...ஆயிரம்"
  const tokens = normalized
    .split(/[\s\-]+/)
    .map((t) => t.replace(/[.,!?;:'"()]/g, '').toLowerCase())
    .filter(Boolean);

  let total = 0;
  let current = 0;
  let foundAny = false;

  for (const token of tokens) {
    // Pure numeric token
    if (/^\d+(\.\d+)?$/.test(token)) {
      const val = parseFloat(token);
      // Skip 10-digit phone numbers or 12-digit UTRs when scanning general text
      if (token.length >= 9 && Number.isInteger(val)) {
        continue;
      }
      current += val;
      foundAny = true;
      continue;
    }

    // Handle attached scale like "40k" or "5lakh"
    const attachedMatch = token.match(/^(\d+(?:\.\d+)?)(k|hazaar|hazar|lakh|lac|crore|cr)$/);
    if (attachedMatch) {
      const base = parseFloat(attachedMatch[1]);
      const scale = SCALE_VALUES[attachedMatch[2]];
      if (scale) {
        total += base * scale;
        foundAny = true;
        continue;
      }
    }

    if (token in WORD_VALUES) {
      const val = WORD_VALUES[token];
      if (val >= 1000) {
        total += val;
      } else {
        current += val;
      }
      foundAny = true;
      continue;
    }

    if (token in SCALE_VALUES) {
      const scale = SCALE_VALUES[token];
      if (scale === 100) {
        current = (current === 0 ? 1 : current) * 100;
      } else {
        total += (current === 0 ? 1 : current) * scale;
        current = 0;
      }
      foundAny = true;
      continue;
    }

    // If we hit a non-number word after accumulating a number, flush or keep scanning
    if (foundAny && (total > 0 || current > 0)) {
      // Continue scanning only if we haven't finished a full phrase; otherwise break on unrelated words
      // unless it's a connector like "and" / "aur"
      if (token === 'and' || token === 'aur') {
        continue;
      }
    }
  }

  const result = total + current;
  return foundAny && result > 0 ? result : null;
}

/**
 * Parses an amount from spoken or written text, handling voice corrections like:
 * - "40,000 not 4,000"
 * - "the amount was 40,000, not 4,000"
 * - "not 4,000, 40,000"
 */
export function parseAmount(text: string): number | null {
  if (!text || !text.trim()) return null;

  const cleaned = normalizeDigits(text);

  // Pattern 1: "<intended>,? not <wrong>" or "<intended> nahi <wrong>"
  const xNotY = cleaned.match(/(.+?)\b(?:not|nahi|nahin)\b\s+([₹\d,.\sa-zA-Z]+)/i);
  if (xNotY) {
    // Check if "not Y, X" (starts with "not")
    if (/^\s*(?:not|nahi|nahin)\b/i.test(cleaned)) {
      const parts = cleaned.split(/,/);
      if (parts.length >= 2) {
        const afterComma = parseSimpleAmount(parts.slice(1).join(' '));
        if (afterComma !== null) return afterComma;
      }
    } else {
      const beforeNot = parseSimpleAmount(xNotY[1]);
      if (beforeNot !== null) return beforeNot;
    }
  }

  return parseSimpleAmount(cleaned);
}

/**
 * Extracts a currency/amount candidate specifically from a longer complaint sentence,
 * avoiding confusion with times (10 baje), dates (15 tarikh), phone numbers (10 digits),
 * or UTRs (12 digits).
 */
export function extractAmountFromSentence(text: string): number | null {
  const cleaned = normalizeDigits(text);

  // First check explicit correction pattern
  if (/\b(?:not|nahi|nahin)\b/i.test(cleaned)) {
    const corrected = parseAmount(cleaned);
    if (corrected !== null) return corrected;
  }

  // Match explicit currency symbol or rupee word: ₹40,000 / Rs 40000 / 40,000 rupees
  const currencyMatch = cleaned.match(
    /(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)/i
  );
  if (currencyMatch) {
    const val = parseFloat(currencyMatch[1].replace(/,/g, ''));
    if (!Number.isNaN(val) && val > 0 && val < 100_000_000) return val;
  }

  // Match number + Indian scale word in any supported script
  const scaleRegex = new RegExp(
    `((?:[\\d,.]+|\\b(?:ek|do|teen|char|chaar|paanch|panch|chhe|saat|aath|nau|das|bees|tees|chalis|chaalis|pachas|saath|sattar|assi|nabbe|one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\\b|[\\u0900-\\u097F\\u0980-\\u09FF\\u0B80-\\u0BFF\\u0C00-\\u0C7F\\u0C80-\\u0CFF]+)(?:\\s+(?:and|aur|[\\d,.]+|[a-zA-Z]+|[\\u0900-\\u097F\\u0980-\\u09FF\\u0B80-\\u0BFF\\u0C00-\\u0C7F\\u0C80-\\u0CFF]+)){0,4}\\s*(?:hazaar|hazar|lakh|lakhs|lac|crore|thousand|hundred|हज़ार|हजार|लाख|करोड़|ஆயிரம்|லட்சம்|இலட்சம்|হাজার|লক্ষ|লাখ|వేలు|వేయి|లక్ష|లక్షల|ಸಾವಿರ|ಲಕ್ಷ|ಕೋಟಿ))`,
    'i'
  );
  const scaleMatch = cleaned.match(scaleRegex);
  if (scaleMatch) {
    const val = parseSimpleAmount(scaleMatch[1]);
    if (val !== null) return val;
  }

  // Standalone Tamil compound word like நாற்பதாயிரம்
  for (const [word, val] of Object.entries(WORD_VALUES)) {
    if (val >= 1000 && cleaned.includes(word)) {
      return val;
    }
  }

  // Comma-formatted number like 40,000
  const commaMatch = cleaned.match(/\b(\d{1,3}(?:,\d{2,3})+)\b/);
  if (commaMatch) {
    const val = parseFloat(commaMatch[1].replace(/,/g, ''));
    if (!Number.isNaN(val) && val > 0 && val < 100_000_000) return val;
  }

  return null;
}

/**
 * Formats a number in Indian numbering system (e.g. 1,50,000).
 */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN').format(amount);
}
