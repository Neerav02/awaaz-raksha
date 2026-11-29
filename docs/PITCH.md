# Awaaz Raksha — Pitch Deck (Text)

## 1. Problem and Solution
- **Problem:** When cyber-fraud strikes in India (UPI scams, "digital arrest" calls), victims—especially elderly citizens or non-English speakers—panic during the critical Golden Hour. Official portals and bank dispute forms are text-heavy and English-first, causing delays and missed details like the 12-digit UTR.
- **Solution:** Awaaz Raksha is a voice-first civic assistance web app. A user speaks in Hindi, Tamil, Bengali, Telugu, or English; local rule-based NLP extracts the 8 key fields into a ruled ledger, asks at most 8 short questions, reads back the amount and UTR digit-by-digit, and generates a `cybercrime.gov.in` summary PDF, a generic bank dispute template, a Golden Hour checklist, and a family alert. A second mode listens via speakerphone to flag "digital arrest" warning signs in real time.

## 2. Who It Is For and How Many
- **Primary users:** Elderly citizens, first-time smartphone/UPI users, and families across India who are more comfortable speaking Hindi, Tamil, Bengali, or Telugu than filling English web forms under stress.
- **Scale:** India processes over 14 billion UPI transactions per month and receives thousands of daily calls to the 1930 cybercrime helpline. Even a 1% improvement in Golden Hour reporting completeness helps citizens freeze funds faster.

## 3. What It Depends On & Resilience Plan
- **Core extraction & PDF generation:** 100% local TypeScript and `jsPDF` running in the browser. Zero API cost, zero rate limits, works offline once loaded.
- **Browser speech services:** Uses Web Speech API (`SpeechRecognition` and `speechSynthesis`). If a browser lacks support, the user denies mic permission, or speech services fail/become restricted, the app degrades cleanly to text input and one-tap sample buttons.
- **Optional AI (`VITE_AI_KEY`):** Disabled by default (`"AI key not set, using local extraction"`). If added later and it stops or becomes costly, the app automatically continues using the local deterministic engine with zero downtime.

## 4. Launch Plan
- **Week 1–2 (Pilot):** Share as a static/Docker web link with local senior-citizen groups, cyber-awareness volunteers, and bank branch helpdesks; gather feedback on regional number phrases and voice pacing.
- **Month 1:** Add offline PWA caching and more regional bank/UPI aliases based on pilot transcripts.
- **Ongoing:** Keep zero server-side audio storage and zero mandatory API keys so community organizations can self-host with one `docker compose up --build` command.

