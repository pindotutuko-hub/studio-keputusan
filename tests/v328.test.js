// v3.28: dendrogram alur kerja (warna per klaster, sumbu, label, legenda, cabang bertinggi nol tersambung) + laporan alur kerja Excel/DOCX
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = '<!doctype html><html><head></head><body>' + fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8') + '</body></html>';
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/scrollTo/.test(e.message)) errs.push(e.message); });
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc });
const w = dom.window; w.scrollTo = () => {}; w.TextEncoder = TextEncoder; const d = w.document;
const click = s => { const el = d.querySelector(s); assert(el, 'missing ' + s); el.click(); };
setTimeout(async () => {
  const fs0 = d.querySelector('[data-setup="full"]'); if (fs0) fs0.click();
  const b = d.createElement('button'); b.dataset.modgo = 'orange'; d.body.appendChild(b); b.click(); b.remove();
  click('[data-owtpl="klaster"]');
  const ow = w.__OW(), hc = ow.nodes.find(n => n.t === 'hclust'), r = w.__owEval(hc.id);
  assert(r.Z && r.k === 4, 'hclust k=4');
  const n = r.keep.length, labels = r.keep.map(i => 'K' + i), svg = w.__owReport.dendro(r.Z, n, labels, 4, { method: 'ward', methodName: 'Ward' });
  assert(/Tinggi penggabungan \(jarak Ward\)/.test(svg), 'judul sumbu');
  assert((svg.match(/C\d · \d+ kasus/g) || []).length === 4, 'legenda 4 klaster');
  const lab = w.__v27.cutTree(r.Z, n, 4), cnt = [0, 0, 0, 0]; lab.forEach(c => cnt[c]++); cnt.forEach((c, i) => assert(svg.includes(`C${i + 1} · ${c} kasus`), 'jumlah anggota C' + (i + 1)));
  if (n <= 300) assert.strictEqual((svg.match(/rotate\(90\)/g) || []).length + (svg.match(/text-anchor="middle" font-size="(10|8\.5)" fill="var\(--ink\)"/g) || []).length >= n, true, 'label setiap kasus');
  // cabang bertinggi nol tetap tampak (titik gabung minimal 3 satuan di atas anak)
  const Z0 = [[0, 1, 0], [2, 3, 0], [4, 5, 1]], s0 = w.__owReport.dendro(Z0, 4, ['a', 'b', 'c', 'd'], 2, { method: 'average' });
  const ds = [...s0.matchAll(/<path d="M([\d.]+) ([\d.]+)V([\d.]+)H/g)].map(m => [+m[2], +m[3]]); assert(ds.length === 3 && ds.slice(0, 2).every(([y0, y1]) => y0 - y1 >= 3 - 1e-9), 'tinggi nol tersambung');
  // laporan
  const M = w.__owReport.model(); assert(M.widgets.length === ow.nodes.length, 'semua widget');
  const H = M.widgets.find(x => x.name === 'Hierarchical Clustering'); assert(H, 'widget hclust');
  assert(H.figs.length >= 1 && /Dendrogram/.test(H.figs[0].title), 'gambar dendrogram'); assert(H.kpis.some(k => k[0] === 'Klaster' && k[1] === '4'), 'kpi klaster');
  assert(H.tables.some(t => t.title === 'Keanggotaan klaster' && t.rows.length === 5), 'tabel keanggotaan'); assert(H.tables.some(t => /Klaster/.test(t.title) && t.rows[0].includes('Klaster')), 'data keluaran');
  assert(H.settings.some(([k, v]) => /Penghubung/.test(k) && v === 'Ward'), 'pengaturan');
  const X = w.__owReport.xlsx(M); assert(X[0] === 0x50 && X[1] === 0x4b, 'xlsx zip');
  const Dx = await w.__owReport.docx(M); const txt = Buffer.from(Dx).toString('latin1');
  assert(Dx[0] === 0x50 && /word\/document\.xml/.test(txt), 'docx'); assert(/Dendrogram klasterisasi hierarki \(Hierarchical Clustering\)/.test(txt) && /Keanggotaan klaster/.test(txt), 'isi docx');
  assert(d.querySelector('#bOwXlsx') && d.querySelector('#bOwDocx'), 'tombol laporan');
  assert.deepStrictEqual(errs, []); console.log('v3.28 OK'); process.exit(0);
}, 1500);
