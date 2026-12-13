// components/features/__tests__/v11-11-4-tanggal-sisa.test.tsx — v11.11.4: tanggal bayar tersisa setelah pembayaran dihapus.
// Peta jalur yang diuji (lihat laporan): Rekap tong sampah, Rekap kosongkan input + Simpan, Entri tong sampah,
// kegagalan simpan (rollback pembayaran + tanggal bersama), Urungkan nominal-diketik (Entri), Urungkan quick pay
// (Entri + Rekap), kegagalan quick pay, kegagalan batch, dan Riwayat Pembayaran (tanggal hanya bila ada pembayaran).
// Pola: store nyata; firebase dan lapisan db di-mock (persistPaymentGranular / saveDB / persistPayment).
process.env.TZ = 'Asia/Jakarta';

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within, cleanup, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const toast = vi.hoisted(() => ({ show: vi.fn(), undo: vi.fn() }));
const nav = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
const db = vi.hoisted(() => ({ persistPayment: vi.fn(), saveDB: vi.fn(), granular: vi.fn() }));

vi.mock('@/lib/firebase', () => ({ auth: {}, db: {}, default: {} }));
vi.mock('next/navigation', () => ({ useRouter: () => nav, usePathname: () => '/rekap' }));
vi.mock('@/components/ui/Toast', () => ({ showToast: toast.show, showToastUndo: toast.undo, default: () => null }));
vi.mock('@/lib/db', async (orig) => ({
  ...(await orig<typeof import('@/lib/db')>()),
  persistPayment: db.persistPayment, saveDB: db.saveDB, persistPaymentGranular: db.granular,
}));
vi.mock('@/lib/logger', () => ({ logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn(), debug: vi.fn() } }));

import { useAppStore } from '@/store/useAppStore';
import { DEFAULT_APP_DATA } from '@/lib/db';
import { DEFAULT_SETTINGS } from '@/types';
import type { AppData } from '@/types';
import RekapView from '@/components/features/rekap/RekapView';
import EntryView from '@/components/features/entry/EntryView';
import RiwayatModal from '@/components/modals/RiwayatModal';

const Y = 2026, M = 9; // Oktober 2026
const key = (n: string, y = Y, m = M) => `KRS__${n}__${y}__${m}`;
const DK = `date_${Y}_${M}`;
const DK_SEP = `date_${Y}_${M - 1}`;
const clearPatch = { infoKey: 'KRS__ABIL', dateKey: DK, date: null };

// ABIL: Okt dibayar 100 bertanggal 22-10; Sep dibayar 100 bertanggal 05-09; tarif + catatan harus tetap utuh.
function makeData(over: Partial<AppData> = {}): AppData {
  return {
    ...DEFAULT_APP_DATA,
    krsMembers: ['ABIL', 'ADIT'], slkMembers: [], zoneMembers: {},
    memberInfo: {
      KRS__ABIL: { tarif: 100, catatan: 'rumah biru', [DK]: '2026-10-22', [DK_SEP]: '2026-09-05' },
      KRS__ADIT: { tarif: 100 },
    },
    payments: { [key('ABIL')]: 100, [key('ABIL', Y, M - 1)]: 100 },
    freeMembers: {}, memberPeriods: {}, deletedMembers: {}, operasional: {}, activityLog: [],
    ...over,
  };
}

function setup(data: Partial<AppData> = {}, settings: Record<string, unknown> = {}) {
  localStorage.clear();
  useAppStore.setState({
    appData: makeData(data), uid: 'u1', userEmail: 'a@b.c',
    settings: { ...DEFAULT_SETTINGS, language: 'id', customZones: [], hiddenZones: [], ...settings },
    activeZone: 'KRS', selYear: Y, selMonth: M,
    search: '', filterStatus: 'all', batchMode: false, batchSelected: [], expandedCard: null, rekapExpanded: null,
    globalLocked: false, lockedEntries: {}, syncStatus: 'ok', theme: 'dark', hiddenCards: {},
    riwayatName: '', riwayatZone: 'KRS', riwayatYear: Y,
    confirmDialog: { open: false, icon: '', title: '', yesLabel: '', cb: null },
  } as never);
}

const st = () => useAppStore.getState().appData;
const infoOf = (n: string) => (st().memberInfo?.[`KRS__${n}`] ?? {}) as Record<string, unknown>;
const rekapCell = (n: string, mi: number) =>
  (document.querySelector(`tr[data-name="${n}"]`) as HTMLElement).querySelectorAll('td')[2 + mi] as HTMLElement;
const dialog = () => screen.getByRole('dialog');
const cardOf = (n: string) => screen.getAllByTestId('member-card').find(c => within(c).queryByText(n))!;
const runConfirm = async () => { await act(async () => { useAppStore.getState().confirmDialog.cb?.(); await Promise.resolve(); }); };
const settle = () => act(async () => { await Promise.resolve(); await Promise.resolve(); });
const freezeNow = (d = new Date(2026, 9, 22, 10, 0)) => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(d); };
const runUndo = async () => { await act(async () => { await toast.undo.mock.calls.at(-1)![1](); }); };

/** Setelah hapus: pembayaran Okt + tanggal Okt hilang; tarif, catatan, bulan Sep dan member lain UTUH. */
function expectDeletedOnlyOct() {
  expect(key('ABIL') in st().payments).toBe(false);
  expect(DK in infoOf('ABIL')).toBe(false);
  expect(infoOf('ABIL')).toEqual({ tarif: 100, catatan: 'rumah biru', [DK_SEP]: '2026-09-05' });
  expect(st().payments[key('ABIL', Y, M - 1)]).toBe(100);
  expect(infoOf('ADIT')).toEqual({ tarif: 100 });
}
function expectUntouched() {
  expect(st().payments[key('ABIL')]).toBe(100);
  expect(infoOf('ABIL')[DK]).toBe('2026-10-22');
}

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
  toast.show.mockClear(); toast.undo.mockClear();
  db.persistPayment.mockReset(); db.persistPayment.mockResolvedValue(undefined);
  db.saveDB.mockReset(); db.saveDB.mockResolvedValue(undefined);
  db.granular.mockReset(); db.granular.mockResolvedValue(undefined);
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

// ══════════════════════════════════════════════════════════════
describe('Rekap — hapus pembayaran ikut menghapus tanggal bayar', () => {
  it('2. ikon tong sampah → persistPaymentGranular menerima patch hapus tanggal; store lokal bersih', async () => {
    setup();
    render(<RekapView />);
    const u = userEvent.setup();
    await u.click(rekapCell('ABIL', M));
    await u.click(within(dialog()).getByRole('button', { name: 'Hapus' }));
    await runConfirm();
    expect(db.granular).toHaveBeenCalledTimes(1);
    expect(db.granular.mock.calls[0][1]).toBe(key('ABIL'));
    expect(db.granular.mock.calls[0][2]).toBeNull();
    expect(db.granular.mock.calls[0][7]).toEqual(clearPatch);
    expectDeletedOnlyOct();
  });

  it('3. kosongkan input lalu Simpan (val "") → sama seperti tong sampah', async () => {
    setup();
    render(<RekapView />);
    const u = userEvent.setup();
    await u.click(rekapCell('ABIL', M));
    await u.clear(within(dialog()).getByLabelText('Nominal'));
    await u.click(within(dialog()).getByRole('button', { name: 'Simpan' }));
    await settle();
    expect(db.granular).toHaveBeenCalledTimes(1);
    expect(db.granular.mock.calls[0][2]).toBeNull();
    expect(db.granular.mock.calls[0][7]).toEqual(clearPatch);
    expectDeletedOnlyOct();
  });

  it('5a. hapus gagal disimpan → pembayaran DAN tanggal kembali ke nilai semula', async () => {
    setup();
    db.granular.mockRejectedValueOnce(new Error('offline'));
    render(<RekapView />);
    const u = userEvent.setup();
    await u.click(rekapCell('ABIL', M));
    await u.click(within(dialog()).getByRole('button', { name: 'Hapus' }));
    await runConfirm();
    await settle();
    expect(db.granular).toHaveBeenCalledTimes(1);
    expectUntouched();
    expect(infoOf('ABIL')).toEqual({ tarif: 100, catatan: 'rumah biru', [DK]: '2026-10-22', [DK_SEP]: '2026-09-05' });
  });

  it('8a. Urungkan quick pay (bulan kosong) → pembayaran dan tanggal yang baru ditulis hilang', async () => {
    freezeNow();
    setup({ payments: {}, memberInfo: { KRS__ABIL: { tarif: 100 }, KRS__ADIT: { tarif: 100 } } });
    render(<RekapView />);
    const u = userEvent.setup();
    await u.click(rekapCell('ABIL', M));
    await u.click(within(dialog()).getByRole('button', { name: '100K, tarif' }));
    expect(infoOf('ABIL')[DK]).toBe('2026-10-22');
    await runUndo();
    expect(key('ABIL') in st().payments).toBe(false);
    expect(DK in infoOf('ABIL')).toBe(false);
    expect(infoOf('ABIL').tarif).toBe(100);
    const sent = db.persistPayment.mock.calls.at(-1)![1] as AppData;       // yang ditulis ke Firebase juga bersih
    expect(DK in (sent.memberInfo?.KRS__ABIL ?? {})).toBe(false);
  });

  it('8b. Urungkan quick pay yang menimpa pembayaran lama → nominal DAN tanggal lama kembali', async () => {
    freezeNow();
    setup({ payments: { [key('ABIL')]: 50 }, memberInfo: { KRS__ABIL: { tarif: 100, [DK]: '2026-10-05' } } });
    render(<RekapView />);
    const u = userEvent.setup();
    await u.click(rekapCell('ABIL', M));
    await u.click(within(dialog()).getByRole('button', { name: '100K, tarif' }));
    expect(st().payments[key('ABIL')]).toBe(100);
    expect(infoOf('ABIL')[DK]).toBe('2026-10-22');
    await runUndo();
    expect(st().payments[key('ABIL')]).toBe(50);
    expect(infoOf('ABIL')[DK]).toBe('2026-10-05');
  });
});

// ══════════════════════════════════════════════════════════════
describe('Entri (MemberCard) — hapus / urungkan ikut menghapus tanggal bayar', () => {
  it('4. tong sampah → persistPaymentGranular menerima patch hapus tanggal; store lokal bersih', async () => {
    setup();
    render(<EntryView />);
    const u = userEvent.setup();
    const abil = cardOf('ABIL');
    await u.click(within(abil).getByRole('button', { name: /ABIL/ }));
    await u.click(within(abil).getByRole('button', { name: 'Hapus pembayaran' }));
    await runConfirm();
    expect(db.granular).toHaveBeenCalledTimes(1);
    expect(db.granular.mock.calls[0][1]).toBe(key('ABIL'));
    expect(db.granular.mock.calls[0][2]).toBeNull();
    expect(db.granular.mock.calls[0][7]).toEqual(clearPatch);
    expectDeletedOnlyOct();
  });

  it('4b. kosongkan input nominal (Enter) → sama seperti tong sampah', async () => {
    setup();
    render(<EntryView />);
    const u = userEvent.setup();
    const abil = cardOf('ABIL');
    await u.click(within(abil).getByRole('button', { name: /ABIL/ }));
    await u.clear(within(abil).getByLabelText('NOMINAL'));
    await u.type(within(abil).getByLabelText('NOMINAL'), '{Enter}');
    await settle();
    expect(db.granular).toHaveBeenCalledTimes(1);
    expect(db.granular.mock.calls[0][2]).toBeNull();
    expect(db.granular.mock.calls[0][7]).toEqual(clearPatch);
    expectDeletedOnlyOct();
  });

  it('5b. hapus gagal disimpan → pembayaran DAN tanggal kembali ke nilai semula', async () => {
    setup();
    db.granular.mockRejectedValueOnce(new Error('offline'));
    render(<EntryView />);
    const u = userEvent.setup();
    const abil = cardOf('ABIL');
    await u.click(within(abil).getByRole('button', { name: /ABIL/ }));
    await u.click(within(abil).getByRole('button', { name: 'Hapus pembayaran' }));
    await runConfirm();
    await settle();
    expectUntouched();
    expect(infoOf('ABIL')).toEqual({ tarif: 100, catatan: 'rumah biru', [DK]: '2026-10-22', [DK_SEP]: '2026-09-05' });
  });

  it('8c. Urungkan nominal diketik pada bulan kosong → patch hapus tanggal; pembayaran + tanggal hilang', async () => {
    freezeNow();
    setup({ payments: {}, memberInfo: { KRS__ABIL: { tarif: 100 }, KRS__ADIT: { tarif: 100 } } });
    render(<EntryView />);
    const u = userEvent.setup();
    const abil = cardOf('ABIL');
    await u.click(within(abil).getByRole('button', { name: /ABIL/ }));
    await u.type(within(abil).getByLabelText('NOMINAL'), '75{Enter}');
    await settle();
    expect(infoOf('ABIL')[DK]).toBe('2026-10-22');
    await runUndo();
    expect(db.granular).toHaveBeenCalledTimes(2);
    expect(db.granular.mock.calls[1][2]).toBeNull();
    expect(db.granular.mock.calls[1][7]).toEqual(clearPatch);
    expect(key('ABIL') in st().payments).toBe(false);
    expect(DK in infoOf('ABIL')).toBe(false);
  });

  it('8d. Urungkan edit nominal pada pembayaran lama bertanggal → nominal DAN tanggal lama kembali', async () => {
    freezeNow();
    setup({ payments: { [key('ABIL')]: 100 }, memberInfo: { KRS__ABIL: { tarif: 100, [DK]: '2026-10-05' } } });
    render(<EntryView />);
    const u = userEvent.setup();
    const abil = cardOf('ABIL');
    await u.click(within(abil).getByRole('button', { name: /ABIL/ }));
    await u.clear(within(abil).getByLabelText('NOMINAL'));
    await u.type(within(abil).getByLabelText('NOMINAL'), '75{Enter}');
    await settle();
    expect(st().payments[key('ABIL')]).toBe(75);
    expect(infoOf('ABIL')[DK]).toBe('2026-10-22');
    await runUndo();
    expect(st().payments[key('ABIL')]).toBe(100);
    expect(infoOf('ABIL')[DK]).toBe('2026-10-05');
    expect(db.granular.mock.calls[1][7]).toEqual({ infoKey: 'KRS__ABIL', dateKey: DK, date: '2026-10-05' });
  });

  it('8e. Urungkan quick pay (bulan kosong) → pembayaran dan tanggal yang baru ditulis hilang', async () => {
    freezeNow();
    setup({ payments: {}, memberInfo: { KRS__ABIL: { tarif: 100 }, KRS__ADIT: { tarif: 100 } } });
    render(<EntryView />);
    const u = userEvent.setup();
    const abil = cardOf('ABIL');
    await u.click(within(abil).getByRole('button', { name: /ABIL/ }));
    await u.click(within(abil).getByRole('button', { name: '100K, tarif' }));
    expect(infoOf('ABIL')[DK]).toBe('2026-10-22');
    await runUndo();
    expect(key('ABIL') in st().payments).toBe(false);
    expect(DK in infoOf('ABIL')).toBe(false);
    const sent = db.saveDB.mock.calls.at(-1)![1] as AppData;
    expect(DK in (sent.memberInfo?.KRS__ABIL ?? {})).toBe(false);
    expect(sent.memberInfo?.KRS__ABIL.tarif).toBe(100);
  });

  it('8f. quick pay gagal disimpan → pembayaran dan tanggal yang baru ditulis ikut dikembalikan', async () => {
    freezeNow();
    setup({ payments: {}, memberInfo: { KRS__ABIL: { tarif: 100 }, KRS__ADIT: { tarif: 100 } } });
    db.saveDB.mockRejectedValueOnce(new Error('offline'));
    render(<EntryView />);
    const u = userEvent.setup();
    const abil = cardOf('ABIL');
    await u.click(within(abil).getByRole('button', { name: /ABIL/ }));
    await u.click(within(abil).getByRole('button', { name: '100K, tarif' }));
    await settle();
    expect(key('ABIL') in st().payments).toBe(false);
    expect(DK in infoOf('ABIL')).toBe(false);
  });

  it('8g. batch (Pilih Banyak → Bayar) gagal disimpan → pembayaran dan tanggal batch dikembalikan (tidak ada Urungkan batch)', async () => {
    freezeNow();
    setup({ payments: {}, memberInfo: { KRS__ABIL: { tarif: 100 }, KRS__ADIT: { tarif: 100 } } });
    useAppStore.getState().setBatchPeriod(Y, M);
    db.persistPayment.mockRejectedValueOnce(new Error('offline'));
    render(<EntryView />);
    const u = userEvent.setup();
    await u.click(screen.getByRole('button', { name: /Pilih Banyak/ }));
    await u.click(screen.getByRole('button', { name: /Pilih Semua/ }));
    const sheet = screen.getAllByRole('region').find(r => within(r).queryByText('Total'))!;
    await u.click(within(sheet).getByRole('button', { name: /^Bayar \(\d+\)/ }));
    await settle();
    expect(db.persistPayment).toHaveBeenCalledTimes(1);
    expect(Object.keys(st().payments)).toEqual([]);
    expect(DK in infoOf('ABIL')).toBe(false);
    expect(DK in infoOf('ADIT')).toBe(false);
  });
});

// ══════════════════════════════════════════════════════════════
describe('Riwayat Pembayaran — tanggal hanya tampil bila bulan itu punya pembayaran', () => {
  const open = () => { useAppStore.setState({ riwayatName: 'ABIL', riwayatZone: 'KRS', riwayatYear: Y } as never); render(<RiwayatModal open onClose={() => {}} />); };

  it('6a. bulan TANPA pembayaran tetapi punya tanggal sisa → tanggal tidak tampil; data tidak diubah', () => {
    setup({ payments: {}, memberInfo: { KRS__ABIL: { tarif: 100, [DK]: '2026-10-22' } } });
    open();
    expect(screen.queryByText('2026-10-22')).not.toBeInTheDocument();
    expect(infoOf('ABIL')[DK]).toBe('2026-10-22');   // tampilan saja, tanpa menulis/menghapus data
    expect(db.granular).not.toHaveBeenCalled();
    expect(db.saveDB).not.toHaveBeenCalled();
  });

  it('6b. bulan dengan pembayaran → tanggal tampil; nilai 0 (akumulasi) tetap dianggap ada pembayaran', () => {
    setup({
      payments: { [key('ABIL')]: 100, [key('ABIL', Y, M - 1)]: 0 },
      memberInfo: { KRS__ABIL: { tarif: 100, [DK]: '2026-10-22', [DK_SEP]: '2026-09-05', [`date_${Y}_${M - 2}`]: '2026-08-09' } },
    });
    open();
    expect(screen.getByText('2026-10-22')).toBeInTheDocument();
    expect(screen.getByText('2026-09-05')).toBeInTheDocument();         // payments = 0 → tetap tampil
    expect(screen.queryByText('2026-08-09')).not.toBeInTheDocument();  // Agu tanpa pembayaran → tersembunyi
  });
});
