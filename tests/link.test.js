// Tautan Javanese House / Ruang Syntax → Studio Keputusan (pt-link-sk). Run: npm test
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = '<!doctype html><html><head></head><body>' + fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8') + '</body></html>';
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/scrollTo|window\.open/.test(e.message)) errs.push(e.message); });
const payload = { from: 'javanese-house', created: 1, name: 'Rumah uji', rooms: ['Teras', 'Ruang tamu', 'Ruang keluarga', 'Dapur', 'Kamar tidur'].map(n => ({ name: n, fn: 'lain' })),
  links: [[-1, 0], [0, 1], [1, 2], [2, 3], [2, 4], [3, 4]],
  design: [{ label: 'Mean depth', value: 2.2, type: 'c' }, { label: 'Integrasi rata-rata', value: 1.5, type: 'b' }],
  roomMetrics: [{ label: 'Depth', type: 'c' }, { label: 'Integrasi', type: 'b' }], roomValues: [[1, 0.9], [2, 1.4], [3, 2.1], [4, 1.2], [4, 1.1]] };
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://pindotutuko.id/wp-content/themes/pindotutuko/assets/apps/studio-keputusan/index.html?from=jh', virtualConsole: vc,
  beforeParse(w) { w.localStorage.setItem('pt-link-sk', JSON.stringify(payload)); w.open = () => ({}); } });
const w = dom.window; w.scrollTo = () => {};
const d = w.document, click = s => { const el = d.querySelector(s); assert(el, 'missing ' + s); el.click(); };
setTimeout(() => {
  assert(/Rumah uji/.test(d.querySelector('#linkIn').textContent), 'kartu tautan tampil');
  assert.strictEqual(w.location.search, '', 'parameter ?from dibersihkan');
  click('#bLinkJh'); const H = w.__jhCalc().H; assert.strictEqual(H.length, 1); assert.strictEqual(H[0].TD, 9); assert.strictEqual(H[0].R[0].name, 'Teras');
  click('#bLinkSx'); const sx = w.__sxCalc(); assert.strictEqual(sx.k, 6); assert(sx.connected);
  click('#bLinkTpAlt'); let tp = w.__tpCalc(); assert.strictEqual(tp.A.length, 1); assert.strictEqual(tp.C.length, 2); assert.strictEqual(tp.C[0].type, 'c');
  click('#bLinkTpRooms'); click('#bLinkTpRooms'); tp = w.__tpCalc(); assert(tp.ok); assert.strictEqual(tp.A.length, 5); assert.strictEqual(tp.rk[2], 1);
  // arah balik: modul Javanese House Depth → aplikasi Javanese House
  click('.rail button[data-step="jh-in"]'); click('#bJhToApp'); const back = JSON.parse(w.localStorage.getItem('pt-link-jh'));
  assert.strictEqual(back.graph.rooms.length, 5); assert.deepStrictEqual(back.graph.links.find(l => l[0] === -1), [-1, 0]); assert.strictEqual(back.graph.links.length, 5);
  click('.rail button[data-step="sx-in"]'); click('#bSxToApp'); const sb = JSON.parse(w.localStorage.getItem('pt-link-jh'));
  assert.strictEqual(sb.graph.rooms.length, 5); assert.strictEqual(sb.graph.links.length, 6);
  // 3.26: aplikasi lain dalam registri (Rancang Perumahan, Rumah Tradisional Indonesia, Lensa HBEs, CDL) — dua alternatif tanpa ruang → TOPSIS
  assert.deepStrictEqual(Object.keys(w.__linkApps).sort(), ['cdl', 'es', 'hbe', 'hn', 'jh', 'rp', 'rs']);
  const mk = (name, npv, cost) => ({ from: 'rancang-perumahan', created: 2, name, rooms: [], links: [], roomMetrics: [], roomValues: [], design: [{ label: 'NPV (Rp miliar)', value: npv, type: 'b', group: 'Rancang Perumahan' }, { label: 'Biaya per unit (Rp juta)', value: cost, type: 'c', group: 'Rancang Perumahan' }, { label: 'ROI (%)', value: 20, type: 'b', pick: false }] });
  w.__linkIn(mk('Tapak A', 9, 400)); assert(/Rancang Perumahan: Tapak A/.test(d.querySelector('#linkIn').textContent)); assert(!d.querySelector('#bLinkJh'), 'tanpa ruang: tombol graf tidak tampil');
  assert(/Kembali ke Rancang Perumahan/.test(d.querySelector('#bLinkBack').textContent));
  w.__tpReset(); click('#bLinkTpAlt'); w.__linkIn(mk('Tapak B', 6, 300)); click('#bLinkTpAlt');
  const t2 = w.__tpCalc(); assert.strictEqual(t2.A.length, 2); assert.strictEqual(t2.C.length, 2, 'indikator pick:false tidak ikut'); assert.strictEqual(t2.A[0].name, 'Tapak A (Rancang Perumahan)');
  assert.strictEqual(t2.C.find(c => /Biaya/.test(c.name)).type, 'c');
  // muatan rusak/berbahaya dibersihkan; kunci prototipe ditolak; kirim ulang nama sama mengganti sel lama
  assert.strictEqual(w.__linkClean({ design: [null] }), null); assert.strictEqual(w.__linkClean({ design: [{ value: 1 }] }), null);
  const cl = w.__linkClean({ from: 'x', design: [null, { label: 'A', value: '2', type: 'z' }], rooms: 'bukan larik', links: [[0, 9]], roomValues: null });
  assert.strictEqual(JSON.stringify(cl.design), JSON.stringify([{ label: 'A', value: 2, type: 'b', pick: true, group: '' }])); assert.strictEqual(cl.rooms.length, 0); assert.strictEqual(cl.links.length, 0);
  const one = mk('Tapak B', 7, 300); one.design.splice(1, 1); w.__linkIn(one); click('#bLinkTpAlt');
  const t3 = w.__tpCalc(); assert.strictEqual(t3.A.length, 2, 'nama sama: diperbarui, bukan ditambah');
  const st = JSON.parse(w.localStorage.getItem(Object.keys(w.localStorage).find(k => /topsis|tp/i.test(k) && /Tapak B/.test(w.localStorage.getItem(k))))), bId = st.alts.find(a => /Tapak B/.test(a.name)).id;
  assert.strictEqual(Object.keys(st.x).filter(k => k.startsWith(bId + '|')).length, 1, 'sel lama alternatif yang dikirim ulang dihapus');
  assert.deepStrictEqual(errs, []); console.log('Link checks passed'); process.exit(0);
}, 300);
