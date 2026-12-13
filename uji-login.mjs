// uji-login.mjs — buka browser dengan profil tersimpan supaya ANDA login sendiri.
// Jalankan dari folder proyek:  node uji-login.mjs
// Profil tersimpan di .auth/profile (JANGAN di-commit, JANGAN dibaca Claude).
import { chromium } from '@playwright/test';

const ctx = await chromium.launchPersistentContext('.auth/profile', {
  headless: false,
  viewport: { width: 430, height: 900 },
});
const page = ctx.pages()[0] ?? (await ctx.newPage());
await page.goto('http://localhost:3000/login');
console.log('Login sendiri di jendela yang terbuka. Setelah masuk, tutup jendela itu.');
await new Promise((resolve) => ctx.on('close', resolve));
console.log('Profil login tersimpan.');
