// v3.29.1: Riwayat Versi lengkap dan selaras dengan CHANGELOG, dua bahasa; muat ulang dalam mode Inggris menggambar halaman pertama dengan urutan kata benar
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..'), src = fs.readFileSync(path.join(root, 'app.html'), 'utf8');
const { baca } = require('../tools/riwayat-embed.js');
const L = baca(fs.readFileSync(path.join(root, 'docs', 'RIWAYAT.md'), 'utf8')), ver = require('../package.json').version;
// isi: versi teratas = versi paket = APP_VERSION; urut menurun; tanggal tidak mundur; setiap versi punya butir
assert.strictEqual(L[0].v, ver, 'docs/RIWAYAT.md belum memuat versi ' + ver); assert(src.includes('const APP_VERSION="' + ver + '"'), 'APP_VERSION');
const num = v => v.split('.').reduce((a, x) => a * 1000 + +x, 0);
L.forEach((x, i) => { assert(x.b.length >= 1 && x.b.length <= 6, x.v + ': 1–6 butir'); if (i) { assert(num(L[i - 1].v) > num(x.v), 'urutan ' + x.v); assert(L[i - 1].d >= x.d, 'tanggal ' + x.v); } });
// selaras dengan CHANGELOG (versi dan tanggal)
const C = [...fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8').matchAll(/^## (\d+\.\d+\.\d+) — (\d{4}-\d\d-\d\d)$/gm)].map(m => m[1] + ' ' + m[2]);
assert.deepStrictEqual(L.map(x => x.v + ' ' + x.d), C, 'versi atau tanggal berbeda dari CHANGELOG.md');
// tertanam: data di app.html sama dengan berkas sumber
const emb = src.slice(src.indexOf('/*RIWAYAT*/') + 11, src.indexOf('/*/RIWAYAT*/')); assert.deepStrictEqual(JSON.parse(emb), L, 'jalankan node tools/riwayat-embed.js');
assert.throws(() => baca('## 1.0.0 | 2026-01-01 | Judul\n'), /judul versi/); assert.throws(() => baca('## 1.0.0 | 2026-01-01 | A | B\n- tanpa terjemahan\n'), /butir harus/);

const HOOK = 'linkBoot(); fillModSel(); syncAll();'; assert.strictEqual(src.split(HOOK).length, 2, 'titik sisip uji');
const html = '<!doctype html><html><head></head><body>' + src.replace(HOOK, HOOK + ' window.__ev=c=>eval(c);') + '</body></html>';
const buka = (simpanan = {}) => new Promise(ok => { const errs = [], vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/scrollTo|getContext/.test(e.message)) errs.push(e.message); });
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w) { w.scrollTo = () => {}; w.TextEncoder = TextEncoder; Object.entries(simpanan).forEach(([k, v]) => w.localStorage.setItem(k, v)); } });
  setTimeout(() => ok({ w: dom.window, d: dom.window.document, errs }), 900); });
const tunggu = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  { const { w, d, errs } = await buka();
    // pintu masuk: ☰ Menu › Bantuan, pemilih metode, Tentang
    const b = d.querySelector('#topMore [data-modgo="versi"]'); assert(b && b.closest('.tmg').querySelector('.tmh').textContent === 'Bantuan', 'tombol di Bantuan'); assert(d.querySelector('#modSel option[value="versi"]'), 'pemilih metode');
    b.click(); assert.strictEqual(d.querySelector('#modSel').value, 'versi'); const box = d.querySelector('#v27_versi'), n = () => box.querySelectorAll('.vr').length;
    assert.strictEqual(n(), L.length); assert.strictEqual(box.querySelectorAll('.vr.on').length, 1); assert(box.querySelector('.vr.on b').textContent === ver && /terpasang/.test(box.querySelector('.vr.on').textContent));
    assert(box.querySelector('#verN').textContent.includes(`${L.length} versi sejak 11 Oktober 2026`), box.querySelector('#verN').textContent);
    assert.deepStrictEqual([...box.querySelectorAll('.vrm')].map(x => x.textContent), ['Desember 2026', 'November 2026', 'Oktober 2026']);
    // cari dan saring; kotak cari tidak digambar ulang (fokus tetap); teks pengguna di-escape
    const q = box.querySelector('#verQ'), isi = v => { q.value = v; q.dispatchEvent(new w.Event('input', { bubbles: true })); };
    isi('GARCH'); assert(n() >= 1 && n() < 5 && /3\.22\.0/.test(box.textContent) && box.querySelector('mark').textContent.toLowerCase() === 'garch'); assert.strictEqual(box.querySelector('#verQ'), q);
    isi('<img src=x>'); assert.strictEqual(n(), 0); assert(!box.querySelector('img') && /Tidak ada versi/.test(box.textContent)); isi('');
    const g = box.querySelector('#verG'); g.value = '1.x'; g.dispatchEvent(new w.Event('change', { bubbles: true })); assert.strictEqual(n(), L.filter(x => x.v.startsWith('1.')).length); g.value = ''; g.dispatchEvent(new w.Event('change', { bubbles: true }));
    // mode Inggris: isi dan label berganti, tanpa angka versi yang diubah
    w.skLang.set('en'); await tunggu(20); assert(box.querySelector('h1').textContent === 'Version History' && box.querySelector('.vr h3').textContent === L[0].t[1] && box.querySelector('.vr li').textContent === L[0].b[0][1]); assert(/versions since 11 October 2026/.test(box.textContent)); assert.strictEqual(box.querySelector('#verQ').placeholder, 'Search for a feature or version…');
    w.skLang.set('id'); await tunggu(20); assert.strictEqual(box.querySelector('.vr h3').textContent, L[0].t[0]);
    w.__ev('go("about")'); assert(d.querySelector('#aboutBox [data-modgo="versi"]'), 'tombol di Tentang');
    assert(/lewat <b>☰ Menu<\/b>, kelompok <b>Tampilan<\/b>/.test(src), 'dialog awal'); assert(/Riwayat Versi memuat perubahan setiap versi/.test(src), 'panduan'); assert.deepStrictEqual(errs, []); }
  // muat ulang dengan bahasa tersimpan Inggris: kartu panduan halaman pertama dibungkus setelah diterjemahkan
  { const A = await buka(); A.w.__ev('go("de-in")'); A.w.skLang.set('en'); await tunggu(50); const simpanan = Object.fromEntries(Object.keys(A.w.localStorage).map(k => [k, A.w.localStorage.getItem(k)])); assert.strictEqual(simpanan['sk-lang'], 'en');
    const { w, d, errs } = await buka(simpanan), T = () => [...d.querySelectorAll('section[data-sec="de-in"] .mguide svg text')].map(x => x.textContent.trim()).join(' ');
    assert(!d.querySelector('section[data-sec="de-in"]').hidden, 'halaman terakhir dibuka lagi'); assert(/Direct influence scores 0–4 between factors/.test(T()), 'urutan kata saat dimuat ulang: ' + T().slice(0, 120));
    w.__ev('go("versi")'); await tunggu(20); assert.strictEqual(d.querySelector('#v27_versi .vr h3').textContent, L[0].t[1]); assert.deepStrictEqual(errs, []); }
  console.log('✔ v3.29.1: Riwayat Versi', L.length, 'versi, dua bahasa, selaras CHANGELOG; muat ulang mode Inggris'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
