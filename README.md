# Awaaz Raksha

**Voice-first civic cyber-fraud assistance web app for India.**

Awaaz Raksha helps a frightened person—often elderly or uncomfortable with English—speak in **Hindi, Tamil, Bengali, Telugu, or English** (including code-mixed speech) and turn what happened into a structured cybercrime complaint PDF, a generic bank dispute template, a Golden Hour checklist, and a pre-filled family alert. It also includes a speakerphone/microphone suspicious-call checker.

> **Disclaimer:** Awaaz Raksha is an independent citizen-assistance tool, **not** a government app. It never investigates, freezes accounts, or promises recovery. Always call **1930** and your bank immediately.

---

## Quick Start (One Command)

```bash
docker compose up --build
```

Open **http://localhost:3000** in Chrome. No `.env` file or secret keys are required.

### Local Development

```bash
npm install
npm run dev       # Vite dev server
npm run build     # Type-check + production bundle
npm start         # Express server on port 3000
npm test          # Vitest unit tests
npm run test:e2e  # Playwright UI, fallback, a11y, and screenshot tests
```

---

## Features

1. **Report a Fraud**:
   - Native-script language picker (`हिंदी`, `தமிழ்`, `বাংলা`, `తెలుగు`, `English`) with spoken welcome prompt.
   - Persistent **Call 1930** (`tel:1930`) bar on every screen and urgent bank-call banner.
   - 120px marigold mic button with 4 clear states (`Listening`, `Processing`, `Speaking`, `Error`), plus text input and labelled Sample complaints fallback.
   - Local rule-based multilingual extraction for 8 fields (`amount`, `date`, `time`, `bank`, `transactionId`, `upiApp`, `scammerPhone`, `contactMethod`), Indian number parsing (`chalis hazaar`, `paanch lakh`, `நாற்பதாயிரம்`, `চল্লিশ হাজার`, `నలభై వేలు`), and voice correction (`40,000 not 4,000`).
   - OTP/PIN safety masking: never asks for OTP/PIN and masks spoken codes with a warning.
   - One short spoken question at a time (max 8), digit-by-digit read-back, manual/voice edit, and under-5-second PDF generation (`cybercrime.gov.in` summary + generic bank dispute template), Golden Hour timer checklist, `wa.me`/`sms:` family alert, and local-only Save / Delete Everything.
2. **Check a Suspicious Call**:
   - Honest disclosure: works via microphone/speakerphone, does **not** intercept cellular calls.
   - Labelled 35-second **Sample Digital Arrest Call** (text + synthesized voice).
   - Flags 6 scam sign categories while ignoring genuine bank warnings (`"Never share your OTP"`).
   - 3-block risk meter (`Low` / `Medium` / `High`) with evidence phrases and spoken alert on 2+ signs.

---

## Honest Limitations

- **Browser Speech APIs**: Web Speech recognition works best in Chromium/Chrome and depends on browser-provided speech services. Firefox/Safari or offline environments automatically fall back to text input and sample buttons.
- **No Cellular Interception**: Browsers cannot tap cellular audio; call checking requires speakerphone or pasted/live mic audio.
- **Independent Tool**: Does not submit directly to `cybercrime.gov.in` or bank APIs; the user files the generated PDF on the official portal.

---

## 3-Minute Demo Script

See [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md) for the full presenter walkthrough.

