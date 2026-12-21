# WiFi Pay Next — Update v11.11.6

> Redesain UI/UX menyeluruh (tahap T6–T11): tampilan baru dengan 3 tema (Terang/Gelap/Emas), Mode Navigasi (Bottom/Sidebar), Posisi Toast, Pusat Notifikasi, dan layar Log, Operasional, Pengaturan versi baru. **Logika bisnis zip v11.7.1 dipertahankan**; perubahan logika hanya yang disetujui user (Register Tambahan A1–A3 dan A27–A29, serta perbaikan zona kustom). Rincian lengkap per tahap: `docs/REDESAIN-MANIFEST.md`.

## v11.11.6 — Pembaruan keamanan: Next.js 16.5.3 dan perbaikan kerentanan kritis `vite`

Hanya dependensi; tidak ada perubahan kode aplikasi, logika, tampilan, struktur Firebase, atau `database.rules.json`. Tidak ada migrasi.

- **Next.js 16.5.1 → 16.5.3 (stabil terbaru) dan `eslint-config-next` 16.5.1 → 16.5.3**, diperbarui bersama dan dipasang dengan versi persis.
- **`npm audit fix`** (hanya `package-lock.json`, tanpa `--force`): `vite` 8.3.5 → 8.4.5 menutup advisori kritis GHSA-p4f5-76q4-ffq7 (server dev yang terekspos jaringan; `vite` hanya dipakai vitest sebagai devDependency, tidak ikut ke aplikasi produksi). **`npm audit` = 0 temuan** (sebelumnya 1 kritis).
- Versi `APP_VERSION` dan `package.json` = 11.11.6.
- **Test:** 89 file / 1372 test; `tsc`, `eslint .`, dan `next build` bersih.

## v11.11.5 — Logo monogram W dan penyegaran tampilan (Fase 1–4)

Perubahan tampilan saja, atas keputusan pemilik (2026-12). Logika bisnis, struktur Firebase, format key, dan `database.rules.json` TIDAK berubah; tidak ada migrasi. Semua fitur dan data tetap. Seluruh lapisan CSS baru ada di `styles/luxe.css` (diimpor terakhir di `app/globals.css`); menghapus satu baris `@import` mengembalikan tampilan CSS lama.

- **Logo:** monogram W emas di latar navy `#0B1020` untuk ikon PWA (192/512/maskable/apple-touch), favicon, splash, dan logo kecil di header/sidebar (`public/logo-mark.svg`, tanpa kotak). `manifest.json` `background_color` dan `theme_color` = `#0B1020`; service worker memasukkan `logo-mark.svg` ke precache.
- **Tipografi:** nama merek dan sapaan memakai serif Cormorant Garamond (`--font-display`); nama merek tampil juga di HP sempit; angka memakai Inter tabular (bukan mono); bobot judul 800 → 700.
- **Kontras:** teks sekunder tema Gelap-navy dan Emas dinaikkan; tema Emas memakai aksen emas konsisten.
- **Header dan kartu:** header lebih ramping, kartu satu garis halus, ikon "tile" berupa chip lembut (bukan gradasi), penanda tab aktif di navigasi. Rekap Lunas tetap hijau dan Tunggakan tetap merah.
- **Pengaturan:** ikon baris dan grup seragam satu nada aksen tema; status tetap lewat lencana.
- **Teks dirapikan:** penjelasan umum yang sudah jelas dihapus dari tampilan (catatan periode, petunjuk grafik/geser/batch, deskripsi baris Pengaturan, tips Offline, deskripsi keadaan kosong, langkah onboarding tersisa 'Catat Pembayaran'); beberapa teks dipersingkat di `lib/locales/id.ts` dan `en.ts`.
- Versi `APP_VERSION` dan `package.json` = 11.11.5.
- **Test:** 89 file / 1372 test; `tsc` bersih.

## v11.11.4 — Tanggal bayar ikut terhapus saat pembayaran dihapus

Perbaikan bug lama dari pemakaian v11.11.3 (2026-12-13). Struktur Firebase dan format key TIDAK berubah; tidak ada migrasi dan tidak ada penulisan massal ke data lama.

- **Tanggal bayar sisa:** menghapus pembayaran (Rekap: kosongkan input atau tong sampah; Entri: tong sampah atau kosongkan nominal; serta jalur Urungkan) kini juga menghapus `memberInfo/{zona}__{nama}/date_{tahun}_{bulan}` dalam update atomik yang sama; bila penulisan gagal, pembayaran dan tanggal dikembalikan bersama. Dulu tanggal tertinggal dan tetap tampil di Riwayat Pembayaran. Hanya SATU kunci tanggal yang dihapus; tarif, catatan, dan tanggal bulan lain tidak disentuh. Sumber: `lib/payDate.ts` (`PayDatePatch.date` boleh `null` = hapus kunci), `RekapModal.tsx`, `MemberCard.tsx`.
- **Urungkan (quick pay dan nominal diketik)** mengembalikan tanggal ke keadaan sebelumnya: dihapus bila pembayaran itu dulu tidak ada, atau tanggal lama dipulihkan bila pembayaran itu menimpa pembayaran lama. Kegagalan simpan quick pay di Entri juga ikut mengembalikan tanggal.
- **Riwayat Pembayaran** hanya menampilkan tanggal bila bulan itu punya pembayaran (nilai 0 = akumulasi tetap dihitung ada), sehingga tanggal sisa dari data lama tidak lagi tampil tanpa mengubah data.
- Versi `APP_VERSION` dan `package.json` = 11.11.4.
- **Test:** 1350 → 1372 test (87 → 89 file); `tsc` dan `eslint .` bersih.

## v11.11.3 — Beranda status terpisah, proyeksi Grafik, log Aktivitas tidak ganda, kosmetik, Next.js 16.5.1

Hasil uji baca-saja v11.11.2 pada data produksi dan keputusan pemilik (2026-12-13). Data pelanggan, struktur Firebase, format key pembayaran, dan `database.rules.json` TIDAK berubah; tidak ada migrasi dan tidak ada penulisan otomatis ke Firebase.

**Beranda dan Grafik (status dipisah)**
- **Lunas, Belum, Gratis, dan Nonaktif/N/A kini terpisah** di semua layar (dulu Gratis ikut dihitung Lunas). Pada bulan terpilih setiap pelanggan masuk tepat satu kelompok. Aktif = Lunas + Belum + Gratis; Rasio Lunas = Lunas ÷ (Lunas + Belum), termasuk selisih terhadap bulan lalu. Kartu zona menampilkan `lunas/tagihan Lunas (%) · N Gratis`. Sumber: `hooks/useDashboard.ts`.
- **"Belum bayar bulan ini" dibedakan dari "Tunggakan".** Tunggakan Terbanyak menyebut jumlah pelanggan menunggak dan angkanya sama dengan halaman Tunggakan (pelanggan nonaktif boleh memiliki sisa tunggakan lama).
- **Grafik → Proyeksi** tidak lagi memakai bulan berjalan (rekap penagih masuk tanggal 1–10 bulan berikutnya): hanya bulan yang sudah selesai, memakai tahun sebelumnya pada Januari/Februari, mengikuti zona terpilih, dan label bulan-tahun benar (Des 2026 → Jan 2027). **Pelanggan Aktif** di Grafik kini menghitung semua yang bukan N/A (Lunas + Belum + Gratis).

**Aktivitas (log) tidak lagi ganda**
- **Rekap:** tombol Simpan dulu menulis dua kali (blur input lalu klik) sehingga satu aksi tercatat dua kali. Kini ada penjaga "sedang menyimpan", dan Simpan tanpa perubahan tidak menulis serta tidak mencatat log. Di mode tanggal otomatis tanggal tidak dibandingkan, jadi tanggal bayar lama tidak tertimpa. Nilai 0 tetap nilai sah (akumulasi, lunas). Sumber: `RekapModal.tsx`.
- **Operasional:** blur dibandingkan dengan data store terkini, bukan salinan render, sehingga blur ganda tidak menulis dua kali. Edit yang memang berbeda tetap satu log per edit.
- Yang ganda hanya log; data pembayaran dan operasional tidak pernah ganda. Log lama tidak diubah (hilang sendiri setelah 30 hari).

**Sapaan**
- Perbaikan tes `useGreeting` yang kadang gagal: bila semua kandidat sudah ada di riwayat, baris sapaan terakhir bisa terulang (`lib/greeting.ts`).

**Kosmetik**
- **Operasional:** kartu Pendapatan Bersih tidak lagi tertutup tombol +; ruang kosong dihitung dari token `--fab-size` dan memperhitungkan mode sidebar (≥ 720px) serta Teks Besar (berlaku juga di Pelanggan).
- **Aktivitas:** header dipisah menjadi dua baris ("115 dari 115" dan catatan hapus otomatis 30 hari).
- **Tanggal dan jam mengikuti bahasa aplikasi** lewat satu sumber (`lib/format.ts`: id-ID / en-GB), termasuk ekspor WA, Excel/PDF, dan JSON. Dulu sebagian mengikuti bahasa browser. Ada tes penjaga yang memindai kode sumber.
- **Grafik tema Emas:** teks sumbu (kontras ±4,1 → ±8,5:1) dan garis kisi memakai token tema; Terang dan Gelap tidak berubah.
- **Operasional:** pilihan tahun sama dengan layar lain (2023–2028).

**Dependensi**
- **Next.js 16.4.3 → 16.5.1 (stabil terbaru) dan `eslint-config-next` 16.4.3 → 16.5.1**, diperbarui bersama dan dipasang dengan versi persis. Menutup advisori `next` 16.4.x dan pengingat upgrade keamanan saat `next dev`. `npm audit fix` (hanya `package-lock.json`, tanpa `--force`) memperbarui `websocket-driver`, `dompurify`, `cross-spawn`, dan `minimatch`. **`npm audit` = 0 temuan** (sebelumnya 5: 1 sedang, 2 tinggi, 2 kritis).
- Versi `APP_VERSION` dan `package.json` = 11.11.3.
- **Test:** 1281 → 1350 test (81 → 87 file); `tsc`, `eslint .`, dan build produksi lolos.

## v11.11.2 — Lencana Pengaturan konsisten, Pendapatan Bersih datar, audit bersih

Perbaikan konsistensi tampilan dari pemakaian v11.11.1 (2026-11-06). Logika, data, dan struktur Firebase tidak berubah.

- **Lencana di daftar Pengaturan** kini semuanya chip bernada: **hijau** = aktif / nilai yang sedang dipakai, **abu** (varian baru `Badge variant="off"`) = nonaktif / belum diatur. Dulu jumlah zona, Ukuran Teks, Mode Navigasi, dan Posisi Notifikasi Singkat memakai lencana netral (di tema Terang nyaris putih di atas putih), Tema dan Bahasa selalu hijau, dan abu nonaktif berkontras ±2:1. Kini PIN, Sidik Jari, Tanggal Bayar Otomatis, dan Nama = hijau bila aktif/terisi dan abu bila tidak; semua nilai lain hijau. Berlaku juga di sub-halaman PIN dan Sidik Jari serta lencana "Disembunyikan" di Manajemen Zona. Teks chip abu berkontras ≥ 4.5:1 di tiga tema (diuji dari token `styles/tokens.css`).
- **Modal Akun:** lencana Email dan Google yang tertaut sama-sama hijau (dulu Email netral dan Google merah). **Riwayat:** lencana status Nonaktif/Belum terdaftar memakai chip abu yang sama.
- **Operasional → PENDAPATAN BERSIH** menjadi baris datar di kartu yang sama (tanpa kotak, bingkai, radius, atau padding tambahan di dalam kartu berpadding); tetap hijau, merah bila negatif.
- **`npm audit` = 0 temuan** (dulu 8 tingkat sedang): `overrides` untuk `minimatch` (≥ 11.0.1) menutup celah GHSA-g3hv-75wg-m249 di rantai perkakas ESLint (`eslint-config-next` → `typescript-eslint`); tidak ada dampak ke app yang berjalan di produksi. ESLint, `tsc`, dan tes tetap bersih.
- Versi `APP_VERSION` dan `package.json` = 11.11.2.
- **Test:** 1269 → 1281 test (79 → 81 file); dipasang ulang dari nol dengan `npm ci` lalu diverifikasi; tsc dan `eslint .` bersih; build produksi lolos.

## v11.11.1 — Pengaman data, dua bahasa konsisten, build npm + lockfile

Hasil audit v11.11.0 dan keputusan user (2026-11-03). Data pelanggan, logika bisnis, dan struktur data di Firebase TIDAK berubah; tidak ada migrasi dan tidak ada penulisan otomatis ke Firebase.

**Pengaman data**
- **`listenDB` meneruskan SETIAP ruang kerja yang ada.** Dulu hanya yang punya `krsMembers`/`payments`; akun yang isinya hanya SLK atau zona kustom tidak pernah dianggap termuat (layar menggantung dan memperlihatkan sisa akun lain).
- **Penjaga tulis** (`lib/db.ts`: `beginDataLoad`/`markDataLoaded`/`isWriteBlocked`): selama snapshot PERTAMA akun yang baru masuk belum tiba, semua penulisan ke ruang kerja akun itu ditolak (`DataNotLoadedError`). Tidak ada pemblokiran lagi sesudahnya dan tidak ada pemuatan ulang selama akun yang sama aktif.
- **Memori dikosongkan hanya saat akun berganti atau keluar** (hanya salinan sementara di perangkat; Firebase tidak disentuh). State kunci (`_globalLocked`/`_lockedEntries`) kini selalu mengikuti snapshot akun yang aktif.
- **Daftar nama pelanggan bawaan dihapus dari kode** (`DEFAULT_KRS`/`DEFAULT_SLK`): sebelumnya ikut terkirim di bundle JS ke setiap pengunjung dan tersimpan ke akun baru saat penyimpanan pertama. Akun baru/kosong kini mulai dari keadaan kosong; Beranda menampilkan kerangka muat (bukan 140 nama "belum bayar") sampai data tiba.

**Akun & sesi**
- Cookie sesi `wp_session` 30 hari → 1 tahun (sesi Firebase sendiri tidak kedaluwarsa karena lama tidak dipakai).
- **Daftar:** nama dirapikan (maks. 30 karakter) dan langsung tampil di store (`onAuthStateChanged` sudah menyala sebelum `updateProfile` selesai dan tidak menyala lagi sesudahnya).
- **Lupa kata sandi:** galat NYATA ditampilkan di halaman Masuk dan Pengaturan (dulu hasil diabaikan dan selalu tampil "terkirim"); teks jujur ("Jika email terdaftar…, periksa Spam"); jeda kirim ulang 60 detik. Kartu reset hanya untuk akun bersandi; akun khusus Google mendapat catatan.
- **Pengaturan → Akun → Masuk dengan Google:** baris/kartu untuk menautkan Google ke akun email (satu akun, data tetap).
- Pesan galat Masuk/Daftar/Akun (`friendlyAuthError` + `useAuth`) kini lewat terjemahan dan memakai "Masuk/Keluar".
- Kolom Nama Tampilan: Enter pada kolom kosong tidak lagi menghapus nama.

**Konsistensi teks (dua bahasa)**
- **"Quick Pay" → "Bayar Cepat"** di seluruh tampilan Indonesia (label kartu, Pengaturan, toast, log). Log lama tersimpan sebagai "Quick Pay" dan tetap dikenali; bahasa Inggris tetap "Quick Pay".
- Tanda tarif pada nominal cepat: karakter teks → ikon bintang Phosphor (juga di kartu Entri), nama aksesibel "100K, tarif".
- Toast Konversi IP: satu kalimat utuh per bahasa (bukan potongan yang disambung); label sel "Akm" lewat terjemahan; teks log "Batalkan"/"Hapus zona"/"Konversi IP" lewat terjemahan.
- **Ekspor Excel, PDF, dan pesan WA mengikuti bahasa app** (judul, kolom, status, nama bulan, isi pesan). Teks bahasa Indonesia tidak berubah.

**Tampilan & keamanan ringan**
- Bayangan scroll di dasar halaman hanya tampil bila ada yang bisa digulir dan masih ada isi di bawah; dihitung ulang saat pindah halaman atau isi berubah (`hooks/useScrollFade.ts`).
- PIN: 5 kali salah berturut-turut → masukan PIN dijeda 30 detik, tersimpan di perangkat per akun (`lib/pinThrottle.ts`); biometrik tidak terpengaruh.
- `type="button"` pada 3 tombol yang belum punya.

**PWA & build**
- **Satu Service Worker:** yang dibuat tiap build (`public/sw.template.js` → `public/sw.js`, dengan `skipWaiting` + `clients.claim`). Salinan ganda `app/sw.js/route.ts` dihapus dan SW kini benar-benar didaftarkan (`components/layout/ServiceWorkerRegister.tsx`, produksi saja). `public/sw.js` hasil build masuk `.gitignore`.
- **npm + `package-lock.json`** menggantikan pnpm: `vercel.json` memakai `npm ci` sehingga build Vercel persis sama dengan dependensi yang diuji (dulu `npm install` mengabaikan `pnpm-lock.yaml`). Field `packageManager` dan `pnpm-lock.yaml` dihapus; `version` di `package.json` disamakan dengan `APP_VERSION`.
- Dependensi diperbarui dalam rentang yang diizinkan; `overrides` untuk `dompurify` (≥ 3.4.17) dan `@grpc/grpc-js` (^1.14.7); `zod` 3 → 4 (`lib/env.ts`: `.errors` → `.issues`). `npm audit --omit=dev` = 0; sisa 8 moderate hanya perkakas pengembangan (eslint-config-next).
- `database.rules.json` disamakan dengan aturan yang aktif di Firebase Console (per-uid). Aturan untuk fitur salin penagih (v11.12.0) direncanakan terpisah.
- Selektor e2e menu Entri diperbarui.

- **Test:** 1204 → 1269 test (71 → 79 file); dipasang ulang dari nol dengan `npm ci` lalu diverifikasi; tsc dan `eslint .` bersih; build produksi lolos.

## v11.11.0 — Sapaan Beranda dinamis + Nama Tampilan yang bisa diatur

Dua fitur dari permintaan user. Data pelanggan, logika bisnis, dan struktur data TIDAK berubah (nama tampilan disimpan di profil Firebase Auth, bukan di database aplikasi, jadi `database.rules.json` tidak berubah).

- **Nama Tampilan (Pengaturan → Akun → Nama Tampilan):** nama yang tampil di sapaan Beranda, avatar, dan menu akun kini bisa diatur sendiri (maks. 30 karakter, spasi dirapikan; kolom kosong lalu hapus = tanpa nama). Disimpan di profil akun Firebase (`displayName`) sehingga ikut akun di semua perangkat. **Nama TIDAK LAGI diambil dari awalan email**: fallback itu dihapus di lima tempat (store saat masuk, avatar Header, kartu akun Sidebar, sapaan Beranda, kartu "akun tersimpan" di layar masuk). Tanpa nama: avatar memakai ikon pengguna, Sidebar menampilkan "Pengguna", sapaan tetap utuh tanpa nama, layar masuk memakai sapaan netral. Menu akun menampilkan "Belum diatur" + tombol **Ubah nama** (pintasan ke Pengaturan). Baris Pengaturan memperlihatkan nama saat ini di badge. **Catatan:** akun email yang belum punya `displayName` (mis. akun yang sebelumnya tampil sebagai awalan email) kini tampil tanpa nama sampai diatur sekali di Pengaturan; akun Google tetap memakai nama Google sampai diubah.
- **Sapaan Beranda dinamis** (`lib/greeting.ts`, `lib/greetingSession.ts`, `hooks/useGreeting.ts`): menggantikan "Selamat datang, nama". Judul mengikuti waktu (pagi 04–11, siang 12–14, sore 15–17, malam 18–23, larut malam 00–03) dengan nada FORMAL atau SANTAI yang berganti-ganti ("Selamat pagi, Budi" / "Pagi, Budi! Kopi dulu?"); baris kedua dari data nyata bulan berjalan (semua lunas, awal bulan, akhir bulan, tunggakan terlama, progres lunas, pendapatan naik, hari Senin/Jumat, larut malam) dan hanya muncul setelah data siap. **Setiap app dibuka lagi (halaman dimuat) atau kembali dari latar belakang ≥ 2 menit = sapaan baru**; dalam satu sesi sapaan tetap. Riwayat 4 sapaan terakhir (`wp_greet_recent`, per perangkat) mencegah judul dan baris yang sama berulang; nada tidak pernah sama tiga kali berturut-turut. Dua bahasa (id/en) dengan id kalimat yang sama; tanpa emoji; ikon kecil sesuai waktu (matahari/bulan). Key `dashboard.greeting` dihapus.
- **Test:** 1147 → 1204 test (64 → 71 file); tsc dan `eslint .` bersih; build produksi lolos.

## v11.10.4 — Splash mengikuti tema, istilah "pelanggan" seragam

Dua butir dari user. Data pelanggan, logika bisnis, dan struktur data TIDAK berubah.

- **Splash/loading kini mengikuti tema aktif (Terang/Gelap/Emas)** sejak frame pertama. Akar masalah ada dua: (1) skrip anti-flash di `<head>` memakai `document.body` yang saat itu masih `null` (gagal diam-diam di `try/catch`), (2) satu-satunya yang memasang class `body.light`/`body.gold` adalah efek di AppShell — yang belum ada saat Splash tampil (layout menampilkan Splash selagi auth dicek), sehingga Splash (juga Login/Offline/Error) selalu gelap. Perbaikan: `lib/theme.ts` (`THEME_BG`, `applyTheme`, `themeBootScript`); skrip tema kini skrip PERTAMA di dalam `<body>` (`app/layout.tsx`), AppShell memakai `applyTheme`. Ikut diperbaiki: `theme-color` browser/PWA dulu statis `#121212` (tidak sama dengan latar app `#0B1020`); kini mengikuti tema aktif, juga saat tema diganti di Pengaturan. Warna latar tiap tema dijaga test agar sama dengan `--bg` di `styles/tokens.css`. CSS splash memang sudah 100% memakai token tema.
- **"Member" → "Pelanggan" di seluruh teks Indonesia** (84 teks), termasuk nama menu (**Pelanggan**), "Daftar Pelanggan", "Tambah Pelanggan", "Cari nama pelanggan di KRS...", dst; sebelumnya "member" dan "pelanggan" bercampur bahkan dalam satu layar. Versi Inggris diseragamkan paralel: "member" → "customer" (85 teks; nama menu **Customers**), karena sebelumnya juga campur dengan "customers". Satu teks log yang di-hardcode (`… N member`) kini lewat kamus. TIDAK berubah: nama kode/data (`members`, `memberInfo`, `krsMembers`, …), URL `/members`, dan entri Log lama yang sudah tersimpan (memuat kata "member"; otomatis terhapus setelah 30 hari). Keputusan v11.10.2 yang mempertahankan "Member" digantikan oleh keputusan ini.
- **Test:** 1135 → 1147 test (63 → 64 file); tsc dan `eslint .` bersih; build produksi lolos.

## v11.10.3 — Beranda rapi, pencarian seragam, scroll Entri lancar

Empat butir dari uji di HP. Data pelanggan, logika bisnis, dan struktur data TIDAK berubah.

- **Beranda — kartu Tunggakan:** "+126 lainnya" dan panah ">" tampak seperti dua tombol. Penyebabnya Tailwind preflight membuat `svg` berupa `display: block`, sehingga panah di dalam tombol teks turun ke baris baru di kiri. Kini satu tombol sebaris dan rata tengah (`.wp-lnk` jadi `inline-flex`; ikut membetulkan "Lihat Semua ›" di Aktivitas Terbaru). **Cadangan Terakhir** (Unduh/Bagikan) dan **Ringkasan WA** (Kirim Ringkasan …): baris tombol kini selalu di baris sendiri dan rata tengah (`.rowActs`), tidak lagi bergantung lebar layar.
- **Teks "5 bulan" dan "sejak Jun 2025" menempel** (terlihat di screenshot): aturan `.trEnd .wp-t-micro` di CSS module tidak pernah mengenai karena `.wp-t-micro` adalah class global dan ikut di-hash; kini `:global(.wp-t-micro)`. Empat aturan serupa yang tidak pernah berlaku (`.bsheetTx .wp-num`, `.end .wp-num` ×2, `.actEnd .wp-num`) sengaja TIDAK diaktifkan karena akan mengubah ukuran/warna angka yang sekarang tampil; dicatat sebagai temuan.
- **Pencarian seragam:** komponen bersama `SearchField` + hook `useMemberSearchPlaceholder`; Entri, Rekap, dan Tunggakan kini identik: "Cari nama member di KRS..." (mengikuti zona aktif; Inggris "Search member name in KRS..."). Tiga key lama (`entry/rekap/tunggakan.searchPlaceholder`) diganti satu key `common.searchMemberIn`. Pencarian Member (nama/ID/IP), Log (nama/aksi), dan Pencarian Global tetap berbeda karena cakupannya memang beda.
- **Scroll Entri tertunda — tiga penyebab:** (1) handler scroll menulis `entryScrollTop` ke store di SETIAP frame sehingga seluruh app + ±107 kartu dirender ulang tiap frame (nilainya tidak pernah dibaca; kini hanya variabel modul), (2) tiap kartu member memasang satu `RiwayatModal` tersembunyi yang berlangganan SELURUH store (±107 langganan ekstra) — kini dipasang hanya saat dibuka, (3) EntryView, MemberCard, Rekap, Tunggakan, Member, Beranda, Grafik, Log, Operasional, Header, RiwayatModal, `useTunggakan`, dan `useDashboard` berlangganan seluruh store; kini `useShallow` hanya pada field yang dipakai.
- **Bahasa baku (susulan):** "selector" → "pemilih", "modal Rekap" → "jendela Rekap", "tapi" → "tetapi", "login" → "masuk".
- **Test:** 1124 → 1135 test (61 → 63 file); tsc dan `eslint .` bersih; build produksi lolos.

## v11.10.2 — perbaikan tampilan, kelancaran, dan bahasa baku

Tujuh butir dari uji di HP. Data pelanggan, logika bisnis, dan struktur data TIDAK berubah.

- **Entri — chip "Semua" kini menampilkan jumlah** (sama seperti Rekap). Satu-satunya chip tanpa angka; baris chip Entri dan Rekap kini identik.
- **Splash:** kalimat "Sederhana. Andal. Untuk Usaha Anda." dihapus (teks + key `splash.tagline` di id/en). **Animasi loading:** bilah dulu memakai animasi `width` dengan `infinite alternate`, sehingga maju lalu MUNDUR ("mental balik"); kini bilah selebar 40% meluncur satu arah kiri → kanan lalu mengulang (hanya `transform`, ringan untuk GPU). Reduced-motion: bilah statis.
- **Pindah menu (bottom nav / sidebar) tidak lag:** (a) tiap pindah menu sebelumnya memicu TIGA update store berturut-turut (`navigate()`, efek `setView` di tiap `page.tsx`, lalu sinkronisasi pathname AppShell), masing-masing merender ulang halaman berat seperti Rekap. Efek redundan di 9 `page.tsx` dihapus dan `setView` dibuat idempoten (nilai identik = tidak ada notifikasi). (b) Rute belum pernah di-prefetch; kini `useRoutePrefetch` memuat semua rute menu bertahap saat browser senggang (dan menghangatkan chunk Grafik/Chart.js). (c) Tombol nav `touch-action: manipulation`. Efek samping yang ikut beres: efek `setView` di halaman dulu me-reset periode/kartu yang baru diatur `setViewWithPeriod` (alur Beranda → Entri ke bulan lain).
- **Tabel Rekap, mentok di ujung tidak bergetar:** `useAxisLock` dirombak — tidak lagi menggeser lewat JS bila touchmove tidak-cancelable (browser sudah memegang scroll → dulu scroll ganda + efek overscroll native), geseran dijepit ke ujung, inersia berhenti saat menabrak ujung, kecepatan lepas jari dihaluskan/dibatasi dan diabaikan bila jari sempat diam > 80 ms. CSS `.rwc`: `overscroll-behavior: none` (bukan `contain`) + `touch-action: pan-x pan-y`.
- **Beranda → grafik pendapatan interaktif:** 6 batang kini tombol; ketuk menampilkan bulan, nominal, dan perubahan vs batang sebelumnya; ketuk lagi menutup. Key baru `dashboard.trendHint`.
- **Bahasa Indonesia baku (id.ts; Inggris tidak berubah):** Dashboard → **Beranda**, Entry → **Entri**, Log → **Aktivitas** (judul "Catatan Aktivitas"), Export/Import → **Ekspor/Impor**, Backup → **Cadangan**, Download → **Unduh**, Password → **Kata Sandi**, Link → **Tautan**, File → **Berkas**, Edit → **Ubah**, Reset → **Atur Ulang**, Update → **Perbarui**, Offline/online → **Luring/daring**, Free → **Gratis**, Recycle Bin → **Tempat Sampah**, Insight → **Wawasan**, Sidebar → **Bilah Samping**, "kamu" → **Anda**, "Nunggak" → **Menunggak**, dan sisanya (lihat `lib/__tests__/v11-10-2-guard.test.ts`, yang menjaga agar kata-kata ini tidak kembali). Nama fitur **Quick Pay** dan istilah **Member** sengaja dipertahankan. Teks hardcoded yang belum lewat kamus (toast gagal muat, toast cadangan otomatis, pesan galat Firebase Auth, teks error boundary, aksi Log Entri/Gratis) dirapikan; judul `offline.html` disamakan.
- **Test:** 1101 → 1124 test (58 → 61 file); tsc dan `eslint .` bersih.

## v11.10.1 — pembaruan keamanan Next.js 16.3.5 → 16.4.3

Hanya pembaruan dependensi: TIDAK ada perubahan kode aplikasi, data, atau tampilan.

- `next` dan `eslint-config-next` dipin eksak ke **16.4.3** (rilis stable terbaru per 2026-10-29; 16.3.4 lebih lama dari 16.3.5 yang terpasang sebelumnya). `pnpm-lock.yaml` diperbarui terarah: yang bergeser hanya keluarga Next (`next`, `@next/*`, `eslint-config-next`) dan `sharp` 0.35.4 → 0.35.5 (+ libvips 1.3.3 → 1.3.4, dependensi Next untuk Image Optimization). Tidak ada paket lain yang digeser.
- `pnpm audit`: 54 → 42 advisori; **12 ditutup**, termasuk 3 critical Next (RCE di `next/og`, di Image Optimization, di `use cache`), 2 high Next (SSRF Image Optimization, DoS Server Actions), 1 high `sharp`. Sisa 42 BUKAN dari Next; 10 di jalur produksi (dompurify via jspdf, grpc-js dan re2js via firebase/firestore, source-map-js via postcss, zod) dan tidak terjangkau kode app (tidak ada `jsPDF.html()`, tidak ada Firestore); sisanya alat test/dev (vite, vitest, jsdom, dst.). Ditangani di tahap terpisah.
- Diukur (build uji Next 16.3.5 vs 16.4.3): 14 rute + Proxy identik; bundel JS −2,5% (−72 KB mentah, −17,7 KB gzip), CSS −8,3% mentah (−0,4 KB gzip; semua selector global tetap ada); header HTTP, cache-control, dan perilaku `/_next/image` identik (gambar hasil optimasi identik byte-per-byte). Test 1101 / 58 file lulus tanpa perubahan; `eslint .` bersih dengan eslint-config-next 16.4.3.
- `vercel.json`, `next.config.ts`, `proxy.ts`, `app/layout.tsx`, `database.rules.json` tidak berubah. Node minimum Next 16.4.3: >= 20.9.0.

## Tahap T13: penerapan hasil uji prototipe (R1–R17) — v11.10.0

Tahap ini menerapkan semua perubahan yang sudah disetujui dari uji prototipe di HP. BUKAN fitur baru dan BUKAN redesain baru; data pelanggan tidak berubah.

- **Tabel Rekap:** header kolom batch tidak tembus; tabel punya DUA scroll terpisah dan terkunci satu arah (horizontal ATAU vertikal, tanpa menyambung ke halaman di ujung tabel) lewat hook `useAxisLock`.
- **Semua menu:** isi tidak lagi tertutup bottom nav saat scroll ke bawah (`template.tsx`: `minHeight`); period bar standar (Tahun | Bulan | ikon) dan jarak antar blok seragam; ukuran teks mengikuti skala token.
- **Pilih Banyak:** tekan lama di Entry dan Rekap DIHAPUS (disengaja); diganti tombol "Pilih Banyak". Di Entry tombol itu ada di kartu ringkasan dan mulai tanpa pilihan; sheet batch menampilkan nama terpilih dan "Bayar (n)", dan tidak lagi menutup kartu terakhir.
- **Atur Tampilan:** ikon filter di Dashboard, Grafik, Entry, Rekap, Tunggakan, Member, dan Operasional untuk menyembunyikan kartu (hanya tampilan, tersimpan per perangkat).
- **Pengaturan → Tampilan → Ukuran Teks:** Normal (bawaan) atau Besar (untuk lansia), tersimpan per perangkat.
- **Member:** ikut tab zona Header (tab zona di halaman dihapus); tombol "Status" berlabel menggantikan ikon hadiah; FAB "+" di kanan bawah. **Operasional:** FAB "Tambah Item" dan ikon item bisa dipilih (otomatis dari nama bila tidak dipilih).
- **Desain V2 permanen**, label Log "Pembayaran", ikon chip status seragam, tab zona Header lebih ringkas (pudar tepi kanan HANYA bila masih ada tab tersembunyi).
- **Perbaikan saat penerapan (T13):** pudar tepi kanan tab zona tidak lagi memotong tab terakhir saat semua tab muat; warna angka lencana filter mengikuti `--on-accent` (terbaca di tema Emas); `wp_hidden_cards` yang rusak/diubah tangan dibersihkan saat dimuat (sebelumnya struktur salah bisa membuat tombol Atur Tampilan error).
- **Data lama:** tidak ada migrasi baru, tidak ada penulisan massal saat upgrade. Satu-satunya field data baru: `OpsItem.icon?` (opsional). `wp_text_size` dan `wp_hidden_cards` hanya di perangkat (tidak ikut Backup JSON).
- **PENTING sebelum deploy:** unduh Backup JSON dulu (Pengaturan → Export & Import).
- **Test:** 1101 test / 58 file (T12: 1048 / 51).

## Tahap T12 (fitur): Periode Member + perbaikan tanggal bayar

Tahap ini FITUR, bukan redesain. Perubahan logika bisnis hanya untuk 4 butir yang disetujui (F1–F4); semua aturan lain tetap.

- **Free multi-periode (F1):** satu member bisa punya BANYAK periode Free (contoh: Jan 2023 – Apr 2026 gratis, Mei – Agu 2026 berbayar, Sep – Okt 2026 gratis, mulai Nov 2026 berbayar lagi). Bulan Free tetap kategori Free (Rp 0), bukan Belum, di semua layar.
- **Terdaftar sejak (F2):** kolom baru di form Tambah/Edit Member (bulan + tahun). Member baru diisi bulan berjalan (boleh lebih awal); member lama kosong = "sejak awal" sehingga angka lama TIDAK berubah. Bulan sebelum terdaftar = N/A: tidak masuk Tunggakan, penyebut persen, hitungan Belum, Ringkasan WA, dan ekspor; sel Rekap diberi penanda khusus.
- **Nonaktif / Reaktivasi berulang (F3):** satu sheet "Status & Periode" per member (ikon hadiah di kartu Member — satu pintu, menggantikan modal Free lama): "Nonaktifkan mulai {bulan}" dan "Aktifkan kembali mulai {bulan}" (hanya bila ada periode nonaktif terbuka), plus Tambah/Ubah/Hapus periode Free dan Nonaktif. Daftar Member punya chip + filter "Nonaktif" dan hitungan aktif/nonaktif di header.
- **Pembayaran di bulan N/A:** pembayaran yang SUDAH tercatat tetap dihitung dan tampil Lunas (uang nyata tidak disembunyikan); mencatat pembayaran BARU di bulan Nonaktif/Belum terdaftar meminta konfirmasi ("Tetap catat"); batch melewatinya.
- **Tanggal bayar (F4):** SATU helper (`lib/payDate.ts`) untuk semua jalur: Entry (QuickPay, diketik, batch) dan Rekap (QuickPay, diketik, batch). Mode otomatis = tanggal LOKAL perangkat (sebelumnya UTC, mundur sehari di WIB dini hari); mode manual = pemilih tanggal (default hari ini) di sheet batch Entry, sheet batch Rekap, dan modal Rekap (padanan kolom "Tgl Bayar" kartu Entry). Pembayaran lama tanpa tanggal tetap kosong.
- **Data:** sumber kebenaran baru `AppData.memberPeriods["ZONA__NAMA"]`. Rekaman `freeMembers` lama dimigrasikan otomatis dan idempoten saat load, impor, dan clone; tidak ditulis lagi. Rename memindahkan periode, hapus membawanya ke Recycle Bin, pulihkan mengembalikannya, clone ke akun penagih menyalinnya. Backup JSON v11.8.0 lama tetap bisa diimpor. `database.rules.json` tidak berubah.
- **PENTING sebelum deploy:** rollback ke v11.8.0 tidak membaca `memberPeriods` — unduh Backup JSON dulu (Pengaturan → Export & Import).
- **Perbaikan kecil (mengikuti "Free bukan Belum"):** status ekspor bulanan PDF/Excel untuk member Free kini "Gratis" (sebelumnya tercetak "Belum").
- **Test:** 1048 test / 51 file (T11: 738 / 44). Baru: `memberPeriods`, `payment-status` (skenario S1–S3 dan paritas status atas fixture acak), `memberPeriods-db`, `t12-consumers`, `t12-parity` (paritas T11 untuk Dashboard, Grafik, Rekap, Tunggakan, WA, ekspor atas 20 dataset acak), `members.periods`, `t12-screens`. Empat test lama disesuaikan karena struktur data baru (2 di T9 modal Free → sheet Status & Periode; 2 di clone `db.test` → `memberPeriods`), asersinya setara dan tidak dilemahkan; 734 test lama lainnya tidak diubah.

| File | Perubahan |
|------|-----------|
| `lib/memberPeriods.ts` (baru) | Model periode: rentang inklusif, sanitasi, migrasi `freeMembers`, tulis/rename/ambil, Tambah/Ubah/Hapus, Nonaktifkan/Aktifkan kembali |
| `lib/payDate.ts` (baru) | Satu helper tanggal bayar (lokal), penerapan ke data dan ke patch granular, rollback |
| `lib/payment.ts` | Resolver `getMonthStatus`, iterator `billableMonths`; `isFree/isLunas/getArrears/getEffectivePay` diturunkan darinya |
| `lib/db.ts`, `types/index.ts` | `memberPeriods` (default `{}`), migrasi di listenDB/impor/clone, patch granular + tanggal |
| `lib/export.excel.ts`, `lib/export.wa.ts`, `lib/helpers.ts` | Label status ekspor, hitungan WA tanpa N/A, barrel |
| `hooks/useDashboard.ts`, `hooks/useTunggakan.ts`, `components/features/grafik/grafik.logic.ts` | N/A tidak terhitung (penyebut persen, Belum, Rajin) |
| `components/features/rekap/*` | Sel N/A, hitungan chip, modal (konfirmasi + tanggal), batch (tanggal) |
| `components/features/entry/*`, `components/features/members/MemberCard.*` | Batch mengecualikan N/A + tanggal; kartu N/A redup + konfirmasi; tanggal bayar lewat helper |
| `components/features/members/*` | Kolom Terdaftar sejak, chip Nonaktif, hitungan, rename/hapus/pulihkan membawa periode |
| `components/modals/FreeMemberModal*.tsx` | Diperluas menjadi sheet "Status & Periode" (+ `.Status.tsx` baru), `RiwayatModal*`, `GlobalSearch*` menampilkan N/A |
| `lib/locales/{id,en}.ts`, `SettingsAppSection.tsx` | Blok "REDESAIN T12" (append-only); catatan pengaturan Tanggal Bayar kini berlaku untuk semua jalur |
| `lib/constants.ts` | Versi → v11.9.0 |

## Tahap T11: verifikasi, pembersihan, zip final

- **Verifikasi:** diff terhadap zip asli v11.7.1, Daftar Wajib-Ada (102 butir) dan Register A1–A29 diperiksa satu per satu di kode; semua ada. Hasil lengkap di laporan audit T11 (di luar zip).
- **Pengaturan → Akun:** baris kembali bernama seperti zip dan prototype: "Akun Saya" (isi: Email & Reset Password) dan "Akun Penagih" (isi: Buat Akun Penagih).
- **Cari member (GlobalSearch):** tampilan baru (primitive Sheet, token, ikon Phosphor; tanpa lucide-react/framer-motion); lencana zona kustom memakai warna zonanya (dulu jatuh ke gaya SLK); hasil berupa tombol yang bisa difokus keyboard.
- **Auto-backup:** member di zona MANA PUN (termasuk zona kustom) memicu cek auto-backup (dulu hanya `krsMembers`).
- **Layar galat/404:** `error.tsx` dan `not-found.tsx` memakai primitive + kamus id/en + Phosphor; `global-error.tsx` tanpa emoji dan teksnya dari kamus.
- **Aksesibilitas:** Esc menutup drawer Sidebar.
- **Pembersihan:** CSS global mati dibuang (`styles/*.css` 1.294 → 784 baris; `components.entry.css` dan `components.modal.css` dihapus; 21 `@keyframes` yatim), 56 kunci i18n yatim dihapus (id+en), `hooks/useEntry.ts` (yatim sejak zip asli) serta ekspor mati `PAGE_TITLES`/`PAGE_ICON_MAP` di `lib/constants.ts` dihapus.
- **Dokumentasi:** `REDESAIN-MANIFEST.md` dipindah ke `docs/`.
- **Test:** 738 test / 44 file (T10: 701 / 39). Baru: `redesign-t11-guard` (emoji, impor terlarang, percabangan zona, a11y statis, CSS mati), `GlobalSearch`, `shellLogic`, `boundary`, `SettingsAccountRows`.

| File | Perubahan |
|------|-----------|
| `components/modals/GlobalSearch.tsx` (+ `globalSearch.module.css`) | Tampilan baru; lencana zona kustom; logika pencarian zip utuh |
| `components/features/settings/SettingsView.tsx` | Judul baris Akun: "Akun Saya" / "Akun Penagih" |
| `components/layout/AppShell.tsx` (+ `shellLogic.ts`) | Pemicu auto-backup lintas zona; Esc menutup drawer Sidebar |
| `app/(app)/{error,not-found}.tsx`, `app/global-error.tsx` (+ `boundary.module.css`) | Primitive + i18n; tanpa emoji/lucide |
| `lib/locales/{id,en}.ts` | Blok "REDESAIN T11" (6 key) + 56 key yatim dihapus |
| `lib/constants.ts` | Ekspor mati dan impor lucide dihapus (versi tetap v11.8.0) |
| `styles/*.css` | Kelas dan keyframes mati dibuang; 2 berkas kosong dihapus |

## Tahap T10: Log, Operasional, Pengaturan, Notifikasi, Akun/Import/PIN/Panduan

- **Log:** pencarian (aksi + detail), tab Semua / Hanya Bayar / Data / Sistem (A27), filter Tahun + Bulan + Reset, daftar per hari, Detail Aktivitas (A28), Statistik Log (A29, dari `activityLog`), batas 150 baris.
- **Operasional:** edit langsung di baris (simpan saat blur, rollback selektif), Tambah/Edit Item lewat sheet, menu titik tiga, ringkasan pendapatan per zona aktif (zona kustom ikut) dan pendapatan bersih.
- **Pengaturan:** 6 grup yang bisa dilipat, baris berlencana status membuka halaman isi (Akun Saya, Akun Penagih, PIN, Biometrik, Zona, Konversi IP, Quick Pay, Tanggal Otomatis, Export & Import, Ringkasan WA + Share, Tema, Mode Navigasi, Posisi Toast, Bahasa, Info Aplikasi).
- **Pusat Notifikasi (A3):** 8 aktivitas terbaru + ajakan backup + status sinkron/offline, penanda dibaca per akun, lencana lonceng.
- **Akun, Import, PIN Lock, Panduan awal:** tampilan primitive baru; teks masuk i18n; ikon Phosphor tanpa emoji; konfirmasi memakai kunci semantik.
- **Perbaikan zona kustom (disetujui):** Import membawa member zona kustom dan mendaftarkan zonanya; Export PDF/Excel dan Ringkasan WA per zona aktif; Quick Pay/Zona/Akun Penagih memakai satu jalur daftar zona.
- **File yatim dihapus:** `OperasionalView.Form`, `SettingsPinSection.Setup/Change`, `SettingsTarifSection.Form/List`, `SettingsZoneSection.Form/List`, `CollapsibleGroup/Section`, `ExportModal`, `ShareModal`, `PinLock.Numpad`, `lib/onboardingSteps`.

| File | Perubahan |
|------|-----------|
| `lib/constants.ts` | Versi → v11.8.0 |
| `components/features/{log,operasional,settings,notifications}/*` | Layar baru (logika murni + tampilan + CSS Modules + test) |
| `components/modals/{AccountModal,ImportModal}.tsx`, `components/ui/{PinLock,OnboardingHint}.tsx` | Tampilan baru, logika zip utuh |
| `lib/db.ts`, `lib/export.excel.ts`, `lib/export.wa.ts` | Perbaikan zona kustom (Import, Export, Ringkasan WA) |
| `lib/locales/{id,en}.ts` | Blok "REDESAIN T10" (key baru, append-only) + 8 nilai kamus dibersihkan dari simbol/emoji |
| `components/layout/Header.tsx`, `Header.Notifications.tsx`, `store/slices/viewSlice.ts` | Revisi eksplisit kecil (lihat MANIFEST bagian 13) |

---

# WiFi Pay Next — Update v11.7.1

> Permintaan user, 3 pesan terpisah: (1) badge "Tersimpan" beda ukuran dgn "Terkunci"/"Terbuka", toast "Entry dikunci/dibuka" menimpa status+tombol & kata "dibuka" harusnya "terbuka"; (2) audit ukuran teks lintas SEMUA menu (bukan cuma Dashboard/Pengaturan) agar konsisten spt app profesional, plus temuan tambahan: judul "Dashboard" duplikat dgn Sidebar, harus dihapus & pola disamakan ke menu lain yg tidak py judul.

## Fix #1: Badge status disamakan ukuran ke .sync-pill, toast direposisi, kata toast disamakan

**Badge "Tersimpan" vs badge status (Terkunci/Terbuka):** ternyata dua pola berbeda — badge "Tersimpan" pakai class CSS `.sync-pill` (`padding:4px 10px`, `font-size:11px`/persis `--fs-caption`, `min-height:28px`, `border-radius:var(--r-full)` = bentuk pil penuh), sementara badge status (dibuat sesi sebelumnya) pakai inline style beda (`padding:5px 9px`, `font-size:var(--fs-micro)`/9px, tanpa min-height, `border-radius:var(--r-sm)` = kotak sudut tumpul). Badge status di Header.tsx & MembersView.tsx disamakan persis ke ukuran/bentuk `.sync-pill` (naik ke `--fs-caption`, bukan sync-pill turun — krn 11px sudah persis cocok token resmi). Tombol aksi ikon (lingkaran solid) yg sebelumnya beda ukuran antara Header (36px) & Member (34px) disamakan ke 34px di keduanya, ikon di dalamnya jg disamakan (15px).

**Toast menimpa Header:** root cause — token `--header-h` (`styles/tokens.css`) statis `56px`, sudah lama tidak akurat krn Header sekarang 2 baris (sejak sblm sesi ini), tinggi asli jauh lebih dr itu. `Toast.tsx` memposisikan diri via `top: calc(var(--header-h) + 8px)` — dgn token basi, toast selalu terlalu tinggi & menimpa Row 2 Header (badge status + tombol aksi). FIX: `Header.tsx` sekarang mengukur tinggi ASLI via `ResizeObserver` (pola sama dgn `EntryView.tsx` sheetHeight yg sudah ada) & menulis ke `--header-h` scr dinamis — otomatis akurat kapan pun Header berubah tinggi lagi di masa depan, bukan angka statis yg gampang basi. Fallback awal (sblm ResizeObserver sempat mengukur) dinaikkan dr 56px→104px (perkiraan manual dari padding+tinggi elemen Header) di `tokens.css` & `Toast.tsx`.

**Konsistensi kata toast:** "Entry dikunci"/"Entry dibuka" (id.ts) diubah jadi "Entry terkunci"/"Entry terbuka" — simetris di KEDUA kata (bukan cuma "dibuka"→"terbuka" sendirian), konsisten dgn badge status yg sudah pakai kata sifat "Terkunci"/"Terbuka".

## Fix #2: Audit konsistensi ukuran teks — SELURUH aplikasi, bukan cuma Dashboard/Settings

User awalnya minta pilih standar antara Dashboard vs Pengaturan sbg acuan — setelah dihitung menyeluruh (termasuk sub-komponen, bukan cuma file induk), ternyata **Settings justru py penyimpangan literal terbanyak kedua** (34 titik, hampir menyamai Dashboard 24 titik) — tidak ada satu menu pun yg bersih 100% utk dijadikan acuan mutlak. Jawaban yg benar: **semua menu diaudit ulang mengikuti token resmi yg sudah ada** (`tokens.css`: `--fs-micro` 9px s/d `--fs-display` 18px, 7 tingkat), bukan menu-A-ikut-menu-B.

Audit diperluas ke **seluruh `components/`**, bukan cuma 9 menu utama yg disebut eksplisit user — elemen shared (Sidebar, Header, AppShell, Toast, modal Riwayat/FreeMember/GlobalSearch, Confirm, OnboardingHint, halaman auth Login/Register/RememberedUser) jg diaudit krn memengaruhi semua menu sekaligus. Total ~100 titik literal fontSize diperiksa satu per satu berdasarkan PERAN visualnya (judul/label vs nama/teks-data vs angka-besar), bukan disamaratakan asal:
- `11px` → `--fs-caption` (persis cocok token, cuma lupa pakai `var()`)
- `12px`, `13px`, `14px` (kebanyakan) → `--fs-body` — judul card/section, nama member, label teks biasa
- `16px`, `17px`, `20px` → `--fs-display` — angka statistik/Rupiah besar, judul overlay, input PIN (selisih ≤2px dari token, dianggap "sama")
- `22px` (splash screen, PIN lock title, "Selamat Datang Kembali") → **sengaja TIDAK dipetakan**, selisih 4px dari `--fs-display` dinilai terlalu jauh; dipertahankan literal dgn komentar penjelasan eksplisit di tiap titik
- `clamp()` responsive (2 titik di Dashboard, angka Rupiah highlight) → ujung yg kebetulan persis cocok token disambungkan via `var()` di dalam `clamp()` (didukung luas semua browser modern); ujung yg mengubah perilaku responsif scr nyata (risiko overflow) TETAP literal
- Ditemukan & diperbaiki jg: `fontSize: 12` (dgn spasi setelah titik dua) di 2 file sempat lolos dari regex batch pertama krn beda gaya spasi dr mayoritas file (`fontSize:12` tanpa spasi) — ketahuan dari re-scan menyeluruh dgn regex yg lebih toleran, bukan diasumsikan aman
- Ditemukan jg 1 inkonsistensi baru yg tidak diminta user: nama app "WiFi Pay" di Header (14px literal) vs Sidebar (`.sb-app-name`, 15px literal) — disamakan ke `--fs-heading` (=15px) di kedua tempat, termasuk `.sb-app-name` sendiri diubah dr literal ke `var(--fs-heading)`

## Fix #3: Judul halaman duplikat (Dashboard & Settings) dihapus

User laporkan Dashboard py teks+ikon judul "Dashboard" yg duplikat dgn label sidebar, minta dihapus & disamakan ke pola menu lain yg tidak py judul. Diverifikasi dulu: 7 dari 9 menu (Entry, Rekap, Tunggakan, Grafik, Log, Member, Operasional) memang SUDAH tanpa judul sejak awal — pola mayoritas ini yg jadi standar. Ditemukan tambahan: **Settings jg py pola sama** (judul "⚙ Pengaturan" + ikon, tidak disebut eksplisit oleh user) — user beri pilihan "kalau mau pola menu lain jg boleh, yg penting konsisten", diputuskan ikut mayoritas (dihapus jg, bukan ditambah ke 7 menu lain — lebih kecil scope perubahannya).

`DashboardView.tsx`: blok judul+ikon `LayoutDashboard` dihapus, struktur period-selector (dropdown bulan/tahun) direstrukturisasi mengikuti pola `ctrl-row` yg sudah dipakai `OperasionalView.tsx` persis (dropdown rata kiri + label ringkas di sampingnya) — bukan cuma "judul hilang" tapi strukturnya jg diseragamkan. `SettingsView.tsx`: blok judul+ikon `Settings` dihapus (lbh simpel, tidak py dropdown yg perlu direstrukturisasi). 2 key i18n yg jadi orphan setelahnya (`settings.title`, `settings.pageTitle`) dibersihkan di kedua bahasa. Import ikon yg jadi tidak terpakai (`LayoutDashboard`, `Settings`) dihapus dari kedua file.

## Verifikasi visual — metodologi (catatan proses penting)

Sesi sebelumnya sempat melaporkan tidak bisa verifikasi visual krn sandbox tidak bisa akses `fonts.googleapis.com`. Kali ini user beri solusi: ganti font sementara utk verifikasi, kembalikan setelah selesai. Root cause sebenarnya lebih dalam dari font — Firebase Auth (`getAuth`) jg gagal krn kredensial asli memang sengaja tidak ada di ZIP (`auth/invalid-api-key`), menghalangi akses ke halaman manapun stlh login. Solusi lengkap yg dipakai (SEMUANYA sementara, sudah dikembalikan/dihapus sblm ZIP ini dibuat):
1. `app/layout.tsx` — Google Fonts (`next/font/google`) diganti sementara ke font sistem (`system-ui`), dikembalikan persis via backup file sblm build final
2. `.env.local` — dibuat dgn kredensial Firebase DUMMY (bukan asli) berformat valid spy SDK tidak reject di level format-check, dihapus total setelahnya (`.env.local` TIDAK pernah ada di ZIP manapun, tdk terkecuali)
3. `app/preview-temp/page.tsx` — halaman sementara yg langsung set Zustand store (`setUser`, `setAuthChecked`, `setAppData` dgn data dummy) utk melewati Firebase Auth sepenuhnya tanpa mengubah kode produksi apa pun, dihapus total setelahnya

Playwright (Python) dipakai utk screenshot nyata dari browser Chromium headless — sempat dikira binary tidak terinstall (2 sesi lalu), ternyata sudah ada sejak awal di `/opt/pw-browsers` (lokasi custom via env var `PLAYWRIGHT_BROWSERS_PATH`, bukan default `~/.cache`), masalah sebenarnya cuma soal `--with-deps` yg butuh domain diblokir (`deb.nodesource.com`) — Chromium sendiri jalan tanpa masalah tanpa perlu install dependency sistem tambahan. Ketahuan jg: proses background (`next dev &`) TIDAK bertahan lintas panggilan tool terpisah (sandbox mengisolasi tiap panggilan) — server dev & screenshot harus dijalankan dlm SATU panggilan bash yg sama.

Seluruh 8 menu (Dashboard, Settings, Entry, Rekap, Tunggakan, Grafik, Log, Member, Operasional) discreenshot & dicek scr visual — bukan cuma diverifikasi lewat tsc/eslint/test. `.next` build cache dibersihkan berulang kali stlh tiap sesi dev-server krn Next.js men-generate file tipe (`validator.ts`) berdasarkan route yg ada saat itu (termasuk `preview-temp`), jd basi & bikin tsc gagal palsu stlh preview-temp dihapus — bukan bug nyata, murni cache stale yg perlu dibersihkan manual.

## File yang berubah (v11.7.1)

| File | Perubahan |
|------|-----------|
| `components/layout/Header.tsx` | Badge status disamakan ke `.sync-pill`; tombol aksi 36px→34px; ResizeObserver utk `--header-h` dinamis; nama app 14px→`--fs-heading` |
| `components/features/members/MembersView.tsx` | Badge status disamakan ke `.sync-pill` (padding/shape/min-height) |
| `components/features/members/MemberCard.tsx`, `MembersView.tsx` | Literal fontSize → token (`--fs-body`) |
| `components/features/dashboard/DashboardView.tsx` | Judul+ikon dihapus, `ctrl-row` diterapkan, semua literal → token, `clamp()` disambungkan ke token yg aman |
| `components/features/dashboard/DashboardView.RecentActivity.tsx`, `.Stats.tsx` | Literal fontSize → token |
| `components/features/settings/SettingsView.tsx` | Judul+ikon dihapus |
| `components/features/settings/Settings*.tsx` (13 file) | Literal fontSize → token |
| `components/features/rekap/RekapView.tsx`, `RekapModal*.tsx` | Literal fontSize → token |
| `components/features/grafik/GrafikView*.tsx` (4 file) | Literal fontSize → token |
| `components/features/entry/EntryView.tsx`, `.QuickPay.tsx` | Literal fontSize → token |
| `components/features/operasional/OperasionalView.Form.tsx` | Literal fontSize → token |
| `components/layout/AppShell.tsx`, `Sidebar.UserSection.tsx` | Literal fontSize → token |
| `components/layout/LoadingScreen.tsx`, `components/ui/PinLock.tsx`, `components/features/auth/RememberedUser.tsx` | 22px literal dipertahankan + komentar penjelasan eksplisit |
| `components/modals/*.tsx` (6 file), `components/ui/Confirm.tsx`, `OnboardingHint.tsx`, `Toast.tsx` | Literal fontSize → token |
| `components/features/auth/LoginForm.tsx`, `RegisterForm.tsx` | Literal fontSize → token |
| `styles/tokens.css` | `--header-h` 56px→104px (fallback), komentar penjelasan |
| `styles/layout.css` | `.sb-app-name` font-size literal→`var(--fs-heading)` |
| `lib/locales/id.ts`, `lib/locales/en.ts` | Toast "dikunci/dibuka"→"terkunci/terbuka"; `settings.title`/`settings.pageTitle` dihapus (orphan) |
| `lib/constants.ts` | Versi → v11.7.1 |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint .` (seluruh proyek) 0 error/warning · **274/274 unit test lulus** (13 file) · **8/8 menu diverifikasi visual via screenshot Playwright nyata** (bukan cuma pembacaan kode) · **`next build` production BERHASIL 100% end-to-end** (dgn font+kredensial dummy sementara, sudah dikembalikan/dihapus) — "Compiled successfully", TypeScript check lulus, **16/16 halaman ter-generate** termasuk semua 8 menu yg diubah — semua file sementara (font, `.env.local`, `preview-temp`, `.next` build output) dikonfirmasi bersih via `diff`/`ls`/`ps` sblm ZIP ini dibuat.

---

# WiFi Pay Next — Update v11.7.0

> Permintaan user, 3 hal: (1) toggle Buka/Kunci Member masih "terbalik" menurut panduan UX yang diberikan user (State-Driven vs Action-Driven pattern) — solusinya: pisah jadi indikator status + tombol aksi terpisah, sama untuk toggle Entry di Header; (2) warna tombol aksi disesuaikan per 3 tema (dark/light/gold), terasa "kontras dan touchable"; (3) bug terpisah: field tanggal di kartu member selalu bisa diedit manual meski Pengaturan sudah "Otomatis".

## Fix #1: Toggle Kunci/Buka — direstrukturisasi total jadi 2 elemen (status + aksi)

User memberi panduan UX lengkap soal 2 pola valid utk toggle lock/unlock — State-Driven (warna & teks murni menggambarkan kondisi saat ini) dan Action-Driven (warna & teks murni menggambarkan aksi yg terjadi jika diklik) — dan menunjukkan bahwa tombol gabungan 1-elemen yg dipakai sejak v11.6.8/v11.6.9 (teks pendek "KUNCI"/"BUKA") ambigu: tidak murni State maupun Action, karena kata kerja imperatif dipakai utk menampilkan status.

Setelah didiskusikan (termasuk preview visual via Visualizer utk membandingkan opsi warna solid-tema vs netral, lalu ikon-saja vs ikon+teks), keputusan final: **Header & Members direstrukturisasi jadi 2 elemen terpisah**, konsisten satu sama lain:

1. **Badge status** (kiri, `aria-hidden`, tidak bisa diklik) — ikon+teks kata sifat ("Terkunci"/"Terbuka", key `*.statusLocked`/`*.statusUnlocked` yg baru) + warna (merah=terkunci, hijau=terbuka, TIDAK berubah dari sebelumnya).
2. **Tombol aksi** (kanan, ikon-saja tanpa teks, lingkaran solid, class CSS baru `header-lock-action-btn`) — ikon menggambarkan HASIL aksi (LockOpen saat status terkunci = tombol utk membuka, dst), warna solid ikut tema aktif (lihat Fix #2).

**LockBanner dihapus** (`components/layout/LockBanner.tsx`, referensinya di `AppShell.tsx`, CSS `.lock-banner`) — banner ini (pesan panjang "Entry terkunci — ketuk untuk membuka") tadinya tampil tepat di bawah Header, jadi kalau dipertahankan akan duplikat info dgn badge status baru. User: "hilangkan saja penjelasan global lock karena sudah paham dan sudah bisa diketahui dari statusnya". Header selalu tampil di semua halaman (root layout `AppShell`), jadi menghapus banner tidak menghilangkan satu-satunya akses ke toggle. Key i18n `lockbanner.message` **dipertahankan** — ternyata masih dipakai di tempat lain (`MemberCard.tsx`, toast error saat mencoba ubah nilai pembayaran ketika entry terkunci) yg tidak terkait langsung dgn komponen banner yg dihapus; hanya `lockbanner.unlock` (benar2 orphan) yg dihapus.

**Perbaikan aksesibilitas tambahan** (ditemukan sendiri saat review, bukan diminta eksplisit): karena badge status `aria-hidden` (murni visual), tombol aksi jadi satu-satunya elemen yg terbaca screen reader — kalau `aria-label`-nya cuma "KUNCI"/"BUKA" pendek (spt semula), pengguna screen reader kehilangan konteks status sepenuhnya (lebih parah dari versi lama). Ditambah key `*.actionAriaLocked`/`*.actionAriaUnlocked` baru — kalimat lengkap yg menyampaikan status+aksi sekaligus ("Entry sedang terkunci. Ketuk untuk membuka."), khusus utk `aria-label`. `title` (tooltip hover) tetap pakai teks pendek lama karena muncul berdampingan visual dgn badge yg sudah terlihat.

## Fix #2: Warna tombol aksi disesuaikan per tema

Tidak ada warna "aksen biru generik" yg sama di 3 tema app ini — Dark & Light punya `--zc-krs` (biru zona KRS), tapi Gold sengaja dirancang "hangat keemasan, bukan biru dingin" (komentar eksisting di `tokens.css`) & sudah py aksen resminya sendiri, `--gold`. Memaksakan 1 warna biru sama persis di ketiga tema akan terasa asing di Gold, bertentangan dgn filosofi tema itu.

FIX: `header-lock-action-btn` (CSS, `styles/components.header.css`) — default (dark & light) pakai `background: var(--zc-krs)` + ikon putih; Gold di-override via `body.gold .header-lock-action-btn` ke `background: var(--gold)`. Sempat py bug kontras halus: ikon putih di atas `--gold` cuma **2.69:1** (di bawah WCAG AA 3:1 utk elemen grafis/ikon) — dihitung manual via rumus WCAG relative luminance, ditemukan sblm sempat di-ship. Diganti ikon Gold ke `var(--bg)` (hitam hangat tema itu, sudah jadi token resmi) → kontras **7.36:1**.

## Fix #3: Field tanggal member — sekarang ikut Pengaturan Otomatis/Manual

Root cause: `settings.autoDate` (Pengaturan → toggle Otomatis/Manual) sudah benar dipakai di `doQuickPay` (`MemberCard.tsx`) utk auto-isi tanggal saat quick-pay — TAPI field `<input type="date">` terpisah di kartu member yg sama (utk override/koreksi tanggal manual) sama sekali tidak pernah mengecek `autoDate`, sehingga selalu bisa diedit tidak peduli pengaturannya. User: "yang terjadi saat ini adalah tanggal selalu manual meskipun di menu pengaturan sudah otomatis".

FIX: field itu sekarang `disabled={isSaving || settings?.autoDate === true}` — terkunci (tak bisa diedit) saat Otomatis aktif, tetap seperti semula (aktif, hanya disabled saat sedang menyimpan) saat Manual. Ditemukan & diperbaiki sekalian masalah terkait: `key` pada field ini (`${cardYear}-${cardMonth}`, ditambahkan di v11.5.9 utk field NOMINAL & tanggal) TIDAK cukup memicu re-render `defaultValue` saat `doQuickPay` mengisi tanggal otomatis DALAM tahun/bulan yg sama (krn cardYear/cardMonth tidak berubah saat itu) — kalau tidak diperbaiki, field yg baru di-disable akan menampilkan tanggal basi/kosong meski data sebenarnya sudah terisi sistem. `key` diperkuat dgn menambahkan nilai tanggal itu sendiri ke dalamnya, supaya field remount & `defaultValue` terbaca ulang setiap kali nilainya berubah dari manapun (quick-pay otomatis maupun `saveDate` manual via `onBlur` — remount di kedua kasus aman krn tidak mengganggu pengetikan yg sedang berlangsung).

## Test regresi ditulis ulang total (2×) — catatan proses

Test `i18n-and-ui-consistency.test.ts` blok "Konvensi warna lock/unlock" dari v11.6.9 (menguji tombol gabungan 1-elemen scr harfiah) sudah tidak relevan setelah restrukturisasi total sesi ini — ditulis ulang jadi 7 test baru (2 describe block) yg menguji struktur baru: konsistensi badge status (kata sifat, bukan kata perintah), konsistensi warna, class CSS tombol aksi yg sama antara Header & Members, arah ikon yg benar, LockBanner benar2 terhapus, dan warna 3-tema (termasuk kontras Gold). **Disanity-check 2×** dgn sengaja mengembalikan kode ke 2 kesalahan yg pernah terjadi sesi ini (ikon tertukar arah, ikon putih-di-atas-gold) sblm dikembalikan — kedua sabotase berhasil ditangkap test, baru dipulihkan.

## File yang berubah (v11.7.0)

| File | Perubahan |
|------|-----------|
| `components/layout/Header.tsx` | Toggle direstrukturisasi total: badge status + tombol aksi ikon-saja terpisah |
| `components/features/members/MembersView.tsx` | Sama, konsisten dgn Header (class CSS `header-lock-action-btn` yg SAMA) |
| `components/features/members/MemberCard.tsx` | Field tanggal: `disabled` saat `autoDate=true`; `key` diperkuat dgn nilai tanggal |
| `components/layout/LockBanner.tsx` | **Dihapus** — redundan dgn badge status baru |
| `components/layout/AppShell.tsx` | Import & pemanggilan `<LockBanner />` dihapus |
| `styles/components.header.css` | +class `header-lock-action-btn` (3-tema); `.lock-banner`/`.lock-banner.show` dihapus |
| `lib/locales/id.ts`, `lib/locales/en.ts` | +8 key baru (`*.statusLocked/Unlocked`, `*.actionAriaLocked/Unlocked` di Header & Members); `lockbanner.unlock` dihapus (orphan) |
| `lib/__tests__/i18n-and-ui-consistency.test.ts` | Blok "Konvensi warna lock/unlock" v11.6.9 ditulis ulang total jadi 7 test baru (2 describe block) |
| `lib/constants.ts` | Versi → v11.7.0 |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint .` (seluruh proyek) 0 error/warning · **274/274 unit test lulus** (13 file, +4 test baru neto dari 270 sebelumnya: -3 lama dihapus, +7 baru ditambah) · `next build` production gagal seperti biasa karena sandbox tidak bisa akses `fonts.googleapis.com` (keterbatasan lingkungan yang sudah tercatat sebelumnya, bukan regresi dari perubahan sesi ini). **Verifikasi visual browser TIDAK dilakukan** — dicoba via Playwright, gagal krn instalasi browser binary butuh domain `deb.nodesource.com` yg di luar allowlist jaringan sandbox; verifikasi mengandalkan pembacaan JSX manual + test otomatis + sanity-check sabotase, bukan screenshot nyata. User disarankan cek tampilan langsung setelah deploy, terutama kontras & ukuran ikon di tombol aksi ketiga tema.

---

# WiFi Pay Next — Update v11.6.9

> Permintaan user: warna tombol Buka/Kunci Member di v11.6.8 salah arah — kata "KUNCI MEMBER" tampil hijau, "BUKA MEMBER" tampil merah, berlawanan dgn kata "KUNCI"/"BUKA" di Header yg arahnya sudah benar sejak lama (KUNCI=merah, BUKA=hijau).

## Fix: Warna tombol Member — disesuaikan ke arah KATA, bukan variabel state langsung

Root cause bug v11.6.8: waktu teks tombol Member diubah dari label STATE ke label AKSI (v11.6.8), warnanya TIDAK ikut disesuaikan — masih dikaitkan langsung ke variabel `membersLocked` dgn urutan yg sama spt sebelum teks diubah. Akibatnya krn urutan teks sudah dibalik (state terkunci → tampilkan aksi "BUKA", bukan lagi tampilkan state "KUNCI"), warna yg menempel di variabel yg sama ikut salah kaprah — kata "KUNCI MEMBER" jadi kebagian warna hijau (harusnya nempel di kata "BUKA"), dan sebaliknya.

FIX: urutan ternary warna di `MembersView.tsx` dibalik supaya kata yg tertulis konsisten dgn Header — **KUNCI (MEMBER) selalu merah (c-belum), BUKA (MEMBER) selalu hijau (c-lunas)**, di manapun kata itu muncul di app. Header.tsx TIDAK disentuh (sudah benar sejak awal, arah warnanya jadi acuan perbaikan ini).

Ikon TIDAK berubah — `Lock` (gembok tertutup) tetap menyertai teks "KUNCI MEMBER", `LockOpen` (gembok terbuka) tetap menyertai "BUKA MEMBER" — itu sudah benar sejak v11.6.8 dan tidak terpengaruh bug warna ini.

Test regresi `i18n-and-ui-consistency.test.ts` (describe "Konvensi warna lock/unlock") ditulis ulang total — versi v11.5.1/v11.6.8 menguji pola ternary variabel state scr harfiah (rapuh terhadap perubahan struktur kode spt yg baru terjadi), versi baru menguji **hasil kata→warna** (KUNCI=merah, BUKA=hijau) yg tahan thd refactor di masa depan selama hasil akhirnya tetap konsisten. +1 test baru khusus verifikasi pasangan ikon-teks (Lock↔KUNCI MEMBER, LockOpen↔BUKA MEMBER) tidak ikut kebalik. Ketiga test disanity-check dgn sengaja mengembalikan kode ke pola salah v11.6.8 sblm dikembalikan — test warna berhasil menangkap regresi (gagal spt seharusnya), test ikon tetap lulus (krn ikon memang tidak disabotase) — membuktikan test independen satu sama lain, bukan ikut gagal serentak.

## File yang berubah (v11.6.9)

| File | Perubahan |
|------|-----------|
| `components/features/members/MembersView.tsx` | Warna tombol Buka/Kunci: urutan ternary dibalik agar kata KUNCI=merah, BUKA=hijau (konsisten dgn Header) |
| `lib/__tests__/i18n-and-ui-consistency.test.ts` | Describe block "Konvensi warna lock/unlock" ditulis ulang total (3 test: Header, warna Members, ikon Members) |
| `lib/constants.ts` | Versi → v11.6.9 |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint .` (seluruh proyek) 0 error/warning · **270/270 unit test lulus** (13 file, +1 test baru dari 269 sebelumnya) · `next build` production gagal seperti biasa karena sandbox tidak bisa akses `fonts.googleapis.com` (keterbatasan lingkungan yang sudah tercatat sebelumnya, bukan regresi dari perubahan sesi ini).

---

# WiFi Pay Next — Update v11.6.8

> Permintaan user: dua laporan dari screenshot — (1) tombol Buka/Kunci Member terasa "aneh dan membingungkan", (2) label versi APP_VERSION_FULL tampil beda kecerahan antara Sidebar dan menu lain padahal teksnya sama.

## Fix #1: Tombol Buka/Kunci Member — label diubah dari STATE ke AKSI

Sebelum fix ini, teks tombol di menu Member (`components/features/members/MembersView.tsx`) menampilkan label **state saat ini** — sama seperti pola toggle Entry di `Header.tsx` (`globalLocked`). Secara logika kode itu sudah konsisten satu sama lain, tapi user tetap merasa membingungkan: tombol seolah menunjukkan kondisi sekarang, bukan apa yang terjadi kalau diklik.

Riset UX (NN/G, "State-Switch Controls: The Case of the 'Mute' Button") mengonfirmasi pola satu-tombol-dua-fungsi (indikator state + pemicu aksi sekaligus) ini memang dikenal rawan bingung, dan merekomendasikan label berorientasi **aksi**. Diputuskan bersama user:

- Teks & ikon: dibalik jadi label AKSI — tombol tertulis **"KUNCI MEMBER"** (ikon gembok tertutup) saat member masih terbuka/bisa diedit, dan **"BUKA MEMBER"** (ikon gembok terbuka) saat sudah terkunci/read-only.
- Warna: **TIDAK diubah** dari semula — tetap ikut STATE, merah saat `membersLocked=true` (terkunci), hijau saat `false` (terbuka). Ini konvensi universal access-control (smart lock, browser HTTPS: merah=terkunci, hijau=terbuka) yang sudah dipakai `Header.tsx` sejak v11.5.1 dan dikawal test regresi (`i18n-and-ui-consistency.test.ts`) — sempat salah dibalik ke arah lain di draft awal sesi ini (dicoba diberi makna "hijau=mode protektif" mengikuti pola badge Aktif PIN/Biometric), tapi ditolak balik krn bertentangan dgn preseden v11.5.1 & justru menciptakan dua sistem warna berbeda utk dua toggle "lock" yg sama-sama ada di app ini — tidak sejalan dgn prinsip konsistensi yg diminta user.

`aria-label` dan pesan toast tidak diubah — keduanya sudah sejak awal mendeskripsikan aksi/hasil aksi dengan benar, bukan state, jadi tidak ada yang perlu dibalik di situ.

## Fix #2: Label versi Sidebar disamakan dengan Header

`components/layout/Sidebar.tsx` dan `components/layout/Header.tsx` sudah lama memakai `APP_VERSION_FULL` yang identik (bukan gap teks) — tapi styling-nya berbeda: Sidebar pakai `fontSize:8` (angka literal) + `color:'var(--txt5)'` (token warna paling redup di palet), sementara Header pakai `fontSize:'var(--fs-micro)'` (9px, token resmi) + `color:'var(--txt4)'` (satu tingkat lebih terang dari txt5). Akibatnya label versi di Sidebar tampak lebih gelap/redup dari Header meski teksnya sama persis — inilah yang dilaporkan user sebagai "ada yang lebih terang ada yang lebih redup".

Sidebar disamakan persis ke pola Header (`var(--fs-micro)` + `var(--txt4)`), termasuk membuang `letterSpacing:'.06em'` yang hanya ada di Sidebar dan tidak ada padanannya di Header. `SettingsAppSection.tsx` dan `LoadingScreen.tsx` (2 lokasi lain yang juga menampilkan `APP_VERSION_FULL`) dicek dan sudah konsisten memakai `var(--fs-caption)` + `var(--txt4)` — beda ukuran dari Header/Sidebar itu wajar karena konteksnya beda (kartu info & splash screen, bukan label kecil di samping logo), tapi warnanya (`txt4`) sudah seragam sejak awal sehingga tidak disentuh.

**Verifikasi:** 2 test regresi baru ditambahkan ke `i18n-and-ui-consistency.test.ts` (describe block baru "Label versi APP_VERSION_FULL — Sidebar vs Header harus pakai fontSize+warna sama") — memastikan pola lama (`fontSize:8` + `txt5`) benar-benar hilang dari Sidebar, dan Sidebar+Header sama-sama match pola `fs-micro`+`txt4`, mengikuti gaya test regresi warna lock/unlock v11.5.1 yang sudah ada di file yang sama.

## File yang berubah (v11.6.8)

| File | Perubahan |
|------|-----------|
| `components/features/members/MembersView.tsx` | Tombol Buka/Kunci Member: teks+ikon dibalik jadi label aksi; warna tidak berubah |
| `components/layout/Sidebar.tsx` | Label versi: `fontSize:8`+`txt5` → `var(--fs-micro)`+`var(--txt4)`, `letterSpacing` dibuang |
| `lib/__tests__/i18n-and-ui-consistency.test.ts` | +2 test regresi baru: konsistensi styling label versi Sidebar vs Header |
| `lib/constants.ts` | Versi → v11.6.8 |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint .` (seluruh proyek) 0 error/warning · **269/269 unit test lulus** (13 file, +2 test baru) · `next build` production gagal seperti biasa karena sandbox tidak bisa akses `fonts.googleapis.com` (keterbatasan lingkungan yang sudah tercatat sebelumnya, bukan regresi dari perubahan sesi ini).

---

# WiFi Pay Next — Update v11.6.7

> Permintaan user: update Next.js & eslint-config-next ke versi stable terbaru.

## Upgrade Next.js & eslint-config-next 16.3.4 → 16.3.5

CATATAN PROSES (dicatat apa adanya krn relevan utk sesi verifikasi versi serupa ke depan): riset awal via `web_fetch` ke beberapa sumber (endpoint dist-tags npm registry, halaman GitHub releases resmi, dokumentasi Next.js) berulang kali menunjukkan `16.3.4` sebagai versi stable terbaru — termasuk setelah dicek ulang beberapa kali di waktu berbeda. User menunjukkan bukti langsung (isi halaman npmjs.com/package/next, published "9 jam lalu") bahwa `16.3.5` sudah rilis. Root cause ketidaksesuaian: `web_fetch` (alat browser) mengembalikan data yang ternyata cache basi dari sumber-sumber itu, sementara `npm view next version` (memanggil npm CLI sungguhan langsung, bukan lewat browser fetch) mengembalikan `16.3.5` dengan benar — dikonfirmasi jalur registry yang benar-benar dipakai `pnpm install` untuk resolve dependency tidak pernah salah, murni alat verifikasi berbasis browser yang basi. Pelajaran utk sesi serupa ke depan: kalau verifikasi versi via `web_fetch` bertentangan dgn bukti langsung dari user, cross-check via `npm view <package> version` di sandbox lebih dulu sblm menyimpulkan — itu sumber paling otoritatif krn itu jalur yg sama persis yg dipakai install sungguhan.

`16.3.5` adalah rilis backport bug-fix (bukan minor/major), pola sama seperti `16.3.1`/`16.3.4` sebelumnya — 5 fix di-backport, tidak ada breaking change:
- `next/image`: skip entry 0-byte saat inisialisasi disk LRU cache (#98185)
- `next/image`: reject gambar kosong saat baca/tulis ke disk cache (#98186)
- Emit whole-app server NFTs saat `output: 'standalone'` dipakai dgn adapter (#98167)
- Tambah CSP nonce ke script tag file loading & template (#98403)
- Fix retensi signal prerender `use cache` (#98448)

EKSEKUSI:
- `package.json`: `next` 16.3.4→16.3.5, `eslint-config-next` 16.3.4→16.3.5 (pin eksak keduanya, sesuai konvensi tercatat)
- `pnpm-lock.yaml`: dihapus, diregenerasi dari nol via `pnpm install --no-frozen-lockfile`
- `lib/constants.ts`: APP_VERSION v11.6.6→v11.6.7

VERIFIKASI: `pnpm audit` 0 vulnerabilities, `tsc` bersih, `eslint .` (seluruh proyek) bersih — termasuk memastikan tidak ada rule baru dari `eslint-config-next@16.3.5` yang menangkap masalah di codebase ini, 267/267 test lulus (13 file — tidak ada test baru krn murni perubahan dependency).

## File yang berubah (v11.6.7)

| File | Perubahan |
|------|-----------|
| `package.json` | `next` & `eslint-config-next` → 16.3.5 |
| `pnpm-lock.yaml` | Diregenerasi dari nol |
| `lib/constants.ts` | Versi → v11.6.7 |

**Hasil validasi:** `pnpm audit` 0 vulnerabilities · `tsc --noEmit` bersih · `eslint .` (seluruh proyek) 0 error/warning · **267/267 unit test lulus** (13 file, tidak ada test baru) · `next build` production gagal seperti biasa karena sandbox tidak bisa akses `fonts.googleapis.com` (keterbatasan lingkungan yang sudah tercatat sebelumnya, bukan regresi dari perubahan sesi ini).

---

# WiFi Pay Next — Update v11.6.6

> Feedback user setelah pagination v11.6.5: baris "Total" di tfoot selalu menampilkan total seluruh zona (by design, tidak berubah oleh halaman aktif) — tapi tidak ada subtotal khusus member yang sedang terlihat di halaman aktif, berpotensi membingungkan.

## Fitur baru: Baris "Subtotal Halaman" di tfoot Rekap

Ditambahkan baris `<tfoot>` baru — "Subtotal Halaman X" — berdampingan dengan baris "Total" yang sudah ada, dihitung khusus dari `paginatedMembers` (member yang terlihat di halaman aktif), bukan dari seluruh zona. User bisa langsung membandingkan dua angka tanpa menghitung manual: subtotal halaman ini vs total keseluruhan zona.

**Keputusan desain:**
- Baris subtotal ditaruh **di atas** baris "Total" (alur baca dari konteks lokal → global).
- **Hanya muncul saat `totalPages > 1`** — kalau cuma 1 halaman, subtotal = total, dua baris identik itu percuma bukan membantu, jadi disembunyikan.
- Warna `var(--zc)` (warna aksen zona yang sama dengan grand total) dengan opacity `0.65` — bukan token warna baru — supaya terasa "dalam keluarga warna yang sama" tapi jelas sekunder, mengikuti pola `--zcdim` (warna zona + alpha) yang sudah dipakai project ini untuk highlight sel terpilih.
- Saat batch mode aktif, kolom yang bukan fokus batch tetap dim ke `opacity:0.2` (sama dengan baris "Total") — dievaluasi ulang setelah percobaan awal (`0.2 × 0.65 = 0.13`) ternyata terlalu redup, hampir tidak terbaca; diganti ke nilai kondisional eksplisit alih-alih perkalian dua faktor redup yang ditumpuk.

**Verifikasi:** 5 test regresi baru ditambahkan (`RekapView.pagination.test.tsx`, diperluas dari sesi v11.6.5) — mencakup kemunculan/kesembunyian baris sesuai jumlah halaman, subtotal yang menghitung hanya dari member halaman aktif (dibuktikan dengan payment data yang sengaja beda nilai jelas antar halaman), dan regresi terhadap baris "Total" yang harus tetap independen dari halaman aktif seperti sebelumnya. Dua bug disanity-check dengan sengaja "merusak" implementasi lebih dulu (pakai `mems` alih-alih `paginatedMembers`; guard `totalPages > 1` disabotase jadi selalu true) untuk memastikan test benar-benar menangkap regresi, bukan lulus kebetulan — keduanya berhasil sebelum dikembalikan.

Dalam proses menulis test, tiga assertion awal (`getByText` generik untuk angka "250.000"/"50.000" dan teks "Total") ternyata ambigu — cocok di lebih dari satu tempat di DOM (summary bar di atas tabel, `<th>` header kolom, `<span>` di batch-sheet). Diperbaiki dengan query yang lebih presisi (menargetkan elemen `<td>` di baris `<tfoot>` secara spesifik via `closest('tr')`), bukan melonggarkan assertion.

## File yang berubah (v11.6.6)

| File | Perubahan |
|------|-----------|
| `components/features/rekap/RekapView.tsx` | Variabel `pageSubtotal`; baris `<tfoot>` baru "Subtotal Halaman X" |
| `lib/locales/id.ts`, `lib/locales/en.ts` | 1 key i18n baru: `rekap.subtotalPage` |
| `components/features/rekap/__tests__/RekapView.pagination.test.tsx` | +5 test regresi baru (describe block terpisah) |
| `lib/constants.ts` | Versi → v11.6.6 |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint .` (seluruh proyek) 0 error/warning · **267/267 unit test lulus** (13 file — naik dari 262, 5 test subtotal baru ditambahkan) · `next build` production gagal seperti biasa karena sandbox tidak bisa akses `fonts.googleapis.com` (keterbatasan lingkungan yang sudah tercatat sebelumnya, bukan regresi dari perubahan sesi ini).

---

# WiFi Pay Next — Update v11.6.5

> Lanjutan dari v11.6.4: setelah mitigasi (React.memo, throttle scroll) mengurangi tapi tidak menghilangkan bug render blank saat fast-scroll, didiskusikan opsi yang lebih jauh menyerang akar masalah (jumlah sel dirender). Dua opsi diriset mendalam (`content-visibility:auto` dan pagination) dengan syarat: boleh breaking change, tapi fungsi/tujuan UI-UX harus tetap setara.

## Riset: `content-visibility:auto` — dicoret, tidak kompatibel dengan sticky column

Diriset sebagai kandidat "windowing tanpa breaking change terlihat", tapi ditemukan (dikonfirmasi Web Platform Tests resmi): `content-visibility:auto` memaksa `contain:layout` pada elemen yang diberi properti itu, dan `contain:layout` membentuk containing block baru — `position:sticky` di dalam elemen itu berhenti bekerja sepenuhnya. Kolom nama (`td.stk`) di tabel Rekap sticky di dalam `<tr>`; menerapkan `content-visibility:auto` pada `<tr>` (satu-satunya cara wajar menerapkannya per-baris) akan merusak kolom nama sticky itu secara pasti, bukan risiko teoretis. Tabel HTML tidak bisa dibungkus wrapper per-baris tanpa merusak struktur tabel, jadi opsi ini secara struktural tidak kompatibel dengan desain yang ada. Tidak dijalankan.

## Fitur baru: Pagination Rekap (20 member/halaman)

Diputuskan lewat diskusi eksplisit: `ROWS_PER_PAGE=20` (`lib/constants.ts`) — dipilih dari perhitungan 12 kolom bulan × 20 baris = 300 sel per halaman (jauh di bawah ambang checkerboarding ~1.300 sel sebelum pagination), dan 20 baris kira-kira sepadan dengan tinggi layar mobile biasa tanpa scroll vertikal sama sekali di dalam satu halaman — kemungkinan besar menghilangkan kondisi yang memicu fast fling-scroll di dalam satu halaman itu sendiri, bukan cuma mengurangi bebannya.

**Keputusan desain (dari diskusi eksplisit dengan user):**
- Kontrol pagination di bawah tabel.
- Halaman **direset ke 1** saat ganti zona (KRS/SLK punya jumlah member berbeda, halaman N di zona lama belum tentu ada di zona baru) atau saat mengetik pencarian (ekspektasi wajar: hasil pencarian selalu muncul di halaman pertama).
- Halaman **dipertahankan** saat ganti tahun (daftar member zona yang sama biasanya tidak berubah antar tahun, cuma data pembayarannya beda).

**Verifikasi teknis sebelum implementasi** (baca kode langsung, bukan asumsi) — semuanya aman terhadap pagination tanpa perlu diubah:
- Grand total & total per-kolom bulan di footer sudah dihitung dari **seluruh member zona** sejak sebelum pagination ada, bukan dari yang sedang ditampilkan.
- Batch-select (long-press pilih banyak sekaligus) bekerja lintas halaman secara natural — state-nya independen dari pagination, dan bottom-sheet konfirmasi sebelum bayar menampilkan **semua** yang dipilih, termasuk dari halaman yang sedang tidak aktif.
- Nomor urut dibuat **absolut** lintas halaman (`startIdx + i`, bukan index lokal `.map()`) — halaman 2 mulai dari 21, bukan reset ke 1.
- `clampedPage` sebagai safety-net terpisah: kalau halaman yang tersimpan jadi "basi" karena user menghapus banyak member di menu lain (di luar reset zona/search), halaman otomatis di-clamp ke rentang valid, mencegah halaman kosong ter-render dalam kondisi apa pun.

**Detail implementasi teknis:**
- Reset halaman awalnya ditulis dengan `useEffect`, tapi ditangkap `eslint` (`react-hooks/set-state-in-effect`) sebagai error resmi — `setState` sinkron di `useEffect` memaksa render pass tambahan yang sia-sia. Diganti ke pola resmi React "adjusting state during render" (dari `react.dev/learn/you-might-not-need-an-effect`): lacak nilai `activeZone`/`search` dari render sebelumnya via `useState` terpisah, bandingkan langsung di body komponen, panggil `setState` di situ juga.
- Kontrol pagination (`ChevronLeft`/`ChevronRight`, tombol 32×32px) mengikuti gaya visual year-nav yang sudah ada di `RiwayatModal.tsx` untuk konsistensi. Nomor halaman diberi `font-variant-numeric: tabular-nums` (didukung font Inter yang dipakai project ini) supaya tombol prev/next tidak bergeser posisi saat jumlah digit halaman berubah (mis. "9 / 9" → "10 / 15"), tanpa perlu menebak nilai `minWidth` piksel.

## File yang berubah (v11.6.5)

| File | Perubahan |
|------|-----------|
| `lib/constants.ts` | `ROWS_PER_PAGE=20`; versi → v11.6.5 |
| `components/features/rekap/RekapView.tsx` | Logic pagination lengkap (`totalPages`, `clampedPage`, `paginatedMembers`, nomor urut absolut); kontrol UI pagination; pola reset state "adjusting during render" |
| `lib/locales/id.ts`, `lib/locales/en.ts` | 3 key i18n baru: `rekap.page`, `rekap.pagePrev`, `rekap.pageNext` |
| `components/features/rekap/__tests__/RekapView.pagination.test.tsx` | **Baru** — 9 test regresi, mencakup semua keputusan desain di atas |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint .` (seluruh proyek) 0 error/warning · **262/262 unit test lulus** (13 file — naik dari 253, `RekapView.pagination.test.tsx` baru ditambahkan dengan 9 test) · `next build` production gagal seperti biasa karena sandbox tidak bisa akses `fonts.googleapis.com` (keterbatasan lingkungan yang sudah tercatat sebelumnya, bukan regresi dari perubahan sesi ini).

---

# WiFi Pay Next — Update v11.6.4

> Audit menyeluruh atas permintaan user: cari bug/crash umum, plus investigasi khusus bug render blank di menu Rekap saat scroll cepat di mobile (Chrome Android) yang tidak muncul di PC.

## Fix: bug render blank Rekap saat fast-scroll mobile — pengurangan kontributor (bukan penghilangan akar masalah)

Investigasi menemukan root cause akar masalah adalah *checkerboarding* — istilah resmi Chromium untuk kondisi saat compositor thread scroll lebih cepat dari kemampuan raster thread mengecat tile baru, khususnya untuk tabel besar (~1.300+ sel `<td>` per zona) yang dirender tanpa virtualisasi. Chromium sendiri mengakui ini sebagai keterbatasan arsitektural yang hanya bisa diminimalkan, bukan dihilangkan total tanpa windowing/virtualisasi (di luar cakupan perubahan kali ini — dicatat sebagai opsi terpisah untuk didiskusikan lagi jika diperlukan).

Tiga kontributor tambahan (di luar fix `overflow-y:clip`/`contain:content` yang sudah ada dari v11.5.7/v11.5.8) diperbaiki:

1. **`components/features/rekap/RekapView.tsx`** — baris `<tr>` diekstrak jadi komponen `Row` terpisah dibungkus `React.memo` dengan custom comparator (shallow-compare default tidak cukup karena array `cells` selalu reference baru tiap render parent). Handler `onCellPointerDown`/`onCellPointerUp`/`onCellClick`/`closeModal` dibungkus `useCallback` — tanpa ini, reference function yang selalu baru tiap render akan membatalkan seluruh manfaat memo. Diverifikasi lewat test sementara (dihapus setelah lulus): klik cell member A tidak lagi men-trigger re-render row member lain (dibuktikan via DOM node reference yang tidak berubah), sementara row yang memang harus update tetap ter-update dengan benar.
2. **`hooks/useIdleTimeout.ts`** — listener `'scroll'` (untuk auto-lock PIN idle timeout) dipisah dari event diskrit lain dan diberi throttle rAF (pola identik dengan `handleContentScroll` di `AppShell.tsx`). Sebelumnya, setiap scroll event (bisa puluhan kali/detik saat fling-scroll cepat) memanggil `clearTimeout`+`setTimeout` tanpa batas — menambah beban main-thread tepat saat compositor sedang berjuang rasterize.
3. **`components/layout/AppShell.tsx`** — `WebkitOverflowScrolling: 'touch'` dihapus. Dikonfirmasi via riset: properti WebKit lama ini tidak didukung Chrome di platform manapun termasuk Android (device target project ini) — murni dead code, no-op.

**Dipertimbangkan tapi TIDAK dijalankan:** menaikkan `contain: style` → `contain: strict` di kolom nama (`td.stk`). Riset menemukan peringatan resmi Chrome Developers bahwa `contain: strict` menyertakan size containment — tanpa dimensi eksplisit di elemen `<td>` itu sendiri, elemen berisiko collapse jadi 0×0px. Tidak ditemukan sumber otoritatif yang mengonfirmasi kombinasi `contain:strict` + `table-layout:fixed`+`colgroup` (yang dipakai project ini) aman dari risiko itu — karena tidak bisa dipastikan, dan risikonya (kolom nama hilang total) jauh lebih buruk dari bug yang sedang diperbaiki, perubahan ini tidak dijalankan. `td.stk` tetap `contain: style` seperti sebelumnya.

## Fix: `listenDB()` tidak memetakan field `tenants` dari Firebase

Bug fungsional: `listenDB()` (`lib/db.ts`) membangun ulang objek `AppData` dari payload Firebase, tapi melewatkan field `tenants` — satu-satunya field dari 11 field `AppData` yang terlewat (dikonfirmasi via perbandingan lengkap ke `types/index.ts`). Efeknya: fitur "Daftar Penagih" (`SettingsTenantSection.tsx`, baca `appData.tenants ?? {}`) selalu tampak kosong setelah reload/refresh app, walau data tersimpan sempurna di Firebase — `registerTenant()` menulis langsung ke path terpisah dan write-path sudah benar sejak awal, bug murni di read-path `listenDB()` ini. Lolos `tsc` karena `AppData.tenants` bertipe optional (`tenants?:`).

Diperbaiki dengan menambah `tenants: val.tenants || {}` mengikuti pola field lain yang sudah ada. Test regresi baru ditambahkan (`lib/__tests__/listenDB.test.ts`, 3 test) — divalidasi dengan sanity-check: fix sengaja dibalikkan sementara untuk membuktikan test benar-benar gagal tanpa fix, sebelum dikembalikan.

## Dokumentasi: dua hook dead-code ditemukan saat audit

`hooks/useRekap.ts` dan `hooks/useEntry.ts` (keduanya berkomentar "Dipecah dari [...]View.tsx (task 1.15)") ternyata tidak diimpor di manapun — dikonfirmasi via grep, tidak ada satu pun pemanggil. Komponen nyata yang dipakai app (`RekapView.tsx`, `EntryView.tsx`) menduplikasi logic yang sama langsung inline, kemungkinan sisa refactor task 1.15 yang tidak pernah selesai diintegrasikan. `useEntry.ts` juga punya bug yang sama seperti versi lama `EntryView.tsx` (filter tab "Lunas" tidak exclude free member, beda dari counter summary yang exclude) — diperbaiki agar konsisten, meski dampaknya ke user sebelumnya nol karena file ini tidak pernah dieksekusi. Kedua file diberi catatan status di komentar kepala file. Tidak dihapus — kemungkinan memang direncanakan untuk dipakai suatu saat, mengikuti pola project ini yang konsisten memecah logic ke hooks terpisah (`useDashboard.ts`, dst).

## File yang berubah (v11.6.4)

| File | Perubahan |
|------|-----------|
| `components/features/rekap/RekapView.tsx` | Ekstrak `Row` jadi komponen `React.memo` + custom comparator; `closeModal`/`onCellPointerDown`/`onCellPointerUp`/`onCellClick` → `useCallback` |
| `hooks/useIdleTimeout.ts` | Listener `'scroll'` dipisah + throttle rAF |
| `components/layout/AppShell.tsx` | Hapus `WebkitOverflowScrolling: 'touch'` (dead code) |
| `lib/db.ts` | `listenDB()`: tambah pemetaan field `tenants` |
| `lib/__tests__/listenDB.test.ts` | **Baru** — 3 test regresi untuk fix `tenants` |
| `hooks/useEntry.ts` | Fix filter "paid" exclude free member; catatan status dead-code |
| `hooks/useRekap.ts` | Catatan status dead-code (tidak ada perubahan logic) |
| `lib/constants.ts` | Versi → v11.6.4 |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint .` (seluruh proyek) 0 error/warning · **253/253 unit test lulus** (12 file — naik dari 11, `listenDB.test.ts` baru ditambahkan) · `pnpm audit` 0 vulnerabilities (tidak ada perubahan dependency di sesi ini) · `next build` production gagal seperti biasa karena sandbox tidak bisa akses `fonts.googleapis.com` (keterbatasan lingkungan yang sudah tercatat sebelumnya, bukan regresi dari perubahan sesi ini).

---

# WiFi Pay Next — Update v11.6.3

> Next.js August 2026 security release: dua kerentanan kritis (CVE-2026-75604 RCE Windows-hosted, GHSA-2xp9-vwfh-vxw4 RCE AVIF Image Optimization) dipatch di 16.3.3; 16.3.4 mengaktifkan kembali AVIF Image Optimization yang sempat dinonaktifkan sementara di 16.3.3.

## Upgrade: Next.js 16.3.2 → 16.3.4 (stable, patch security)

Kedua CVE dipatch di rentang 16.3.2→16.3.4 dan tidak membawa breaking change API maupun perubahan rule ESLint — rilis 16.3.3 dan 16.3.4 murni backport bug fix/security, tidak menyertakan fitur/perubahan pending di canary. Exposure langsung app ini terhadap kedua CVE rendah (App Router murni tanpa Pages Router, tidak ada pemakaian `next/image`/AVIF di codebase), dan deployment production di Vercel sudah terlindungi otomatis terlepas dari versi lokal (runtime Vercel pakai Linux, AVIF optimization sudah dinonaktifkan di layanan terkelola mereka) — upgrade ini tetap dilakukan untuk menyamakan versi lokal (dev di Windows) dengan versi yang sudah dipatch, menutup celah kalau ke depannya app mulai pakai `next/image` atau di-self-host.

## File yang berubah (v11.6.3)

| File | Perubahan |
|------|-----------|
| `package.json` | `next` 16.3.2→16.3.4, `eslint-config-next` 16.3.2→16.3.4 (pin eksak, mengikuti versi `next` persis — keduanya dirilis dari monorepo yang sama) |
| `pnpm-lock.yaml` | Diregenerasi dari nol |
| `lib/constants.ts` | Versi → v11.6.3 |

**Hasil validasi:** `pnpm audit` → **0 vulnerabilities** · `tsc --noEmit` bersih · `eslint .` (seluruh proyek) 0 error/warning · **250/250 unit test lulus** (11 file test, tidak ada test baru — perubahan pada dependency, bukan logika aplikasi).

---

# WiFi Pay Next — Update v11.5.20

> Laporan dari log build Vercel: `npm install` menampilkan 10 vulnerabilities (1 low, 2 moderate, 5 high, 2 critical).

## Fix: 10 npm audit vulnerabilities → 0

Dijalankan `npm audit fix` (non-force) lebih dulu — menuntaskan 7 dari 10 kerentanan tanpa breaking change sama sekali (`@babel/core`, `brace-expansion`, `js-yaml`, `protobufjs`, `undici`, `vite`, `websocket-driver`). Semua ini murni devDependency transitif (dibawa `eslint-config-next`, `eslint`, `jsdom`, `vitest`/`@vitejs/plugin-react`) atau dependency produksi transitif via `firebase` — `package.json` sendiri tidak tersentuh sama sekali oleh langkah ini, dikonfirmasi lewat diff eksplisit.

Sisa 3 kerentanan (1 moderate, 1 high, **1 critical**) semuanya berpusat di `jspdf`/`jspdf-autotable`/`dompurify` — dependency langsung produksi yang dipakai `generatePDF()` di `lib/export.excel.ts`, kode yang sudah disentuh 3 kali di sesi-sesi sebelumnya. Advisory `jspdf` critical-nya sendiri adalah local file inclusion/path traversal. Fix butuh major version bump (`jspdf` 2.5.2→4.2.1, `jspdf-autotable` 3.8.4→5.0.8), jadi tidak langsung dijalankan `--force` tanpa verifikasi — diriset dulu breaking-changes resminya: satu-satunya breaking change nyata di rentang versi ini adalah plugin `jspdf-autotable` tidak lagi otomatis diterapkan ke instance jsPDF di lingkungan non-browser (harus pakai `autoTable(doc, {...})` gaya fungsi, bukan `doc.autoTable({...})`) — dan kode proyek ini **sudah** memakai gaya fungsi itu sejak awal, jadi breaking change itu tidak relevan di sini.

Setelah `npm audit fix --force`: `tsc --noEmit` bersih (bukti kuat karena proyek full strict TypeScript — mismatch API/tipe pasti tertangkap), `eslint` bersih, 204/204 test lulus tanpa perubahan. Karena tidak ada satu pun unit test yang benar-benar memanggil `generatePDF()`, dilakukan verifikasi tambahan: generate PDF nyata dengan skenario data yang **persis sama** seperti verifikasi GRAND TOTAL (v11.5.17), dibaca ulang via `pdftotext`, dan dibandingkan langsung — struktur tabel, GRAND TOTAL per bulan, TOTAL HALAMAN per halaman, semuanya identik dengan output sebelum upgrade. Palet warna kustom (`COL.headBg`, `COL.grandFootTxt`, dst dari fix v11.5.16) juga dicocokkan langsung dari content stream biner PDF (operator `rg`/RGB fill), bukan cuma dilihat sekilas — nilainya cocok matematis dengan definisi di kode.

## File yang berubah (v11.5.20)

| File | Perubahan |
|------|-----------|
| `package.json` / `package-lock.json` | `jspdf` ^2.5.2→^4.2.1, `jspdf-autotable` ^3.8.4→^5.0.8 (langsung); 7 paket transitif lain naik via `npm audit fix` non-force |
| `lib/export.excel.ts` | Komentar dokumentasi upgrade ditambahkan; tidak ada perubahan kode fungsional |
| `lib/constants.ts` | Versi → v11.5.20 |

**Hasil validasi:** `npm audit` → **0 vulnerabilities** (dari 10) · `tsc --noEmit` bersih · `eslint` 0 error/warning · **204/204 unit test lulus** (tidak ada test baru — perubahan pada dependency, bukan logika aplikasi) · PDF nyata pasca-upgrade dibandingkan byte-level (warna) dan isi-teks (angka) dengan hasil pra-upgrade, keduanya identik.

---

# WiFi Pay Next — Update v11.5.19

> Tindak lanjut dari temuan terpisah di v11.5.18: pesan error PIN yang tidak hilang otomatis, sekarang diminta untuk ikut diperbaiki.

## Bug: Pesan "PIN salah, coba lagi" tidak hilang otomatis

Di v11.5.18, `setTimeout(600ms)` yang mereset `digits` setelah PIN salah tidak memanggil `setError('')` — pesan error baru hilang saat user mulai mengetik ulang. Efeknya: setelah PIN salah, dot indikator sudah kosong lagi dan siap menerima input baru, tapi teks "PIN salah, coba lagi" masih nyangkut di layar selama itu — kombinasi yang membingungkan, terlihat seperti komponen macet padahal sudah siap dipakai lagi.

Diperbaiki dengan menambahkan `setError('')` di dalam callback `setTimeout` yang sama, sejajar dengan `setDigits(...)` dan `setShake(false)` yang sudah ada di situ.

Test regresi yang ditambahkan di v11.5.18 (`PinLock.test.tsx`) diperluas: test yang sebelumnya sengaja menunggu digits reset saja kini juga memverifikasi pesan error ikut hilang di titik yang sama. Sama seperti v11.5.18, kode sempat dikembalikan sementara ke versi tanpa `setError('')` untuk membuktikan assersi barunya benar-benar gagal seperti yang diharapkan, sebelum fix dikembalikan.

## File yang berubah (v11.5.19)

| File | Perubahan |
|------|-----------|
| `components/ui/PinLock.tsx` | `setError('')` ditambahkan ke callback `setTimeout` reset PIN salah |
| `components/ui/__tests__/PinLock.test.tsx` | Test digabung: 1 test kini memverifikasi digits DAN pesan error, keduanya reset otomatis |
| `lib/constants.ts` | Versi → v11.5.19 |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint` 0 error/warning di seluruh project · **204/204 unit test lulus** (jumlah test tidak bertambah — perluasan assersi pada test yang sudah ada, bukan test baru) · assersi baru dikonfirmasi menangkap bug lewat revert-sementara-ke-versi-lama sebelum fix dikembalikan.

---

# WiFi Pay Next — Update v11.5.18

> Bug dari laporan penggunaan nyata: saat mengetik PIN di layar login, jumlah digit yang tampil kadang 6 kadang 4, padahal PIN sudah 6 digit sejak beberapa versi lalu.

## Bug: Jumlah digit PIN tidak konsisten (6 vs 4) saat login

`components/ui/PinLock.tsx` menyimpan PIN yang sedang diketik di state `digits`, diinisialisasi sebagai array 6 elemen. Tapi baris yang mereset `digits` setelah PIN salah dimasukkan masih memakai `setDigits(['','','',''])` — array 4 elemen, sisa dari sebelum PIN di-upgrade dari 4 ke 6 digit. Dot indikator dan input tersembunyi sama-sama di-`map()` dari `digits`, jadi begitu user salah mengetik PIN sekali, keduanya mendadak menyusut dari 6 slot ke 4 slot di tengah sesi yang sama — persis gejala yang dilaporkan.

Diperbaiki dengan menyamakan array reset itu jadi 6 elemen, konsisten dengan state awal.

## Test regresi (komponen React pertama di test suite proyek ini)

Ditambahkan `components/ui/__tests__/PinLock.test.tsx` — merender `PinLock` sungguhan dan mengetik PIN lewat numpad, persis alur asli user, bukan menguji state secara langsung. Proses menulis test ini sempat menemukan dua hal di luar bug utamanya sendiri:

- Import chain `PinLock` → `useAppStore` → `dataSlice` → `lib/db.ts` → `lib/firebase.ts` menginisialisasi koneksi Firebase sungguhan saat modul di-import, yang butuh kredensial environment nyata. Di-mock di level test (`vi.mock('@/lib/firebase', ...)`) supaya test PIN tidak bergantung pada koneksi eksternal.
- **Temuan terpisah, TIDAK diperbaiki di versi ini:** pesan error "PIN salah, coba lagi" tidak pernah hilang otomatis — `setTimeout(600ms)` yang mereset digit tidak memanggil `setError('')`, jadi pesan itu baru hilang saat user mulai mengetik ulang. Ini dikonfirmasi lewat investigasi timer langsung (spy pada `setTimeout`, advance timer, render ulang DOM), bukan sekadar dugaan. Perilaku ini sudah ada sebelum v11.5.18 dan di luar cakupan laporan bug ini (soal jumlah digit, bukan soal pesan error) — dicatat di sini apa adanya, keputusan apakah perlu diperbaiki diserahkan ke penggunanya.

Untuk membuktikan test regresinya benar-benar menangkap bug (bukan lulus kebetulan), kode sempat dikembalikan sementara ke versi 4-elemen dan dikonfirmasi 2 dari 4 test gagal seperti yang diharapkan, sebelum fix dikembalikan.

## File yang berubah (v11.5.18)

| File | Perubahan |
|------|-----------|
| `components/ui/PinLock.tsx` | Reset `digits` setelah PIN salah kini 6 elemen, bukan 4 |
| `components/ui/__tests__/PinLock.test.tsx` | Baru — 4 test regresi untuk alur PIN salah/benar via numpad sungguhan |
| `lib/constants.ts` | Versi → v11.5.18 |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint` 0 error/warning di seluruh project · **204/204 unit test lulus** (200 sebelumnya + 4 baru) · test regresi dikonfirmasi menangkap bug lewat revert-sementara-ke-versi-lama sebelum fix dikembalikan.

---

# WiFi Pay Next — Update v11.5.17

> Satu bug lanjutan dari laporan penggunaan nyata di menu Rekap tahunan (PDF terlampir): baris GRAND TOTAL yang baru ditambahkan di v11.5.16 ternyata cuma berisi satu angka rupiah gabungan seluruh tahun — 12 kolom bulan (Jan..Des) di baris itu tetap kosong, padahal setiap halaman sudah punya subtotal per bulannya sendiri ("TOTAL HALAMAN").

## Bug: GRAND TOTAL di PDF Rekap tahunan tidak punya angka per bulan

Baris footer "GRAND TOTAL" (ditambahkan v11.5.16 untuk memisahkan grand total dari subtotal per halaman) hanya mengisi 2 sel: label "GRAND TOTAL" dan satu angka rupiah di kolom "Total" paling kanan — 12 kolom bulan lainnya sengaja dibiarkan string kosong sejak awal ditulis. Ini persis yang dilaporkan: rekap tahunan tidak punya grand total seluruh halaman untuk tiap bulannya, cuma total tahunan gabungan.

Diperbaiki dengan menghitung total per bulan langsung dari data mentah (pola yang sama seperti perhitungan grand total tahunan yang sudah ada), lalu mengisi tiap kolom bulan di baris GRAND TOTAL dengan angka itu — akumulasi seluruh member lintas semua halaman, bukan cuma halaman terakhir.

Percobaan pertama perbaikan ini sempat salah: label "GRAND TOTAL" awalnya ditaruh di kolom bulan terakhir (Des), karena di mode tahunan tidak ada kolom kosong khusus untuk label seperti di mode bulanan. Begitu kolom Des juga diisi angka totalnya, angka itu menimpa teks labelnya sendiri — dikonfirmasi langsung dengan generate PDF nyata dan membaca isinya via `pdftotext`, bukan sekadar dugaan dari kode. Diperbaiki dengan memindah label ke kolom "Nama" (satu-satunya kolom yang secara alami tak butuh angka di baris grand-total), sehingga ke-12 bulan bisa terisi tanpa terkecuali. Mode bulanan (rekap 1 bulan) tidak disentuh sama sekali — label di sana tetap di posisi aslinya karena tidak mengalami masalah yang sama.

Sudah diverifikasi dengan generate PDF nyata dari data uji 40 member multi-halaman: baris GRAND TOTAL menampilkan angka per bulan yang benar (diperiksa langsung lewat `pdftotext -layout`, bukan cuma dibaca dari kode), label tetap utuh, dan mode bulanan terbukti tidak berubah lewat PDF uji terpisah.

## File yang berubah (v11.5.17)

| File | Perubahan |
|------|-----------|
| `lib/export.excel.ts` | `generatePDF()`: baris GRAND TOTAL (mode tahunan) kini diisi per bulan, bukan cuma 1 angka rupiah gabungan; label dipindah ke kolom "Nama" agar tidak menimpa kolom bulan Des |
| `lib/constants.ts` | Versi → v11.5.17 |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint` 0 error/warning di seluruh project · **200/200 unit test lulus** (tidak ada test baru — sama seperti v11.5.16, perubahan ini pada `generatePDF()` yang outputnya file biner PDF; validasi dilakukan dengan generate PDF nyata dari data multi-halaman lalu memeriksa teksnya langsung via `pdftotext`, termasuk kasus mode bulanan untuk memastikan tidak ada regresi).

---

# WiFi Pay Next — Update v11.5.16

> Dua bug dari laporan penggunaan nyata di menu Rekap ALL (PDF terlampir): warna zebra-stripe & teks yang hampir tak terbaca, dan angka "TOTAL" yang ternyata sama persis di setiap halaman alih-alih subtotal halaman itu sendiri. Investigasi kedua bug ini juga menemukan satu masalah insidental lama (bukan bagian dari laporan) yang ikut dibereskan sekalian demi kerapian kode.

## Bug: zebra-stripe & teks PDF Rekap hampir tak terbaca

Warna baris selang-seling (`alternateRowStyles`) dan warna baris footer (`footStyles`) sebelumnya nyaris identik satu sama lain (RGB `[15,18,28]` vs `[20,24,36]`), dan warna teks header (`[170,170,160]`, abu redup) berada di atas latar yang juga gelap (`[30,34,49]`) — kombinasi kontras rendah yang membuat sebagian teks sulit terbaca, terutama saat dicetak atau di-zoom.

Diperbaiki dengan mengambil warna langsung dari token tema resmi app (`lib/design-tokens.ts` — `bg2`/`bg3`/`bg4` untuk latar, `txt2` untuk teks), sehingga PDF kini konsisten dengan tampilan dark-theme app itu sendiri dan kontrasnya sudah pasti memadai karena token yang sama sudah dipakai dan terbukti terbaca di seluruh UI aplikasi.

## Bug: "TOTAL" di PDF Rekap ALL sama persis di setiap halaman, bukan subtotal halaman

Root cause: `jspdf-autotable` (library pembuat tabel PDF) punya perilaku default `showFoot: 'everyPage'` — artinya baris `foot` yang didefinisikan di kode (berisi **satu angka grand total untuk seluruh periode**) otomatis digambar ulang di **setiap** halaman apa adanya. Karena angkanya memang satu angka yang sama, hasilnya persis seperti yang dilaporkan: baris "TOTAL" di halaman 1, 2, 3, dst semuanya menunjukkan angka identik — bukan subtotal member-member yang ada di halaman itu.

Diperbaiki dengan pendekatan berbeda sepenuhnya, bukan sekadar mengubah opsi:
- Grand total asli kini hanya digambar **sekali**, di halaman terakhir (`showFoot: 'lastPage'`), dengan label "GRAND TOTAL" berwarna hijau agar jelas berbeda dari subtotal.
- Baris baru "TOTAL HALAMAN" ditambahkan di setiap halaman, dihitung ulang murni dari baris-baris yang **benar-benar tercetak di halaman itu** — bukan diambil dari opsi `foot` statis.
- Nilai numerik untuk perhitungan ini diambil dari data mentah (bukan dari teks tabel yang sudah diformat), untuk menghindari salah baca akibat titik pemisah ribuan Indonesia (mis. string "10.180" bila diparsing sebagai angka biasa bisa salah terbaca sebagai "10,18").

Sudah diverifikasi dengan generate PDF nyata dari data uji multi-halaman: subtotal tiap halaman berbeda satu sama lain sesuai isi halamannya masing-masing, dan totalnya menjumlah tepat ke grand total yang tampil di halaman terakhir.

## Perbaikan insidental: warning konsol "width could not fit page" pada setiap export PDF

Ditemukan saat menginvestigasi dua bug di atas, di luar cakupan laporan awal — bukan disebabkan oleh perubahan pada versi ini. Kode lama sempat memanggil `autoTable(doc, { head:[[]], body:[] })` (tabel kosong tanpa kolom) di awal fungsi, dengan komentar "Daftarkan plugin autotable". Ditelusuri ke source code `jspdf-autotable`: pendaftaran plugin ke instance PDF sebenarnya sudah terjadi **otomatis** saat library ini pertama kali dimuat — pemanggilan manual dengan tabel kosong itu tidak pernah benar-benar dibutuhkan sejak awal, dan efek sampingnya justru memicu warning tersebut pada console setiap kali PDF dibuat (tabel 0-kolom membuat kalkulasi lebar minimum vs lebar halaman jadi tidak wajar).

Baris tersebut dihapus. Dikonfirmasi lewat pengujian langsung: warning hilang total, sementara tabel data yang sesungguhnya di bawahnya tetap tergambar tanpa perubahan apa pun (bukan cuma tampak sama — subtotal per halaman dan grand total pada data uji tetap menghasilkan angka yang identik sebelum dan sesudah baris ini dihapus).

## File yang berubah (v11.5.16)

| File | Perubahan |
|------|-----------|
| `lib/export.excel.ts` | `generatePDF()`: palet warna disamakan dengan token tema app; subtotal per halaman dihitung ulang dari baris yang benar-benar tercetak di halaman itu (bukan lagi grand total statis yang diulang); grand total dipisah tegas ke halaman terakhir saja; baris inisialisasi plugin yang sudah tidak diperlukan (sumber warning konsol) dihapus |
| `lib/constants.ts` | Versi → v11.5.16 |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint` 0 error/warning di seluruh project · **200/200 unit test lulus** (tidak ada test baru — perubahan ini murni pada `generatePDF()`, yang tidak tercakup unit test yang ada karena outputnya adalah file biner PDF; validasi dilakukan dengan generate PDF nyata dari data multi-halaman dan pemeriksaan visual + numerik langsung terhadap hasilnya, termasuk verifikasi independen bahwa subtotal tiap halaman menjumlah tepat ke grand total).

---

> Dua laporan bug dari penggunaan nyata di menu Entry (screenshot terlampir), plus satu upgrade framework yang sudah direncanakan sejak beberapa minggu lalu: Next.js akhirnya mencapai versi 16.3 stable, momen yang sudah ditetapkan sebagai syarat sebelumnya.

## Bug: kartu member tak bisa diklik saat batch pembayaran berisi 4+ member

Bottom sheet preview batch (mengambang di bagian bawah layar, `position:fixed`) punya tinggi yang tumbuh mengikuti jumlah member yang dipilih — makin banyak dipilih, makin tinggi. Tapi ruang kosong penyeimbang di akhir daftar kartu member selalu tetap di angka 300px, berapa pun jumlah member. Begitu sheet tumbuh melebihi 300px (sekitar 4 member ke atas), sheet mulai menutupi kartu paling bawah **secara fisik** — sheet tetap menerima ketukan di area itu meski kartu di baliknya masih tampak sebagian, sehingga ketukan di kartu itu tidak pernah benar-benar sampai. Ini sebab laporan: kartu ZAHDAN terlihat tapi tidak merespons ketukan begitu daftar terpilih bertambah.

Diperbaiki dengan mengukur tinggi asli sheet secara langsung (bukan dihitung manual dari jumlah item, supaya tidak basi kalau layout-nya berubah lagi nanti) dan menyesuaikan ruang kosong penyeimbang mengikuti angka itu — sehingga daftar kartu selalu bisa di-scroll sepenuhnya melewati sheet, apa pun jumlah member yang dipilih.

## Bug: tak bisa menambah member lain ke batch saat masuk lewat fitur pencarian

Kotak pencarian disembunyikan total begitu mode pembayaran batch aktif — padahal apa pun yang sempat diketik di kotak itu sebelumnya (mis. "Zam") tetap tersimpan dan terus dipakai untuk menyaring daftar, tanpa ada cara mengubah atau menghapusnya karena kotaknya sendiri sudah hilang dari layar. Akibatnya: begitu mode batch dimulai dari hasil pencarian nama tertentu, daftar member yang tampil selamanya cuma hasil pencarian itu — mustahil menambah member lain ke pembayaran gabungan.

Diperbaiki dengan membuat kotak pencarian tetap tampil selama mode batch berlangsung, sehingga pencarian bisa diubah atau dihapus kapan saja untuk melihat dan menambah member lain ke daftar terpilih.

## Upgrade: Next.js 16.2.6 → 16.3.0 (stable, rilis 3 Agustus 2026)

Sesuai rencana yang sudah ditetapkan sebelumnya (skip 16.2.12 karena update itu murni patch keamanan untuk fitur yang tidak dipakai app ini — middleware, i18n locales, Server Actions, rewrites — sambil menunggu 16.3 stabil). 16.3 kini rilis dan membawa seluruh perbaikan keamanan kumulatif dari 16.2.11/16.2.12 sekaligus, jadi upgrade ini otomatis membawa app ke titik terkini tanpa perlu dua langkah terpisah.

Perubahan utama di 16.3 murni performa infrastruktur, tanpa mengubah kode aplikasi sama sekali: Turbopack memakai memori jauh lebih hemat saat development (disk caching + memory eviction, otomatis aktif), dan build cache kini juga berlaku untuk build produksi (sebelumnya hanya development) — berpotensi mempercepat build CI/Vercel ke depannya. Fitur baru Instant Navigations bersifat opt-in dan tidak aktif tanpa konfigurasi eksplisit, jadi tidak berdampak pada perilaku app saat ini.

Diperiksa ulang seluruh syarat yang sebelumnya membuat app ini aman dari security release Juli — tidak ada `middleware.ts`, tidak ada `i18n.locales`, tidak ada Server Actions (`'use server'`), tidak ada `runtime: 'edge'` di manapun di codebase — semuanya masih berlaku sama untuk 16.3, dan tidak ditemukan advisory keamanan baru yang spesifik menyasar 16.3 di luar yang sudah tercakup 16.2.12. `eslint-config-next` turut disinkronkan ke 16.3.0 agar tidak tertinggal dari versi core.

**Catatan verifikasi build:** `next build` tidak bisa dijalankan sampai selesai di lingkungan kerja sesi ini karena keterbatasan akses jaringan ke `fonts.googleapis.com` (dipakai `next/font/google` di `app/layout.tsx` untuk font Inter & JetBrains Mono) — bukan soal kode. TypeScript, ESLint, dan seluruh test suite tetap dijalankan penuh dan lulus bersih; disarankan menjalankan `npm run build` sekali di lingkungan dengan akses internet normal (mis. lokal atau CI Vercel) sebelum deploy, sebagai langkah verifikasi akhir yang belum sempat dilakukan di sesi ini.

## File yang berubah (v11.5.15)

| File | Perubahan |
|------|-----------|
| `components/features/entry/EntryView.tsx` | Ruang kosong penyeimbang di bawah daftar kartu kini dinamis mengikuti tinggi asli bottom sheet (via ResizeObserver), bukan angka tetap 300px; kotak pencarian kini tetap tampil selama mode batch aktif |
| `package.json` | `next` → `^16.3.0`, `eslint-config-next` → `^16.3.0` |
| `lib/constants.ts` | Versi → v11.5.15 |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint` 0 error/warning di seluruh project · **200/200 unit test lulus** (tidak ada test baru — kedua bug adalah murni masalah tata letak/rendering UI, di luar cakupan unit test yang ada, yang berfokus ke `lib/`, `hooks/`, `store/`). `next build` belum terverifikasi penuh di sesi ini — lihat catatan di atas.

---

> Dua temuan: satu sisa teks yang lolos dari sisiran sebelumnya (menu Operasional), dan satu masukan soal kejelasan nama section — Import Data yang baru dipasang minggu lalu ternyata tidak terlihat dari luar sebelum section-nya dibuka, karena masih bernama "Export Data" saja.

## Sisa teks yang belum ikut bahasa: toggle bulan di menu Operasional

Dropdown pilihan bulan di menu Operasional selalu menampilkan nama bulan Bahasa Indonesia, meski label ringkasan di sebelahnya sudah benar mengikuti pengaturan bahasa. Pola yang sama juga ditemukan di satu tempat lain yang sebelumnya lolos — angka "MULAI" di kartu riwayat member (yang labelnya sudah diperbaiki sebelumnya, tapi isinya sendiri belum). Sudah ditelusuri ke seluruh bagian aplikasi yang punya potensi masalah serupa; keduanya adalah satu-satunya sisa yang ditemukan.

## Export Data → Export & Import Data

Sesuai masukan: sebelum section ini dibuka, judulnya cuma "Export Data" — Import ada di dalamnya, tapi tidak ada petunjuk apa pun dari luar. Judul section sekarang mencakup keduanya secara eksplisit, tanpa dipisah jadi section tersendiri (backup dan restore tetap satu kesatuan konsep, berdampingan seperti sebelumnya). Ikon section juga disesuaikan — sebelumnya panah unduh (mengarah satu arah, ke luar), sekarang panah dua arah yang mewakili keduanya sekaligus.

## File yang berubah (v11.5.14)

| File | Perubahan |
|------|-----------|
| `components/features/operasional/OperasionalView.tsx` | Dropdown bulan disambungkan ke sistem terjemahan |
| `components/modals/RiwayatModal.tsx` | Nilai "MULAI" di kartu statistik disambungkan ke sistem terjemahan |
| `components/features/settings/SettingsView.tsx` | Ikon section Export & Import diperbarui |
| `components/features/settings/SettingsTarifSection.tsx` | Ikon card Export & Import diperbarui (ikon tombol JSON Backup di dalamnya tidak berubah) |
| `lib/locales/id.ts`, `en.ts` | Nilai `settings.export` diperbarui dari "Export Data" menjadi "Export & Import Data" (satu key ini menentukan judul di kedua tempat sekaligus) |
| `lib/constants.ts` | Versi → v11.5.14 |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint` 0 error/warning di seluruh project · **200/200 unit test lulus** (tidak ada test baru — perubahan ini murni bug fix teks dan penyesuaian nama/ikon, sudah tercakup pemeriksaan konsistensi terjemahan yang ada).

---

> Empat temuan sekaligus: tiga sisa teks Bahasa Indonesia yang lolos dari sisiran sebelumnya, dan satu permintaan fitur baru — Import data, sebagai jaring pengaman preventif untuk skenario kesalahan login atau data terhapus. Import ternyata sudah pernah ditulis sebelumnya (logic intinya lengkap), tapi tidak pernah benar-benar bisa diakses dari mana pun di aplikasi — sekarang sudah tersambung, dengan beberapa perbaikan keamanan tambahan mengingat sifatnya yang menimpa seluruh data.

## Tiga sisa teks yang belum ikut bahasa

- **Dashboard**: tombol "Input Bayar [bulan]" di kartu tunggakan bawah — sudah tersambung.
- **Pengaturan → WA Summary & Export Data**: toggle "Bulanan/Tahunan" pada bagian "Share PDF/Excel" (dipakai bersama oleh kedua menu, makanya muncul di keduanya) — sudah tersambung. Sekalian ditemukan dan diperbaiki bug terpisah: dropdown bulan di komponen berbagi WhatsApp sempat selalu memakai Bahasa Indonesia meski sudah ada variabel bahasa yang benar tersedia.
- **Riwayat per member** (modal yang sama, muncul baik dari menu Member maupun Entry — dikonfirmasi keduanya memang satu komponen bersama): label "TOTAL", "BAYAR", "MULAI" di kartu statistik, singkatan "bln", dan status "Free" — semuanya sudah tersambung.

Saat menelusuri perbaikan di atas, ditemukan juga satu bug yang jangkauannya lebih luas: tombol "Batal" di **seluruh** dialog konfirmasi aplikasi (dipakai puluhan kali — hapus member, ganti akun, nonaktifkan biometrik, dan sekarang juga konfirmasi import) ternyata selalu Bahasa Indonesia, tidak peduli pengaturan bahasa. Sudah diperbaiki di sumbernya, jadi otomatis berlaku ke semua tempat yang memakainya.

## Fitur Import: dari kode yang sudah ada tapi tidak bisa diakses, sekarang aktif dengan pengaman tambahan

Investigasi awal menunjukkan logic inti untuk membaca dan memproses file backup JSON sudah lengkap sebelumnya — masalahnya murni tidak ada satu pun tombol di aplikasi yang memanggilnya. Sebelum menyambungkannya, ditemukan dan diperbaiki dua celah yang penting mengingat fitur ini secara eksplisit dimaksudkan sebagai jaring pengaman untuk skenario kehilangan data — jadi harus benar-benar bisa diandalkan, bukan berisiko menambah masalah baru:

- **Proses simpan ke server sebelumnya dilakukan bertahap** (ganti data utama dulu, baru payment menyusul dalam beberapa batch terpisah). Kalau prosesnya terhenti di tengah jalan — koneksi terputus, aplikasi tertutup — hasilnya bisa jadi data tercampur: sebagian sudah baru, sebagian masih lama. Sekarang seluruh proses jadi satu langkah tunggal yang menjamin selesai penuh atau tidak berubah sama sekali, tidak ada kondisi setengah jalan.
- **Belum ada konfirmasi sebelum data ditimpa.** Karena import mengganti *seluruh* data yang sedang berjalan, dan ini persis operasi yang paling berisiko kalau sampai salah pilih file, sekarang ditambahkan langkah konfirmasi wajib sebelum apa pun benar-benar berubah — lengkap dengan ringkasan singkat isi file yang akan diimpor (jumlah member KRS, SLK, dan data pembayaran), supaya ada kesempatan terakhir untuk memastikan file yang dipilih memang benar sebelum melanjutkan.

Tombol Import sekarang ada di menu **Pengaturan → Export Data**, tepat di bawah opsi export yang sudah ada — sesuai permintaan, format dan lokasinya berdekatan dengan Export supaya mudah ditemukan sebagai satu pasangan (backup keluar, restore masuk).

## File yang berubah (v11.5.13)

| File | Perubahan |
|------|-----------|
| `components/features/dashboard/DashboardView.tsx` | Teks "Input Bayar" disambungkan ke sistem terjemahan |
| `components/features/settings/SettingsTarifSection.tsx` | Toggle Bulanan/Tahunan (dipakai bersama WA Summary & Export) disambungkan; tombol Import Data ditambahkan di bagian Export |
| `components/modals/RiwayatModal.tsx` | Label TOTAL/BAYAR/MULAI, singkatan "bln", dan status "Free" disambungkan ke sistem terjemahan |
| `components/ui/Confirm.tsx` | Tombol "Batal" pada seluruh dialog konfirmasi aplikasi disambungkan ke sistem terjemahan |
| `components/modals/ImportModal.tsx` | Ditulis ulang: langkah konfirmasi dengan ringkasan data ditambahkan sebelum data ditimpa; logic validasi diekstrak agar bisa diuji terpisah |
| `lib/db.ts` | `importToDB` ditulis ulang jadi satu langkah tunggal (bukan bertahap) untuk mencegah kondisi data setengah-jalan; fungsi baru `normalizeImportedData()` untuk validasi data yang bisa diuji terpisah |
| `lib/locales/id.ts`, `en.ts` | Key baru untuk seluruh temuan di atas |
| `lib/__tests__/db.test.ts` | 9 unit test baru untuk `normalizeImportedData`, mencakup data valid, tidak valid, sebagian rusak, dan skala realistis |
| `lib/constants.ts` | Versi → v11.5.13 |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint` 0 error/warning di seluruh project · **200/200 unit test lulus** (191 sebelumnya + 9 test baru).

---

> Pertanyaan sederhana ("sudah dicek teks collapse/expand di Pengaturan?") ternyata membuka temuan yang jauh lebih luas dari dugaan awal. Jawaban jujurnya: belum, sesi sebelumnya cuma fokus ke tiga laporan eksplisit (Log, Grafik, Akun) tanpa menyisir Pengaturan sendiri. Setelah diperiksa menyeluruh: 12 judul section di menu Pengaturan memang belum tersambung bahasa, dua bagian di dalamnya (Sidik Jari & Face ID, Ubah Email) ternyata belum pernah tersambung sama sekali sejak awal, dan audit yang lebih luas ke seluruh aplikasi menemukan pola yang sama di beberapa tempat lain — termasuk temuan yang tidak terduga: tiga bagian kode (Share, Export lewat modal lama, Import lewat modal lama) yang ternyata sama sekali tidak pernah aktif dipakai di aplikasi manapun, dan dua di antaranya (Import, Share) sepertinya benar-benar tidak punya tombol pemicu di manapun — bukan cuma soal bahasa, tapi kemungkinan fitur yang hilang.

## Pengaturan: 12 judul section collapse/expand belum tersambung bahasa

Dikonfirmasi lewat tangkapan layar sebelumnya: "PIN Keamanan", "Sidik Jari & Face ID", "Email & Reset Password", "Manajemen Zona", "Konversi IP", "Export Data", "Ringkasan WhatsApp", "Quick Pay", "Tema Tampilan", "Bahasa", "Tanggal Bayar Otomatis", "Info Aplikasi" — semua judul yang tampil di baris collapse/expand, plus badge status di sampingnya (Aktif/Nonaktif, Terang/Gelap/Emas, English/Indonesia, Otomatis/Manual), tetap Bahasa Indonesia berapa pun pengaturan bahasa aplikasi. Sebagian judul ini kebetulan sudah punya terjemahan siap pakai di tempat lain (halaman ini sudah pernah tersambung bahasa untuk sebagian, tapi berhenti di tengah jalan) — sisanya dibuatkan terjemahan baru, dengan teks Indonesia dijaga sama persis seperti yang sudah tampil sekarang, supaya tidak ada yang berubah selain versi Inggrisnya yang sekarang benar-benar muncul.

## Dua bagian isi Pengaturan yang ternyata belum pernah tersambung bahasa sama sekali

Saat menelusuri kenapa judul section tidak tersambung, ditemukan dua bagian **isi** section (yang muncul setelah di-expand) yang levelnya lebih parah — bukan cuma judul header, tapi **seluruh isinya** (deskripsi, tombol, pesan sukses/gagal, konfirmasi) tetap Bahasa Indonesia total:

- **Sidik Jari & Face ID**: status aktif/nonaktif, penjelasan fitur, peringatan "aktifkan PIN dulu", tombol aktifkan/uji/nonaktifkan, catatan privasi — semuanya belum tersambung.
- **Ubah Email Akun**: label email saat ini, pesan verifikasi terkirim, catatan proses Firebase, tombol kirim, bagian reset password — semuanya juga belum tersambung.

Sudah diperbaiki sepenuhnya untuk keduanya.

## Audit menyeluruh ke seluruh aplikasi: ditemukan pola yang sama di beberapa tempat lain

Karena dua temuan di atas menunjukkan pola yang bisa saja berulang di tempat lain, dilakukan pemeriksaan sistematis ke setiap bagian aplikasi yang berpotensi punya masalah serupa. Hasilnya, beberapa bagian kecil lain juga ditemukan belum tersambung bahasa — pesan status di tombol akun sidebar ("Kelola akun"), dan (dalam proses perbaikan) modal untuk berbagi hasil rekap via WhatsApp serta modal export/import data.

**Temuan tak terduga saat proses ini**: tiga file yang disebut terakhir (modal berbagi WhatsApp, modal export versi lama, modal import) ternyata **sama sekali tidak pernah dipanggil dari mana pun** di aplikasi — sudah ditulis lengkap, tapi tidak ada satu pun tombol atau menu yang memicunya. Ditelusuri lebih jauh:

- **Export data** — masih berfungsi normal, hanya lewat jalur berbeda (menu Pengaturan → Export Data, yang sudah benar sejak awal). Modal versi lama ini kemungkinan sisa sebelum fitur export dipindah ke sana.
- **Import data** — tidak ditemukan jalur lain yang memanggilnya sama sekali. Kemungkinan fitur ini sudah tidak bisa diakses dari UI manapun.
- **Berbagi via WhatsApp** — sama, tidak ditemukan jalur lain. Kemungkinan juga sudah tidak bisa diakses dari UI manapun.

Ini di luar scope pertanyaan awal (soal teks, bukan soal fitur hilang), jadi belum ditindaklanjuti — perbaikan bahasa di ketiga file itu tetap diselesaikan (tidak merugikan meski saat ini tidak terpakai), tapi soal apakah Import dan Share memang sengaja dihilangkan atau tidak sengaja terlepas saat pembaruan sebelumnya, itu perlu jadi keputusan tersendiri. Kalau kedua fitur itu memang masih dibutuhkan, perlu dicari tahu di mana seharusnya tombol pemicunya dulu dipasang.

Ditemukan juga empat file lain dengan pola serupa (fungsinya sudah dipindah ke tempat lain secara langsung, filenya tersisa tidak terpakai): daftar member di menu Entry, tombol bayar cepat di menu Entry, kartu tunggakan, dan tab zona di header. Keempatnya tidak disentuh sama sekali karena memang tidak aktif — disebutkan di sini murni sebagai catatan housekeeping, bukan sesuatu yang perlu segera ditindaklanjuti.

## File yang berubah (v11.5.12)

| File | Perubahan |
|------|-----------|
| `components/features/settings/SettingsView.tsx` | 12 judul section + 6 badge status disambungkan ke sistem terjemahan |
| `components/features/settings/SettingsBiometricSection.tsx` | Seluruh isi (sebelumnya 100% hardcoded) disambungkan ke sistem terjemahan |
| `components/features/settings/SettingsEmailSection.tsx` | Seluruh isi (sebelumnya 100% hardcoded) disambungkan ke sistem terjemahan |
| `components/layout/Sidebar.UserSection.tsx` | Dua teks disambungkan ke sistem terjemahan |
| `components/modals/ShareModal.tsx` | Seluruh isi disambungkan ke sistem terjemahan; sekalian diperbaiki bug terpisah — dropdown bulan selalu pakai Bahasa Indonesia meski sudah ada variabel yang benar tersedia. **Catatan: file ini saat ini tidak terpanggil dari mana pun di aplikasi** |
| `components/modals/ExportModal.tsx` | Seluruh isi disambungkan ke sistem terjemahan. **Catatan: file ini saat ini tidak terpanggil dari mana pun; fitur export sesungguhnya berjalan lewat menu Pengaturan yang terpisah** |
| `components/modals/ImportModal.tsx` | Seluruh isi disambungkan ke sistem terjemahan. **Catatan: file ini saat ini tidak terpanggil dari mana pun di aplikasi** |
| `lib/locales/id.ts`, `en.ts` | Key baru untuk seluruh temuan di atas |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint` 0 error/warning di seluruh project · **191/191 unit test lulus** (tidak ada test baru — perubahan ini murni teks UI, sudah tercakup oleh pemeriksaan konsistensi terjemahan yang sudah ada).

---

> Tiga temuan dari pengujian menyeluruh: pencarian di menu Log yang kurang presisi (cari "uci" tapi muncul member yang tidak relevan sama sekali), teks Bahasa Indonesia sekilas muncul di menu Grafik saat memakai Bahasa Inggris, dan seluruh menu Akun di sidebar yang ternyata belum pernah diterjemahkan sama sekali sejak awal dibuat.

## Log: pencarian nama tidak presisi, hasil tidak relevan

Dikonfirmasi: cari "uci" di Log menampilkan WILDAN, VIO, VINA, SIFA — tidak satupun nama itu benar-benar mengandung kata "uci". Penyebabnya: mesin pencarian yang dipakai di Log dirancang untuk mencari huruf-huruf yang tersebar (tidak harus berdekatan) di dalam teks — cara ini bagus untuk mencari nama pendek (ketik "wldn" tetap ketemu "WILDAN"), tapi jadi longgar berlebihan untuk kalimat panjang seperti catatan aktivitas ("[PAY] Quick Pay Rekap KRS - WILDAN") — kata "Quick" yang muncul di **setiap** baris log kebetulan sudah mengandung huruf u, c, i secara berurutan, sehingga hampir semua baris log ikut muncul untuk pencarian pendek apapun, terlepas relevan atau tidak.

**Perbaikan:** pencarian di Log sekarang memakai pencocokan yang presisi — kata yang diketik harus benar-benar muncul utuh sebagai bagian dari kalimat, bukan sekadar huruf-hurufnya tersebar. Pencarian nama pendek di menu lain (Entry, Rekap, pencarian global) tidak diubah — cara lama memang tepat untuk kasus itu. Pesan "tidak ada hasil" saat pencarian tidak menemukan apapun juga diperbaiki agar ikut berganti bahasa sesuai pengaturan (sebelumnya selalu Bahasa Indonesia).

## Grafik: teks Bahasa Indonesia sekilas muncul saat memakai Bahasa Inggris

**Penyebab:** saat aplikasi pertama kali dimuat, bagian yang menyiapkan tampilan awal (di server, sebelum sepenuhnya berjalan di perangkat) belum bisa membaca pengaturan bahasa yang tersimpan di perangkat — jadi sesaat memakai bahasa default (Indonesia) sampai perangkat selesai mengambil alih dan membaca pengaturan yang sebenarnya. Ini sebenarnya berlaku untuk seluruh aplikasi secara merata, tapi baru benar-benar **terlihat** di Grafik karena proses menggambar grafik itu sendiri butuh waktu sedikit lebih lama dibanding menampilkan teks biasa — jeda itu jadi cukup lama untuk sempat terlihat mata sebelum bahasa yang benar mengambil alih.

**Perbaikan:** Grafik sekarang menunggu sampai benar-benar siap membaca pengaturan bahasa yang sesungguhnya sebelum menampilkan apapun yang mengandung teks — selama menunggu (sepersekian detik), yang tampil adalah kerangka kosong tanpa teks sama sekali, sehingga tidak ada apapun yang bisa "salah bahasa" untuk sempat terlihat.

**Temuan tambahan yang belum ditangani (perlu keputusan prioritas):** pola penyebab yang sama berlaku juga di 15 bagian lain aplikasi yang turut membaca pengaturan bahasa dengan cara serupa — RiwayatModal, ShareModal, FreeMemberModal, Log, Tunggakan, Operasional, Rekap (tampilan utama & modal), tiga bagian Pengaturan (Aplikasi, Tarif, tampilan utama), Entry, kartu member di Entry, Dashboard, dan Header. Belum tentu semuanya benar-benar terlihat bermasalah seperti Grafik — kemungkinan besar sebagian besar re-render-nya cukup cepat sehingga tidak sempat terlihat mata — tapi berpotensi sama secara teknis. Sengaja belum disentuh karena scope-nya jauh lebih besar dari laporan awal (spesifik Grafik) dan sebaiknya jadi keputusan terpisah: mana yang perlu diprioritaskan, atau apakah lebih baik ditangani sekaligus di satu pembaruan besar untuk konsistensi penuh.

## Akun (sidebar): belum pernah diterjemahkan sama sekali

Dikonfirmasi lewat tangkapan layar: judul "Akun", label "LOGIN SEBAGAI", badge "EMAIL"/"GOOGLE", tombol "Hubungkan Akun Google", pesan status terhubung, tombol "Ganti Akun" dan "Keluar" — semuanya tetap Bahasa Indonesia meski pengaturan aplikasi sudah Bahasa Inggris. Bukan sesuatu yang baru rusak — bagian ini memang belum pernah dihubungkan ke sistem terjemahan sejak awal dibuat, berbeda dari hampir semua bagian lain aplikasi yang sudah konsisten mendukung dua bahasa.

**Perbaikan:** seluruh teks di menu Akun sekarang mengikuti pengaturan bahasa aplikasi, konsisten dengan bagian lain.

## File yang berubah (v11.5.11)

| File | Perubahan |
|------|-----------|
| `lib/member.ts` | Fungsi baru `textMatch()` (pencocokan presisi) — pengganti pencarian di Log; `fuzzyMatch()` diberi komentar penjelasan kapan dipakai vs tidak, agar kesalahan yang sama tidak terulang di tempat lain |
| `lib/helpers.ts` | Ekspor `textMatch` |
| `components/features/log/LogView.tsx` | Pencarian beralih ke `textMatch`; pesan "tidak ada hasil" diterjemahkan (sebelumnya hardcoded Indonesia) |
| `hooks/useMounted.ts` *(baru)* | Hook deteksi "sudah siap di perangkat" — dasar dari perbaikan Grafik |
| `components/features/grafik/GrafikView.tsx` | Menunggu `useMounted()` sebelum menampilkan konten berteks; kerangka kosong (tanpa teks) selama menunggu; teks "belum ada data" yang sebelumnya hardcoded Indonesia diterjemahkan |
| `components/modals/AccountModal.tsx` | Seluruh teks (14 string) dihubungkan ke sistem terjemahan, sebelumnya sepenuhnya hardcoded Indonesia |
| `lib/locales/id.ts`, `en.ts` | Key baru: `log.noResultsDesc`, `grafik.noDataTitle`, `grafik.noDataDesc`, 13 key `account.*` |
| `lib/__tests__/helpers.test.ts` | 7 unit test baru untuk `textMatch`, termasuk reproduksi persis bug "uci" yang dilaporkan sebagai bukti perbaikan |
| `lib/constants.ts` | Versi → v11.5.11 |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint` 0 error/warning di seluruh project · **191/191 unit test lulus** (184 sebelumnya + 7 test baru).

---

> Satu temuan lagi dari pengujian v11.5.9: field NOMINAL dan tombol hapus di dalam kartu yang terbuka sudah benar ikut berubah saat dropdown BULAN diganti — tapi badge status (ikon centang/silang) dan warna garis di sisi kiri kartu tetap diam mengikuti toggle atas, tidak ikut bulan yang sedang dipilih di dalam kartu. Mekanisme yang benar sudah dijelaskan dengan jelas: kartu tertutup mengikuti toggle atas; begitu kartu dibuka, seluruh isinya — termasuk header/badge-nya sendiri — menyesuaikan ke bulan yang dipilih di dalam kartu itu; begitu ditutup lagi, otomatis kembali ke toggle atas untuk pembukaan berikutnya.

## Entry: badge status & warna garis kartu tidak ikut bulan yang dipilih saat kartu terbuka

Dikonfirmasi lewat 4 screenshot berurutan: toggle atas tetap di bulan Juli sepanjang pengujian, sementara dropdown BULAN di dalam kartu ABIL yang terbuka dipindah Jan→Mei→Mei→Mar. Nominal dan tombol hapus terlihat benar mengikuti setiap perpindahan itu — tapi badge silang merah di pojok kanan atas kartu tetap diam, padahal semestinya berubah (misal jadi centang hijau saat bulan yang dipilih ternyata sudah lunas).

**Penyebab:** badge status dan warna garis kiri kartu memang sejak awal dirancang membaca status untuk bulan toggle atas — masuk akal untuk kartu yang tertutup (ringkasan cepat "member ini lunas atau belum untuk bulan yang sedang dilihat"). Tapi begitu kartu dibuka, bagian ini tidak ikut menyesuaikan ke bulan yang sedang dipilih di dalam kartu, padahal field-field lain di kartu yang sama (nominal, tombol hapus) sudah menyesuaikan sejak perbaikan sebelumnya — jadi ada bagian kartu yang "ketinggalan" mengikuti, membuat tampilan terasa tidak sinkron dengan isinya sendiri.

**Perbaikan:** badge, warna garis kiri, dan angka ringkas di header kartu sekarang otomatis menyesuaikan sumbernya tergantung status kartu — mengikuti toggle atas saat kartu tertutup, dan mengikuti bulan yang sedang dipilih di dalam kartu begitu kartu dibuka. Ini persis mekanisme yang diminta: tertutup ikut acuan atas, terbuka menyesuaikan sendiri, ditutup lagi otomatis kembali ke acuan atas untuk pembukaan berikutnya (bagian "kembali ke acuan atas saat ditutup" ini sudah ditangani oleh perbaikan sebelumnya).

## File yang berubah (v11.5.10)

| File | Perubahan |
|------|-----------|
| `components/features/members/MemberCard.tsx` | Badge status, warna garis kiri kartu, dan nominal ringkas di header sekarang menyesuaikan sumbernya (toggle atas vs bulan yang dipilih di kartu) tergantung status buka/tutup kartu |
| `lib/payment.ts` | Fungsi baru `resolveDisplayStatus()` — logic penentuan sumber tampilan, diekstrak agar bisa diuji terpisah |
| `lib/helpers.ts` | Ekspor `resolveDisplayStatus` |
| `lib/__tests__/helpers.test.ts` | 7 unit test baru untuk `resolveDisplayStatus`, termasuk simulasi penuh siklus dari laporan (toggle diam, dropdown internal berpindah 3 bulan, lalu kartu ditutup) |
| `lib/constants.ts` | Versi → v11.5.10 |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint` 0 error/warning di seluruh project · **184/184 unit test lulus** (177 sebelumnya + 7 test baru).

---

> Dua hal dari pengujian v11.5.8: fix dropdown BULAN kemarin ternyata **tidak menyentuh akar masalah sesungguhnya** — root cause baru ditemukan dan diperbaiki di update ini. Untuk Rekap, laporannya "sudah membaik, kalau bisa dioptimalkan lagi" — sudah ditelusuri opsi lanjutan yang paling masuk akal, tapi hasilnya justru terbukti tidak valid secara spesifikasi untuk elemen tabel, jadi tidak ada perubahan baru di Rekap pada update ini (penjelasan lengkap di bawah, bukan sekadar dilewati).

## Entry: root cause sesungguhnya dari dropdown BULAN yang tidak ikut berubah

Fix v11.5.8 (`key` pada `<select>`) terbukti **tidak cukup** — dikonfirmasi lewat 6 screenshot berurutan, dropdown BULAN tetap diam di "Jul" meski toggle atas berpindah Agu→Jun→Jul→Mei→Jul→Jan. Setelah ditelusuri ulang dari awal, ditemukan dua masalah yang sebelumnya salah didiagnosis:

**Masalah 1 (akar sesungguhnya):** kartu member yang sekali dibuka akan **mengunci permanen** bulan/tahunnya di penyimpanan internal — bahkan setelah kartu **ditutup**. Efeknya: kartu ABIL yang pertama kali dibuka saat toggle di bulan Juli akan **selalu** kembali ke Juli setiap dibuka lagi, berapa kalipun toggle di atas diganti, sampai override manual dilakukan lewat dropdown itu sendiri. Mekanisme "sekali dibuka terkunci" ini sebenarnya sengaja dibuat sebelumnya (supaya kartu yang sedang diisi tidak tiba-tiba geser bulan kalau toggle diubah di tengah proses) — tapi ternyata berlaku terlalu luas: seharusnya hanya berlaku **selama kartu masih terbuka**, bukan selamanya.

**Perbaikan:** saat kartu ditutup, penguncian bulan/tahunnya otomatis dilepas — **kecuali** kalau di dalam sesi kartu itu user memang sengaja mengubah dropdown BULAN secara manual (untuk kasus "sesekali expand 1 kartu untuk cek/koreksi cepat" dengan bulan yang berbeda dari toggle, sesuai cara pakai yang disampaikan) — itu tetap dilindungi dan tidak ikut terhapus. Jadi: kartu yang hanya dibuka lewat navigasi biasa akan selalu mengikuti toggle terkini setiap dibuka ulang; kartu yang bulannya sengaja diubah manual tetap mengingat pilihan itu sampai user sendiri yang mengubahnya lagi.

**Masalah 2 (kontributor tambahan, kemungkinan besar yang paling terasa):** field **NOMINAL** — bagian paling sering diperhatikan — ternyata dari awal memang tidak didesain untuk ikut ter-refresh sama sekali saat bulan/tahun kartu berubah dari luar. Field ini sengaja dibuat begitu untuk alasan lain (supaya tidak mengganggu saat sedang mengetik angka), tapi efek sampingnya: field itu selalu menampilkan nilai dari bulan pertama kali kartu dibuka, tidak peduli toggle sudah berubah berapa kali. Field TGL BAYAR punya pola yang sama persis. Keduanya sekarang ikut ter-refresh dengan benar saat bulan/tahun kartu berubah, tanpa mengorbankan kenyamanan mengetik yang jadi alasan desain awalnya.

## Rekap: ditelusuri opsi optimasi lanjutan, hasilnya tidak diterapkan (dengan alasan)

Dua arah lanjutan dipertimbangkan setelah fix v11.5.8:

1. **Mengurangi animasi transisi warna per sel.** Sel tabel biasa punya transisi halus untuk efek hover dan highlight pembayaran baru. Secara teori mengurangi ini bisa meringankan beban render untuk ribuan sel sekaligus — tapi transisi ini perlu tetap ada di kondisi dasar sel agar animasinya terasa mulus di kedua arah (masuk maupun keluar highlight); memindahkannya akan membuat animasi terasa patah sebelah arah. Trade-off ini dianggap tidak sepadan untuk manfaat yang belum tentu terukur signifikan.

2. **Menunda render sel yang sedang di luar layar (opsi CSS modern yang lebih agresif dari yang sudah diterapkan).** Sempat terlihat menjanjikan, tapi setelah ditelusuri ke spesifikasi resminya, cara kerja opsi ini **secara eksplisit dikecualikan** oleh standar CSS untuk elemen sel tabel — artinya penerapannya kemungkinan besar tidak akan berfungsi sebagaimana mestinya, atau berperilaku tidak terduga. Opsi yang sudah diterapkan di v11.5.8 (yang sudah terasa membantu) tetap yang paling tepat untuk elemen sel tabel menurut spesifikasi yang sama.

**Kesimpulan jujur:** tidak ada langkah CSS tambahan yang bisa dipastikan aman dan berdampak nyata untuk dicoba saat ini tanpa risiko sia-sia atau efek samping. Kalau blank sesaat saat scroll masih terasa mengganggu meski sudah jauh berkurang, opsi yang tersisa adalah perubahan arsitektur lebih besar (render hanya baris yang benar-benar terlihat, bukan seluruhnya sekaligus) — ini di luar scope perbaikan kecil dan perlu didiskusikan terpisah kalau memang diperlukan.

## File yang berubah (v11.5.9)

| File | Perubahan |
|------|-----------|
| `components/features/members/MemberCard.tsx` | Penguncian bulan/tahun kartu dilepas saat kartu ditutup (kecuali ada override manual); field NOMINAL & TGL BAYAR diberi `key` agar ikut ter-refresh saat bulan/tahun kartu berubah dari luar |
| `store/slices/viewSlice.ts` | Fungsi baru `clearEntryCardFor(name)` — melepas penguncian satu member saja tanpa mempengaruhi member lain |
| `store/__tests__/viewSlice.test.ts` | 4 unit test baru untuk `clearEntryCardFor`, termasuk reproduksi persis siklus tutup-buka-ganti toggle-buka lagi yang dilaporkan |
| `lib/constants.ts` | Versi → v11.5.9 |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint` 0 error/warning di seluruh project · **177/177 unit test lulus** (173 sebelumnya + 4 test baru).

---

> Dua temuan kecil dari pengujian langsung setelah v11.5.7: dropdown BULAN di kartu Entry yang sedang terbuka tidak ikut ter-refresh visualnya saat toggle period diubah dari luar (meski nilai di baliknya sudah benar — dibuktikan lewat screenshot berurutan yang menunjukkan nominal ikut berubah tapi dropdown-nya diam), dan sisa "blank sesaat lalu cepat pulih" di baris data Rekap saat scroll sangat cepat — kali ini dilaporkan spesifik terbatas di baris body biasa, bukan lagi kolom sticky kiri (yang sudah tuntas di v11.5.7) dan bukan di header (yang memang sudah baik).

## Entry: dropdown BULAN di kartu tidak ter-refresh visualnya

Dikonfirmasi lewat 3 screenshot berurutan: toggle period atas berpindah Jun→Jul→Jan 2026, dan setiap kali nominal di kartu ikut berubah dengan benar (badge status, angka pembayaran) — tapi field dropdown **BULAN** di dalam kartu yang sama tetap menampilkan "Jun" di ketiganya. Karena nominal (teks murni) dan dropdown sama-sama membaca nilai `cardYear`/`cardMonth` yang identik di render yang sama, ini membuktikan nilainya sendiri sudah benar — murni soal lapisan visual `<select>` yang tidak ikut refresh.

**Root cause:** React 19 punya edge case yang sudah dilaporkan (termasuk bug report terbuka untuk Radix UI khusus React 19) di mana elemen `<select>` controlled yang `value`-nya berubah dari **sumber luar** — bukan dari interaksi langsung user dengan dropdown itu sendiri, di sini dipicu oleh toggle period di komponen lain — tidak selalu memicu repaint visual, meski `value` yang dikirim React ke DOM sudah benar.

**Fix:** dropdown tahun diberi `key={cardYear}`, dropdown bulan diberi `key={`${cardYear}-${cardMonth}`}` (digabung, supaya tetap ter-remount baik saat tahun maupun bulan yang berubah). Memberi `key` memaksa React membuat node `<select>` yang benar-benar baru saat nilainya berubah dari luar, alih-alih mengandalkan update-in-place yang ternyata tidak reliable untuk kasus ini di React 19.

## Rekap: sisa blank sesaat di baris data saat scroll sangat cepat

Berbeda dari bug v11.5.7 (kolom sticky kiri macet sampai ada scroll tambahan) — laporan kali ini spesifik: header kolom selalu baik, tapi **baris data di bawahnya** (nomor, nama, nominal per bulan) sempat blank sesaat lalu pulih cepat sendiri saat scroll sangat cepat.

**Root cause:** tabel Rekap merender **seluruh** member yang lolos filter sekaligus tanpa virtualisasi/windowing — untuk zona dengan >100 member × 12 kolom bulan, ini lebih dari 1.300 elemen sel dalam satu waktu. Header tidak terpengaruh karena sticky dan statis (tidak pernah perlu di-render ulang selama scroll, karena posisinya tidak pernah berubah relatif terhadap viewport) — sedangkan baris data benar-benar bergerak melewati viewport saat scroll, dan pada fling-scroll cepat, browser bisa tertinggal me-render ulang (rasterize) sel yang baru masuk area terlihat, menampilkan blank sesaat sampai catch up.

**Fix:** `contain: style` → `contain: content` pada sel tabel biasa (non-sticky) — memberi izin eksplisit ke browser untuk mengoptimalkan proses render sel yang sedang di luar area terlihat, mengurangi beban rasterisasi mendadak saat scroll cepat. Menurut spesifikasi resmi, jenis optimisasi ini hanya berlaku pada sel tabel itu sendiri (bukan baris) — jadi diterapkan tepat di elemen yang seharusnya. Kolom sticky kiri tidak tersentuh sama sekali karena punya pengaturan sendiri yang lebih spesifik dan selalu diprioritaskan.

**Catatan jujur:** ini mitigasi yang mengurangi frekuensi dan durasi kemunculannya, bukan penghapusan total — akar masalah paling dalam (jumlah baris yang sangat banyak dirender sekaligus) butuh perubahan arsitektur lebih besar (virtual scrolling: hanya me-render baris yang benar-benar terlihat) yang tidak dikerjakan di update ini karena scope-nya jauh lebih besar dan berisiko. Kalau setelah update ini masih terasa mengganggu, itu sinyal untuk mempertimbangkan perubahan tersebut secara terpisah.

## File yang berubah (v11.5.8)

| File | Perubahan |
|------|-----------|
| `components/features/members/MemberCard.tsx` | Dropdown BULAN (tahun & bulan) diberi `key` agar ter-refresh visual saat toggle period berubah dari luar |
| `styles/components.entry.css` | `.rtable td` (sel biasa, bukan sticky): `contain: style` → `contain: content` — mitigasi blank sesaat saat scroll cepat |
| `lib/constants.ts` | Versi → v11.5.8 |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint` 0 error/warning di seluruh project · **173/173 unit test lulus** (tidak ada penambahan test baru — kedua fix ini murni CSS/rendering behavior yang tidak bisa diverifikasi bermakna lewat unit test di lingkungan tanpa browser sungguhan; validasi utamanya adalah pengujian langsung oleh Hakiki di device).

---

> Empat laporan bug ditangani sekaligus: render Rekap yang blank/glitch acak saat scroll, toggle bulan di Entry yang tidak sinkron dengan kartu member, delay saat menyimpan nominal, dan (ditemukan saat investigasi delay, bukan dilaporkan) bug data-loss nyata pada mekanisme rollback yang dipakai di 9 file berbeda. Root cause Rekap khususnya penting: fix lama di v7.1 mendiagnosis arah yang salah (dianggap soal GPU compositor layer) — bug tetap ada setelahnya, hanya lebih jarang muncul. Root cause sesungguhnya baru ditemukan sesi ini.

## Rekap: Blank/glitch render acak saat scroll

**Kenapa fix v7.1 tidak menuntaskan masalah.** v7.1 menyimpulkan penyebabnya "terlalu banyak GPU compositor layer" dan menghapus semua `transform`/`will-change`/`-webkit-overflow-scrolling`, diganti `contain: style layout` + `isolation: isolate`. Itu mengurangi force-GPU-layer, tapi ternyata bukan akar masalah — bug tetap terjadi, hanya lebih jarang, persis seperti yang dilaporkan ("terjadi begitu sering dan random posisinya").

**Root cause sesungguhnya:** `.rekap-wrap { overflow-x: auto; overflow-y: visible; }`. Menurut spesifikasi CSS Overflow (computed value rule), begitu **satu** axis overflow diset ke nilai selain `visible` (di sini `overflow-x: auto`), axis lainnya yang `visible` **otomatis dikomputasi ulang oleh browser menjadi `auto` juga** — bukan tetap `visible` seperti yang ditulis. Jadi `.rekap-wrap` diam-diam menjadi scroll container untuk **kedua** axis, meski scrollbar vertikal tidak pernah terlihat (tinggi tabel selalu pas dengan kontennya, jadi terlihat baik-baik saja).

Akibatnya: kolom sticky kiri (`td.stk`, `position: sticky; left: 0`) berada di dalam nested scroll container (vertikal ganda: `#content` **dan** `.rekap-wrap`). Sinkronisasi horizontal antara header dan body tabel dilakukan manual lewat JavaScript, bukan native browser — sehingga saat scroll vertikal cepat di `#content`, Chromium kadang tidak mentrigger repaint compositor layer untuk kolom sticky itu, sampai ada event scroll lain (geser horizontal, atau scroll balik arah) yang memaksa recompute. Ini menjelaskan tepat apa yang dilaporkan: "kadang harus scroll keatas atau kebawah dulu agar tampilan bisa terender dengan benar", dan posisinya random karena tergantung baris mana yang sedang di-render ulang browser saat momen itu terjadi.

**Perbaikan:** `overflow-y: clip` (bukan `visible`). Beda dari `visible`, nilai `clip` tidak pernah mengalami override otomatis di atas — ia eksplisit tidak pernah membuat scrollport, sehingga `.rekap-wrap` benar-benar murni scroll container satu axis (horizontal saja), sesuai niat aslinya. Didukung penuh di Chrome for Android. Sebagai langkah kehati-hatian tambahan, `contain: style layout` di kolom sticky juga dikurangi jadi `contain: style` saja (mengurangi containment yang tidak perlu pada elemen `position: sticky`).

Saat investigasi bug ini juga ditemukan anti-pattern React kecil yang jadi kontributor tambahan: kolom yang baru saja dibayar sempat memakai `key` yang berubah-ubah pada elemen `<td>` untuk memicu ulang animasi "flash hijau" — ini memaksa React membongkar-pasang ulang seluruh sel (termasuk semua tombol/klik di dalamnya) setiap kali animasi itu terpicu. Sudah dipindah ke elemen overlay terpisah supaya animasi tetap jalan tanpa mengganggu sel aslinya.

## Rekap: teks kurang jelas (nomor urut, header kolom, label total) + posisi ikon gratis

Diperiksa dengan pengukuran kontras warna resmi (WCAG): kolom nomor urut (`#`) memakai warna dengan kontras hanya **1,55:1** terhadap latar belakang — jauh di bawah standar minimum keterbacaan (4,5:1). Header kolom bulan dan label "TOTAL" di baris bawah juga di bawah standar (2,45:1). Ketiganya dinaikkan ke warna dengan kontras 8–10:1 (lolos standar di ketiga tema — gelap, terang, emas), tanpa mengubah hierarki visual (nomor & header tetap terlihat lebih redup dibanding nama & angka utama, cuma tidak sampai nyaris tak terbaca).

Ikon "gratis" (hadiah) yang sebelumnya rata kiri sekarang eksplisit dibuat rata kanan, konsisten dengan posisi nominal pembayaran di kolom yang sama setiap bulannya.

## Entry: toggle bulan di atas tidak sinkron dengan bulan di kartu member

**Penyebab:** kartu member yang belum pernah dibuka sebelumnya selalu memakai bulan **kalender hari ini yang sesungguhnya** sebagai default — bukan bulan yang dipilih di toggle atas. Jadi toggle ke April, lalu buka kartu member baru, kartu itu menampilkan bulan sistem saat ini (dalam kasus yang dilaporkan: Juli), mengabaikan toggle April sepenuhnya. Ini sisa dari perbaikan lama yang punya niat baik (mencegah kartu yang sedang terbuka ikut bergeser mendadak kalau toggle diubah di tengah proses isi form) tapi salah pilih sumber nilai default-nya.

**Perbaikan:** default sekarang mengikuti toggle bulan Entry yang aktif. Mekanisme "sekali dibuka, terkunci ke bulan saat itu" tetap dipertahankan penuh — kartu yang sudah pernah dibuka tidak ikut bergeser kalau toggle diubah setelahnya (supaya tidak mengganggu yang sedang diisi), dan kalau ada kartu member lain yang bulannya sudah diubah manual lewat dropdown di dalam kartu itu sendiri, itu juga tidak tersentuh oleh perubahan ini.

## Data hilang diam-diam saat gagal simpan (bug tersembunyi, ditemukan saat investigasi delay)

Ini bug yang tidak dilaporkan tapi ditemukan saat menelusuri penyebab delay — dan berpotensi lebih serius dari semua bug lain di update ini karena bisa membuat **data pembayaran yang sudah berhasil tersimpan ikut terhapus tanpa peringatan**.

**Bagaimana bug ini bisa terjadi:** di 9 tempat berbeda di app ini, pola penyimpanan selalu: simpan perubahan ke tampilan dulu (supaya terasa instan), baru kirim ke server di belakang layar. Kalau pengiriman ke server gagal (misalnya koneksi terputus sebentar), tampilan dikembalikan ke kondisi "sebelum" — tapi caranya adalah mengganti **seluruh** data ke sebuah salinan lama, bukan cuma membatalkan bagian yang gagal saja. Kalau di rentang waktu itu (pengiriman yang gagal bisa memakan beberapa detik, dan tombol "Batalkan" pada notifikasi bertahan 4 detik) ada **pembayaran member lain** yang berhasil tersimpan, penggantian ke salinan lama itu ikut menghapus pembayaran member lain itu juga — padahal sudah berhasil tersimpan sendiri.

**Perbaikan:** mekanisme pembatalan sekarang selalu membaca kondisi data yang paling terkini dulu, baru membatalkan **secara spesifik** hanya bagian yang benar-benar gagal — pembayaran member lain yang kebetulan berhasil di rentang waktu yang sama tidak lagi ikut terhapus. Diterapkan konsisten di kesepuluh tempat yang tadinya rentan, dengan pengujian otomatis yang juga divalidasi langsung terhadap salinan data asli dari Firebase Hakiki (5.815 entri pembayaran) untuk memastikan tidak ada satupun entri yang tertukar atau hilang.

## Delay saat mengetik/menyimpan nominal

**Penyebab yang terukur, bukan cuma terasa lambat:** setiap kali menyimpan satu angka pembayaran, aplikasi mengirim **seluruh** data ke server — termasuk daftar semua member di kedua zona, info IP/tarif tiap member, riwayat aktivitas, dan sebagainya — padahal yang benar-benar berubah cuma satu angka. Diukur langsung dari salinan data Firebase milik Hakiki: ukuran pengiriman penuh mencapai **201 KB**, di mana riwayat pembayaran itu sendiri menyumbang **77% dari total** (5.815 entri, riwayat sejak 2023). Di koneksi yang sedang lambat (terlihat dari kecepatan upload di layar saat laporan ini dibuat), pengiriman sebesar itu untuk perubahan satu angka menjelaskan jeda yang dirasakan sebelum notifikasi hasil muncul.

**Perbaikan:** jalur penyimpanan untuk pembayaran murni (isi nominal di Entry, isi/hapus nominal di Rekap) sekarang hanya mengirim satu entri pembayaran yang berubah beserta catatan aktivitasnya — bukan seluruh data. Diukur pada salinan data Firebase yang sama: ukuran pengiriman turun dari 186 KB menjadi **25 KB**, penghematan 87%. Bagian app yang menyentuh data lebih kompleks (tambah/ubah/hapus member, pengaturan zona, dll) tidak diubah — itu memang perlu mengirim data lebih lengkap.

## File yang berubah (v11.5.7)

| File | Perubahan |
|------|-----------|
| `styles/components.entry.css` | `.rekap-wrap`: `overflow-y: visible` → `clip` (root cause blank-render); `td.stk`: `contain: style layout` → `contain: style`; kontras header kolom `--txt4` → `--txt2` |
| `components/features/rekap/RekapView.tsx` | Kontras nomor urut & label total → `--txt2`; ikon gratis rata kanan eksplisit; `key` `<td>` distabilkan, animasi flash dipindah ke overlay terpisah; rollback via `selectiveRollback` |
| `components/features/members/MemberCard.tsx` | `resolveEntryCardPeriod()` untuk fix sinkronisasi toggle↔kartu; `persistPaymentOnly()` (penyimpanan granular) untuk `saveEntryPay`/`clearPay`; rollback via `selectiveRollback`; fix closure pada toast "Batalkan" |
| `components/features/rekap/RekapModal.tsx` | `persistPaymentOnly()` untuk `manualPay`/`clearPay`; rollback via `selectiveRollback`; fix closure pada toast "Batalkan" |
| `components/features/entry/EntryView.tsx` | Rollback batch pay via `selectiveRollback` |
| `components/layout/Header.tsx` | Rollback toggle kunci via `selectiveRollback` |
| `components/features/members/MembersView.tsx` | Rollback tambah/edit/hapus/pulihkan member via `selectiveRollback` |
| `components/features/operasional/OperasionalView.tsx` | Rollback data operasional via `selectiveRollback` |
| `components/modals/FreeMemberModal.tsx` | Rollback status member gratis via `selectiveRollback` |
| `components/features/settings/SettingsIPSection.tsx` | Rollback perubahan IP via `selectiveRollback` |
| `components/features/settings/SettingsZoneSection.tsx` | Rollback pengaturan zona via `selectiveRollback` |
| `lib/rollback.ts` *(baru)* | `selectiveRollback()` — rollback per-entri yang aman terhadap perubahan bersamaan, dipakai di 10 file di atas |
| `lib/db.ts` | `persistPaymentGranular()` & `buildGranularPaymentPatch()` *(baru)* — penyimpanan pembayaran hemat-bandwidth |
| `lib/payment.ts` | `resolveEntryCardPeriod()` *(baru)* — logic murni sinkronisasi toggle↔kartu, diekstrak agar bisa diuji |
| `lib/helpers.ts` | Ekspor `resolveEntryCardPeriod` |
| `lib/__tests__/rollback.test.ts` *(baru)* | 9 unit test untuk `selectiveRollback`, termasuk skenario data bersamaan yang jadi motivasi utama fix |
| `lib/__tests__/db.test.ts` *(baru)* | 13 unit test untuk `buildGranularPaymentPatch`, termasuk pola nama member dari data produksi nyata |
| `lib/__tests__/helpers.test.ts` | 7 unit test baru untuk `resolveEntryCardPeriod` |
| `lib/constants.ts` | Versi → v11.5.7 |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint` 0 error/warning di seluruh project · **173/173 unit test lulus** (144 sebelumnya + 29 test baru). Rollback dan penyimpanan granular juga divalidasi terpisah terhadap salinan data Firebase asli Hakiki (bukan cuma data uji buatan) untuk memastikan hasilnya benar pada skala data sesungguhnya — file salinan data itu sendiri tidak disertakan dalam kode karena berisi data pribadi.

---

# WiFi Pay Next — Update v11.5.6

> **ROOT CAUSE SEBENARNYA — sudah dikonfirmasi langsung oleh Hakiki: edit "HAJI ZAINI" → "H-ZAINI" (pakai strip, bukan titik) BERHASIL tersimpan.** Bug "edit member selalu gagal" dari v11.5.3–v11.5.5 ternyata bukan soal race condition atau koneksi sama sekali — **Firebase Realtime Database menolak SELURUH operasi simpan jika ada satu saja nama field objek yang mengandung karakter `.` `#` `$` `[` `]` `/`**. Nama "H.ZAINI" mengandung titik, dipakai sebagai bagian nama field di `memberInfo`, sehingga Firebase menolak total. Root cause v11.5.3–v11.5.5 (toast tidak sinkron dengan status simpan, race condition double-tap, state tidak rollback saat gagal) **tetap valid dan tetap berguna** — tapi semuanya cuma menangani *akibat*, bukan penyebab aslinya. v11.5.6 menutup penyebab aslinya.

## v11.5.6 — Root Cause Fix: Validasi Karakter Terlarang Firebase di Nama Member

**Apa yang sebenarnya terjadi:** Firebase Realtime Database punya aturan ketat — nama field di dalam objek (disebut "key") **tidak boleh** mengandung karakter `.` `#` `$` `[` `]` `/`. Ini bukan soal isi/value field (jadi nomor IP `10.90.200.8` aman-aman saja sebagai *value*), tapi soal nama field-nya sendiri.

Di app ini, nama member dipakai langsung sebagai bagian nama field saat menyimpan info tambahan (ID, IP, tarif, catatan), status free member, dan riwayat member yang dihapus — formatnya `ZONA__NAMA` (mis. `"KRS__HAJI ZAINI"`). Ketika Hakiki mengganti nama "HAJI ZAINI" jadi "H.ZAINI", sistem mencoba membuat field bernama `"KRS__H.ZAINI"` — **field dengan titik di dalamnya**. Firebase RTDB menolak ini, dan karena cara app menyimpan data (kirim semua data sekaligus dalam satu operasi, bukan per-bagian), **penolakan pada satu field ini membuat SELURUH proses penyimpanan gagal** — bukan cuma field itu saja yang gagal, tapi semuanya, termasuk data lain yang sebenarnya valid.

Ini menjelaskan dengan tepat semua yang dilaporkan Hakiki: member baru "A" → "ASU" berhasil (nama "ASU" tidak ada karakter bermasalah), pembayaran di Entry & Rekap semua berhasil (nama-nama member yang dibayar tidak ada yang mengandung titik), tapi "HAJI ZAINI" → "H.ZAINI" gagal terus — dan setelah gagal, percobaan ulang malah memunculkan "Member tidak ditemukan" (ini bagian dari bug terpisah yang sudah diperbaiki di v11.5.5: tampilan sudah terlanjur berubah duluan sebelum tahu hasil sebenarnya).

**Perbaikan:** menambahkan validasi nama member di form Tambah Member dan Edit Member — kalau nama mengandung karakter `.` `#` `$` `[` `]` `/`, sistem langsung menolak dengan pesan jelas ("Nama tidak boleh mengandung karakter . # $ [ ] /") **sebelum** sempat dicoba disimpan ke server. Ini mencegah masalah dari sumbernya, bukan menambal satu-satu di puluhan tempat berbeda di app yang membentuk nama field serupa (ditemukan ada di hampir setiap menu — Entry, Rekap, Member, Tunggakan, Settings).

**Workaround untuk nama yang sudah terlanjur ingin dipakai:** ganti karakter bermasalah dengan yang aman — titik (`.`) bisa diganti tanda hubung (`-`) atau spasi. Contoh: "H.ZAINI" → "H-ZAINI" (sudah dikonfirmasi berhasil) atau "H ZAINI".

**Audit data:** seluruh 162 nama member yang sudah tersimpan di database Hakiki (104 KRS + 58 SLK) sudah diperiksa — **tidak ada satu pun** yang mengandung karakter bermasalah ini, jadi tidak perlu migrasi atau perbaikan data apa pun. Masalah ini murni soal mencegah kejadian serupa terulang di masa depan.

**File yang berubah (v11.5.6):**

| File | Perubahan |
|------|-----------|
| `lib/firebase-key.ts` | Fungsi baru `hasInvalidFirebaseKeyChars()` — validator karakter terlarang Firebase |
| `components/features/members/MembersView.tsx` | Validasi dipanggil di `addMember()` dan `saveEdit()` sebelum proses simpan |
| `lib/locales/id.ts`, `en.ts` | Key baru: `members.nameInvalidChar` |
| `lib/__tests__/helpers.test.ts` | 9 unit test baru untuk `hasInvalidFirebaseKeyChars()` — regression test permanen untuk bug ini |
| `lib/constants.ts` | Versi → v11.5.6 |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint` 0 error/warning · **144/144 unit test lulus** (135 sebelumnya + 9 test baru khusus untuk bug ini, memastikan tidak regresi di masa depan).

---

# WiFi Pay Next — Update v11.5.5

> **Bug paling krusial dari rangkaian fix v11.5.3/v11.5.4.** Laporan: "tiap edit member selalu gagal tersimpan, dan saat klik ulang member tidak ditemukan." Ini BUKAN race condition double-tap (sudah ditutup di v11.5.4) — ini bug desain yang lebih dasar: begitu simpan ke Firebase gagal SEKALI (apa pun sebabnya), retry berikutnya rusak SECARA OTOMATIS, tanpa perlu tap ganda sama sekali. Sudah diperbaiki di seluruh app (10 file), plus ditambahkan logging error asli supaya penyebab kegagalan Firebase yang sesungguhnya bisa diperiksa lewat console browser.

## v11.5.5 — Fix Krusial: State Lokal Tidak Pernah Rollback Saat Simpan Gagal

**Root cause sebenarnya (lebih dalam dari v11.5.3/v11.5.4):** Semua fungsi `persist()` di seluruh app punya urutan: (1) `setAppData(newData)` — state lokal diubah duluan, **synchronous**, **tanpa syarat**; (2) baru `await` kirim ke Firebase. Sebelum perbaikan ini, kalau langkah (2) gagal, state lokal dari langkah (1) **tidak pernah dikembalikan**. Untuk edit nama:

1. Edit "HAJI ZAINI" → "H.ZAINI", tekan Simpan **satu kali saja** (tidak perlu double-tap).
2. State lokal langsung berubah: array member sekarang berisi "H.ZAINI", "HAJI ZAINI" lenyap dari situ.
3. Kirim ke Firebase **gagal** (sebab aslinya tidak pernah terlihat — lihat poin "Logging" di bawah).
4. Toast "Gagal tersimpan ke server" muncul, modal tetap terbuka (sesuai fix v11.5.3) supaya bisa dicoba lagi.
5. Tekan "Simpan" lagi (retry, tanpa mengubah apa pun) → kode mencari "HAJI ZAINI" di array member... tapi array itu **sudah** berisi "H.ZAINI" sejak langkah 2. "HAJI ZAINI" tidak ada lagi di sana.
6. → **"Member tidak ditemukan."**

Jadi begitu satu kali gagal, **setiap retry berikutnya otomatis ikut gagal** dengan pesan yang berbeda dan membingungkan — bukan karena menu Member rusak, tapi karena state lokal sudah "kebablasan" berubah sebelum tahu hasil sebenarnya, dan tidak pernah dikembalikan.

**Perbaikan struktural:** setiap `persist()`/handler simpan di **10 file** sekarang menyimpan *snapshot* state sebelum optimistic update. Jika Firebase gagal, state dikembalikan (rollback) ke snapshot itu — sehingga percobaan simpan berikutnya selalu bertumpu pada data yang benar-benar cocok dengan apa yang ada di server, bukan pada hasil percobaan gagal sebelumnya.

**Perbaikan diagnostik (sama pentingnya):** seluruh blok `catch {}` di app ini sebelumnya membuang pesan error Firebase yang sebenarnya — jadi "Gagal simpan" selalu generik, tidak pernah kelihatan apakah itu `PERMISSION_DENIED`, sesi auth kadaluwarsa, offline, atau data tidak valid. Sekarang setiap kegagalan dicatat lewat `logger.error()` (sudah ada di project, mencatat ke console di dev **maupun produksi**) — jadi penyebab pasti kegagalan yang berulang bisa diperiksa langsung lewat DevTools → Console di browser/WebView, tanpa perlu menebak.

> **Catatan penting untuk Hakiki:** rollback ini memperbaiki *konsekuensi* dari kegagalan (retry yang rusak), tapi **tidak otomatis memperbaiki kenapa Firebase-nya gagal di awal**. Kalau setelah update ini simpan tetap gagal terus-menerus (bukan cuma sesekali karena koneksi), tolong buka Console di browser/WebView saat kejadian — sekarang akan ada baris log `[WiFi Pay] ❌ Gagal simpan ke Firebase — action: ...` lengkap dengan error code aslinya (mis. `PERMISSION_DENIED`, `auth/...`, dll). Itu kunci untuk diagnosis langkah selanjutnya — kemungkinan terkait rules Firebase, status login/token, atau koneksi yang memang konsisten buruk di sisi device.

**File yang berubah (v11.5.5):**

| File | Perubahan |
|------|-----------|
| `components/features/members/MembersView.tsx` | `persist()`: rollback ke snapshot + `logger.error()` saat gagal |
| `components/features/members/MemberCard.tsx` | `persist()` & `doQuickPay()`: rollback + logging (snapshot diambil sebelum optimistic update, dioper eksplisit untuk `doQuickPay`) |
| `components/features/rekap/RekapView.tsx` | `persist()`: rollback + logging |
| `components/features/rekap/RekapModal.tsx` | `persist()` menerima `prevData` sebagai parameter eksplisit (bukan baca closure `appData`, supaya tidak salah snapshot untuk `quickPay()` yang fire-and-forget) + logging |
| `components/features/entry/EntryView.tsx` | `executeBatch()`: rollback + logging |
| `components/modals/FreeMemberModal.tsx` | `persist()`: rollback + logging |
| `components/features/operasional/OperasionalView.tsx` | `persist()`: rollback + logging |
| `components/features/settings/SettingsIPSection.tsx` | `persist()`: rollback + logging |
| `components/features/settings/SettingsZoneSection.tsx` | `persistData()`: rollback + logging |
| `components/layout/Header.tsx` | `toggleGlobalLock()`: rollback (state lock + appData) + logging |
| `lib/constants.ts` | Versi → v11.5.5 |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint` 0 error/warning · **135/135 unit test lulus** (tidak ada regresi; tidak ada test baru — perubahan murni pada penanganan kegagalan async yang sudah ada).

---

# WiFi Pay Next — Update v11.5.4

> Patch lanjutan dari v11.5.3 — menutup race condition lain yang ditemukan saat menguji fix sebelumnya: edit nama member bisa gagal dengan pesan "Member tidak ditemukan" jika tombol "Simpan" tertekan dua kali (double-tap, atau tap kedua karena koneksi lambat) sebelum proses simpan pertama selesai. **Menu Member tetap berfungsi normal untuk edit/tambah/hapus** — bug ini spesifik untuk kasus tap berulang di tengah proses simpan, bukan kegagalan total fitur.

## v11.5.4 — Fix: Race Condition "Member Tidak Ditemukan" Akibat Double-Tap

**Root cause:** Tombol "Simpan" di modal Edit Member (dan tombol "+ Tambah" di form Add Member) tidak punya proteksi sama sekali terhadap penekanan ganda. Urutan kejadian:

1. Tap "Simpan" → `saveEdit()` jalan, menemukan member di list, lalu memanggil `persist()`.
2. Baris pertama di dalam `persist()` adalah `setAppData(newData)` — ini synchronous, jadi state lokal **langsung** berubah (mis. "HAJI ZAINI" → "H.ZAINI" di list member), SEBELUM proses kirim ke Firebase (yang memakan waktu, terutama saat koneksi lambat) selesai.
3. Jika dalam rentang waktu menunggu itu tombol "Simpan" tertekan lagi, `saveEdit()` berjalan untuk **kedua kalinya** dengan data form yang sama (nama asal masih "HAJI ZAINI").
4. Tapi list member yang dipakai untuk pencarian sekarang sudah berisi "H.ZAINI" (hasil langkah 2) — "HAJI ZAINI" sudah tidak ada lagi di sana.
5. Pencarian `list.indexOf("HAJI ZAINI")` gagal → `idx === -1` → toast **"Member tidak ditemukan"**, walau proses pertamanya sendiri valid dan (jika koneksi normal) akan tetap berhasil tersimpan.

**Perbaikan:** menambahkan double-submit guard (`isSavingRef`) di `MembersView.tsx` — pola yang sama dengan yang sudah dipakai di `MemberCard.tsx` (Entry). Selagi satu proses simpan masih berjalan, semua percobaan simpan lain (edit, tambah, hapus, restore, purge) langsung diabaikan tanpa efek samping apa pun — tidak ada toast aneh, tidak ada race. Tombol "Simpan" dan "+ Tambah" juga sekarang menunjukkan status nonaktif + spinner kecil selama proses berjalan, supaya pengguna tahu prosesnya masih berjalan dan tidak perlu (atau tidak bisa) menekan lagi.

**File yang berubah (v11.5.4):**

| File | Perubahan |
|------|-----------|
| `components/features/members/MembersView.tsx` | `isSavingRef`/`isSaving` guard di `persist()` + early-return di `addMember`/`saveEdit`/`deleteMember`/`restoreMember`/`permanentDelete`; tombol "Simpan" & "+ Tambah" dapat status disabled+spinner saat menyimpan |
| `lib/constants.ts` | Versi → v11.5.4 |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint` 0 error/warning · **135/135 unit test lulus** (tidak ada regresi).

---

# WiFi Pay Next — Update v11.5.3

> Patch fix konsistensi toast sukses/gagal vs status sync — bug yang dilaporkan saat edit nama member ("H.ZAINI berhasil diupdate" tapi pill header menunjukkan "Gagal simpan", dan nama balik ke semula setelah app ditutup-buka kembali). Root cause sama ditemukan di 9 file lain saat audit menyeluruh ke seluruh menu Entry, Rekap, dan Member — semua sudah diperbaiki dengan pola yang konsisten.

## v11.5.3 — Fix: Toast Sukses Tampil Walau Simpan ke Server Gagal

**Root cause:** Hampir semua fungsi `persist()`/handler simpan di app ini punya pola sama:
1. Update state lokal (`setAppData`) — UI langsung berubah, *optimistic update*.
2. `await` panggilan Firebase (`saveDB`/`persistPayment`) di dalam `try/catch`.
3. Di blok `catch`, hanya `setSyncStatus('err')` dipanggil (mengubah pill di header jadi "Gagal simpan").
4. **Tapi** baris `showToast('...berhasil...')` setelah `await persist(...)` dieksekusi **tanpa syarat** — fungsi `persist()` tidak mengembalikan nilai apa pun, sehingga caller tidak tahu (dan tidak peduli) apakah save-nya sukses atau gagal.

Akibatnya: saat Firebase gagal (offline, koneksi lambat, dll), pengguna melihat toast hijau "berhasil" **bersamaan** dengan pill merah "Gagal simpan" di pojok kiri atas header — dua sinyal yang saling bertentangan dalam satu aksi. Karena perubahan hanya tersimpan optimis di state lokal (bukan di Firebase), begitu app ditutup dan dibuka kembali (data di-fetch ulang dari server), perubahan itu hilang dan kembali ke nilai lama — persis seperti dilaporkan: nama "HAJI ZAINI" balik lagi setelah sempat tampil "H.ZAINI".

**Perbaikan:** setiap fungsi `persist()`/handler simpan sekarang **mengembalikan boolean** hasil sebenarnya, dan setiap pemanggilnya **mengecek hasil itu** sebelum menampilkan toast — toast sukses hanya muncul jika benar-benar tersimpan ke server, toast gagal (`t('common.saveFailed')`, key locale baru: "Gagal tersimpan ke server, periksa koneksi") muncul jika gagal. Untuk aksi yang menutup modal setelah simpan (Edit Member, Free Member, dsb), modal **tidak ditutup** jika gagal, supaya pengguna bisa langsung coba lagi tanpa kehilangan input yang sudah diketik.

| # | Lokasi | Fungsi yang diperbaiki |
|---|--------|------------------------|
| 1 | **Members** — `MembersView.tsx` | `addMember`, `saveEdit` (bug yang dilaporkan), `deleteMember`, `restoreMember`, `permanentDelete` |
| 2 | **Members** — `MemberCard.tsx` | `doQuickPay` (toast error tambahan jika background save gagal), `saveDate` (sebelumnya tidak ada toast sama sekali, sukses maupun gagal) |
| 3 | **Rekap** — `RekapView.tsx` | `handleBatchPay` |
| 4 | **Rekap** — `RekapModal.tsx` | `quickPay`, `manualPay`, `clearPay` |
| 5 | **Entry** — `EntryView.tsx` | `executeBatch` |
| 6 | **Modal Free Member** — `FreeMemberModal.tsx` | `handleSave`, `handleRemove` |
| 7 | **Operasional** — `OperasionalView.tsx` | `addItem`, `updateItem`, `deleteItem` |
| 8 | **Settings — Konversi IP** — `SettingsIPSection.tsx` | `doConvert` |
| 9 | **Settings — Zona** — `SettingsZoneSection.tsx` | `deleteCustomZona` |
| 10 | **Header** — `Header.tsx` | `toggleGlobalLock` (kunci/buka entry) |

**Dengan sengaja TIDAK diubah:** `ImportModal.tsx` dan `hooks/useAppData.ts` — keduanya sudah benar sejak awal (toast error spesifik di blok `catch`, terpisah dari toast sukses lokal), jadi tidak ada perubahan di sana. `SettingsZoneSection.tsx` (`saveEditZona`, `toggleHideZona`, `addZona`) juga tidak disentuh — fungsi-fungsi itu hanya menulis ke `localStorage` via `updateSettings()` (sinkron, tidak terhubung Firebase), jadi tidak punya kelas bug yang sama.

**File yang berubah (v11.5.3):**

| File | Perubahan |
|------|-----------|
| `components/features/members/MembersView.tsx` | `persist()` return `Promise<boolean>`; 5 caller dikondisikan ke hasilnya |
| `components/features/members/MemberCard.tsx` | `doQuickPay` & `saveDate` dapat toast error eksplisit saat gagal |
| `components/features/rekap/RekapView.tsx` | `persist()` return `Promise<boolean>`; `handleBatchPay` dikondisikan |
| `components/features/rekap/RekapModal.tsx` | `persist()` return `Promise<boolean>`; `quickPay`/`manualPay`/`clearPay` dikondisikan |
| `components/features/entry/EntryView.tsx` | `executeBatch` dikondisikan ke hasil save |
| `components/modals/FreeMemberModal.tsx` | `persist()` return `Promise<boolean>`; modal tidak tertutup jika gagal |
| `components/features/operasional/OperasionalView.tsx` | `persist()` return `Promise<boolean>`; toast error utk `addItem`/`updateItem`/`deleteItem` |
| `components/features/settings/SettingsIPSection.tsx` | `persist()` return `Promise<boolean>`; `doConvert` dikondisikan |
| `components/features/settings/SettingsZoneSection.tsx` | `persistData()` return `Promise<boolean>`; `deleteCustomZona` dikondisikan |
| `components/layout/Header.tsx` | `toggleGlobalLock` dikondisikan ke hasil save |
| `lib/locales/id.ts`, `en.ts` | Key baru: `common.saveFailed` |
| `lib/constants.ts` | Versi → v11.5.3 |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint` 0 error/warning · **135/135 unit test lulus** (tidak ada test baru ditambahkan — perubahan murni alur kontrol pada kode yang sudah ada, bukan logic baru; semua test eksisting termasuk integritas i18n tetap lulus setelah penambahan key locale).

---

# WiFi Pay Next — Update v11.5.2

> Gabungan: 2 perbaikan terisolasi untuk Rekap (rendering saat scroll) + 3 fitur baru. Tidak urgent — v11.5.1 tetap aman dan nyaman dipakai jika versi ini belum mau dipasang.

## v11.5.2 — Perbaikan Rekap (low-risk, bukan garansi 100%)

**Penting:** kedua perbaikan ini secara teknis benar dan diverifikasi (tidak ada error/regresi), tapi karena tidak bisa diuji secara visual langsung pada device sungguhan, tidak ada garansi ini akan menghilangkan SELURUH simptom yang dilaporkan (nama hilang saat scroll, scroll kurang smooth, konten tembus kolom judul). Keduanya kecil, terisolasi, dan mudah di-rollback (cukup pakai v11.5.1 lagi) jika tidak membantu.

| # | Perbaikan | Detail teknis |
|---|-----------|---------------|
| 1 | Background solid sel nilai pembayaran | `.cv`/`.cz` sebelumnya transparan (`rgba(...,0.10)`), `.cn` tanpa background sama sekali. Background transparan pada tabel dengan kolom sticky adalah penyebab dikenal untuk artefak render saat scroll cepat (lihat histori proyek). Diganti `color-mix()` solid — fitur CSS standar, pola yang sudah dipakai aman di tempat lain di app ini. |
| 2 | Scroll sync header tanpa delay | Header tabel Rekap sebelumnya mengikuti scroll body lewat `requestAnimationFrame`, yang menambah 1 frame delay tanpa manfaat performa (event scroll browser sudah dibatasi ke refresh rate). Diganti assignment langsung — header sinkron presisi dengan body, tanpa lag yang terlihat saat scroll horizontal cepat. |

**Dengan sengaja TIDAK dilakukan:** GPU layer promotion (`transform: translateZ`/`will-change`) — histori proyek mencatat eksplisit bahwa pendekatan ini pernah jadi PENYEBAB bug lain (blank hitam saat scroll), bukan solusi (lihat juga bagian root cause blank/glitch render di update v11.5.7 di atas). Pendekatan itu dihindari sepenuhnya di update ini.

## v11.5.2 — Fitur Baru

| # | Fitur | Detail |
|---|-------|--------|
| 1 | Catatan per member | Textarea bebas di halaman Members (area Edit) — ditimpa setiap diedit ulang. Indikator ikon kecil di list member jika ada catatan (isi catatan hanya terlihat saat Edit dibuka). |
| 2 | Insight kontekstual Dashboard | Card baru di Dashboard: jumlah tunggakan & rasio lunas, bulan ini dibandingkan bulan lalu, dengan badge naik/turun. Polaritas warna disesuaikan — untuk tunggakan, TURUN adalah hijau (baik), berbeda dari income di mana NAIK adalah hijau. |
| 3 | Micro-interaction "tandai lunas" diperkuat | **Entry/MemberCard**: kartu kini glow hijau lembut (bernapas) + badge checkmark kecil muncul di pojok kartu saat bayar berhasil — diperkuat dari sebelumnya yang hanya toast+haptic. **Rekap**: flash minimal pada sel yang baru dibayar (animasi yang sudah dirancang sebelumnya di CSS, sekarang baru benar-benar disambungkan) — sengaja dibuat lebih halus dari Entry karena dipakai untuk klik cepat berturut-turut di grid padat. |

**File yang berubah (v11.5.2):**

| File | Perubahan |
|------|-----------|
| `styles/components.entry.css` | `.cv`/`.cz`/`.cn` solid background; class `.payment-success`/`.mc-success-check` (MemberCard glow+checkmark) |
| `styles/animations.css` | Keyframes baru: `paymentGlow` (pulse bernapas), `checkPop` (checkmark muncul) |
| `components/features/rekap/RekapView.tsx` | Scroll sync tanpa rAF; state `flashCell` untuk trigger flash minimal pada sel yang baru dibayar |
| `components/features/rekap/RekapModal.tsx` | `onClose` menerima info sel yang dibayar (opsional) untuk trigger flash di parent — hanya untuk bayar sukses, bukan untuk hapus/tutup biasa |
| `components/features/members/MemberCard.tsx` | Glow animasi + badge checkmark saat `showSuccess`, dengan `successKey` counter untuk memastikan animasi selalu replay meski diklik cepat berturut-turut |
| `components/features/members/MembersView.tsx` | Field catatan di modal Edit; indikator ikon catatan di list member |
| `components/features/dashboard/DashboardView.tsx` | Card insight baru; `PctBadge` diperluas dengan opsi `invertColor` (untuk metrik di mana naik = buruk) |
| `types/index.ts` | `MemberInfo.notes?: string` |
| `lib/payment.ts` | **Baru:** `getPrevMonth()`, `calcPctDelta()` — pure function, diekstrak dari logic Dashboard agar testable |
| `lib/helpers.ts` | Re-export `getPrevMonth`, `calcPctDelta` |
| `lib/locales/id.ts`, `en.ts` | Key baru: `members.notes*`, `members.hasNotesHint`, `dashboard.insight*` |
| `lib/__tests__/helpers.test.ts` | +9 test: `getPrevMonth`, `calcPctDelta` |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint` 0 error/warning · **135/135 unit test lulus** (126 dari v11.5.1 + 9 baru) · diverifikasi dari diff lengkap terhadap v11.5.1 yang sebenarnya dikirim (bukan kode eksperimen).

---

# WiFi Pay Next — Update v11.5.1

> Patch cepat dari v11.5, berdasarkan temuan setelah deploy. 3 laporan dari pengguna + 2 bug laten (pre-existing) yang ditemukan saat audit menyeluruh.

## v11.5.1 — Ringkasan Perbaikan

| # | Area | Perbaikan |
|---|------|-----------|
| 1 | Pengaturan — Badge | "Tema Tampilan" dan "Bahasa" sekarang juga bertanda hijau (`var(--c-lunas)`) seperti badge status lain, sesuai permintaan eksplisit agar semua badge "aktif" konsisten hijau. |
| 2 | Members — Kunci/Buka | **Bug nyata ditemukan:** warna tombol "KUNCI MEMBER"/"BUKA MEMBER" terbalik — sebelumnya status TERKUNCI tampil hijau dan TERBUKA tampil merah (kebalikan dari konvensi Header yang sudah benar: terkunci=merah, terbuka=hijau). Sudah diperbaiki agar konsisten. |
| 3 | Pengaturan — Konversi IP | **Bug nyata ditemukan:** label seperti "SETTINGS.IP.ZONELABEL" tampil mentah (raw key, dengan titik literal) di UI. Akar masalah: pola `t('key') \|\| 'fallback'` yang dipakai mengasumsikan `t()` mengembalikan nilai falsy untuk key yang belum terdaftar — padahal `t()` selalu mengembalikan key itu sendiri (truthy), sehingga fallback tidak pernah tercapai. Semua key `settings.ip.*` kini didaftarkan resmi di `lib/locales/id.ts` dan `en.ts`. |

**Bonus — ditemukan saat audit menyeluruh (bug lama, sudah ada sebelum v11.5):**
- Key terjemahan PIN (`settings.pin.new`, `.confirm`, `.current`, `.activate`, `.change`, `.deactivate`, `.invalid`, `.mismatch`, `.wrongCurrent`) tidak pernah terdaftar di locale — layar setup/ganti PIN menampilkan raw key.
- `common.searchMember`, `freemodal.existing`, `settings.zones.placeholder` juga hilang dari locale.
- Satu pola `t('key') || 'fallback'` lain ditemukan di `TunggakanView.tsx` (hint tarif default) — diganti dengan key locale yang benar (`tunggakan.tarifDefaultHint`), karena key lama yang dipakai (`membercard.setTarifHint`) berisi HTML inline yang tidak cocok untuk konteks teks biasa.

**Pencegahan regresi — test baru:**
- `lib/__tests__/i18n-and-ui-consistency.test.ts` (11 test baru): men-scan **seluruh** source code untuk memvalidasi setiap pemanggilan `t('key.literal')` benar-benar terdaftar di kedua file locale (id.ts & en.ts), mendeteksi key yang hanya ada di satu bahasa, mendeteksi pola `t('key') || 'fallback'` yang berbahaya, dan memvalidasi konvensi warna kunci/buka konsisten antara Header dan Members.

**File yang berubah (v11.5.1):**

| File | Perubahan |
|------|-----------|
| `components/features/settings/SettingsView.tsx` | Tambah `badgeColor="var(--c-lunas)"` ke badge Tema Tampilan & Bahasa |
| `components/features/members/MembersView.tsx` | Fix warna terbalik tombol kunci/buka member |
| `components/features/settings/SettingsIPSection.tsx` | Hapus pola fallback `\|\| 'teks'` yang tidak berfungsi; pakai key locale resmi |
| `components/features/tunggakan/TunggakanView.tsx` | Pakai key locale baru `tunggakan.tarifDefaultHint` (bukan `membercard.setTarifHint` yang salah konteks) |
| `lib/locales/id.ts`, `en.ts` | Tambah 14 key `settings.ip.*`, 9 key `settings.pin.*`, + `common.searchMember`, `freemodal.existing`, `settings.zones.placeholder`, `tunggakan.tarifDefaultHint` |
| `lib/__tests__/i18n-and-ui-consistency.test.ts` | **Baru** — 11 test: cakupan key i18n menyeluruh + konvensi warna lock/unlock + badge hijau |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint` 0 error/warning · **126/126 unit test lulus** (115 dari v11.5 + 11 baru).

---

# WiFi Pay Next — Update v11.5

> Patch perbaikan v11.4 → v11.5. Fokus pada 10 temuan: WA Blast tarif per-member, lebar kolom rekap, navigasi dashboard (klik tunggakan), konsistensi versi tampilan, bug autocollapse akun, performa scroll rekap, konsistensi icon & search log, migrasi konversi IP ke Settings, dan audit konsistensi badge status.

---

## v11.5 — Ringkasan Perbaikan

| # | Area | Perbaikan |
|---|------|-----------|
| 1 | WA Blast | Total tagihan kini memakai **tarif individual member** (`memberInfo.tarif`), bukan selalu tarif default global. Member dengan tarif 50rb vs 100rb sekarang dihitung benar. |
| 2 | Rekap | Kolom NAMA dipersempit (120px → 86px) — lebih proporsional, tidak memakan ruang berlebih. |
| 3, 4 | Dashboard | Klik member di "Top Tunggakan" sekarang **langsung membuka Entry pada bulan tunggakan tertua** dengan kartu member auto-expand. Sebelumnya baris ini tidak punya `onClick` sama sekali (tombol tidak berfungsi). Juga memperbaiki dua tombol "BUKA" (Header vs Members) yang membingungkan karena label identik — Members kini berlabel "BUKA MEMBER" / "KUNCI MEMBER". |
| 5 | Versi & Nama App | `APP_NAME`/`APP_VERSION` kini terpusat di `lib/constants.ts` (single source of truth). Memperbaiki PDF export yang sebelumnya tampil "v11.4" tanpa suffix "Next" (tidak konsisten dengan tempat lain), dan menghapus duplikasi versi di footer Sidebar. |
| 6 | Akun (Sidebar) | Modal akun sekarang terbuka langsung tanpa menutup sidebar dahulu — sebelumnya sidebar auto-collapse sebelum modal muncul, sehingga harus dibuka ulang untuk melihat opsi ganti akun/keluar. |
| 7 | Rekap (Performa) | Throttle `requestAnimationFrame` pada scroll handler halaman (`AppShell`) — mengurangi overhead render berlebih saat scroll cepat di tabel besar (100+ baris), mengatasi jank/delay yang dirasakan. |
| 8 | Log | Tombol filter "Bayar" sekarang punya icon (sebelumnya hanya "Semua" yang punya icon — inkonsisten). Dua search box yang fungsinya identik ("Cari aksi" & "Filter nama", keduanya mencari field yang sama) digabung menjadi satu search box. |
| 9 | Konversi IP | Dipindah dari menu Members ke **Pengaturan** sebagai section collapsible. Sekarang bisa cari & ganti **substring apa pun** pada IP (bukan hanya oktet ke-2 `.13→.90` yang hardcoded) — fleksibel untuk skenario konversi apa pun. |
| 10 | Badge Status | Diaudit menyeluruh — badge "Aktif" (PIN, Sidik Jari, Tanggal Otomatis) sudah konsisten hijau (`var(--c-lunas)`) di kode. Tidak ditemukan bug nyata; perbedaan visual yang terlihat adalah badge status (hijau) vs badge informasi netral (Tema/Bahasa, abu — sesuai desain karena bukan representasi ON/OFF). |

**File yang berubah (v11.5):**

| File | Perubahan |
|------|-----------|
| `lib/constants.ts` | **Baru:** `APP_NAME`, `APP_VERSION`, `APP_VERSION_FULL` — single source of truth versi/nama app |
| `lib/member.ts` | **Baru:** `convertMemberIPs()` — fungsi murni konversi IP find & replace, unit-tested |
| `lib/export.wa.ts` | (tidak berubah — sudah benar; bug ada di caller) |
| `lib/export.excel.ts` | PDF footer pakai `APP_NAME`/`APP_VERSION_FULL` (fix inkonsistensi "v11.4" tanpa suffix) |
| `lib/helpers.ts` | Re-export `convertMemberIPs` |
| `store/slices/viewSlice.ts` | **Baru:** `setViewWithPeriod()` — navigasi atomic dengan periode eksplisit + auto-expand member. `setView()` dapat opsi `keepPeriod` untuk navigasi terprogram tanpa reset periode |
| `components/layout/AppShell.tsx` | Pathname-sync effect pakai `keepPeriod:true` (fix race condition reset periode). Scroll handler di-throttle rAF |
| `components/layout/Header.tsx`, `Sidebar.tsx`, `LoadingScreen.tsx` | Pakai `APP_NAME`/`APP_VERSION_FULL` terpusat. Sidebar: hapus duplikasi footer versi, fix autocollapse modal akun |
| `components/features/dashboard/DashboardView.tsx` | Tombol tunggakan kini punya `onClick` → `goToEntryAt()` |
| `components/features/tunggakan/TunggakanView.tsx` | WA Blast pakai tarif individual member |
| `components/features/rekap/RekapView.tsx` | Kolom NAMA dipersempit (header + body colgroup) |
| `components/features/log/LogView.tsx` | Icon filter "Bayar" ditambahkan, search box digabung jadi satu |
| `components/features/members/MembersView.tsx` | Tombol konversi IP dipindah (lihat `SettingsIPSection.tsx`), label kunci member diperjelas, refactor `addRef` ke individual refs |
| `components/features/settings/SettingsView.tsx` | Tambah section "Konversi IP" |
| `components/features/settings/SettingsIPSection.tsx` | **Baru** — UI konversi IP fleksibel di Settings |
| `components/features/settings/SettingsAppSection.tsx` | Pakai `APP_NAME`/`APP_VERSION_FULL` terpusat |
| `app/login/page.tsx`, `app/offline/page.tsx` | Pakai `APP_NAME`/`APP_VERSION_FULL` terpusat |
| `public/offline.html` | Versi disinkronkan manual ke v11.5 (file statis, tidak bisa import TS constants) |
| `lib/locales/id.ts`, `en.ts` | Tambah key `members.lock`/`unlock`/`locked`/`unlocked` (disambiguasi dari `header.lock`/`unlock`) |
| `styles/components.entry.css` | Hapus deklarasi CSS zebra-stripe duplikat (dead code, tidak mengubah hasil visual) |
| `store/__tests__/viewSlice.test.ts` | **Baru** — 13 test untuk `setView`/`setViewWithPeriod` |
| `lib/__tests__/export.wa.test.ts` | **Baru** — 7 test untuk `doWABlast` |
| `lib/__tests__/helpers.test.ts` | Tambah 10 test untuk `convertMemberIPs` |

**Hasil validasi:** `tsc --noEmit` bersih · `eslint` 0 error/warning · **115/115 unit test lulus** (85 lama + 30 baru).

---

# WiFi Pay Next — Update v11.2

> Patch perbaikan dan peningkatan dari v11.1. Fokus pada 4 area: grafik gelap, zona dinamis, area klik IP, dan sistem bahasa.

---

## File yang Berubah

| File | Perubahan |
|------|-----------|
| `components/views/GrafikView.tsx` | Fix warna axis/tick chart gelap |
| `components/views/MembersView.tsx` | Fix area klik IP + support zona custom |
| `components/views/SettingsView.tsx` | Tambah zona baru + hapus zona custom |
| `components/layout/Header.tsx` | Zona switch dinamis + label bahasa |
| `components/layout/Sidebar.tsx` | Label navigasi terjemahan |
| `hooks/useT.ts` | **BARU** — hook translator reactive |
| `types/index.ts` | `Zone` string, `CustomZone`, `zoneMembers`, `customZones` di settings |
| `lib/locales/id.ts` | Tambah key: `sync.error`, `header.lock`, `header.unlock` |
| `lib/locales/en.ts` | Tambah key: `sync.error`, `header.lock`, `header.unlock` |

---

## Detail Perbaikan

### 1. Grafik Mode Gelap — Axis & Label Tidak Terbaca

**Root cause:** `tickColor` di chart bulanan, KRS vs SLK, dan perbandingan tahunan menggunakan `'var(--txt3)'`. Chart.js tidak bisa membaca CSS variables — hanya bisa menerima nilai warna literal (hex/rgba).

**Fix:** Semua `tickColor` dan `legendColor` di `GrafikView.tsx` diganti ke hex literal:
- Dark mode: `'#6B7494'` (sama dengan nilai aktual `--txt3`)
- Light mode: `'#6B7280'`
- Legend KRS vs SLK: `'#A1A8C1'` (lebih terang agar terbaca)

Sekarang label bulan, label rupiah, dan legend chart semua terbaca jelas di dark mode maupun light mode.

---

### 2. Tambah Zona Baru (Manajemen Zona Dinamis)

Fitur baru di menu **Pengaturan → Manajemen Zona**: pengguna sekarang bisa menambah zona WiFi baru selain KRS dan SLK.

**Cara pakai:**
1. Buka Pengaturan → Manajemen Zona
2. Klik tombol **"Tambah Zona Baru"** (ungu di bawah daftar zona)
3. Isi nama zona (maks 6 huruf, otomatis kapital) dan pilih warna
4. Klik **Tambah Zona**

**Zona custom:**
- Tampil di header zone switch bersama KRS dan SLK
- Tampil di tabs zona di menu Member
- Ditandai badge `Custom` di daftar zona
- Bisa diedit nama, disembunyikan, atau dihapus
- Data member zona custom disimpan di `appData.zoneMembers[zoneKey]`
- Warna zona custom muncul di header saat zona tersebut aktif

**Perubahan teknis:**
- `types/index.ts`: `Zone` berubah dari `'KRS' | 'SLK'` ke `string` (backward compatible)
- `types/index.ts`: tambah interface `CustomZone { key, name, color }`
- `types/index.ts`: tambah `zoneMembers?: Record<string, string[]>` di `AppData`
- `types/index.ts`: tambah `customZones: CustomZone[]` di `AppSettings`
- Header zona switch sekarang render dinamis dari `['KRS','SLK', ...customZones]` dengan filter `hiddenZones`

---

### 3. Area Klik IP — Tidak Sengaja Terpencet

**Root cause:** Elemen `<a>` (link IP) menggunakan `flex:1` sehingga area klika-nya memenuhi seluruh lebar baris, termasuk ruang kosong di sebelah kanan IP.

**Fix di `MembersView.tsx`:**
- `<a>` IP: hapus `flex:1`, ganti ke `flexShrink:0` + `maxWidth:160px` + `display:block`
- Tambah `<span style={{ flex:1 }} />` sebagai spacer terpisah di antara IP dan tombol aksi
- Sekarang area klik IP **hanya selebar teks IP itu sendiri** — ruang kosong di kanan tidak ikut ter-klik

---

### 4. Bahasa / Language — English Tidak Berfungsi

**Root cause:** Sistem i18n (`lib/i18n.ts`, `lib/locales/`) sudah ada sejak v11.1, tapi tidak ada komponen yang memanggilnya. Bahasa disimpan di settings tapi UI tetap render string Indonesia hardcoded.

**Fix:** Buat hook baru `hooks/useT.ts`:

```typescript
// hooks/useT.ts
export function useT() {
  const lang = useAppStore(s => s.settings.language) ?? 'id';
  return createTranslator(lang);
}
```

Hook ini reactive — saat bahasa diubah di Pengaturan, komponen yang pakai `useT()` langsung re-render dengan bahasa baru tanpa reload.

**Komponen yang sudah menggunakan `useT()`:**
- `Sidebar.tsx` — semua label navigasi (Dashboard, Entry, Rekap, Tunggakan, Grafik, Log, Member, Operasional, Pengaturan, Ganti Akun, Keluar)
- `Header.tsx` — sync pill (Tersimpan / Saved, Menyimpan / Saving, Gagal sync / Sync failed, Offline), tombol KUNCI/BUKA (LOCK/OPEN)

**Catatan:** View-view lain (DashboardView, EntryView, dll) masih menggunakan teks Indonesia hardcoded. Integrasi `useT()` ke seluruh view adalah pekerjaan lanjutan yang bisa dilakukan bertahap.

---

## Cara Update dari v11.1

Karena ini patch minor, **tidak perlu backup Firebase** — tidak ada perubahan struktur data yang breaking. Cukup replace file-file berikut:

```
hooks/useT.ts                          ← FILE BARU, tambahkan
types/index.ts                         ← replace
lib/locales/id.ts                      ← replace
lib/locales/en.ts                      ← replace
components/layout/Header.tsx           ← replace
components/layout/Sidebar.tsx          ← replace
components/views/GrafikView.tsx        ← replace
components/views/MembersView.tsx       ← replace
components/views/SettingsView.tsx      ← replace
```

File lain tidak berubah.

---

## Changelog

```
v11.6.2 Next — Audit UI/UX: Restrukturisasi Settings + Migrasi Token (Aug 2026)
✅ Fix: Label "Masukkan 4 digit PIN" di Pengaturan → PIN sudah 6 digit sejak v11.5.18, hanya teks label yang belum diperbarui (logika/validasi selalu sudah benar)
✨ Fitur: Pengaturan direstrukturisasi jadi 2 level — 5 grup besar (Akun, Keamanan, Manajemen, Data, Tampilan) via CollapsibleGroup baru, masing-masing berisi CollapsibleSection individual (badge status Aktif/Nonaktif tetap di level ini seperti sebelumnya). Info Aplikasi berdiri sendiri di paling bawah, bukan collapsible.
✨ Fitur: Grup "Akun" memisahkan "Akun Saya" (Email & Reset Password) dan "Akun Penagih" (Buat Akun Penagih) dengan sub-label — bukan digabung rata, karena keduanya beda konteks (atur akun sendiri vs membuat akun untuk orang lain)
🔧 Refactor: 355 nilai fontSize/borderRadius literal dimigrasi ke CSS variable token yang sudah ada di styles/tokens.css (336 fontSize: 9/10/11/13/15px → var(--fs-micro/label/caption/body/heading); 19 borderRadius: 4/8/16/20px → var(--r-xs/sm/lg/xl)). Murni migrasi nilai yang sudah punya token resmi — nilai di luar skala (12/14/16/20px, total 117 pemakaian) sengaja belum disentuh, ditunda untuk diputuskan terpisah (apakah jadi token baru atau dipetakan ke skala yang ada)
✅ Test: 250/250 test tetap lulus, tsc bersih, eslint bersih, full production build (16/16 halaman statis) terverifikasi

v11.5.2 Next — Rekap Fix + 3 Fitur Baru (Jun 2026)
🔧 Fix (low-risk, bukan garansi 100%): background solid .cv/.cz/.cn — kemungkinan penyebab nama hilang saat scroll
🔧 Fix: scroll sync header Rekap tanpa rAF delay — kemungkinan penyebab konten tembus kolom judul
✨ Fitur: Catatan bebas per member (textarea, hanya di halaman Members)
✨ Fitur: Insight kontekstual Dashboard — tunggakan & rasio lunas vs bulan lalu
✨ Fitur: Micro-interaction "tandai lunas" diperkuat (glow+checkmark di Entry, flash minimal di Rekap)
✅ Test: +9 unit test baru (getPrevMonth, calcPctDelta) — total 135/135 lulus

v11.5.1 Next — Patch Pasca-Deploy (Jun 2026)
✅ Fix: Badge "Tema Tampilan" & "Bahasa" di Pengaturan kini hijau (konsisten dengan badge status lain)
✅ Fix: Warna tombol "KUNCI MEMBER"/"BUKA MEMBER" yang terbalik (terkunci sempat hijau, terbuka sempat merah)
✅ Fix: Raw translation key (mis. "settings.ip.zoneLabel") tampil mentah di Konversi IP — root cause: t('key') || 'fallback' tidak pernah bekerja karena t() selalu return truthy
✅ Fix: Key terjemahan PIN, search member, free member modal, placeholder zona yang hilang (bug lama, ditemukan saat audit)
✅ Test: +11 unit test baru — scan otomatis cakupan key i18n + konvensi warna lock/unlock

v11.5 Next — Perbaikan 10 Temuan (Jun 2026)
✅ Fix: WA Blast total tagihan kini pakai tarif individual member (bukan tarif default global)
✅ Fix: Kolom NAMA di Rekap dipersempit (120px → 86px)
✅ Fix: Dashboard "Top Tunggakan" — klik member sekarang berfungsi, langsung ke Entry bulan tunggakan tertua + auto-expand kartu
✅ Fix: Bug race condition navigasi — setView() tidak lagi menimpa balik periode/expandedCard saat navigasi terprogram (setViewWithPeriod baru)
✅ Fix: Disambiguasi tombol "BUKA" Header vs Members (label "BUKA MEMBER"/"KUNCI MEMBER")
✅ Fix: Versi/nama app dipusatkan (lib/constants.ts) — PDF export sebelumnya tampil "v11.4" tanpa suffix "Next", kini konsisten
✅ Fix: Hapus duplikasi tampilan versi di footer Sidebar
✅ Fix: Modal akun tidak lagi auto-collapse sidebar sebelum terbuka
✅ Fix: Render jank/delay saat scroll cepat di Rekap — scroll handler AppShell di-throttle rAF
✅ Fix: Icon filter "Bayar" di Log yang sebelumnya hilang (inkonsisten dengan "Semua")
✅ Fix: Gabung 2 search box redundan di Log (Cari aksi + Filter nama → 1 search box)
✅ Fitur: Konversi IP dipindah ke Pengaturan, kini fleksibel (cari/ganti substring apa pun, bukan hanya oktet ke-2)
✅ Refactor: addRef di MembersView jadi individual useRef (defensif terhadap eslint-plugin-react-hooks v7 false-positive)
✅ Cleanup: Hapus dead-code CSS duplikat untuk zebra-stripe Rekap (tidak mengubah hasil visual)
✅ Test: +30 unit test baru (setView/setViewWithPeriod, doWABlast, convertMemberIPs) — total 115/115 lulus

v11.2 Next — Fase 2: UI Primitives (Apr 2026)
✅ Baru: components/ui/Button.tsx — CVA variants (primary, secondary, ghost, danger, icon)
✅ Baru: components/ui/Input.tsx — CVA variants dengan label, error, icon support
✅ Baru: components/ui/Badge.tsx — CVA variants (lunas, belum, free, zone, neutral)
✅ Baru: components/ui/Card.tsx — CVA variants + CardHeader/Title/Body/Footer
✅ Baru: components/ui/Select.tsx — Styled select dengan Lucide chevron
✅ Baru: components/ui/Skeleton.tsx — Skeleton loading (base + SkeletonList/Card/Stat)
✅ Baru: components/ui/EmptyState.tsx — Reusable empty state component
✅ Baru: lib/helpers.ts — getAllActiveZones() + getMembersForZone()
✅ Fix: PAGE_ICON_MAP menggantikan PAGE_ICONS (Lucide vs emoji)
✅ Fix: BottomNav sekarang gunakan Lucide icons (bukan emoji)
✅ Fix: persistPayment() dipakai di semua views (RekapView, EntryView, OperasionalView, MembersView)
✅ Fix: Semua emoji di UI (.tsx) diganti plain text / dihapus

v11.2 Next — Patch Perbaikan (Apr 2026)
✅ Fix: grafik dark mode — axis X/Y dan label terbaca (hex literal, bukan CSS var)
✅ Fix: area klik IP member tidak lagi melebar ke kanan
✅ Fitur: tambah zona WiFi baru dari Pengaturan → Manajemen Zona
✅ Fitur: hapus zona custom dari Pengaturan → Manajemen Zona
✅ Fitur: zona custom tampil di header zone switch dan tabs Member
✅ Fix: bahasa English sekarang berfungsi (hook useT reactive)
✅ Label navigasi Sidebar terjemah saat ganti bahasa
✅ Sync pill dan tombol lock/unlock di Header terjemah
✅ Versi diupdate ke v11.2 Next di seluruh tampilan
```

---

*WiFi Pay Next v11.11.6 · [@13angganh](https://github.com/13angganh)*

---

## Technical Debt — Dark Mode Implementation

**Status:** Terdokumentasi, tidak direfactor (task 3.05 — Fase 3)

### Perbedaan implementasi vs spec

| | Spec (`prompt-personal.md`) | Implementasi app |
|---|---|---|
| Default | `:root` = light | `:root` = dark |
| Dark override | `.dark` class | (sudah default) |
| Light override | — | `body.light` class |
| Gold override | — | `body.gold` class |

### Alasan tidak direfactor

App sudah berjalan dengan implementasi ini. Refactor ke spec memerlukan:
- Invert semua nilai token di `:root`
- Rename semua `body.light` → `body:not(.dark)` atau sejenisnya
- Risiko regresi visual tinggi di seluruh halaman

**Keputusan:** Pertahankan implementasi yang ada. Catat di sini agar developer berikutnya tidak bingung.
