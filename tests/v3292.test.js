// v3.29.2: kanvas alur kerja di ponsel (skala terbaca, geser, sentuh), putuskan sambungan dengan tombol, template tanpa garis yang menembus widget
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs'), path = require('path'), assert = require('assert');
const src = fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8'), HOOK = 'linkBoot(); fillModSel(); syncAll();';
assert.strictEqual(src.split(HOOK).length, 2, 'titik sisip uji');
const errs = [], vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/scrollTo|getContext/.test(e.message)) errs.push(e.message); });
const dom = new JSDOM('<!doctype html><html><head></head><body>' + src.replace(HOOK, HOOK + ' window.__ev=c=>eval(c);') + '</body></html>', { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc });
const w = dom.window, d = w.document; w.scrollTo = () => {}; w.TextEncoder = TextEncoder; const tunggu = ms => new Promise(r => setTimeout(r, ms));
setTimeout(async () => {
  // setiap template: garis (kurva Bézier yang sama dengan gambar) tidak melewati ikon atau nama widget lain
  const T = JSON.parse(w.__ev(`JSON.stringify(Object.fromEntries(Object.entries(OWTPL).map(([k,t])=>{const g=t.b(); return [k,{n:g.nodes.map(({id,t,x,y})=>({id,t,x,y})),l:g.links}];})))`)); assert(Object.keys(T).length >= 8);
  for (const [k, g] of Object.entries(T)) { const N = Object.fromEntries(g.n.map(n => [n.id, n]));
    g.n.forEach((a, i) => g.n.slice(i + 1).forEach(b => assert(Math.abs(a.x - b.x) >= 80 || Math.abs(a.y - b.y) >= 100, `${k}: ${a.t} dan ${b.t} bertumpuk`))); g.n.forEach(n => assert(n.x >= 40 && n.x <= 960 && n.y >= 40, k + ': ' + n.t + ' di luar kanvas'));
    for (const l of g.l) { const a = N[l.a], b = N[l.b], x1 = a.x + 36, x2 = b.x - 36, dx = Math.max(40, Math.abs(x2 - x1) / 2);
      for (const n of g.n) { if (n === a || n === b) continue; for (let i = 0; i <= 80; i++) { const u = i / 80, v = 1 - u, x = v ** 3 * x1 + 3 * v * v * u * (x1 + dx) + 3 * v * u * u * (x2 - dx) + u ** 3 * x2, y = v ** 3 * a.y + 3 * v * v * u * a.y + 3 * v * u * u * b.y + u ** 3 * b.y;
        assert(Math.hypot(n.x - x, n.y - y) >= 33 && !(Math.abs(n.x - x) < 34 && y > n.y + 34 && y < n.y + 66), `${k}: garis ${a.t} → ${b.t} menembus ${n.t}`); } } } }
  // layar lebar: tetap selebar bingkai, tanpa tombol ponsel
  const pakai = c => w.__ev(c + '; go("ow-canvas"); renderOw();'), svg = () => d.querySelector('#owSvg');
  pakai('OW={...OWTPL.klaster.b(),sample:true}'); assert.strictEqual(svg().getAttribute('width'), '100%'); assert(!d.querySelector('#bOwFit')); assert(/touch-action:\s*manipulation/.test(svg().getAttribute('style')), 'halaman bisa digulir dari kanvas');
  // ponsel: 1.000 satuan = 860 px, nama widget ≥ 10 px; "Lihat semua" bolak-balik
  w.__ev('SVM.matches=true'); pakai(''); assert.strictEqual(svg().getAttribute('width'), '860'); assert.strictEqual(svg().getAttribute('viewBox').split(' ')[2], '1000');
  const nama = [...svg().querySelectorAll('.own text')].find(t => t.textContent === 'k-Means'); assert(+nama.getAttribute('font-size') * .86 >= 10); assert(svg().querySelectorAll('circle[fill="transparent"][data-owout]').length > 0, 'bidang sentuh titik keluaran');
  d.querySelector('#bOwFit').click(); assert.strictEqual(svg().getAttribute('width'), '100%'); assert.strictEqual(d.querySelector('#bOwFit').textContent, 'Perbesar'); d.querySelector('#bOwFit').click(); assert.strictEqual(svg().getAttribute('width'), '860');
  // kanvas kosong di ponsel: petunjuk muat di layar
  pakai('OW=owBlank()'); assert(/Kanvas masih kosong/.test(svg().textContent) && +svg().getAttribute('viewBox').split(' ')[2] <= Math.max(280, w.innerWidth) / .86 + 1); assert(!d.querySelector('#bOwFit')); w.__ev('SVM.matches=false');
  // memutus sambungan dengan tombol; widget tidak ikut terhapus
  pakai('OW={...OWTPL.klaster.b(),sample:true}; OW.sel=OW.links[0].id'); const n0 = w.__ev('OW.nodes.length'), l0 = w.__ev('OW.links.length'); assert(/Data → Impute/.test(d.querySelector('#owPanel').textContent.replace(/\s+/g, ' '))); d.querySelector('#bOwCut').click(); assert.strictEqual(w.__ev('OW.links.length'), l0 - 1); assert.strictEqual(w.__ev('OW.nodes.length'), n0); assert(!d.querySelector('#bOwCut'));
  // mengetuk latar melepas pilihan, menggeser latar tidak
  const latar = () => svg().querySelector('[data-owbg]'), kirim = (t, el, x, y) => { const e = new w.Event(t, { bubbles: true, cancelable: true }); Object.assign(e, { clientX: x, clientY: y, pointerId: 1 }); el.dispatchEvent(e); };
  w.__ev('OW.sel=OW.nodes[0].id; renderOw()'); kirim('pointerdown', latar(), 10, 10); kirim('pointermove', latar(), 90, 12); kirim('pointerup', latar(), 90, 12); assert(w.__ev('OW.sel'), 'geser: pilihan tetap'); kirim('pointerdown', latar(), 10, 10); kirim('pointercancel', latar(), 40, 10); assert(w.__ev('OW.sel'), 'geser asli peramban: pilihan tetap');
  kirim('pointerdown', latar(), 10, 10); kirim('pointerup', latar(), 11, 11); assert.strictEqual(w.__ev('OW.sel'), null, 'ketuk: pilihan lepas');
  // sentuhan pada widget tidak menggulir halaman, sentuhan pada latar boleh
  const sentuh = el => { const e = new w.Event('touchstart', { bubbles: true, cancelable: true }); el.dispatchEvent(e); return e.defaultPrevented; }; assert(sentuh(svg().querySelector('[data-own]'))); assert(!sentuh(latar()));
  // terjemahan
  w.__ev('SVM.matches=true'); w.skLang.set('en'); await tunggu(20); assert(/Swipe the canvas/.test(d.querySelector('.owzbar').textContent) && d.querySelector('#bOwFit').textContent === 'View all'); w.skLang.set('id'); w.__ev('SVM.matches=false');
  // keterangan jumlah di bawah widget ikut diterjemahkan
  pakai('OW={...OWTPL.klaster.b(),sample:true}'); await tunggu(400); w.skLang.set('en'); await tunggu(400); { const T = [...svg().querySelectorAll('text')].map(t => t.textContent.trim()); assert(T.includes('40 rows') && !T.some(t => /\bbaris\b/.test(t)), T.join(' | ')); } w.skLang.set('id'); await tunggu(100);
  assert.deepStrictEqual(errs, []); console.log('✔ v3.29.2: kanvas di ponsel, putuskan sambungan, template tanpa garis menembus widget'); process.exit(0);
}, 900);
