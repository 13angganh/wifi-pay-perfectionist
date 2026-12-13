// K5 butir 3 — format tanggal/jam mengikuti BAHASA APLIKASI (bukan bahasa browser, bukan Indonesia tetap).
// Sebelumnya: toLocaleDateString()/toLocaleTimeString() tanpa locale (ikut browser) dan beberapa tempat dipatok 'id-ID'.
import { describe, it, expect, vi } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
vi.mock('@/lib/firebase', () => ({ auth: {}, db: {}, default: {} }));

import { dateLocale, formatDateShort, formatTimeShort, formatDateTime } from '@/lib/format';
import { formatClock, formatFull, groupByDay } from '@/components/features/log/log.logic';
import { formatActivityTime } from '@/components/features/dashboard/DashboardView.RecentActivity';

// 5 Okt 2026 08:05:09 waktu lokal (hari/bulan berbeda angka supaya urutan d/m vs m/d terlihat)
const TS = new Date(2026, 9, 5, 8, 5, 9).getTime();
const NOW = new Date(2026, 9, 18, 12, 0, 0);

describe('K5-3 dateLocale + pemformat bersama (lib/format.ts)', () => {
  it('id → id-ID, en → en-GB (hari-bulan-tahun, jam 24)', () => {
    expect(dateLocale('id')).toBe('id-ID');
    expect(dateLocale('en')).toBe('en-GB');
  });
  it('tanggal pendek', () => {
    expect(formatDateShort(TS, 'id')).toBe('5/10/2026');
    expect(formatDateShort(TS, 'en')).toBe('05/10/2026');
  });
  it('jam (tanpa/ dengan detik)', () => {
    expect(formatTimeShort(TS, 'id')).toBe('08.05');
    expect(formatTimeShort(TS, 'en')).toBe('08:05');
    expect(formatTimeShort(TS, 'id', true)).toBe('08.05.09');
    expect(formatTimeShort(TS, 'en', true)).toBe('08:05:09');
  });
  it('tanggal + jam', () => {
    expect(formatDateTime(TS, 'id')).toBe('5/10/2026, 08.05.09');
    expect(formatDateTime(TS, 'en')).toBe('05/10/2026, 08:05:09');
  });
});

describe('K5-3 Log: jam, rincian, judul kelompok hari', () => {
  it('formatClock mengikuti bahasa', () => {
    expect(formatClock(TS, 'en')).toBe('08:05');
    expect(formatClock(TS, 'id')).toBe('08.05');
  });
  it('formatFull mengikuti bahasa', () => {
    expect(formatFull(TS, 'en')).toBe('05/10/2026 08:05:09');
    expect(formatFull(TS, 'id')).toBe('5/10/2026 08.05.09');
  });
  it('groupByDay: tanggal lama mengikuti bahasa; Hari ini/Kemarin tetap dari label', () => {
    const logs = [{ action: 'a', detail: '', user: 'u', ts: TS }];
    const labels = { today: 'Today', yesterday: 'Yesterday' };
    expect(groupByDay(logs, NOW, labels, 'en')[0].label).toBe('05/10/2026');
    expect(groupByDay(logs, NOW, labels, 'id')[0].label).toBe('5/10/2026');
  });
});

describe('K5-3 Beranda/Notifikasi: formatActivityTime', () => {
  const labels = { today: 'Today', yesterday: 'Yesterday' };
  it('tanggal lama + jam mengikuti bahasa', () => {
    expect(formatActivityTime(TS, NOW, labels, 'en')).toBe('05/10/2026 08:05');
    expect(formatActivityTime(TS, NOW, labels, 'id')).toBe('5/10/2026 08.05');
  });
  it('hari ini → label + jam bahasa yang sama', () => {
    const ts = new Date(2026, 9, 18, 9, 7).getTime();
    expect(formatActivityTime(ts, NOW, labels, 'en')).toBe('Today, 09:07');
    expect(formatActivityTime(ts, NOW, { today: 'Hari ini', yesterday: 'Kemarin' }, 'id')).toBe('Hari ini, 09.07');
  });
});

// Penjaga: tidak boleh ada lagi pemformat tanggal/jam tanpa locale, atau dengan locale yang dipatok.
describe('K5-3 penjaga sumber: semua tanggal/jam lewat locale bahasa', () => {
  const ROOTS = ['app', 'components', 'hooks', 'lib', 'store'];
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap(n => {
      const p = join(dir, n);
      if (statSync(p).isDirectory()) return n === '__tests__' || n === 'node_modules' ? [] : walk(p);
      return /\.(ts|tsx)$/.test(n) && !/\.test\./.test(n) ? [p] : [];
    });
  const files = ROOTS.flatMap(walk).filter(f => !/lib[\\/]format\.ts$/.test(f));
  // toLocaleDateString / toLocaleTimeString, dan toLocaleString milik Date (bukan angka)
  const RE = /(?:\.toLocale(?:Date|Time)String|new Date\([^()]*(?:\([^()]*\))?[^()]*\)\.toLocaleString)\(([^)]*)\)?/g;
  it('setiap pemanggilan memakai dateLocale(...) / locale yang diturunkan dari bahasa', () => {
    const bad: string[] = [];
    for (const f of files) {
      const src = readFileSync(f, 'utf8');
      for (const m of src.matchAll(RE)) {
        const arg = (m[1] ?? '').trim();
        if (!/^(dateLocale\(|locale\b|L\.dateLocale\b)/.test(arg)) bad.push(`${f}: ${m[0]}`);
      }
    }
    expect(bad).toEqual([]);
  });
});
