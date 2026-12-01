// v3.25: Pusat Visualisasi (katalog semua grafik) + 17 jenis grafik baru di Galeri — KDE dibandingkan dengan numpy/scipy gaussian_kde (lebar pita Silverman = R bw.nrd0)
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = '<!doctype html><html><head></head><body>' + fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8') + '</body></html>';
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/scrollTo/.test(e.message)) errs.push(e.message); });
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc });
const w = dom.window; w.scrollTo = () => {}; const d = w.document;
const near = (a, b, t = 1e-9, m = '') => assert(Math.abs(a - b) <= t * Math.max(1, Math.abs(b)), `${m} ${a} != ${b}`);
setTimeout(() => {
  const V = w.__VX, a = [3.1, 4.7, 2.2, 5.9, 4.4, 3.8, 6.5, 2.9, 4.1, 5.2];
  near(V.bw(a), 0.7627991776551591, 1e-12, 'bandwidth Silverman'); [0.09998846486908537, 0.22900437062908863, 0.2158073692629393, 0.14547361633182623].forEach((v, i) => near(V.kde(a, [2, 3.5, 5, 6])[i], v, 1e-12, 'kde ' + i));
  const R = V.squarify([6, 6, 4, 3, 2, 2, 1], 0, 0, 600, 400), area = R.reduce((s, r) => s + r.w * r.h, 0); near(area, 240000, 1e-9, 'luas treemap'); near(R[0].w * R[0].h, 240000 * 6 / 24, 1e-9, 'luas sebanding nilai');
  assert(R.every(r => r.x >= -1e-9 && r.y >= -1e-9 && r.x + r.w <= 600 + 1e-9 && r.y + r.h <= 400 + 1e-9), 'di dalam bidang'); assert(Math.max(...R.slice(0, 4).map(r => Math.max(r.w / r.h, r.h / r.w))) < 3, 'mendekati persegi');
  const D = w.__parseText('Kota\tZona\tHDD\tCDD\tU\tPemanasan\nA1\tZ1\t600\t900\t0.2\t5\nA2\tZ1\t700\t850\t0.3\t7\nA3\tZ1\t650\t800\t0.5\t9\nB1\tZ2\t1500\t600\t0.2\t20\nB2\tZ2\t1700\t500\t0.4\t28\nB3\tZ2\t1600\t650\t0.6\t35\nC1\tZ3\t3000\t200\t0.3\t60\nC2\tZ3\t3200\t150\t0.5\t75');
  const K = ['stack100', 'pareto', 'waterfall', 'dumbbell', 'slope', 'treemap', 'sunburst', 'violin', 'ridge', 'qq', 'bubble', 'corr', 'sankey', 'parallel', 'zone', 'facet', 'som'];
  K.forEach(k => { const s = w.__drawChart(k, D, { sort: true, vals: true, w: 720 }); assert(/^<svg/.test(s), 'grafik ' + k + ': ' + s.slice(0, 80)); assert(/^<svg class="chthumb"/.test(w.__CH.thumb(k)), 'thumb ' + k); });
  assert(/6 bidang|path/.test(w.__drawChart('zone', D, { w: 720 })) && (w.__drawChart('zone', D, { w: 720 }).match(/stroke-linejoin="round"/g) || []).length === 3, 'zona dari kolom teks berkategori sedikit');
  assert(/Sankey butuh dua kolom teks/.test(w.__drawChart('sankey', w.__parseText('A\tB\nx\t1\ny\t2'), { w: 720 })));
  d.querySelector('[data-modgo="vizcat"]').click();
  setTimeout(() => {
    const box = d.getElementById('v27_vc_cat'), n = box.querySelectorAll('.ct').length; assert(n >= 65, 'katalog ' + n); assert(box.querySelectorAll('.ct svg.chthumb').length === n, 'semua kartu bergambar');
    assert(/Pusat Visualisasi/.test(box.textContent) && box.querySelectorAll('.ct.ctgo').length >= 35, 'kartu metode lain');
    const q = box.querySelector('#chQ'); q.value = 'sankey'; q.dispatchEvent(new w.Event('input', { bubbles: true })); assert.strictEqual(d.querySelectorAll('#v27_vc_cat .ct').length, 1, 'pencarian');
    assert(/Silverman, B\. W\. \(1986\)/.test(html) && /Bruls, M\., Huizing, K\., &amp; van Wijk/.test(html) && /Inselberg, A\. \(1985\)/.test(html));
    assert.deepStrictEqual(errs, []); console.log('v3.25 OK'); process.exit(0);
  }, 300);
}, 1500);
