// ══════════════════════════════════════════
// lib/format.ts — Currency & date formatters
// Dipecah dari helpers.ts (task 1.15)
// ══════════════════════════════════════════

import { MONTHS, MONTHS_EN } from './constants';

// ── Currency format ──
export function rp(v: number): string {
  return 'Rp ' + (v * 1000).toLocaleString('id-ID');
}

export function rpShort(v: number | null | undefined): string {
  return v !== null && v !== undefined ? (v * 1000).toLocaleString('id-ID') : '—';
}

// ── Format tanggal — "1 Apr 2026" ──
export function formatDate(dateStr: string | number | null | undefined, lang: DateLang = 'id'): string {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return String(dateStr);
    return `${d.getDate()} ${(lang === 'en' ? MONTHS_EN : MONTHS)[d.getMonth()]} ${d.getFullYear()}`;
  } catch {
    return String(dateStr);
  }
}

// ── K5: tanggal/jam mengikuti BAHASA APLIKASI (settings.language), bukan bahasa browser ──
// SATU sumber locale untuk semua tampilan tanggal/jam (Beranda, Log, Notifikasi, Pengaturan, ekspor).
// 'id' → id-ID (5/10/2026, 08.05); 'en' → en-GB (05/10/2026, 08:05 — hari dulu, jam 24, tidak ambigu bagi pembaca Indonesia).
export type DateLang = 'id' | 'en';

export function dateLocale(lang: DateLang | undefined): string {
  return lang === 'en' ? 'en-GB' : 'id-ID';
}

type DateInput = number | Date;

/** Tanggal pendek, mis. "5/10/2026" (id) / "05/10/2026" (en). */
export function formatDateShort(d: DateInput, lang: DateLang | undefined, opts?: Intl.DateTimeFormatOptions): string {
  return new Date(d).toLocaleDateString(dateLocale(lang), opts);
}

/** Jam, mis. "08.05" (id) / "08:05" (en); `seconds` menambah detik. */
export function formatTimeShort(d: DateInput, lang: DateLang | undefined, seconds = false): string {
  return new Date(d).toLocaleTimeString(dateLocale(lang), seconds
    ? { hour: '2-digit', minute: '2-digit', second: '2-digit' }
    : { hour: '2-digit', minute: '2-digit' });
}

/** Tanggal + jam lengkap, mis. "5/10/2026, 08.05.09" (id) / "05/10/2026, 08:05:09" (en). */
export function formatDateTime(d: DateInput, lang: DateLang | undefined): string {
  return new Date(d).toLocaleString(dateLocale(lang));
}
