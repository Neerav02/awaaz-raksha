import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { TOKENS } from '../../src/theme/tokens';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hex1: string, hex2: string): number {
  const l1 = relativeLuminance(hex1);
  const l2 = relativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function rgbToHue(r: number, g: number, b: number): number {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  if (d === 0) return 0;
  let h = 0;
  if (max === rn) h = ((gn - bn) / d) % 6;
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  h = Math.round(h * 60);
  return h < 0 ? h + 360 : h;
}

function collectFiles(dir: string, exts: string[]): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full, exts));
    } else if (exts.some((e) => entry.name.endsWith(e))) {
      results.push(full);
    }
  }
  return results;
}

describe('T-DESIGN & T-SAFE string scan', () => {
  const srcDir = path.resolve(__dirname, '../../src');
  const files = collectFiles(srcDir, ['.ts', '.tsx', '.css']);

  it('has zero forbidden CSS effects (gradient, backdrop-filter, blur)', () => {
    for (const file of files) {
      const raw = fs.readFileSync(file, 'utf8');
      const content = raw.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect(content).not.toMatch(/gradient/i);
      expect(content).not.toMatch(/backdrop-filter/i);
      expect(content).not.toMatch(/blur\(/i);
    }
  });

  it('has zero raw hex colors outside theme/tokens.ts and index.css', () => {
    for (const file of files) {
      const norm = file.replace(/\\/g, '/');
      if (norm.endsWith('/src/theme/tokens.ts') || norm.endsWith('/src/index.css')) {
        continue;
      }
      const content = fs.readFileSync(file, 'utf8');
      const hexMatches = content.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
      expect(hexMatches, `Found raw hex in ${file}`).toEqual([]);
    }
  });

  it('has zero purple, blue, or green hues in design tokens', () => {
    for (const [name, hex] of Object.entries(TOKENS.colors)) {
      const [r, g, b] = hexToRgb(hex);
      const hue = rgbToHue(r, g, b);
      // Green/Teal/Blue/Purple/Indigo fall in hue 80..320
      const isForbiddenHue = hue >= 80 && hue <= 320;
      expect(isForbiddenHue, `Token ${name} (${hex}) has forbidden hue ${hue}`).toBe(false);
    }
  });

  it('meets 4.5:1+ WCAG AA contrast for all text/background pairs', () => {
    const pairs: Array<[string, string, string]> = [
      ['ink on cream', TOKENS.colors.ink, TOKENS.colors.cream],
      ['ink on surface', TOKENS.colors.ink, TOKENS.colors.surface],
      ['ink on creamDark', TOKENS.colors.ink, TOKENS.colors.creamDark],
      ['inkMuted on surface', TOKENS.colors.inkMuted, TOKENS.colors.surface],
      ['marigoldInk on marigold', TOKENS.colors.marigoldInk, TOKENS.colors.marigold],
      ['marigoldInk on marigoldFixed', TOKENS.colors.marigoldInk, TOKENS.colors.marigoldFixed],
      ['alert on surface', TOKENS.colors.alert, TOKENS.colors.surface],
      ['surface on ink', TOKENS.colors.surface, TOKENS.colors.ink],
      ['surface on alert', TOKENS.colors.surface, TOKENS.colors.alert],
    ];

    for (const [label, fg, bg] of pairs) {
      const ratio = contrastRatio(fg, bg);
      expect(ratio, `${label} contrast ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('never asks the user for OTP or PIN in i18n strings', () => {
    const i18nFile = path.join(srcDir, 'engine/i18n.ts');
    const content = fs.readFileSync(i18nFile, 'utf8');
    expect(content).not.toMatch(/enter\s+your\s+otp/i);
    expect(content).not.toMatch(/what\s+is\s+your\s+(?:otp|pin)/i);
    expect(content).not.toMatch(/(?<!do\s+not\s+)(?<!never\s+)share\s+your\s+(?:otp|pin)/i);
  });
});

