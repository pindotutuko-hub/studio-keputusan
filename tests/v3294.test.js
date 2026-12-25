// v3.29.4: simpanan peramban penuh — ganti proyek tidak menghapus isi, kegagalan menyimpan diberi tahu, berkas proyek memuat semua modul.
const { JSDOM, VirtualConsole } = require('jsdom'); const fs = require('fs'), path = require('path'), assert = require('assert');
const html = '<!doctype html><html><head></head><body>' + fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8') + '</body></html>', KUOTA = 5000000, errs = [];
const isi = ls => { const o = {}; for (let i = 0; i < ls.length; i++) { const k = ls.key(i); o[k] = ls.getItem(k); } return o; };
const terpakai = ls => Object.entries(isi(ls)).reduce((a, [k, v]) => a + k.length + v.length, 0);
/* satu kunjungan: penyimpanan awal -> halaman dimuat -> aksi -> penyimpanan akhir */
function buka(awal, url = 'https://localhost/') {
  const vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/scrollTo|scrollIntoView|getScreenCTM|getContext|toDataURL|navigation/.test(e.message)) errs.push(e.message); });
  const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url, virtualConsole: vc, storageQuota: KUOTA }), w = dom.window; Object.entries(awal).forEach(([k, v]) => w.localStorage.setItem(k, v));
  for (const s of w.document.querySelectorAll('script')) if (!s.src) w.eval(s.textContent); return w;
}
const bilah = w => { const b = w.document.getElementById('svFail'); return b && !b.hidden ? b.textContent : ''; };
const ganti = (w, v) => { const s = w.document.querySelector('#projSel'); s.value = v; s.dispatchEvent(new w.Event('change')); };
const reg = ls => JSON.parse(ls.getItem('sk-projects-v1')), ISI = /^(sk-(lit|riset|scale|orange)-v1|ism-studio)/, milik = o => Object.fromEntries(Object.entries(o).filter(([k]) => /^sk-(lit|scale|orange)-v1$/.test(k)));
const teks = (c, n) => JSON.stringify({ name: c, items: [], rev: [], min: 1, max: 5, crit: 0.3, cat: '3', isi: c.repeat(n) });
const A = { 'sk-scale-v1': teks('A', 200000), 'sk-lit-v1': JSON.stringify({ papers: [], isi: 'P'.repeat(200000) }) }, B = { 'sk-scale-v1': teks('B', 90000) };
const dasar = (extra = {}) => ({ 'sk-projects-v1': JSON.stringify({ cur: 'pA', list: [{ id: 'pA', name: 'Satu', upd: 1, src: '' }, { id: 'pB', name: 'Dua', upd: 1, src: '' }] }), ...A, 'skp-pB': JSON.stringify(B), ...extra });
const penuhi = (w, sisa) => w.localStorage.setItem('aplikasi-lain', 'x'.repeat(Math.max(0, KUOTA - terpakai(w.localStorage) - 'aplikasi-lain'.length - sisa)));

// 1. hampir penuh: proyek baru tetap bisa (isi lama tersimpan utuh); bila benar-benar tidak muat, ditolak tanpa mengubah apa pun
{ const w = buka(dasar()); penuhi(w, 117000); const a = milik(isi(w.localStorage)); w.document.querySelector('#bProjNew').click(); const z = isi(w.localStorage);
  assert.deepStrictEqual(milik(JSON.parse(z['skp-pA'])), a, 'isi proyek lama tersimpan walau hampir penuh'); assert.deepStrictEqual(JSON.parse(z['skp-pB']), B); assert.strictEqual(JSON.parse(z['sk-projects-v1']).list.length, 3); assert.strictEqual(bilah(w), ''); }
for (const [nama, sisa, aksi] of [['baru', 40, w => w.document.querySelector('#bProjNew').click()], ['ganti', 40, w => ganti(w, 'pB')], ['gandakan', 117000, w => ganti(w, '__dup')]]) {
  const w = buka(dasar({ 'sk-lit-v1': JSON.stringify({ papers: [], isi: '"'.repeat(150000) }) })); penuhi(w, sisa); const a = milik(isi(w.localStorage)), pb = w.localStorage.getItem('skp-pB');
  aksi(w); assert.deepStrictEqual(milik(isi(w.localStorage)), a, nama + ': isi proyek utuh'); assert.strictEqual(w.localStorage.getItem('skp-pB'), pb, nama + ': proyek lain utuh');
  assert.strictEqual(reg(w.localStorage).cur, 'pA'); assert.strictEqual(reg(w.localStorage).list.length, 2, nama + ': daftar proyek tetap'); assert(!w.localStorage.getItem('skp-pA')); assert(/Proyek tidak diganti/.test(bilah(w)), nama + ': diberi tahu'); assert.strictEqual(w.document.querySelector('#projSel').value, 'pA');
}
// 2. ruang cukup: proyek baru, kembali ke proyek lama, lalu hapus; isi sama persis
let w = buka(dasar()); const a0 = milik(isi(w.localStorage)); w.document.querySelector('#bProjNew').click(); let s = isi(w.localStorage), r = reg(w.localStorage);
assert.strictEqual(r.list.length, 3); assert.notStrictEqual(r.cur, 'pA'); assert.deepStrictEqual(milik(JSON.parse(s['skp-pA'])), a0, 'isi proyek lama tersimpan'); assert.deepStrictEqual(milik(s), {}, 'proyek baru kosong');
w = buka(s); ganti(w, 'pA'); s = isi(w.localStorage); assert.deepStrictEqual(milik(s), a0, 'isi kembali sama persis'); assert(!s['skp-pA']); assert(s['skp-' + r.cur]);
w = buka(s); ganti(w, 'pB'); s = isi(w.localStorage); assert.deepStrictEqual(milik(s), B); assert.deepStrictEqual(milik(JSON.parse(s['skp-pA'])), a0);
w = buka(s); ganti(w, '__del'); assert(w.document.querySelector('#toast').textContent.includes('sekali lagi')); ganti(w, '__del'); s = isi(w.localStorage); assert.strictEqual(reg(w.localStorage).list.length, 2); assert.deepStrictEqual(milik(s), a0, 'setelah menghapus proyek kedua, proyek pertama terbuka'); assert(!s['skp-pB'] && !s['skb-pB']);
// 3. acak: ukuran dan sisa ruang berbeda-beda; isi semua proyek selalu utuh, berhasil maupun ditolak
let acak = 7; const rnd = n => (acak = (acak * 1103515245 + 12345) % 2147483648) % n; let ok = 0, tolak = 0;
for (let i = 0; i < 22; i++) {
  const nA = 20000 + rnd(300000), nB = 1000 + rnd(300000), sisa = i % 2 ? rnd(420000) : rnd(3000), kutip = i % 4 < 2 ? '"' : 'q', pa = { 'sk-scale-v1': teks(kutip, nA), 'sk-lit-v1': JSON.stringify({ papers: [], isi: 'm'.repeat(rnd(90000)) }) }, pb = { 'sk-scale-v1': teks('b', nB) };
  const v = buka({ ...dasar(), ...pa, 'skp-pB': JSON.stringify(pb) }); penuhi(v, sisa); const m = milik(isi(v.localStorage)); ganti(v, 'pB'); const z = isi(v.localStorage), R = JSON.parse(z['sk-projects-v1']);
  if (R.cur === 'pB') { ok++; assert.deepStrictEqual(milik(z), pb); assert.deepStrictEqual(milik(JSON.parse(z['skp-pA'])), m); assert(!z['skp-pB']); } else { tolak++; assert.deepStrictEqual(milik(z), m); assert.deepStrictEqual(milik(JSON.parse(z['skp-pB'])), pb); assert(!z['skp-pA']); assert(/Proyek tidak diganti/.test(bilah(v))); }
  v.close();
}
assert(ok > 5 && tolak > 4, `berhasil ${ok}, ditolak ${tolak}`);
// 4. data dari Lensa Preseden: proyek sekarang tidak pernah tertimpa, muat maupun tidak
for (const muat of [true, false]) { const swot = n => JSON.stringify({ S: [{ id: 'x', name: n, note: '', w: 3, r: 3 }], W: [], O: [], T: [] }), pa = muat ? A : { ...A, 'sk-lit-v1': JSON.stringify({ papers: [], isi: '"'.repeat(150000) }) };
  const d = dasar({ ...pa, 'skb-pA': JSON.stringify({ 'ism-studio-swot-v1': swot('SWOT lama') }), 'ism-studio-swot-v1': swot('Vegetasi rimbun') }), n = Object.entries(d).reduce((t, [k, v]) => t + k.length + v.length, 0); d['aplikasi-lain'] = 'x'.repeat(KUOTA - n - 13 - (muat ? 60000 : 900));
  const v = buka(d, 'https://localhost/?from=preseden&go=swot-res'), z = isi(v.localStorage), R = JSON.parse(z['sk-projects-v1']);
  if (muat) { const l = JSON.parse(z['skp-pA']); assert.strictEqual(R.list.length, 3); assert.deepStrictEqual(milik(l), pa); assert(/SWOT lama/.test(l['ism-studio-swot-v1']) && /Vegetasi/.test(z['ism-studio-swot-v1'])); assert.strictEqual(bilah(v), ''); }
  else { assert.strictEqual(R.cur, 'pA'); assert.deepStrictEqual(milik(z), pa); assert(/SWOT lama/.test(z['ism-studio-swot-v1'])); assert(/Proyek tidak diganti/.test(bilah(v))); } }
// 5. simpanan otomatis gagal: bilah tampil, lalu hilang setelah berhasil lagi
{ const v = buka(dasar()); assert.strictEqual(bilah(v), '', 'tidak ada bilah saat normal'); penuhi(v, 5); const t = v.document.querySelector('#title'); t.value = 'Judul yang jauh lebih panjang daripada sebelumnya supaya tidak muat'; t.dispatchEvent(new v.Event('input')); assert(/belum tersimpan/.test(bilah(v)));
  v.localStorage.removeItem('aplikasi-lain'); t.value += '!'; t.dispatchEvent(new v.Event('input')); assert.strictEqual(bilah(v), ''); assert(v.localStorage.getItem('ism-studio-v1').includes('tidak muat!')); }
// 6. berkas proyek memuat Kajian pustaka, Kerangka, dan kedua kalkulator, dan terbaca kembali
{ const lit = { tab: 'cari', papers: [{ t: 'Uji', y: 2020 }], roles: {}, extra: [], sel: {} }, v = buka({ 'sk-lit-v1': JSON.stringify(lit), 'sk-fw-v1': JSON.stringify({ t: 'Kerangka uji', q: '', steps: [{ k: 'metode', n: 'Langkah', d: '', o: '', m: '', p: false }] }) }), e = JSON.parse(JSON.stringify(v.__exportObj()));
  assert.strictEqual(e.literature.papers[0].t, 'Uji'); assert.strictEqual(e.framework.t, 'Kerangka uji'); assert(e.sains.tool && e.kes.tool); e.sains.v = { [e.sains.tool]: { uji: '1' } };
  const u = buka({}), ev = new u.Event('paste', { bubbles: true, cancelable: true }); ev.clipboardData = { getData: () => JSON.stringify(e) }; u.document.body.dispatchEvent(ev); assert(/"Uji"/.test(u.localStorage.getItem('sk-lit-v1'))); assert(/Kerangka uji/.test(u.localStorage.getItem('sk-fw-v1'))); assert(/"uji":"1"/.test(u.localStorage.getItem('sk-sains-v1'))); }
assert.deepStrictEqual(errs, []); console.log(`✔ v3.29.4: proyek aman saat simpanan penuh (${ok} berpindah, ${tolak} ditolak tanpa kehilangan isi), gagal simpan diberi tahu, berkas proyek lengkap`); process.exit(0);
