// lib/__tests__/v11-11-2-guard.test.ts — pengawal v11.11.2
//   - lencana (badge) di Pengaturan: hanya chip hijau (aktif/nilai dipakai) atau abu berkontras jelas (nonaktif)
//   - Pendapatan Bersih di Operasional: baris datar (tanpa kotak di dalam kartu)
//   - minimatch di-override agar npm audit bersih
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8');

// ── kontras WCAG dari token asli (styles/tokens.css) ──
function block(css: string, startPat: RegExp): string {
  const m = startPat.exec(css); if (!m) throw new Error('blok tema tidak ketemu: ' + startPat);
  return css.slice(m.index, css.indexOf('\n}', m.index));
}
const tok = (b: string, name: string) => b.match(new RegExp('--' + name + '\\s*:\\s*(#[0-9A-Fa-f]{6})'))?.[1] as string;
const lum = (h: string) => {
  const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const mix = (fg: string, bg: string, p: number) =>
  '#' + [1, 3, 5].map(i => Math.round(parseInt(fg.slice(i, i + 2), 16) * p + parseInt(bg.slice(i, i + 2), 16) * (1 - p)).toString(16).padStart(2, '0')).join('');

describe('Badge "off" (nonaktif / belum diatur) — terbaca di tiga tema', () => {
  const css = read('styles/tokens.css');
  const themes: Record<string, RegExp> = { Gelap: /^:root\s*\{/m, Terang: /^body\.light\s*\{/m, Emas: /^body\.gold\s*\{/m };
  for (const [name, pat] of Object.entries(themes)) {
    it(`${name}: teks pada chip abu berkontras ≥ 4.5:1`, () => {
      const b = block(css, pat);
      const bg = mix(tok(b, 'txt3'), tok(b, 'card'), 0.16);   // sama dengan .wp-badge--off: txt3 16% di atas kartu
      expect(contrast(tok(b, 'txt2'), bg)).toBeGreaterThanOrEqual(4.5);
    });
  }
  it('gaya .wp-badge--off memakai token yang diuji di atas', () => {
    const rule = read('styles/ui.css').match(/\.wp-badge--off\s*\{[^}]*\}/)?.[0] || '';
    expect(rule).toMatch(/color-mix\(in srgb,var\(--txt3\) 16%,transparent\)/);
    expect(rule).toMatch(/color:\s*var\(--txt2\)/);
  });
});

describe('Pengaturan — tidak ada lencana netral (putih di atas putih)', () => {
  const dir = 'components/features/settings';
  const files = readdirSync(join(ROOT, dir)).filter(f => f.endsWith('.tsx'));
  it('tidak ada <Badge> bervarian netral di komponen Pengaturan', () => {
    const bad = files.filter(f => /<Badge[^>]*variant=(\{[^}]*'neutral'[^}]*\}|"neutral")/.test(read(`${dir}/${f}`)));
    expect(bad).toEqual([]);
  });
  it('SettingsRow hanya memakai varian lunas / off dan tidak menerima warna mentah', () => {
    const src = read(`${dir}/SettingsRow.tsx`);
    expect(src).toContain("badgeTone === 'off' ? 'off' : 'lunas'");
    expect(src).not.toMatch(/badgeColor|color=\{/);
  });
  it('modal Akun: Email dan Google yang tertaut sama-sama hijau (indikator aktif)', () => {
    const src = read('components/modals/AccountModal.tsx');
    expect(src).toMatch(/isEmailLinked && <Badge variant="lunas"/);
    expect(src).toMatch(/isGoogleLinked && <Badge variant="lunas"/);
  });
});

describe('Operasional — Pendapatan Bersih = baris datar', () => {
  it('.net tidak punya bingkai, latar, radius, padding, atau margin sendiri', () => {
    const css = read('components/features/operasional/operasional.module.css');
    const rule = css.match(/\n\.net\s*\{[^}]*\}/)?.[0] || '';
    expect(rule).not.toBe('');
    expect(rule).not.toMatch(/border|background|radius|padding|margin/);
    expect(css).not.toMatch(/\.netNeg\s*\{/);   // tidak ada lagi latar/bingkai untuk keadaan negatif
  });
});

describe('Dependensi — minimatch di-override', () => {
  it('package.json memuat override minimatch ≥ 11.0.1 (celah GHSA-g3hv-75wg-m249 di perkakas ESLint)', () => {
    const pkg = JSON.parse(read('package.json'));
    expect(pkg.overrides.minimatch).toBe('>=11.0.1');
  });
});
