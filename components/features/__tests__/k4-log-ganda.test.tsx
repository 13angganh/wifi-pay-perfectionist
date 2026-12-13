// components/features/__tests__/k4-log-ganda.test.tsx — K4: entri Aktivitas (activityLog) ganda.
// Akar masalah: (a) Rekap — blur input lalu klik Simpan (force) menulis dua kali tanpa penjaga "sedang menyimpan" dan
// tanpa pemeriksaan "tidak berubah"; (b) Operasional — onInlineBlur membandingkan dengan `items` dari render (basi),
// bukan store terkini. Nilai 0 adalah nilai SAH (akumulasi = lunas): pembandingan harus strict terhadap null/undefined.
// Pola: store nyata; firebase dan lapisan db di-mock (persistPaymentGranular / persistPayment dihitung pemanggilannya).
process.env.TZ = 'Asia/Jakarta';

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within, cleanup, fireEvent, act } from '@testing-library/react';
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
import { getMonthStatus } from '@/lib/payment';
import RekapView from '@/components/features/rekap/RekapView';
import OperasionalView from '@/components/features/operasional/OperasionalView';

const Y = 2026, M = 9; // Oktober 2026
const key = (n: string, y = Y, m = M) => `KRS__${n}__${y}__${m}`;

function makeData(over: Partial<AppData> = {}): AppData {
  return {
    ...DEFAULT_APP_DATA,
    krsMembers: ['ABIL', 'ADIT'], slkMembers: [], zoneMembers: {},
    memberInfo: { KRS__ABIL: { tarif: 100 }, KRS__ADIT: { tarif: 100 } },
    payments: {}, freeMembers: {}, memberPeriods: {}, deletedMembers: {},
    operasional: { [`${Y}_${M}`]: { items: [{ label: 'Listrik', nominal: 45 }, { label: 'Kontrakan', nominal: 30 }] } },
    activityLog: [],
    ...over,
  };
}

function setup(data: Partial<AppData> = {}, settings: Record<string, unknown> = {}) {
  localStorage.clear();
  useAppStore.setState({
    appData: makeData(data), uid: 'u1', userEmail: 'a@b.c',
    settings: { ...DEFAULT_SETTINGS, language: 'id', customZones: [], hiddenZones: [], ...settings },
    activeZone: 'KRS', selYear: Y, selMonth: M, opsYear: Y, opsMonth: M,
    search: '', filterStatus: 'all', batchMode: false, batchSelected: [], expandedCard: null, rekapExpanded: null,
    globalLocked: false, lockedEntries: {}, syncStatus: 'ok', theme: 'dark', hiddenCards: {},
    confirmDialog: { open: false, icon: '', title: '', yesLabel: '', cb: null },
  } as never);
}

const rekapCell = (n: string, mi: number) =>
  (document.querySelector(`tr[data-name="${n}"]`) as HTMLElement).querySelectorAll('td')[2 + mi] as HTMLElement;
const dialog = () => screen.getByRole('dialog');
const nominalInput = () => within(dialog()).getByLabelText('Nominal') as HTMLInputElement;
const simpan = () => within(dialog()).getByRole('button', { name: 'Simpan' });
const freezeNow = (d = new Date(2026, 9, 22, 10, 0)) => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(d); };
const settle = () => act(async () => { await Promise.resolve(); await Promise.resolve(); });

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
  toast.show.mockClear(); toast.undo.mockClear();
  db.persistPayment.mockReset(); db.persistPayment.mockResolvedValue(undefined);
  db.saveDB.mockReset(); db.saveDB.mockResolvedValue(undefined);
  db.granular.mockReset(); db.granular.mockResolvedValue(undefined);
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

// ══════════════════════════════════════════════════════════════
describe('K4 Rekap — satu aksi pengguna = satu penulisan', () => {
  it('1. ketik "0", blur lalu klik Simpan → persistPaymentGranular tepat 1x', async () => {
    setup();
    render(<RekapView />);
    const u = userEvent.setup();
    await u.click(rekapCell('ABIL', M - 1));
    await u.type(nominalInput(), '0');
    await u.click(simpan());                       // mousedown = blur input (tulis), lalu click = Simpan (force)
    await settle();
    expect(db.granular).toHaveBeenCalledTimes(1);
  });

  it('2. Enter lalu Simpan saat penulisan pertama belum selesai (promise tertahan) → 1x, modal tidak ditutup', async () => {
    setup();
    let release!: () => void;
    db.granular.mockImplementationOnce(() => new Promise<void>(res => { release = res; }));
    render(<RekapView />);
    const u = userEvent.setup();
    await u.click(rekapCell('ABIL', M));
    await u.type(nominalInput(), '50{Enter}');
    expect(db.granular).toHaveBeenCalledTimes(1);
    await u.click(simpan());
    expect(db.granular).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).toBeInTheDocument();   // penyimpanan berjalan masih pending → tidak ditutup
    await act(async () => { release(); await Promise.resolve(); });
    expect(db.granular).toHaveBeenCalledTimes(1);
  });

  it('3a. Simpan dengan jumlah dan tanggal tidak berubah → 0x (modal ditutup, tanpa log)', async () => {
    freezeNow();
    setup({ payments: { [key('ABIL')]: 100 }, memberInfo: { KRS__ABIL: { tarif: 100, [`date_${Y}_${M}`]: '2026-10-22' } } }, { autoDate: false });
    render(<RekapView />);
    const u = userEvent.setup();
    await u.click(rekapCell('ABIL', M));
    expect(nominalInput().value).toBe('100');
    await u.click(simpan());
    await settle();
    expect(db.granular).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('3b. hanya tanggal yang berubah → tetap menulis 1x (jumlah sama, tanggal baru ikut patch)', async () => {
    freezeNow();
    setup({ payments: { [key('ABIL')]: 100 }, memberInfo: { KRS__ABIL: { tarif: 100, [`date_${Y}_${M}`]: '2026-10-22' } } }, { autoDate: false });
    render(<RekapView />);
    const u = userEvent.setup();
    await u.click(rekapCell('ABIL', M));
    fireEvent.change(within(dialog()).getByLabelText('Tgl Bayar'), { target: { value: '2026-10-05' } });
    await u.click(simpan());
    await settle();
    expect(db.granular).toHaveBeenCalledTimes(1);
    expect(db.granular.mock.calls[0][2]).toBe(100);
    expect(db.granular.mock.calls[0][7]).toEqual({ infoKey: 'KRS__ABIL', dateKey: `date_${Y}_${M}`, date: '2026-10-05' });
  });

  it('6. penyimpanan pertama GAGAL dan di-rollback, lalu Simpan lagi → HARUS menulis lagi (tidak dilewati)', async () => {
    setup();
    db.granular.mockRejectedValueOnce(new Error('offline'));
    render(<RekapView />);
    const u = userEvent.setup();
    await u.click(rekapCell('ABIL', M));
    await u.type(nominalInput(), '50{Enter}');      // Enter = penyimpanan pertama (gagal)
    await settle();
    expect(db.granular).toHaveBeenCalledTimes(1);
    expect(useAppStore.getState().appData.payments[key('ABIL')]).toBeUndefined();   // rollback
    expect(toast.show).toHaveBeenCalledWith('Gagal tersimpan ke server, periksa koneksi', 'err');
    expect(screen.getByRole('dialog')).toBeInTheDocument();                         // pesan gagal tidak tersembunyi
    await u.click(simpan());
    await settle();
    expect(db.granular).toHaveBeenCalledTimes(2);
    expect(db.granular.mock.calls[1][2]).toBe(50);
    expect(useAppStore.getState().appData.payments[key('ABIL')]).toBe(50);
  });

  it('7. bulan kosong (tanpa key payment), ketik "0", blur lalu klik Simpan → 1 penulisan bernilai 0 dan status = lunas', async () => {
    setup();
    expect(key('ABIL') in useAppStore.getState().appData.payments).toBe(false);
    render(<RekapView />);
    const u = userEvent.setup();
    await u.click(rekapCell('ABIL', M));
    await u.type(nominalInput(), '0');
    await u.click(simpan());
    await settle();
    expect(db.granular).toHaveBeenCalledTimes(1);
    expect(db.granular.mock.calls[0][1]).toBe(key('ABIL'));
    expect(db.granular.mock.calls[0][2]).toBe(0);
    expect(useAppStore.getState().appData.payments[key('ABIL')]).toBe(0);
    expect(getMonthStatus(useAppStore.getState().appData, 'KRS', 'ABIL', Y, M)).toBe('lunas');
  });

  it('8a. bulan sudah bernilai 0, Simpan dengan 0 dan tanggal sama → 0x (0 bukan "kosong")', async () => {
    freezeNow();
    setup({ payments: { [key('ABIL')]: 0 }, memberInfo: { KRS__ABIL: { tarif: 100, [`date_${Y}_${M}`]: '2026-10-22' } } }, { autoDate: false });
    render(<RekapView />);
    const u = userEvent.setup();
    await u.click(rekapCell('ABIL', M));
    expect(nominalInput().value).toBe('0');
    await u.click(simpan());
    await settle();
    expect(db.granular).not.toHaveBeenCalled();
    expect(useAppStore.getState().appData.payments[key('ABIL')]).toBe(0);
  });

  it('8b. bulan sudah bernilai 0, ubah tanggal saja → 1x dengan nilai 0', async () => {
    freezeNow();
    setup({ payments: { [key('ABIL')]: 0 }, memberInfo: { KRS__ABIL: { tarif: 100, [`date_${Y}_${M}`]: '2026-10-22' } } }, { autoDate: false });
    render(<RekapView />);
    const u = userEvent.setup();
    await u.click(rekapCell('ABIL', M));
    fireEvent.change(within(dialog()).getByLabelText('Tgl Bayar'), { target: { value: '2026-10-05' } });
    await u.click(simpan());
    await settle();
    expect(db.granular).toHaveBeenCalledTimes(1);
    expect(db.granular.mock.calls[0][2]).toBe(0);
    expect(db.granular.mock.calls[0][7]).toEqual({ infoKey: 'KRS__ABIL', dateKey: `date_${Y}_${M}`, date: '2026-10-05' });
  });
});

// ══════════════════════════════════════════════════════════════
// Mode tanggal OTOMATIS (input tanggal tidak tampil): tanggal tidak ikut dibandingkan — Simpan tanpa perubahan jumlah
// tidak menulis, tidak mencatat log, dan tidak menimpa tanggal bayar lama. Mode MANUAL: tanggal tetap dibandingkan.
describe('K4 Rekap — mode tanggal otomatis vs manual', () => {
  const OLD = '2026-10-05';            // tanggal bayar lama; "hari ini" (freezeNow) = 2026-10-22
  const dateOf = () => (useAppStore.getState().appData.memberInfo?.KRS__ABIL as Record<string, unknown>)[`date_${Y}_${M}`];
  const withPaid = (amt: number) => ({ payments: { [key('ABIL')]: amt }, memberInfo: { KRS__ABIL: { tarif: 100, [`date_${Y}_${M}`]: OLD } } });

  it('a. otomatis, pembayaran lama bertanggal 2026-10-05 bernilai X, Simpan dengan X di hari lain → 0 penulisan, tanggal lama utuh, modal tertutup', async () => {
    freezeNow();
    setup(withPaid(100), { autoDate: true });
    render(<RekapView />);
    const u = userEvent.setup();
    await u.click(rekapCell('ABIL', M));
    expect(within(dialog()).queryByLabelText('Tgl Bayar')).not.toBeInTheDocument();   // input tanggal tidak tampil
    expect(nominalInput().value).toBe('100');
    await u.click(simpan());
    await settle();
    expect(db.granular).not.toHaveBeenCalled();
    expect(dateOf()).toBe(OLD);
    expect(useAppStore.getState().appData.payments[key('ABIL')]).toBe(100);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('b. otomatis, jumlah berubah → 1 penulisan dengan tanggal hari ini', async () => {
    freezeNow();
    setup(withPaid(100), { autoDate: true });
    render(<RekapView />);
    const u = userEvent.setup();
    await u.click(rekapCell('ABIL', M));
    await u.clear(nominalInput());
    await u.type(nominalInput(), '75{Enter}');
    await settle();
    expect(db.granular).toHaveBeenCalledTimes(1);
    expect(db.granular.mock.calls[0][2]).toBe(75);
    expect(db.granular.mock.calls[0][7]).toEqual({ infoKey: 'KRS__ABIL', dateKey: `date_${Y}_${M}`, date: '2026-10-22' });
    expect(dateOf()).toBe('2026-10-22');
  });

  it('c. manual, hanya tanggal berubah → 1 penulisan', async () => {
    freezeNow();
    setup(withPaid(100), { autoDate: false });
    render(<RekapView />);
    const u = userEvent.setup();
    await u.click(rekapCell('ABIL', M));
    fireEvent.change(within(dialog()).getByLabelText('Tgl Bayar'), { target: { value: '2026-10-07' } });
    await u.click(simpan());
    await settle();
    expect(db.granular).toHaveBeenCalledTimes(1);
    expect(db.granular.mock.calls[0][2]).toBe(100);
    expect(db.granular.mock.calls[0][7]).toEqual({ infoKey: 'KRS__ABIL', dateKey: `date_${Y}_${M}`, date: '2026-10-07' });
  });

  it('d1. nilai 0 tetap sah: pembayaran lama bernilai 0, mode otomatis, Simpan 0 → 0 penulisan', async () => {
    freezeNow();
    setup(withPaid(0), { autoDate: true });
    render(<RekapView />);
    const u = userEvent.setup();
    await u.click(rekapCell('ABIL', M));
    expect(nominalInput().value).toBe('0');
    await u.click(simpan());
    await settle();
    expect(db.granular).not.toHaveBeenCalled();
    expect(dateOf()).toBe(OLD);
    expect(useAppStore.getState().appData.payments[key('ABIL')]).toBe(0);
  });

  it('d2. mode otomatis, bulan kosong, ketik 0 → 1 penulisan bernilai 0 dan status lunas', async () => {
    freezeNow();
    setup({}, { autoDate: true });
    render(<RekapView />);
    const u = userEvent.setup();
    await u.click(rekapCell('ABIL', M));
    await u.type(nominalInput(), '0');
    await u.click(simpan());
    await settle();
    expect(db.granular).toHaveBeenCalledTimes(1);
    expect(db.granular.mock.calls[0][2]).toBe(0);
    expect(db.granular.mock.calls[0][7]).toEqual({ infoKey: 'KRS__ABIL', dateKey: `date_${Y}_${M}`, date: '2026-10-22' });
    expect(getMonthStatus(useAppStore.getState().appData, 'KRS', 'ABIL', Y, M)).toBe('lunas');
  });
});

// ══════════════════════════════════════════════════════════════
describe('K4 Operasional — blur dibandingkan dengan store terkini', () => {
  const nominal = (n: number) => screen.getByLabelText(new RegExp(`Nominal \\(ribuan rupiah\\) ${n}`)) as HTMLInputElement;
  const label = (n: number) => screen.getByLabelText(`Keterangan ${n}`) as HTMLInputElement;
  const items = () => useAppStore.getState().appData.operasional[`${Y}_${M}`].items;

  it('4a. dua blur beruntun dengan nilai sama pada satu input → persistPayment 1x', async () => {
    setup();
    render(<OperasionalView />);
    const el = nominal(1);
    fireEvent.change(el, { target: { value: '50' } });
    // kedua blur terjadi sebelum React sempat merender ulang (closure `items` masih basi)
    act(() => { fireEvent.blur(el); fireEvent.blur(el); });
    await settle();
    expect(db.persistPayment).toHaveBeenCalledTimes(1);
    expect(items()[0].nominal).toBe(50);
  });

  it('4b. blur tanpa perubahan → 0x', async () => {
    setup();
    render(<OperasionalView />);
    fireEvent.blur(nominal(1));
    fireEvent.blur(label(1));
    await settle();
    expect(db.persistPayment).not.toHaveBeenCalled();
  });

  it('5. edit nama lalu nominal pada satu baris → tetap 2x (edit sungguhan tidak terblokir)', async () => {
    setup();
    render(<OperasionalView />);
    fireEvent.change(label(1), { target: { value: 'Listrik PLN' } });
    fireEvent.blur(label(1));
    await settle();
    expect(db.persistPayment).toHaveBeenCalledTimes(1);
    fireEvent.change(nominal(1), { target: { value: '60' } });
    fireEvent.blur(nominal(1));
    await settle();
    expect(db.persistPayment).toHaveBeenCalledTimes(2);
    expect(items()[0]).toMatchObject({ label: 'Listrik PLN', nominal: 60 });
    expect(items()[1]).toMatchObject({ label: 'Kontrakan', nominal: 30 });
  });
});
