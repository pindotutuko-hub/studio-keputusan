// v3.29.3: DR = (d ÷ TD) ÷ BDR seperti disertasi; kebalikannya (makalah 2014) sebagai 1 ÷ DR; titik acuan dan peran ruang ikut dari Javanese House dan Rumah Tradisional
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs'), path = require('path'), assert = require('assert');
const src = fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8'), HOOK = 'linkBoot(); fillModSel(); syncAll();';
const errs = [], vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/scrollTo|getContext|window\.open/.test(e.message)) errs.push(e.message); });
const dom = new JSDOM('<!doctype html><html><head></head><body>' + src.replace(HOOK, HOOK + ' window.__ev=c=>eval(c);') + '</body></html>', { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://pindotutuko.id/wp-content/themes/pindotutuko/assets/apps/studio-keputusan/index.html', virtualConsole: vc, beforeParse(w) { w.open = () => ({}); } });
const w = dom.window, d = w.document; w.scrollTo = () => {}; const near = (a, b, t = 1e-9) => assert(Math.abs(a - b) <= t, `${a} ≠ ${b}`), tunggu = ms => new Promise(r => setTimeout(r, ms));
const rumah = (nama, ruang) => { const R = ruang.map(([name, cat, p], i) => ({ id: 'r' + i, name, cat, catSet: true, par: p === null ? '' : 'r' + p, lvl: '' })); return { id: nama, name: nama, addr: '', mode: 'graph', root: 'r0', rooms: R }; };
setTimeout(async () => {
  // rumah Jawa dasar kembali ke TD 34 dan DR 1 (Tutuko, 2014)
  const dasar = rumah('Dasar', [['Teras', 'TE', null], ['Ruang tamu', 'LR', 0], ['Koridor', 'OT', 1], ['Ruang keluarga', 'FR', 2], ['Dapur', 'K', 3], ...['KT 1', 'KT 2', 'KT 3', 'KM', 'Gudang', 'Cuci'].map(n => [n, 'OT', 3])]);
  // dua rumah lain: satu tanpa ruang keluarga
  const kecil = rumah('Kecil', [['Teras', 'TE', null], ['Ruang tamu', 'LR', 0], ['Dapur', 'K', 1], ['KT', 'BR', 1]]);
  w.__ev(`JH={...jhBlank(),houses:${JSON.stringify([dasar, kecil])},cur:'Dasar',sample:false}`);
  let o = w.__jhCalc(); assert.strictEqual(o.H[0].TD, 34); for (const k of ['LR', 'FR', 'K']) { near(o.dr(o.H[0])[k], 1); near(o.balik(o.H[0])[k], 1); }
  assert.strictEqual(o.H[1].TD, 5); near(o.H[1].RD.LR, 0.2); near(o.dr(o.H[1]).LR, 6.8); near(o.dr(o.H[1]).K, 3.4); near(o.balik(o.H[1]).LR, 1 / 6.8); assert(Number.isNaN(o.H[1].RD.FR) && Number.isNaN(o.dr(o.H[1]).FR), 'tanpa ruang keluarga: kosong, bukan 0');
  near(o.mean.RD.FR, 3 / 34); near(o.mean.DR.FR, 1); near(o.mean.DR.LR, 3.9); near(o.sdv.DR.LR, Math.abs(6.8 - 1) / Math.SQRT2);
  // angka terbitan: kedua bentuk cocok dengan tabel makalah (Gambar 13) dan disertasi
  const T = { LDH: [25, 2.18, 2.79, 3.81, [.34, .81, .79], [2.90, 1.24, 1.27]], MDH: [37, 2.11, 3.39, 5.50, [.53, .98, .81], [1.90, 1.02, 1.24]], HDH: [9, .47, .80, 1.15, [.58, 1.01, .94], [1.74, .99, 1.06]] }, B = [.03, .09, .12];
  for (const [n, a, b, c, mk, ds] of Object.values(T)) [a, b, c].forEach((t, i) => { near(B[i] / (t / n), mk[i], .0101); near(t / n / B[i], ds[i], .0101); });
  // tampilan dan tabel ekspor
  w.__ev('go("jh-res"); renderJhRes();'); const t = d.querySelector('#jhRes').textContent.replace(/\s+/g, ' '); assert(/DR = \(d ÷ TD\) ÷ BDR/.test(t) && /1 ÷ DR/.test(t) && !/BDR ÷ DR/.test(t) && !/NaN/.test(t), t.slice(0, 300));
  const L = w.__ev('TSVX.jhouse()').split('\n').map(x => x.split('\t')), kol = n => L[0].indexOf(n); assert.strictEqual(L[0].length, 18); assert(L.filter(x => x.length > 1).every(x => x.length === 18), 'jumlah kolom sama');
  assert.strictEqual(L[1][kol('DR LR')], w.__ev('fmt(1,4)')); assert.strictEqual(L[2][kol('d/TD LR')], w.__ev('fmt(.2,4)')); assert.strictEqual(L[2][kol('DR FR')], ''); assert.strictEqual(L[2][kol('DR LR')], w.__ev('fmt(6.8,4)'));
  // kiriman dari Javanese House dan Rumah Tradisional: TD dan DR sama dengan aplikasi asal
  const F = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'rumah-bdr.json'), 'utf8')); assert(F.length >= 6);
  for (const f of F) { w.__linkIn(f.d); d.querySelector('#bLinkJh').click(); o = w.__jhCalc(); const h = o.H[o.H.length - 1], x = o.dr(h); assert.strictEqual(h.TD, f.td, f.nama); for (const k of ['LR', 'FR', 'K']) f.dr[k] == null ? assert(Number.isNaN(x[k]), f.nama + k) : near(x[k], f.dr[k]); }
  // arah balik: baris "Depan rumah (acuan)" kembali menjadi luar, bukan ruang
  { const f = F.find(x => x.nama === 'JH joglo'); w.__linkIn(f.d); d.querySelector('#bLinkJh').click(); d.querySelector('#bJhToApp').click(); const G = JSON.parse(w.localStorage.getItem('pt-link-jh')).graph; assert.strictEqual(G.rooms.length, f.d.rooms.length); assert(G.links.some(l => l[0] === -1)); }
  // muatan rusak: bdr yang tidak sah diabaikan; nilai indikator kosong tidak menjadi 0
  const c = w.__linkClean({ design: [{ label: 'A', value: null }], rooms: [{ name: 'a' }, { name: 'b' }], bdr: { mode: 'teras', akar: 9 } }); assert.strictEqual(c.bdr, null); assert(Number.isNaN(c.design[0].value));
  // bahasa Inggris
  w.__ev(`JH={...jhBlank(),houses:${JSON.stringify([dasar, kecil])},cur:'Dasar',sample:false}; go("jh-res"); renderJhRes();`); w.skLang.set('en'); await tunggu(120); w.__ev('renderJhRes()'); await tunggu(120);
  { const e = d.querySelector('#jhRes').textContent.replace(/\s+/g, ' '); assert(/DR follows the dissertation/.test(e) && /Quote the form you use/.test(e) && /reference house/i.test(e) && !/ruang kunci|pembanding|disertasi/i.test(e.replace(/Rumah Jawa dasar/g, '')), e.slice(0, 900)); } w.skLang.set('id');
  assert.deepStrictEqual(errs, []); console.log('✔ v3.29.3: DR seperti disertasi, 1 ÷ DR seperti makalah 2014, TD dan DR sama dengan aplikasi asal'); process.exit(0);
}, 900);
