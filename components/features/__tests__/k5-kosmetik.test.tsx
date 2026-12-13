// K5 (kosmetik) — butir yang bisa diuji: 1 (ruang FAB), 2 (header Aktivitas), 5 (pilihan tahun Operasional).
// Pola: store nyata, firebase/db di-mock (sama seperti t10/t13-screens).
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';

const nav = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
vi.mock('@/lib/firebase', () => ({ auth: {}, db: {}, default: {} }));
vi.mock('next/navigation', () => ({ useRouter: () => nav, usePathname: () => '/operasional' }));
vi.mock('@/components/ui/Toast', () => ({ showToast: vi.fn(), showToastUndo: vi.fn(), default: () => null }));
vi.mock('@/lib/db', async (orig) => ({ ...(await orig<typeof import('@/lib/db')>()), persistPayment: vi.fn(), saveDB: vi.fn() }));

import { useAppStore } from '@/store/useAppStore';
import { DEFAULT_APP_DATA } from '@/lib/db';
import { DEFAULT_SETTINGS } from '@/types';
import { getYears } from '@/lib/constants';
import { createTranslator } from '@/lib/i18n';
import LogView from '../log/LogView';
import OperasionalView from '../operasional/OperasionalView';

const Y = 2026, M = 9;
const at = (d: number, h = 10) => new Date(Y, M, d, h).getTime();

function setup(language: 'id' | 'en') {
  useAppStore.setState({
    appData: {
      ...DEFAULT_APP_DATA,
      krsMembers: ['ABIL'], slkMembers: [], zoneMembers: {}, payments: {}, memberInfo: {}, freeMembers: {}, deletedMembers: {},
      operasional: {},
      activityLog: [
        { action: '[PAY] Bayar ABIL', detail: 'Rp 100.000', user: 'owner', ts: at(18, 10) },
        { action: 'Login owner', detail: '', user: 'owner', ts: at(17, 8) },
        { action: '[OPS] Update operasional', detail: 'Oktober 2026', user: 'owner', ts: at(1, 8) },
      ],
    },
    uid: '', userEmail: 'a@b.c', userName: 'Owner',
    settings: { ...DEFAULT_SETTINGS, language, customZones: [], hiddenZones: [], pinEnabled: false, pin: '' },
    syncStatus: 'ok', theme: 'dark', globalLocked: false, lockedEntries: {},
    opsYear: Y, opsMonth: M, logSearch: '', logType: 'all',
    confirmDialog: { open: false, icon: '', title: '', yesLabel: '', cb: null },
  } as never);
}

beforeEach(() => { localStorage.clear(); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('K5-5 Operasional: pilihan tahun = sumber yang sama dengan layar lain (getYears)', () => {
  it('Operasional menampilkan SEMUA tahun getYears() (2023–…), bukan hanya ≥ 2026', () => {
    setup('id');
    render(<OperasionalView />);
    const sel = screen.getByRole('combobox', { name: createTranslator('id')('ops.yearAria') });
    const shown = within(sel).getAllByRole('option').map(o => +(o as HTMLOptionElement).value);
    expect(shown).toEqual(getYears());
    expect(shown[0]).toBe(2023);
  });
});

describe('K5-2 Aktivitas: header jumlah dan catatan 30 hari dipisah', () => {
  it('id: jumlah dan catatan adalah dua elemen terpisah (tidak menempel), makna teks sama', () => {
    setup('id');
    render(<LogView />);
    const count = screen.getByTestId('log-count');
    const note = screen.getByTestId('log-note');
    expect(count).toHaveTextContent(/^3 dari 3$/);
    expect(note).toHaveTextContent(/^Catatan dihapus otomatis setelah 30 hari$/);
    expect(count.contains(note)).toBe(false);
  });
  it('en: sama, tanpa awalan "LOG ·" yatim', () => {
    setup('en');
    render(<LogView />);
    expect(screen.getByTestId('log-count')).toHaveTextContent(/^3 of 3$/);
    expect(screen.getByTestId('log-note')).toHaveTextContent(/^Auto-deleted after 30 days$/);
  });
});

describe('K5-1 ruang FAB (FabSpace) cukup di semua mode', () => {
  const ui = readFileSync('styles/ui.css', 'utf8');
  const tokens = readFileSync('styles/tokens.css', 'utf8');
  const rule = (sel: string) => ui.split('\n').find(l => l.trimStart().startsWith(sel + ' {')) ?? '';

  it('ukuran FAB menjadi token --fab-size (56px; 64px pada teks besar)', () => {
    expect(tokens).toMatch(/--fab-size\s*:\s*56px/);
    expect(ui).toMatch(/html\[data-text-size="large"\]\s*\{[^}]*--fab-size\s*:\s*64px/);
    expect(rule('.wp-fab')).toContain('var(--fab-size)');
  });
  it('tinggi .wp-fab-space dihitung dari ukuran FAB (bukan angka tetap 72px)', () => {
    const r = rule('.wp-fab-space');
    expect(r).toContain('var(--fab-size)');
    expect(r).not.toMatch(/height:\s*72px/);
  });
  it('mode sidebar ≥ 720px (padding bawah #content = 0, FAB 24px dari tepi) mendapat ruang tambahan', () => {
    expect(ui).toMatch(/@media \(min-width: 720px\)\s*\{[^}]*\.wp-app\[data-nav="sidebar"\] \.wp-fab-space\s*\{[^}]*var\(--fab-size\)/);
  });
});
