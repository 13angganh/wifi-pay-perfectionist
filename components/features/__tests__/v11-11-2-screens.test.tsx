// v11.11.2 — layar: semua lencana di daftar Pengaturan konsisten (hijau = aktif/nilai dipakai, abu = nonaktif)
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('@/lib/firebase', () => ({ auth: {}, db: {}, default: {} }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => '/settings' }));
vi.mock('@/components/ui/Toast', () => ({ showToast: vi.fn(), showToastUndo: vi.fn(), default: () => null }));

import { useAppStore } from '@/store/useAppStore';
import { emptyAppData } from '@/lib/db';
import { DEFAULT_SETTINGS } from '@/types';
import SettingsView from '@/components/features/settings/SettingsView';

function setup(over: Record<string, unknown> = {}, name = 'Owner') {
  useAppStore.setState({
    appData: { ...emptyAppData(), krsMembers: ['ABIL'] }, uid: 'u1', userEmail: 'a@b.c', userName: name,
    settings: { ...DEFAULT_SETTINGS, language: 'id', customZones: [], hiddenZones: [], pinEnabled: false, biometricEnabled: false, autoDate: false, ...over },
    syncStatus: 'ok', theme: 'dark', globalLocked: false, lockedEntries: {},
  } as never);
}
const rowOf = (re: RegExp) => screen.getByRole('button', { name: re });
async function openAll(u: ReturnType<typeof userEvent.setup>) {
  for (const g of ['Akun', 'Keamanan', 'Manajemen', 'Data', 'Tampilan']) await u.click(screen.getByRole('button', { name: new RegExp(`^${g}`) }));
}

beforeEach(() => { localStorage.clear(); });

describe('daftar Pengaturan — lencana konsisten', () => {
  it('SEMUA lencana berupa chip hijau (lunas) atau abu (off); tidak ada yang netral polos', async () => {
    setup();
    const { container } = render(<SettingsView />);
    await openAll(userEvent.setup());
    const badges = Array.from(container.querySelectorAll('.wp-badge'));
    expect(badges.length).toBeGreaterThanOrEqual(8);
    const bad = badges.filter(b => !b.classList.contains('wp-badge--lunas') && !b.classList.contains('wp-badge--off'));
    expect(bad.map(b => b.textContent)).toEqual([]);
  });

  it('nilai yang sedang dipakai (jumlah zona, Tema, Ukuran Teks, Navigasi, Notifikasi Singkat, Bahasa) = hijau', async () => {
    setup();
    render(<SettingsView />);
    await openAll(userEvent.setup());
    for (const re of [/Zona/, /Tema Tampilan/, /Ukuran Teks/, /Mode Navigasi/, /Posisi Notifikasi Singkat/, /Bahasa/]) {
      const badge = within(rowOf(re)).getByText(/./, { selector: '.wp-badge' });
      expect(badge.className, String(re)).toContain('wp-badge--lunas');
    }
  });

  it('nonaktif / belum diatur = abu; aktif = hijau (PIN, Sidik Jari, Tanggal Otomatis, Nama)', async () => {
    setup({}, '');
    const { unmount } = render(<SettingsView />);
    await openAll(userEvent.setup());
    for (const re of [/PIN Keamanan/, /Sidik Jari/, /Tanggal Bayar Otomatis/, /Nama Tampilan/]) {
      expect(within(rowOf(re)).getByText(/./, { selector: '.wp-badge' }).className, String(re)).toContain('wp-badge--off');
    }
    unmount();
    setup({ pinEnabled: true, biometricEnabled: true, autoDate: true }, 'Budi');
    render(<SettingsView />);
    await openAll(userEvent.setup());
    for (const re of [/PIN Keamanan/, /Sidik Jari/, /Tanggal Bayar Otomatis/, /Nama Tampilan/]) {
      expect(within(rowOf(re)).getByText(/./, { selector: '.wp-badge' }).className, String(re)).toContain('wp-badge--lunas');
    }
  });
});
