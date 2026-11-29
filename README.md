# Awaaz Raksha

**Voice-first civic cyber-fraud assistance web app for India.**

Awaaz Raksha helps a frightened person—often elderly or uncomfortable with English—speak in **Hindi (`hi-IN`), Tamil (`ta-IN`), Bengali (`bn-IN`), Telugu (`te-IN`), or English (`en-IN`)** (including code-mixed speech) and turn what happened into a structured cybercrime complaint PDF, a generic bank dispute template, a Golden Hour checklist, and a pre-filled family alert. It also includes a speakerphone/microphone suspicious-call checker.

> **Important Civic Notice:** Awaaz Raksha is an **independent citizen-assistance tool**, **not** a government app. It never investigates cases, freezes bank accounts, or promises money recovery. Always dial **1930** and your bank immediately.

---

## Table of Contents

1. [Why Awaaz Raksha Is Unique](#why-awaaz-raksha-is-unique)
2. [Core Features](#core-features)
3. [System Design & Architecture](#system-design--architecture)
4. [Data Workflows](#data-workflows)
5. [Design, Typography & Motion System](#design-typography--motion-system)
6. [Folder Structure](#folder-structure)
7. [Quick Start & Commands](#quick-start--commands)
8. [Verification & Test Coverage](#verification--test-coverage)
9. [Honest Limitations](#honest-limitations)
10. [Documentation & Demo Script](#documentation--demo-script)

---

## Why Awaaz Raksha Is Unique

| Challenge in Real Cyber-Fraud | How Awaaz Raksha Solves It |
| :--- | :--- |
| **Panic during the Golden Hour** | Persistent **Call 1930** (`tel:1930`) button on every screen + urgent bank-call banner + live Golden Hour timer checklist. |
| **English-only, text-heavy forms** | Native-script language picker (`हिंदी`, `தமிழ்`, `বাংলা`, `తెలుగు`, `English`), spoken prompts, and a local Indian number engine that understands `chalis hazaar`, `paanch lakh`, `நாற்பதாயிரம்`, `চল্লিশ হাজার`, `నలభై వేలు`, and voice corrections (`"40,000 not 4,000"`). |
| **Elderly & family helper needs** | Onboarding creates **role-specific dashboards** (*Citizen*, *Senior Citizen Voice-First*, *Family Helper*) backed by a structured per-user local database. |
| **OTP / PIN leaks under stress** | Never asks for OTP or PIN; if a user speaks one (`"my OTP is 482913"`), `maskSensitiveCodes()` immediately masks the digits (`******`) and raises a warning. |
| **Zero API keys / zero external lock-in** | Runs end-to-end with **no `.env` file**, **no secret keys**, and **no external CDN/font requests** (`@fontsource` bundled locally). |

---

## Core Features

### 1. Landing, Onboarding & Role-Based Dashboards
- **Landing Page (`src/components/LandingView.tsx`)**: Editorial overview, 3-step guide, native-script language selector, privacy notice, and quick-login cards for saved local profiles.
- **Profile Setup (`src/components/SignupOnboardingView.tsx`)**: Captures name, optional `+91` mobile, optional trusted family contact, preferred language, role (*Citizen*, *Senior Citizen*, *Family Helper*), and primary need.
- **Personalized Dashboard (`src/components/DashboardView.tsx`)**: Role-tailored guidance, 3-metric activity summary (*Saved Fraud Reports*, *Call Checks Run*, *Trusted Family Contact*), saved fraud reports table, and call-check history.

### 2. Report a Fraud (`src/components/ReportFlowView.tsx`)
- **Voice & Fallback Input (`src/components/MicPanel.tsx`)**: Circular amber mic button with 4 clear states (`Listening`, `Processing`, `Speaking`, `Error`), live transcript, text input fallback, and 5 labelled `Sample:` complaints.
- **Ruled 8-Field Incident Ledger (`src/components/SummaryCard.tsx`)**: Extracts `amount`, `date`, `time`, `bank`, `transactionId`, `upiApp`, `scammerPhone`, and `contactMethod` without guessing; uncertain values (e.g., short UTRs or relative dates) are flagged `Needs check` and editable inline.
- **Guided Q&A & Read-Back (`src/components/QuestionFlow.tsx`)**: Asks at most 8 short questions (1 per missing field, with `Skip / I don't know`), then reads back the amount and transaction ID digit-by-digit (`"Is this correct?"`).
- **Documents & Urgent Action (`src/components/ResultsPanel.tsx`)**:
  - **Complaint PDF** (`<= 2` pages, confirmed details only, timeline, `https://cybercrime.gov.in/` footer) generated in under 5 seconds via `jsPDF`.
  - **Generic Bank Dispute Request** (PDF + copyable text, explicitly labelled *not an official bank form*).
  - **Golden Hour Checklist** with a running timer.
  - **Tell My Family** pre-filled `wa.me` / `sms:` links (sent only if the user taps send).
  - **Save on This Device** and **Delete Everything** controls.

### 3. Check a Suspicious Call (`src/components/CallCheckView.tsx`)
- **Honest Disclosure**: Clearly states it works via microphone or speakerphone and **cannot** intercept cellular calls.
- **Labelled Sample Digital Arrest Call**: 35-second scripted fake CBI call (text + synthesized voice).
- **6 Warning-Sign Categories (`src/engine/detect.ts`)**: Authority impersonation (Police/CBI/Customs/Bank), credential requests (OTP/UPI PIN/card), arrest/legal threats, urgent transfer demands, isolation orders (*stay on call / tell no one*), and remote-access app requests (*AnyDesk, TeamViewer, QuickSupport*).
- **False-Positive Guard**: Ignores genuine bank warnings like `"Never share your OTP with anyone"` and `"If not done by you, call your bank"`.
- **3-Block Risk Meter & Spoken Alert**: Displays `Low` / `Medium` / `High` with highlighted evidence phrases and speaks a warning alert when 2+ signs are detected.

---

## System Design & Architecture

```text
+-------------------------------------------------------------------------+
|                        Browser Client (React 18 + TS)                   |
|                                                                         |
|  +------------------+   +-------------------+   +--------------------+  |
|  |  UI Views        |   |  Local NLP Engine |   |  Voice & Safety    |  |
|  |  - Landing       |-->|  - numbers.ts     |   |  - recognition.ts  |  |
|  |  - Onboarding    |   |  - extract.ts     |   |  - speech.ts       |  |
|  |  - Dashboard     |   |  - detect.ts      |   |  - safety.ts (OTP) |  |
|  |  - ReportFlow    |   |  - i18n.ts (5x)   |   +--------------------+  |
|  |  - CallCheck     |   +-------------------+                           |
|  +--------+---------+             |             +--------------------+  |
|           |                       +------------>|  PDF Generator     |  |
|           v                                     |  - generator.ts    |  |
|  +------------------------------------------+   |    (jsPDF <= 2p)   |  |
|  |  Local Structured DB (src/db/localDb.ts) |   +--------------------+  |
|  |  localStorage key: awaaz_raksha_db_v2    |                           |
|  |  - profiles[] / cases[] / callChecks[]   |                           |
|  +------------------------------------------+                           |
+-------------------------------------------------------------------------+
                                    |
                     Served as static bundle (dist/)
                                    |
+-------------------------------------------------------------------------+
|               Node.js 22 + Express Server (server/index.js)             |
|               Port 3000  |  GET /api/health  |  SPA Fallback            |
+-------------------------------------------------------------------------+
```

---

## Data Workflows

### 1. User Journey & Local Database Workflow

```mermaid
flowchart LR
    A["Landing Page"] -->|"Quick Access"| D["Report a Fraud / Call Check"]
    A -->|"Get Started"| B["Onboarding (Name, Lang, Role, Need)"]
    B -->|"createProfile()"| DB[("localDb.ts\nawaaz_raksha_db_v2")]
    DB --> C["Role-Specific Dashboard\n(Citizen / Senior / Helper)"]
    C -->|"New or Saved Case"| D
    D -->|"saveFraudCase() / saveCallCheck()"| DB
    C -->|"Delete Everything"| W["wipeAllDatabase()"]
```

### 2. Voice-to-Document Extraction Pipeline

```mermaid
flowchart TD
    S["Voice (Web Speech API) or Text / Sample"] --> M["maskSensitiveCodes()"]
    M -->|"OTP/PIN found"| W["Mask digits (******) + Show Red Warning"]
    M --> E["extractFraudFields() + parseAmount()"]
    E --> L["8-Field Incident Ledger"]
    L -->|"Missing fields"| Q["QuestionFlow (1 short question/field, max 8)"]
    Q --> L
    L -->|"Read-back & Confirm"| P["createComplaintPdf() + createBankDisputePdf()"]
    P --> G["Golden Hour Checklist + wa.me / sms: Family Alert"]
```

---

## Design, Typography & Motion System

- **Palette (`src/theme/tokens.ts`)**: Warm alabaster (`#fff8f5` / `#ffffff` / `#faf2ee`), warm sand `1px` hairline borders (`#d8c3ad`), espresso charcoal ink (`#1e1b19` / `#534434`), warm amber (`#f59e0b` with `#2a1700` text) for the mic and active markers, and emergency red (`#b6191a`) for **Call 1930** and alerts. Zero CSS gradients, zero blur/glassmorphism, and zero purple/blue/green hues.
- **Typography (`src/theme/fonts.ts`)**: Locally bundled `@fontsource/noto-sans` alongside `@fontsource/noto-sans-devanagari`, `@fontsource/noto-sans-tamil`, `@fontsource/noto-sans-bengali`, and `@fontsource/noto-sans-telugu`.
- **Motion & Accessibility**: Calm state transitions (`transition-colors`), visible high-contrast focus outlines (`*:focus-visible`), `56px+` tap targets on primary controls, and full keyboard navigation.

---

## Folder Structure

```text
awaaz-raksha/
├── Dockerfile                 # Multi-stage Node 22 Alpine build
├── docker-compose.yml         # Maps 3000:3000 with zero required env vars
├── .env.example               # Placeholder config only (VITE_AI_KEY, PORT)
├── index.html
├── package.json
├── tailwind.config.js         # Custom design tokens only
├── playwright.config.ts
├── vitest.config.ts
├── server/
│   └── index.js               # Express static server + /api/health on :3000
├── src/
│   ├── App.tsx                # Top-level state & screen routing
│   ├── index.css              # CSS custom properties & base typography
│   ├── main.tsx
│   ├── components/
│   │   ├── Call1930Bar.tsx    # Persistent header, nav, language & Call 1930
│   │   ├── LandingView.tsx
│   │   ├── SignupOnboardingView.tsx
│   │   ├── DashboardView.tsx
│   │   ├── ReportFlowView.tsx
│   │   ├── MicPanel.tsx
│   │   ├── SummaryCard.tsx
│   │   ├── QuestionFlow.tsx
│   │   ├── ResultsPanel.tsx
│   │   ├── CallCheckView.tsx
│   │   ├── LanguagePicker.tsx
│   │   └── Icons.tsx          # Inline 2px stroke SVG icon set
│   ├── db/
│   │   └── localDb.ts         # Versioned localStorage repository per user
│   ├── engine/
│   │   ├── numbers.ts         # Multilingual Indian number & correction parser
│   │   ├── extract.ts         # 8-field rule-based extractor & validation
│   │   ├── detect.ts          # 6-category suspicious call detector
│   │   └── i18n.ts            # Translations for hi, ta, bn, te, en
│   ├── voice/
│   │   ├── recognition.ts     # Web Speech API wrapper + silence timer
│   │   ├── speech.ts          # speechSynthesis wrapper + digit-by-digit helper
│   │   └── safety.ts          # OTP / PIN masking
│   ├── pdf/
│   │   └── generator.ts       # jsPDF complaint & bank dispute generator
│   ├── theme/
│   │   ├── tokens.ts
│   │   └── fonts.ts
│   └── data/
│       └── samples.ts         # Labelled sample complaints & digital arrest call
├── tests/
│   ├── unit/                  # 8 Vitest suites (numbers, extract, detect, etc.)
│   └── e2e/                   # Playwright UI, fallback, a11y & screenshot tests
└── docs/
    ├── PITCH.md               # 4-slide text pitch deck
    ├── DEMO_SCRIPT.md         # 3-minute live demo walkthrough
    ├── TEST_REPORT.md         # Automated results + manual Chrome checklist
    └── screenshots/           # Verified 360px & 1280px screenshots
```

---

## Quick Start & Commands

### One-Command Docker Start (Recommended)

```bash
docker compose up --build
```

Open **http://localhost:3000**. No `.env` file or secret keys are required.

### Local Development & Testing

```bash
npm install          # Install dependencies
npm run dev          # Start Vite dev server
npm run build        # TypeScript check + production build (dist/)
npm start            # Start Express server on port 3000
npm test             # Run all 8 Vitest unit test suites (29 tests)
npm run test:e2e     # Run Playwright E2E, fallback, a11y & screenshot tests
```

---

## Verification & Test Coverage

- **Unit Tests (`npm test`)**: **8/8 files, 29/29 tests passing** (`T-NUM`, `T-PHONE`, `T-EXT`, `T-QA`, `T-CALL`, `T-SAFE`, `T-PDF`, `T-DESIGN`, and local database isolation).
- **E2E & Accessibility (`npm run test:e2e`)**: **2/2 Playwright tests passing** against the live Docker container on `http://localhost:3000` (speech-unavailable fallback, full onboarding-to-dashboard flow, keyboard-only completion, zero console errors, zero overflow at `360px` and `1280px`).
- **Full Report**: See [docs/TEST_REPORT.md](file:///d:/awaaz-raksha/docs/TEST_REPORT.md).

---

## Honest Limitations

- **Browser Speech APIs**: Live `SpeechRecognition` works best in Chromium/Chrome and relies on browser speech services; unsupported browsers automatically fall back to text input and labelled samples.
- **No Cellular Interception**: Web apps cannot tap cellular audio; call checking requires speakerphone or pasted/live microphone audio.
- **Independent Tool**: Generates documents locally and does **not** submit directly to `cybercrime.gov.in` or bank APIs.

---

## Documentation & Demo Script

- **3-Minute Demo Script**: [docs/DEMO_SCRIPT.md](file:///d:/awaaz-raksha/docs/DEMO_SCRIPT.md)
- **Pitch Deck (Text)**: [docs/PITCH.md](file:///d:/awaaz-raksha/docs/PITCH.md)
- **Test Report & Manual Checklist**: [docs/TEST_REPORT.md](file:///d:/awaaz-raksha/docs/TEST_REPORT.md)
