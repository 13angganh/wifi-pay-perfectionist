// components/features/grafik/__tests__/grafik.logic.test.ts — REDESAIN T9
// Perhitungan murni Grafik: rumus zip dipertahankan, A25/A26, dan zona kustom = KRS/SLK (2 sampai 5 zona, mode TOTAL).
import { describe, it, expect, vi } from 'vitest';

vi.mock('@/lib/firebase', () => ({ auth: {}, db: {}, default: {} }));

import { DEFAULT_APP_DATA } from '@/lib/db';
import { DEFAULT_SETTINGS } from '@/types';
import type { AppData } from '@/types';
import {
  TOTAL_ZONE, activeCustomerCount, avgNonZero, compactRp, memberCount, monthTotals, pctChange, periodTotal,
  nextMonthOf, prevMonthOf, projection, series12, statusBreakdown, transactionCount, withAlpha, yearTotals, zoneMonthTotals, zonesFor,
} from '../grafik.logic';

const Y = 2026;
const data = (over: Partial<AppData> = {}): AppData => ({
  ...DEFAULT_APP_DATA,
  krsMembers: ['A', 'B', 'C'],
  slkMembers: ['S'],
  zoneMembers: { TIMUR: ['T1', 'T2'] },
  payments: {
    [`KRS__A__${Y}__8`]: 100, [`KRS__B__${Y}__8`]: 100, [`KRS__A__${Y}__9`]: 100, [`KRS__C__${Y}__9`]: 0,
    [`SLK__S__${Y}__9`]: 70,
    [`TIMUR__T1__${Y}__9`]: 40, [`TIMUR__T2__${Y}__9`]: 60, [`TIMUR__T1__${Y - 1}__9`]: 10,
  },
  freeMembers: { KRS__B: { active: true, fromYear: Y, fromMonth: 9 } },
  ...over,
});
const settings = { ...DEFAULT_SETTINGS, customZones: [{ key: 'TIMUR', name: 'Timur', color: '#10B981' }], hiddenZones: [] as string[] };

describe('zonesFor / memberCount', () => {
  it('zona tunggal = dirinya sendiri; TOTAL = semua zona aktif (bawaan + kustom tampil)', () => {
    expect(zonesFor('KRS', settings)).toEqual(['KRS']);
    expect(zonesFor('TIMUR', settings)).toEqual(['TIMUR']);
    expect(zonesFor(TOTAL_ZONE, settings)).toEqual(['KRS', 'SLK', 'TIMUR']);
  });
  it('zona kustom tersembunyi tidak ikut TOTAL', () => {
    expect(zonesFor(TOTAL_ZONE, { ...settings, hiddenZones: ['TIMUR'] })).toEqual(['KRS', 'SLK']);
  });
  it('memberCount menghitung anggota tiap zona (zona kustom dari zoneMembers, bukan SLK)', () => {
    expect(memberCount(data(), ['TIMUR'])).toBe(2);
    expect(memberCount(data(), ['KRS', 'SLK', 'TIMUR'])).toBe(6);
    expect(memberCount(data(), ['GHAIB'])).toBe(0);
  });
});

describe('total pendapatan', () => {
  it('zoneMonthTotals zona kustom dari anggotanya; monthTotals = jumlah zona', () => {
    expect(zoneMonthTotals(data(), 'TIMUR', Y)[9]).toBe(100);
    expect(zoneMonthTotals(data(), 'SLK', Y)[9]).toBe(70);
    expect(monthTotals(data(), ['KRS', 'SLK', 'TIMUR'], Y)[9]).toBe(100 + 0 + 70 + 100);
    expect(monthTotals(data(), ['KRS'], Y)[8]).toBe(200);
  });
  it('yearTotals per tahun; periodTotal satu bulan', () => {
    expect(yearTotals(data(), ['TIMUR'], [Y - 1, Y])).toEqual([10, 100]);
    expect(periodTotal(data(), ['TIMUR'], Y, 9)).toBe(100);
    expect(periodTotal(data(), ['KRS', 'SLK', 'TIMUR'], Y, 9)).toBe(270);
  });
  it('2 sampai 5 zona: jumlah garis zona = total garis TOTAL tiap bulan', () => {
    for (let n = 2; n <= 5; n++) {
      const names = ['KRS', 'SLK', 'Z3', 'Z4', 'Z5'].slice(0, n);
      const zoneMembers: Record<string, string[]> = {};
      const payments: Record<string, number> = {};
      names.forEach((z, zi) => {
        const mem = [`${z}1`, `${z}2`];
        if (z !== 'KRS' && z !== 'SLK') zoneMembers[z] = mem;
        mem.forEach((m, mi) => { payments[`${z}__${m}__${Y}__${mi}`] = (zi + 1) * 10; });
      });
      const d = data({ krsMembers: ['KRS1', 'KRS2'], slkMembers: ['SLK1', 'SLK2'], zoneMembers, payments });
      const lines = names.map(z => zoneMonthTotals(d, z, Y));
      const total = monthTotals(d, names, Y);
      total.forEach((v, i) => expect(v).toBe(lines.reduce((s, l) => s + l[i], 0)));
      expect(total.reduce((a, b) => a + b, 0)).toBe(names.reduce((s, _, zi) => s + (zi + 1) * 20, 0));
    }
  });
});

describe('rumus zip', () => {
  it('pctChange: null bila tahun lalu 0/tidak ada; dibulatkan', () => {
    expect(pctChange(150, 100)).toBe(50);
    expect(pctChange(50, 100)).toBe(-50);
    expect(pctChange(10, 0)).toBeNull();
    expect(pctChange(10, undefined)).toBeNull();
    expect(pctChange(100, 300)).toBe(-67);
  });
  it('avgNonZero: rata-rata bulan terisi, 0 bila kosong', () => {
    expect(avgNonZero([0, 100, 200, 0])).toBe(150);
    expect(avgNonZero([0, 0])).toBe(0);
  });
  // K3: proyeksi hanya dari bulan yang SUDAH SELESAI (bulan berjalan tidak dipakai); awal tahun mengambil dari tahun lalu.
  const none = Array(12).fill(0) as number[];
  it('projection: rata-rata 3 bulan terakhir terisi, BULAN BERJALAN TIDAK IKUT', () => {
    const cur = [100, 0, 200, 300, 400, 0, 999, 0, 0, 0, 0, 0];
    // bulan berjalan = Mei (4): 400 diabaikan, yang dipakai Jan(100), Mar(200), Apr(300)
    expect(projection(none, cur, 4)).toEqual({ value: 200, basis: 3 });
    // bulan berjalan = Feb (1): hanya Jan yang selesai
    expect(projection(none, cur, 1)).toEqual({ value: 100, basis: 1 });
    expect(projection(none, [0, 0, 0], 2)).toEqual({ value: 0, basis: 0 });
  });
  it('projection: Januari mengambil 3 bulan terisi terakhir dari tahun lalu (bukan 0)', () => {
    const prev = [0, 0, 0, 0, 0, 0, 0, 10, 20, 30, 0, 60];
    expect(projection(prev, [500, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 0)).toEqual({ value: 37, basis: 3 }); // 20,30,60
  });
  it('projection: Februari memakai Des tahun lalu + Jan tahun ini; kurang dari 3 bulan terisi tetap dirata-rata', () => {
    const prev = [...none]; prev[10] = 30; prev[11] = 60;
    const cur = [...none]; cur[0] = 90; cur[1] = 5000;
    expect(projection(prev, cur, 1)).toEqual({ value: 60, basis: 3 });      // 30,60,90
    expect(projection([...none.slice(0, 11), 60], none, 0)).toEqual({ value: 60, basis: 1 });
  });
  it('nextMonthOf: Desember → Januari tahun berikutnya', () => {
    expect(nextMonthOf(2026, 11)).toEqual({ year: 2027, month: 0 });
    expect(nextMonthOf(2026, 9)).toEqual({ year: 2026, month: 10 });
    expect(nextMonthOf(2026, 0)).toEqual({ year: 2026, month: 1 });
  });
  it('prevMonthOf: Januari → Desember tahun lalu', () => {
    expect(prevMonthOf(2026, 0)).toEqual({ year: 2025, month: 11 });
    expect(prevMonthOf(2026, 5)).toEqual({ year: 2026, month: 4 });
  });
});

describe('komposisi dan A25/A26', () => {
  it('statusBreakdown: gratis dulu, lalu lunas (termasuk nilai 0), sisanya belum; zona kustom dari anggotanya', () => {
    expect(statusBreakdown(data(), ['KRS'], Y, 9)).toEqual({ lunas: 2, belum: 0, free: 1, total: 3 }); // A lunas, B gratis, C bayar 0 = lunas
    expect(statusBreakdown(data(), ['TIMUR'], Y, 9)).toEqual({ lunas: 2, belum: 0, free: 0, total: 2 });
    expect(statusBreakdown(data(), ['TIMUR'], Y, 3)).toEqual({ lunas: 0, belum: 2, free: 0, total: 2 });
  });
  it('statusBreakdown TOTAL menjumlah semua zona', () => {
    expect(statusBreakdown(data(), ['KRS', 'SLK', 'TIMUR'], Y, 9)).toEqual({ lunas: 5, belum: 0, free: 1, total: 6 });
  });
  it('A25 transactionCount: pembayaran tercatat bukan gratis; A26 activeCustomerCount: Aktif = lunas + belum + gratis (K1)', () => {
    expect(transactionCount(data(), ['KRS'], Y, 9)).toBe(2);        // A (100) dan C (0 tercatat); B gratis tidak dihitung
    expect(activeCustomerCount(data(), ['KRS'], Y, 9)).toBe(3);     // A, B (gratis), C
    expect(transactionCount(data(), ['TIMUR'], Y, 9)).toBe(2);
    expect(activeCustomerCount(data(), ['KRS', 'SLK', 'TIMUR'], Y, 9)).toBe(6);
    expect(transactionCount(data(), ['KRS'], Y, 0)).toBe(0);
  });
  it('A26 (K1): pelanggan yang BELUM bayar tetap Aktif; hanya Nonaktif / Belum terdaftar (N/A) yang tidak dihitung', () => {
    // KRS Sep: A lunas, B lunas, C belum → Aktif 3 (rumus lama lunas+gratis memberi 2)
    expect(activeCustomerCount(data(), ['KRS'], Y, 8)).toBe(3);
    // TIMUR Apr: T1 dan T2 sama-sama belum bayar → Aktif 2 (rumus lama 0)
    expect(activeCustomerCount(data(), ['TIMUR'], Y, 3)).toBe(2);
    // Aktif sama dengan statusBreakdown.total (Lunas + Belum + Gratis) di setiap bulan
    for (let m = 0; m < 12; m++) {
      expect(activeCustomerCount(data(), ['KRS', 'SLK', 'TIMUR'], Y, m))
        .toBe(statusBreakdown(data(), ['KRS', 'SLK', 'TIMUR'], Y, m).total);
    }
    // N/A tidak dihitung: C nonaktif Sep (tanpa bayar) dan T2 belum terdaftar sampai Mei
    const na = data({ memberPeriods: {
      KRS__C: { joined: { y: 2023, m: 0 }, inactive: [{ fromY: Y, fromM: 8, toY: Y, toM: 8 }] },
      TIMUR__T2: { joined: { y: Y, m: 4 } },
    } });
    expect(activeCustomerCount(na, ['KRS'], Y, 8)).toBe(2);
    expect(activeCustomerCount(na, ['TIMUR'], Y, 3)).toBe(1);
  });
  it('series12 menghasilkan 12 nilai', () => {
    expect(series12(m => m)).toHaveLength(12);
    expect(series12(m => transactionCount(data(), ['KRS'], Y, m))[8]).toBe(2);
  });
});

describe('format', () => {
  it('compactRp (nilai dalam ribuan rupiah): rb, jt, M; pemisah desimal mengikuti bahasa', () => {
    expect(compactRp(0)).toBe('0');
    expect(compactRp(500)).toBe('500rb');
    expect(compactRp(1000)).toBe('1jt');
    expect(compactRp(1500)).toBe('1,5jt');
    expect(compactRp(1500, 'en')).toBe('1.5jt');
    expect(compactRp(2500000)).toBe('2,5M');
    expect(compactRp(0.5)).toBe('500');
    expect(compactRp(-1000)).toBe('-1jt');
  });
  it('withAlpha: hex 6 digit diberi alpha; selain itu apa adanya', () => {
    expect(withAlpha('#3B82F6', 0.5)).toBe('#3B82F680');
    expect(withAlpha('var(--zc)', 0.5)).toBe('var(--zc)');
  });
});
