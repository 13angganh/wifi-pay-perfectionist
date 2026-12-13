// components/features/__tests__/beranda-status-screens.test.tsx
// K1 + K2 (keputusan pemilik 13 Des 2026) — yang TERLIHAT di Beranda: Gratis tidak dihitung Lunas, ringkasan Aktif,
// "Belum bayar bulan ini" dipisah dari "Tunggakan", dan kartu zona "0/0 Lunas · N Gratis" untuk zona yang semuanya Gratis.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { useAppStore } from '@/store/useAppStore';
import { DEFAULT_APP_DATA } from '@/lib/db';
import { DEFAULT_SETTINGS } from '@/types';
import { getKey } from '@/lib/payment';
import type { AppData } from '@/types';
import DashboardView from '../dashboard/DashboardView';

vi.mock('@/lib/firebase', () => ({ auth: {}, db: {}, default: {} }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

const Y = 2026, M = 9;

function payRange(zone: string, name: string, from: [number, number], to: [number, number], v = 100) {
  const out: Record<string, number> = {};
  for (let y = from[0]; y <= to[0]; y++) {
    for (let m = (y === from[0] ? from[1] : 0); m <= (y === to[0] ? to[1] : 11); m++) out[getKey(zone, name, y, m)] = v;
  }
  return out;
}

// Sama dengan hooks/__tests__/useDashboard.status.test.ts: Lunas 3, Belum 1, Gratis 3, Nonaktif 1 (Aktif 7), 3 pelanggan menunggak.
function makeData(): AppData {
  return {
    ...DEFAULT_APP_DATA,
    krsMembers: ['ABIL', 'ADIT', 'NONA'],
    slkMembers: ['SARI'],
    zoneMembers: { TIMUR: ['BUDI', 'CITRA'], SEMUA: ['GA', 'GB'], UTARA: ['DEDI'] },
    payments: {
      ...payRange('KRS', 'ABIL', [2023, 0], [Y, M]),
      ...payRange('SLK', 'SARI', [2023, 0], [Y, M]),
      [getKey('TIMUR', 'BUDI', Y, M)]: 90,
    },
    freeMembers: {
      TIMUR__CITRA: { active: true, fromYear: 2023, fromMonth: 0 },
      SEMUA__GA: { active: true, fromYear: 2023, fromMonth: 0 },
      SEMUA__GB: { active: true, fromYear: 2023, fromMonth: 0 },
    },
    memberPeriods: {
      KRS__NONA: { joined: { y: 2025, m: 0 }, inactive: [{ fromY: Y, fromM: M, toY: Y, toM: M }] },
    },
    deletedMembers: {}, operasional: {}, activityLog: [],
  };
}

function setup(language: 'id' | 'en' = 'id') {
  useAppStore.setState({
    appData: makeData(),
    settings: {
      ...DEFAULT_SETTINGS, language,
      customZones: [
        { key: 'TIMUR', name: 'Timur', color: '#10B981' },
        { key: 'SEMUA', name: 'Semua gratis', color: '#3B82F6' },
        { key: 'UTARA', name: 'Utara', color: '#F59E0B' },
      ],
      hiddenZones: ['UTARA'],
    },
    activeZone: 'KRS', selYear: Y, selMonth: M,
    uid: '', userEmail: 'a@b.c', userName: 'Hakiki',
    search: '', filterStatus: 'all', batchMode: false, batchSelected: [], expandedCard: null,
    globalLocked: false, lockedEntries: {}, syncStatus: 'ok',
  } as never);
}

const zoneCard = (z: string) => screen.getAllByText(z).find(el => el.tagName === 'B')!.closest('.wp-card') as HTMLElement;
const statTile = (label: string) => screen.getAllByText(label).find(el => el.classList.contains('wp-t-cap'))!.parentElement as HTMLElement;

describe('Beranda K1 — status dipisah', () => {
  beforeEach(() => setup());

  it('tiga stat: Lunas 3, Belum 1, Gratis 3 (Gratis tidak masuk Lunas)', () => {
    render(<DashboardView />);
    expect(within(statTile('Lunas')).getByText('3')).toBeInTheDocument();
    expect(within(statTile('Belum')).getByText('1')).toBeInTheDocument();
    expect(within(statTile('Gratis')).getByText('3')).toBeInTheDocument();
  });

  it('ringkasan Aktif = Lunas + Belum + Gratis, dan jumlah Nonaktif/belum terdaftar', () => {
    render(<DashboardView />);
    expect(screen.getByText('Aktif bulan ini 7 pelanggan · Nonaktif/belum terdaftar 1')).toBeInTheDocument();
  });

  it('Rasio Lunas = 3/(3+1) = 75% dengan catatan rumusnya', () => {
    render(<DashboardView />);
    expect(screen.getByText('Rasio Lunas').parentElement).toHaveTextContent('75%');
    expect(screen.getByText('Lunas ÷ (Lunas + Belum). Gratis tidak dihitung.')).toBeInTheDocument();
  });

  it('kartu zona memakai penyebut Lunas + Belum dan menyebut Gratis terpisah', () => {
    render(<DashboardView />);
    expect(within(zoneCard('KRS')).getByText('1/2 Lunas (50%)')).toBeInTheDocument();
    expect(within(zoneCard('TIMUR')).getByText('1/1 Lunas (100%) · 1 Gratis')).toBeInTheDocument();
  });

  it('zona yang semua anggotanya Gratis: "0/0 Lunas · 2 Gratis" (tanpa persen / NaN)', () => {
    render(<DashboardView />);
    const card = zoneCard('SEMUA');
    expect(within(card).getByText('0/0 Lunas · 2 Gratis')).toBeInTheDocument();
    expect(card).not.toHaveTextContent('NaN');
  });

  it('zona yang disembunyikan tidak punya kartu', () => {
    render(<DashboardView />);
    expect(screen.queryAllByText('UTARA').filter(el => el.tagName === 'B')).toHaveLength(0);
  });
});

describe('Beranda K2 — Belum bayar bulan ini ≠ Tunggakan', () => {
  beforeEach(() => setup());

  it('kolom Insight berlabel "Belum bayar bulan ini" (Belum = 1), bukan "Tunggakan"', () => {
    render(<DashboardView />);
    const label = screen.getByText('Belum bayar bulan ini');
    expect(label.parentElement).toHaveTextContent('1');
    expect(label.parentElement).toHaveTextContent('pelanggan');
    expect(label.parentElement).not.toHaveTextContent('Tunggakan');
  });

  it('kartu Tunggakan Terbanyak menyebut jumlah pelanggan menunggak (3) dan catatan sama dengan halaman Tunggakan', () => {
    render(<DashboardView />);
    expect(screen.getByText('3 pelanggan menunggak')).toBeInTheDocument();
    expect(screen.getByText(/Sama dengan halaman Tunggakan\. Termasuk pelanggan nonaktif/)).toBeInTheDocument();
  });
});

describe('Beranda — bahasa Inggris', () => {
  beforeEach(() => setup('en'));
  it('label baru tersedia dalam English', () => {
    render(<DashboardView />);
    expect(screen.getByText('Active this month 7 customers · Inactive/not yet registered 1')).toBeInTheDocument();
    expect(screen.getByText('Unpaid this month')).toBeInTheDocument();
    expect(screen.getByText('3 customers in arrears')).toBeInTheDocument();
    expect(screen.getByText('Paid ÷ (Paid + Unpaid). Free not counted.')).toBeInTheDocument();
  });
});
