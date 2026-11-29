import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const SCREENSHOT_DIR = path.resolve(process.cwd(), 'docs/screenshots');

test.beforeAll(() => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
});

test.describe('Full Workflow: Landing -> Sign-Up -> Personalized Dashboard -> Report & Call Check', () => {
  test('Completes onboarding, role dashboard, report persistence, call check, and captures 360px & 1280px screenshots', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.addInitScript(() => {
      delete (window as unknown as Record<string, unknown>).SpeechRecognition;
      delete (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
    });

    // 1. Landing Page (1280px)
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Awaaz Raksha — Report Cyber Fraud/i })).toBeVisible();
    await expect(page.locator('a[href="tel:1930"]').first()).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'landing-1280.png'), fullPage: true });

    // 2. Sign-Up / Onboarding
    await page.getByRole('button', { name: /Get Started & Personalize/i }).click();
    await expect(page.getByRole('heading', { name: /Set Up Your Assistance Dashboard/i })).toBeVisible();
    await page.getByLabel(/Your Name \*/i).fill('Ramesh Sharma');
    await page.getByLabel(/Trusted Family Member/i).fill('Priya - 9811122233');
    await page.getByRole('button', { name: /Senior Citizen/i }).click();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'signup-1280.png'), fullPage: true });
    await page.getByRole('button', { name: /Create Profile & Open Dashboard/i }).click();

    // 3. Personalized Senior Citizen Dashboard
    await expect(page.getByRole('heading', { name: /Welcome, Ramesh Sharma/i })).toBeVisible();
    await expect(page.getByText(/Senior Citizen Voice-First Mode/i)).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'dashboard-senior-1280.png'), fullPage: true });

    // 4. Report a Fraud -> Sample -> Confirm -> Saved to Local DB
    await page.getByRole('button', { name: /Speak Now: Report a Fraud/i }).click();
    await expect(page.getByText(/Voice input is unavailable in this browser/i)).toBeVisible();
    await page.getByRole('button', { name: /Sample: Hindi-English CBI call/i }).click();
    await expect(page.getByText('INR 40,000', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: /Confirm & Generate Documents/i }).click();
    await expect(page.getByText('AI key not set, using local extraction')).toBeVisible();

    // Return to Dashboard and verify saved case appears in Local DB list
    await page.getByRole('button', { name: /Back to Dashboard/i }).click();
    await expect(page.getByText(/SBI \(INR 40,000\)/i)).toBeVisible();

    // 5. Check a Suspicious Call -> Save Check to Dashboard
    await page.getByRole('button', { name: /Check a Suspicious Call/i }).click();
    await page.getByLabel(/Or paste what the caller said/i).fill('Install AnyDesk and tell no one');
    await page.getByRole('button', { name: 'Check', exact: true }).click();
    await expect(page.getByText(/Do not share your OTP or transfer money/i)).toBeVisible();
    await page.getByRole('button', { name: /Save Check to Dashboard/i }).click();
    await page.getByRole('button', { name: /Back to Dashboard/i }).click();
    await expect(page.getByText(/2 warning signs/i)).toBeVisible();

    // 6. Mobile 360px overflow check & screenshots
    await page.setViewportSize({ width: 360, height: 800 });
    const noOverflowMobile = await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth
    );
    expect(noOverflowMobile).toBe(true);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'dashboard-360.png'), fullPage: true });

    expect(consoleErrors).toEqual([]);
  });

  test('T-A11Y: Keyboard-only completion from Landing quick report', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    const reportBtn = page.getByRole('main').getByRole('button', { name: /Report a Fraud/i });
    await reportBtn.focus();
    await page.keyboard.press('Enter');

    const textArea = page.getByLabel(/Or type \/ paste what happened/i);
    await textArea.focus();
    await page.keyboard.type('I lost 40,000 from SBI via PhonePe UTR 412345678901');
    await page.getByRole('button', { name: /Add Details/i }).focus();
    await page.keyboard.press('Enter');

    await expect(page.getByText('INR 40,000', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: /Confirm & Generate Documents/i }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: /Download Complaint PDF/i })).toBeVisible();
  });
});
