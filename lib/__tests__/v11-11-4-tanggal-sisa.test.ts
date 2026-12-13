// lib/__tests__/v11-11-4-tanggal-sisa.test.ts — v11.11.4: tanggal bayar ikut terhapus saat pembayaran dihapus/dibatalkan.
// Unit murni: PayDatePatch dengan date null = HAPUS kunci tanggal (bukan menulis), dalam update() atomik yang sama.
import { describe, it, expect, vi } from 'vitest';
import type { AppData } from '@/types';

vi.mock('@/lib/firebase', () => ({ auth: {}, db: {}, default: {} }));

import { DEFAULT_APP_DATA, buildGranularPaymentPatch } from '@/lib/db';
import {
  payDatePatch, payDateClearPatch, payDateUndoPatch, applyPayDatePatch, readPayDate, restorePayDate,
} from '@/lib/payDate';

const lock = { globalLocked: false, lockedEntries: {} };
const Y = 2026, M = 10; // Nov 2026
const KEY = `KRS__ABIL__${Y}__${M}`;
const DK = `date_${Y}_${M}`;

function makeData(): AppData {
  return {
    ...DEFAULT_APP_DATA,
    krsMembers: ['ABIL'], slkMembers: [], zoneMembers: {},
    memberInfo: {
      KRS__ABIL: { tarif: 100, catatan: 'x', [DK]: '2026-11-03', date_2026_9: '2026-10-22' },
      KRS__AYU: { tarif: 80, [DK]: '2026-11-04' },
    },
    payments: { [KEY]: 100, [`KRS__ABIL__${Y}__9`]: 100 },
  };
}

describe('buildGranularPaymentPatch — patch hapus tanggal', () => {
  it('1. payments/{key}: null DAN memberInfo/{infoKey}/{dateKey}: null dalam SATU patch; kunci lain tidak ikut', () => {
    const patch = buildGranularPaymentPatch(KEY, null, [], { action: '[DEL] x', detail: '' }, 'a@b.c', lock, 5, payDateClearPatch('KRS', 'ABIL', Y, M));
    expect(patch[`payments/${KEY}`]).toBeNull();
    expect(`memberInfo/KRS__ABIL/${DK}` in patch).toBe(true);
    expect(patch[`memberInfo/KRS__ABIL/${DK}`]).toBeNull();
    expect(Object.keys(patch).filter(k => k.startsWith('memberInfo/'))).toEqual([`memberInfo/KRS__ABIL/${DK}`]);
  });

  it('patch tanggal biasa (menulis) tidak berubah untuk pemakai lama', () => {
    const patch = buildGranularPaymentPatch(KEY, 100, [], { action: '[PAY] x', detail: '' }, 'a@b.c', lock, 5, payDatePatch('KRS', 'ABIL', Y, M, '2026-11-22'));
    expect(patch[`memberInfo/KRS__ABIL/${DK}`]).toBe('2026-11-22');
  });

  it("patch hapus tanggal tetap menolak '/' pada kunci", () => {
    expect(() => buildGranularPaymentPatch(KEY, null, [], { action: 'x', detail: '' }, '', lock, 5, { infoKey: 'KRS__A/B', dateKey: DK, date: null })).toThrow();
  });
});

describe('payDate — date null = hapus kunci (penerapan lokal + rollback)', () => {
  it('applyPayDatePatch(null) menghapus HANYA kunci tanggal itu (tarif, catatan, tanggal bulan lain, member lain utuh)', () => {
    const base = makeData();
    const out = applyPayDatePatch(base, payDateClearPatch('KRS', 'ABIL', Y, M));
    expect(DK in out.memberInfo!.KRS__ABIL).toBe(false);
    expect(out.memberInfo!.KRS__ABIL).toEqual({ tarif: 100, catatan: 'x', date_2026_9: '2026-10-22' });
    expect(out.memberInfo!.KRS__AYU).toEqual({ tarif: 80, [DK]: '2026-11-04' });
    expect(base.memberInfo!.KRS__ABIL[DK]).toBe('2026-11-03');   // data asal tidak dimutasi
  });

  it('applyPayDatePatch(null) pada kunci yang tidak ada = data apa adanya (tidak membuat entri baru)', () => {
    const base = makeData();
    expect(applyPayDatePatch(base, payDateClearPatch('KRS', 'NOBODY', Y, M))).toBe(base);
    expect(applyPayDatePatch(base, payDateClearPatch('KRS', 'ABIL', 2030, 1))).toBe(base);
  });

  it('rollback: readPayDate + restorePayDate mengembalikan tanggal yang sempat dihapus', () => {
    const base = makeData();
    const p = payDateClearPatch('KRS', 'ABIL', Y, M);
    const prev = readPayDate(base, p);
    expect(prev).toBe('2026-11-03');
    const cleared = applyPayDatePatch(base, p);
    expect(readPayDate(cleared, p)).toBeUndefined();
    expect(readPayDate(restorePayDate(cleared, p, prev), p)).toBe('2026-11-03');
  });

  it('payDateUndoPatch: tanpa tanggal yang ditulis → undefined; sebelumnya tak ada bayar → hapus; ada bayar+tanggal lama → pulihkan', () => {
    const wrote = payDatePatch('KRS', 'ABIL', Y, M, '2026-11-22')!;
    expect(payDateUndoPatch(undefined, true, '2026-11-03')).toBeUndefined();
    expect(payDateUndoPatch(wrote, false, '2026-11-03')!.date).toBeNull();      // pembayarannya hilang → tanggal ikut hilang
    expect(payDateUndoPatch(wrote, true, '2026-11-03')!.date).toBe('2026-11-03');
    expect(payDateUndoPatch(wrote, true, undefined)!.date).toBeNull();          // dulu bayar tanpa tanggal → tetap tanpa tanggal
  });
});
