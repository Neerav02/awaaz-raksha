/**
 * Awaaz Raksha Design System Tokens — Derived from Google Stitch Export
 *
 * Warm alabaster surfaces (#fff8f5 / #ffffff / #faf2ee), warm sand hairline borders (#d8c3ad),
 * espresso charcoal ink (#1e1b19 / #534434), amber mic/primary accent (#f59e0b),
 * and emergency red (#b6191a) for Call 1930 & scam warnings.
 */
export const TOKENS = {
  colors: {
    cream: '#fff8f5',
    creamDark: '#f4ece8',
    surface: '#ffffff',
    surfaceLow: '#faf2ee',
    border: '#d8c3ad',
    ink: '#1e1b19',
    inkMuted: '#534434',       // 8.7:1 contrast on #ffffff
    marigold: '#f59e0b',       // Amber primary-container
    marigoldInk: '#2a1700',    // 7.9:1 contrast on #f59e0b
    marigoldFixed: '#ffddb8',  // Badge tint
    alert: '#b6191a',          // Emergency red (6.1:1 with #ffffff)
    alertFixed: '#ffdad6',     // Alert badge tint
  },
} as const;

export type ThemeColorKey = keyof typeof TOKENS.colors;
