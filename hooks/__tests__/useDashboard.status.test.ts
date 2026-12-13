// hooks/__tests__/useDashboard.status.test.ts
// KEPUTUSAN PEMILIK K1 + K2 (13 Des 2026): Beranda memisahkan status, tidak dobel.
//  • Tiap pelanggan pada bulan terpilih masuk TEPAT SATU kelompok: Lunas / Belum / Gratis / Nonaktif-N/A.
//  • Gratis TIDAK dihitung Lunas. Aktif = Lunas + Belum + Gratis. Rasio Lunas = Lunas / (Lunas + Belum).
//  • "Belum bayar bulan ini" (totalBelum) berbeda dari "Tunggakan" (arrearsCount = jumlah pelanggan menunggak,
//    sama dengan halaman Tunggakan, termasuk pelanggan Nonaktif yang masih punya tunggakan lama).
import { describe, it, expect, vi } from 'vitest';

vi.mock('@/lib/firebase', () => ({ auth: {}, db: {}, default: {} }));
import { computeDashboard, greetStatsFrom } from '../useDashboard';
import { buildTunggakan, tunggakanZones } from '../useTunggakan';
import { DEFAULT_APP_DATA } from '@/lib/db';
import { DEFAULT_SETTINGS } from '@/types';
import { getKey } from '@/lib/payment';
import type { AppData, AppSettings } from '@/types';

const Y = 2026, M = 9; // Oktober 2026

function payRange(zone: string, name: string, from: [number, number], to: [number, number], v = 100) {
  const out: Record<string, number> = {};
  for (let y = from[0]; y <= to[0]; y++) {
    for (let m = (y === from[0] ? from[1] : 0); m <= (y === to[0] ? to[1] : 11); m++) out[getKey(zone, name, y, m)] = v;
  }
  return out;
}

// Okt 2026:
//  KRS   ABIL lunas (bayar sejak 2023, tanpa tunggakan) · ADIT belum (tunggakan lama) · NONA nonaktif Okt (N/A) tapi punya tunggakan lama
//  SLK   SARI lunas (tanpa tunggakan)
//  TIMUR (zona kustom, tampil)    BUDI lunas Okt saja (tunggakan lama) · CITRA gratis sejak awal
//  SEMUA (zona kustom, tampil)    GA, GB gratis semua → 0/0 Lunas · 2 Gratis
//  UTARA (zona kustom, DISEMBUNYIKAN)  DEDI belum, punya tunggakan → tidak boleh ikut hitungan mana pun
// Sep 2026: lunas ABIL, SARI · belum ADIT, BUDI, NONA · gratis CITRA, GA, GB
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
  };
}
const settings: AppSettings = {
  ...DEFAULT_SETTINGS,
  customZones: [
    { key: 'TIMUR', name: 'Timur', color: '#10B981' },
    { key: 'SEMUA', name: 'Semua gratis', color: '#3B82F6' },
    { key: 'UTARA', name: 'Utara', color: '#F59E0B' },
  ],
  hiddenZones: ['UTARA'],
};

describe('K1 — status dipisah, tidak dobel', () => {
  const r = computeDashboard(makeData(), settings, Y, M);
  const by = (z: string) => r.zones.find(x => x.zone === z)!;

  it('Gratis TIDAK dihitung Lunas (per zona)', () => {
    expect(by('TIMUR')).toMatchObject({ members: 2, lunas: 1, belum: 0, free: 1, billable: 1, lunasPct: 100 });
    expect(by('KRS')).toMatchObject({ members: 2, lunas: 1, belum: 1, free: 0, billable: 2, lunasPct: 50 }); // NONA = N/A
    expect(by('SLK')).toMatchObject({ members: 1, lunas: 1, belum: 0, free: 0, billable: 1, lunasPct: 100 });
  });

  it('zona yang semua anggotanya Gratis: lunas 0, belum 0, billable 0, persen 0 (tanpa bagi nol)', () => {
    expect(by('SEMUA')).toMatchObject({ members: 2, lunas: 0, belum: 0, free: 2, billable: 0, lunasPct: 0 });
  });

  it('total: Aktif = Lunas + Belum + Gratis; rasio = Lunas / (Lunas + Belum)', () => {
    expect(r).toMatchObject({ totalLunas: 3, totalBelum: 1, totalFree: 3, totalMembers: 7, totalBillable: 4 });
    expect(r.totalMembers).toBe(r.totalLunas + r.totalBelum + r.totalFree);
    expect(r.lunasPctNow).toBe(75); // 3 / (3 + 1)
  });

  it('tepat satu kelompok: Lunas + Belum + Gratis + Nonaktif/N/A = semua pelanggan terdaftar', () => {
    expect(r.totalNA).toBe(1); // NONA
    expect(r.totalLunas + r.totalBelum + r.totalFree + r.totalNA).toBe(r.totalListed);
    expect(r.totalListed).toBe(8);
  });

  it('delta rasio vs bulan lalu memakai rumus yang sama (Gratis keluar dari pembilang dan penyebut)', () => {
    // Sep: lunas 2 (ABIL, SARI), belum 3 (ADIT, BUDI, NONA) → 2/5 = 40%; Okt 75% → +35 poin
    expect(r.lunasPctDelta).toBe(35);
  });

  it('delta "belum bayar bulan ini" tetap membandingkan Belum dengan Belum bulan lalu (1 vs 3)', () => {
    expect(r.tunggakanDelta).toBe(-67);
  });

  it('tanpa pelanggan yang membayar (semua Gratis): rasio 0, tidak NaN', () => {
    const d: AppData = { ...makeData(), krsMembers: [], slkMembers: [], zoneMembers: { SEMUA: ['GA', 'GB'] } };
    const e = computeDashboard(d, settings, Y, M);
    expect(e).toMatchObject({ totalLunas: 0, totalBelum: 0, totalFree: 2, totalBillable: 0, lunasPctNow: 0, lunasPctDelta: 0 });
  });
});

describe('K2 — "Belum bayar bulan ini" ≠ "Tunggakan"', () => {
  const d = makeData();
  const r = computeDashboard(d, settings, Y, M);

  it('arrearsCount = jumlah pelanggan menunggak, termasuk Nonaktif dengan tunggakan lama', () => {
    expect(r.totalBelum).toBe(1);                       // hanya ADIT yang belum bayar bulan ini
    expect(r.arrearsCount).toBe(3);                     // ADIT, BUDI, NONA (nonaktif tetapi tunggakan lama sah)
    expect(r.arrearsCount).toBe(r.topTunggak.length);
    expect(r.topTunggak.map(a => a.name).sort()).toEqual(['ADIT', 'BUDI', 'NONA']);
  });

  it('zona yang dipakai Beranda = zona yang dipakai halaman Tunggakan (mode TOTAL): bawaan + kustom tampil, kustom disembunyikan keluar', () => {
    const tZones = tunggakanZones('TOTAL', settings);
    expect(r.zones.map(z => z.zone)).toEqual(tZones);
    expect(tZones).toEqual(['KRS', 'SLK', 'TIMUR', 'SEMUA']);
    expect(tZones).not.toContain('UTARA');
  });

  it('arrearsCount sama persis dengan jumlah baris halaman Tunggakan (buildTunggakan, mode TOTAL)', () => {
    const page = buildTunggakan(d, tunggakanZones('TOTAL', settings), Y, M, '', 100);
    expect(page.arrears).toHaveLength(r.arrearsCount);
    expect(page.arrears.map(a => `${a.zone}__${a.name}`).sort())
      .toEqual(r.topTunggak.map(a => `${a.z}__${a.name}`).sort());
  });

  it('zona kustom ikut terhitung (BUDI di TIMUR) dan zona yang disembunyikan tidak (DEDI di UTARA)', () => {
    expect(r.topTunggak.some(a => a.z === 'TIMUR' && a.name === 'BUDI')).toBe(true);
    expect(r.topTunggak.some(a => a.name === 'DEDI')).toBe(false);
    // DEDI memang menunggak bila UTARA ditampilkan → bedanya murni karena zona disembunyikan
    const shown = computeDashboard(d, { ...settings, hiddenZones: [] }, Y, M);
    expect(shown.arrearsCount).toBe(4);
    expect(shown.topTunggak.some(a => a.z === 'UTARA' && a.name === 'DEDI')).toBe(true);
  });
});

describe('Sapaan memakai penyebut yang sama dengan rasio', () => {
  it('greetStatsFrom: members = Lunas + Belum (bukan Aktif yang memuat Gratis), lunasPct = rasio Beranda', () => {
    const r = computeDashboard(makeData(), settings, Y, M);
    const g = greetStatsFrom(r, new Date(Y, M, 15));
    expect(g).toMatchObject({ current: true, members: 4, lunas: 3, belum: 1, lunasPct: 75 });
    expect(greetStatsFrom(r, new Date(Y, M + 1, 15)).current).toBe(false);
  });
});
