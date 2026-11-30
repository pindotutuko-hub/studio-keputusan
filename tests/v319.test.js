// v3.19: data panel gaya EViews — angka acuan dari statsmodels 0.14 / linearmodels (Python), data contoh bawaan (6 provinsi × 2019–2024)
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = '<!doctype html><html><head></head><body>' + fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8') + '</body></html>';
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/scrollTo/.test(e.message)) errs.push(e.message); });
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc });
const w = dom.window; w.scrollTo = () => {};
const near = (a, b, t = 1e-6, m = '') => assert(Math.abs(a - b) <= t * Math.max(1, Math.abs(b)), `${m} ${a} != ${b}`);
const nearA = (a, b, t, m) => b.forEach((v, i) => near(a[i], v, t, m + '[' + i + ']'));
setTimeout(() => {
  const T = w.__SCI_TOOLS, tool = id => T.sains.find(t => t.id === id), ex = t => Object.fromEntries(t.f.map(f => [f[0], f[3]])), P = w.__PNL;
  const pn = tool('panel'), L = pn.f[0][3].split('\n').slice(1).map(l => l.split(';')), R = L.map(r => ({ u: r[0], t: r[1], y: +r[2], x: [+r[3], +r[4]] }));
  const E = P.estimate(R), b = m => m.coef.map(c => c.b), se = m => m.coef.map(c => c.se);
  // CEM = statsmodels OLS
  nearA(b(E.cem), [10.54252541, -1.23788545, -0.4790689456], 1e-8, 'cem.b'); nearA(se(E.cem), [1.065410098, 0.3549092491, 0.1440348104], 1e-8, 'cem.se');
  near(E.cem.st.r2, 0.4947232258, 1e-8); near(E.cem.st.ar2, 0.464100391, 1e-8); near(E.cem.st.F, 16.15536998, 1e-8); near(E.cem.st.ll, -50.83043238, 1e-8); near(E.cem.st.aic, 2.990579577, 1e-8); near(E.cem.st.sc, 3.122539488, 1e-8);
  // FEM = linearmodels PanelOLS(entity_effects); statistik = LSDV
  nearA(b(E.fem).slice(1), [-0.6913062135, -0.3210964569], 1e-8, 'fem.b'); nearA(se(E.fem).slice(1), [0.1835630254, 0.04712538301], 1e-8, 'fem.se');
  near(E.chow.F, 70.33236841, 1e-8, 'chow'); near(E.fem.st.r2, 0.9627359189, 1e-8); near(E.fem.st.ar2, 0.9534198986, 1e-8); near(E.fem.st.F, 103.3419733, 1e-8);
  // FEM dua arah = PanelOLS(entity_effects, time_effects)
  nearA(b(E.fem2).slice(1), [-1.712496107, -0.3449520116], 1e-8, 'fem2.b'); nearA(se(E.fem2).slice(1), [0.6310210065, 0.04361961858], 1e-8, 'fem2.se');
  near(E.redund.unit.F, 88.37234128, 1e-8); near(E.redund.tahun.F, 3.086894224, 1e-8); near(E.redund.gabung.F, 49.81465037, 1e-8);
  // REM Swamy–Arora = linearmodels RandomEffects; Hausman dan LM (Breusch–Pagan/Baltagi–Li) manual numpy
  nearA(b(E.rem), [8.292552414, -0.7135686664, -0.3228701721], 1e-8, 'rem.b'); near(E.rem.th, 0.8899149233, 1e-8); near(E.haus.H, 1.288779566, 1e-7); near(E.lm.LM, 61.26564189, 1e-8);
  assert.strictEqual(P.choose(E).pick, 'REM');
  // galat baku robust HC1 dan klaster (statsmodels, koreksi Stata)
  const Er = P.estimate(R, { se: 'robust' }), Ec = P.estimate(R, { se: 'klaster' });
  nearA(se(Er.cem), [1.04690773, 0.2996156897, 0.165122331], 1e-8, 'cem.HC1'); nearA(se(Ec.cem), [1.768300577, 0.5584291154, 0.1791177868], 1e-8, 'cem.cl');
  nearA(se(Er.fem), [0.4909156996, 0.1640038042, 0.03625563606], 1e-8, 'fem.HC1'); nearA(se(Ec.fem), [0.335363554, 0.07862018170, 0.05587039783], 1e-8, 'fem.cl');
  // uji asumsi: scipy jarque_bera, het_breuschpagan(robust=True), VIF, Wald termodifikasi, Wooldridge (statsmodels cluster)
  near(P.jb(E.cem.e).JB, 3.126001442, 1e-8); near(P.bp(E.R, E.cem.e).LM, 10.28157811, 1e-8); near(P.vif(E.R, ['a', 'b'])[0].vif, 1.085916552, 1e-8);
  near(P.mwald(E, E.fem.e).W, 24.26862645, 1e-8); near(P.wooldridge(E).F, 1.773292091, 1e-8);
  // alat: keluaran
  const r = pn.run(ex(pn)); assert(/REM \(random effect\)/.test(r.html) && /Durbin–Watson/.test(r.html) && /Jarque–Bera/.test(r.html) && /Wooldridge/.test(r.html));
  assert(/Efek tetap per tahun/.test(pn.run({ ...ex(pn), model: 'FEM dua arah (efek unit + tahun)', se: 'Klaster per unit' }).html));
  // panel tak seimbang: REM tidak ada → Chow signifikan → FEM
  const Ru = R.filter((_, i) => i !== 3); const Eu = P.estimate(Ru); assert(!Eu.balanced && !Eu.rem && P.choose(Eu).pick === 'FEM');
  // tabel panel: pivot, xtsum, konversi lebar → panjang
  const tb = tool('paneltab'), rt = tb.run(ex(tb)); assert(/panel seimbang, lengkap/.test(rt.html) && /<svg/.test(rt.html));
  const TT = P.table(L, ['provinsi', 'tahun', 'TPT', 'upah', 'g'], null), p0 = TT.per[0];
  near(p0.overall.mean, R.reduce((s, r) => s + r.y, 0) / 36, 1e-12); near(p0.pivot[0][0], 5.1, 1e-12);
  const wideIn = 'unit;2019;2020;2021\nA;1;2;3\nB;4;;6\nB;7;8;9'; const rw = tb.run({ data: wideIn, fmt: 'Lebar (unit;tahun1;tahun2…)', var: '', wname: 'y' });
  assert(/Duplikat/.test(rw.html)); const TW = P.table(w.__SKX.rows(wideIn).slice(1), ['unit', '2019', '2020', '2021'], 'y'); assert.strictEqual(TW.dup.length, 3);
  const T2 = P.table([['A', '2019', '1'], ['A', '2020', '3'], ['B', '2019', '5']], ['u', 't', 'y'], null); assert(!T2.balanced); near(T2.per[0].between.sd, Math.sqrt(4.5), 1e-12);
  assert(/Baltagi, B\. H\., &amp; Li, Q\. \(1990\)/.test(html) && /Drukker/.test(html));
  assert.deepStrictEqual(errs, []); console.log('v3.19 OK'); process.exit(0);
}, 1500);
