// K5 butir 4 — warna Grafik di tema Emas harus terbaca. Sumber warna kanvas = token (lib/design-tokens.ts), bukan hex baru.
// Kontras WCAG: teks sumbu/legenda kecil (10px) ≥ 4,5:1 terhadap latar kartu Emas.
import { describe, it, expect } from 'vitest';
import { chartTheme, hexToRgb, SURFACE_GOLD, TEXT_GOLD, TEXT, TEXT_LIGHT } from '@/lib/design-tokens';

const lin = (c: number) => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = (hex: string) => { const [r, g, b] = hexToRgb(hex)!; return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); };
const contrast = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

describe('K5-4 chartTheme(Emas)', () => {
  const gold = chartTheme(true, 'gold');
  it('teks sumbu (tick) terbaca di atas kartu Emas (≥ 4,5:1) — juga di atas kartu paling terang (card2)', () => {
    expect(contrast(gold.tickColor, SURFACE_GOLD.bg2)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(gold.tickColor, SURFACE_GOLD.bg3)).toBeGreaterThanOrEqual(4.5);
  });
  it('teks legenda terbaca (≥ 4,5:1)', () => {
    expect(contrast(gold.legendColor, SURFACE_GOLD.bg2)).toBeGreaterThanOrEqual(4.5);
  });
  it('warna tick berasal dari token teks Emas, bukan hex baru', () => {
    expect(Object.values(TEXT_GOLD)).toContain(gold.tickColor);
  });
  it('garis kisi memakai nada emas (token border Emas), bukan putih dingin seperti tema Gelap', () => {
    expect(gold.gridColor).toBe(SURFACE_GOLD.border);
    expect(gold.gridColor).not.toBe(chartTheme(true, 'dark').gridColor);
  });
});

describe('K5-4 tema Terang & Gelap TIDAK berubah', () => {
  it('Gelap', () => {
    const p = chartTheme(true, 'dark');
    expect(p.tickColor).toBe(TEXT.txt3);
    expect(p.legendColor).toBe(TEXT.txt2);
    expect(p.gridColor).toBe('rgba(255,255,255,0.06)');
  });
  it('Terang', () => {
    const p = chartTheme(false, 'light');
    expect(p.tickColor).toBe(TEXT_LIGHT.txt3);
    expect(p.legendColor).toBe(TEXT_LIGHT.txt2);
    expect(p.gridColor).toBe('rgba(0,0,0,0.07)');
  });
});
