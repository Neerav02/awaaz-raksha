# Awaaz Raksha — Test Report

## 1. Automated Verification Summary

| ID | Check | Status | Evidence |
| --- | --- | --- | --- |
| H1 | One-command start (`docker compose up --build`) | PASS | Multi-stage `Dockerfile` + `docker-compose.yml` built and started cleanly |
| H2 | Port `3000:3000` serves real home screen | PASS | Verified via Playwright against `http://localhost:3000` |
| H3 | Starts with no `.env` and no secret keys | PASS | Verified with no `.env` file; shows `"AI key not set, using local extraction"` |
| H4 | Zero external services / local `@fontsource` fonts & SVG icons | PASS | `@fontsource/noto-sans*` and `@fontsource/source-serif-4` bundled in `dist/assets/` |
| H5 | No dead buttons, fake integrations, or unlabelled sample data | PASS | All handlers verified in Playwright; sample items explicitly labelled `Sample:` |
| H6 | README with run steps, features, limitations, demo script | PASS | [README.md](../README.md) and [DEMO_SCRIPT.md](DEMO_SCRIPT.md) |
| H7 | At least 300 lines of original code (target 1,500+) | PASS | 3,434 lines across `src/`, `server/`, and `tests/` |
| T-NUM | Multilingual Indian number engine & corrections | PASS | `tests/unit/numbers.test.ts` (4/4 passed) |
| T-PHONE | Phone & UTR validation + `needs_check` flags | PASS | `tests/unit/extract.test.ts` |
| T-EXT | 5 sample spoken complaints (40 fields, >=36 correct, 0 invented) | PASS | `tests/unit/extract.test.ts` (6/6 passed) |
| T-QA | 1 question per missing field, <=8 questions, <=15 words/sentence | PASS | `tests/unit/qa.test.ts` (3/3 passed) |
| T-CALL | Suspicious call signs, Risk Meter, 0 false alarms on 3 genuine SMS | PASS | `tests/unit/detect.test.ts` (5/5 passed) |
| T-SAFE | OTP/PIN masking + zero OTP/PIN requests in app strings | PASS | `tests/unit/safety.test.ts` (2/2 passed) & `design.test.ts` |
| T-PDF | Complaint PDF <=2 pages, <5s, required footer & portal URL | PASS | `tests/unit/pdf.test.ts` (2/2 passed) |
| T-UI | Call 1930 on all routes, 56px+ tap targets, 0 console errors | PASS | `tests/e2e/awaaz-raksha.spec.ts` (2/2 passed) |
| T-DESIGN | Zero gradients/blur, token-only hex, 4.5:1+ contrast, 360px/1280px screenshots | PASS | `tests/unit/design.test.ts` (5/5 passed) + visual review of `docs/screenshots/` |
| T-FALLBACK | Speech unavailable fallback completes full report flow | PASS | `tests/e2e/awaaz-raksha.spec.ts` |
| T-DOCKER | `docker compose up --build`, stop, and rerun with no `.env` | PASS | Container built, stopped (`docker compose down`), and restarted (`docker compose up -d`) |
| T-A11Y | Keyboard-only completion, focus ring, reduced-motion CSS | PASS | `tests/e2e/awaaz-raksha.spec.ts` + `src/index.css` |

---

## 2. Manual Checklist (For Human Verification in Chrome)

- [ ] **M1 (Hindi):** Speak a complaint in Hindi/Hinglish (`hi-IN`) and verify live transcript & extraction.
- [ ] **M2 (Tamil):** Speak a complaint in Tamil (`ta-IN`) and verify recognition/voice availability.
- [ ] **M3 (Bengali):** Speak a complaint in Bengali (`bn-IN`) and verify recognition/voice availability.
- [ ] **M4 (Telugu):** Speak a complaint in Telugu (`te-IN`) and verify recognition/voice availability.
- [ ] **M5 (Voice Correction):** Speak `"the amount was 40,000, not 4,000"` and confirm `INR 40,000` is recorded.
- [ ] **M6 (Mic Denied):** Deny microphone permission in Chrome and verify clear error + text/sample fallback.
- [ ] **M7 (Sample Call):** Click **Play Sample Digital Arrest Call** with speakers on and verify spoken alert after 2+ signs.
- [ ] **M8 (PDFs):** Download and open both `awaaz-raksha-complaint.pdf` and `awaaz-raksha-bank-dispute.pdf`.
- [ ] **M9 (Mobile 360px):** Open on a ~360px phone viewport and verify civic paper-and-ledger feel with no clipping.
- [ ] **M10 (Fresh Clone):** Clone repo on a clean machine, run `docker compose up --build`, and open `http://localhost:3000`.

