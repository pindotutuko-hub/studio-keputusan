// v3.20: deret waktu & akar unit panel — angka acuan dari R 4.3 (plm 2.6-3, stats::arima) dan statsmodels 0.14 (Python), data contoh bawaan
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = '<!doctype html><html><head></head><body>' + fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8') + '</body></html>';
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/scrollTo/.test(e.message)) errs.push(e.message); });
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc });
const w = dom.window; w.scrollTo = () => {};
const near = (a, b, t = 1e-6, m = '') => assert(Math.abs(a - b) <= t * Math.max(1, Math.abs(b)), `${m} ${a} != ${b}`);
const nearA = (a, b, t, m) => b.forEach((v, i) => near(a[i], v, t, m + '[' + i + ']'));
const RV = {"llc": [-1.03197860771], "ips": [2.31245831159], "madwu": [3.97629474311], "pm": [-2.12551088053], "inv": [2.57616674001], "logit": [2.48815217043], "hadri": [39.8191313861], "llcT": [-1.26347342084], "ipsT": [-0.755474123822], "hadriT": [9.82862934263], "dh": [2.70907907575], "dhb": [3.80933619317], "a1": [0.750782388111, 5.00731650938, -30.4552674384, 0.0824453118125, 0.197465214004, 4.6039087373, 4.70444505887, 0.39921221898, 0.499202739596], "a2": [-31.0934961904, 4.57340416916, 4.65294021862, 4.71411747304, 0.406294501958, 0.518815260977, 0.579528326894], "acf": [0.752033686017, 0.532886747044, 0.443184314749, 0.327734385253], "pacf": [0.752033686017, -0.0751945416845, 0.159379649651, -0.111736392653]}, PV = {"adf": [-2.72056157974, 0.0705472992262, 0.0, -2.91193940938], "adf2": [-5.97372397624, 2.49427914663e-06, 1.0], "kpss": [0.37668958888, 4.0], "coint": [-4.13815241923, 0.00451765056542], "granger": [0.291097854764, 0.748629828748], "varB": [1.80758862313, 0.802165456111, 0.0435888718846, -0.0106343381296, -0.0461714500898, -0.15170780626, -0.0176705625178], "varse": [0.875071164289, 0.0946286853723, 0.135156773353, 0.0751673695144, 0.100966675568, 0.13228059893, 0.0738829595327], "varic": [-5.26135174087, -4.51532927154, -4.97076092174, 0.00520672218485, -73.3161042923], "selaic": [-4.1376222745, -5.18846714531, -5.16386473969, -5.0770386274, -5.00009196052], "irf": [0.128800677513, -0.0101486450651, -0.0201126947461, -0.000444176579632, -0.0183710078788, -0.00964921888072, 0.00277757836898, 0.0109535579781, -0.00959490531981], "fevd": [0.11696365889, 0.280183568433, 0.602852772677], "vg": [0.304124803263, 0.738213737957], "roots": [1.44304481183, 1.71313014788, 1.71313014788, 2.06979863093, 5.78584216806, 5.78584216806]};
setTimeout(() => {
  const T = w.__SCI_TOOLS.sains, tool = id => T.find(t => t.id === id), ex = t => Object.fromEntries(t.f.map(f => [f[0], f[3]])), S = w.__TS;
  const panTxt = tool('panelur').f[0][3].split('\n').slice(1).map(l => l.split(';')), U = [...new Set(panTxt.map(r => r[0]))];
  const ser = j => U.map(u => ({ u, x: panTxt.filter(r => r[0] === u).map(r => +r[j]) }));
  // akar unit panel = plm::purtest(dfcor = TRUE, p.approx = "MacKinnon1994")
  const P1 = S.purtest(ser(2), { exo: 'intercept', lags: 'SIC', pmax: 4 });
  near(P1.llc.stat, RV.llc[0], 1e-8, 'llc'); near(P1.ips.stat, RV.ips[0], 1e-8, 'ips'); near(P1.madwu.stat, RV.madwu[0], 1e-8, 'madwu'); near(P1.pm.stat, RV.pm[0], 1e-8, 'Pm');
  near(P1.invnormal.stat, RV.inv[0], 1e-7, 'invnormal'); near(P1.logit.stat, RV.logit[0], 1e-8, 'logit'); near(P1.hadri.stat, RV.hadri[0], 1e-8, 'hadri');
  const P2 = S.purtest(ser(2), { exo: 'trend', lags: 'AIC', pmax: 4 }); near(P2.llc.stat, RV.llcT[0], 1e-8, 'llcT'); near(P2.ips.stat, RV.ipsT[0], 1e-8, 'ipsT'); near(P2.hadri.stat, RV.hadriT[0], 1e-8, 'hadriT');
  // Dumitrescu–Hurlin = plm::pgrangertest
  const G = S.pgranger(U.map(u => { const R = panTxt.filter(r => r[0] === u); return { y: R.map(r => +r[2]), x: R.map(r => +r[3]) }; }), 2); near(G.Ztilde, RV.dh[0], 1e-8, 'DH Z~'); near(G.Zbar, RV.dhb[0], 1e-8, 'DH Zbar');
  // Engle–Granger = statsmodels.coint (Aceh)
  const R0 = panTxt.filter(r => r[0] === 'Aceh'), C = S.coint(R0.map(r => +r[2]), R0.map(r => [+r[3]])); near(C.stat, PV.coint[0], 1e-8, 'coint'); near(C.p, PV.coint[1], 1e-7, 'coint p');
  // deret waktu
  const tsTxt = tool('arima').f[0][3].split('\n').slice(1).map(l => l.split(';').slice(1).map(Number)), col = k => tsTxt.map(r => r[k]);
  const A = S.adf(col(0), { reg: 'c', autolag: 'aic' }); nearA([A.stat, A.p, A.lag, A.crit[1]], PV.adf, 1e-8, 'adf');
  const A2 = S.adf(col(1), { reg: 'ct', autolag: 'bic' }); near(A2.stat, PV.adf2[0], 1e-8); near(A2.p, PV.adf2[1], 1e-6); assert.strictEqual(A2.lag, PV.adf2[2]);
  const K = S.kpss(col(0), { reg: 'c' }); near(K.stat, PV.kpss[0], 1e-8, 'kpss'); assert.strictEqual(K.lags, PV.kpss[1]);
  const g = S.granger(col(0), col(1), 2); near(g.F, PV.granger[0], 1e-8, 'granger'); near(g.p, PV.granger[1], 1e-8);
  // VAR = statsmodels VAR
  const Y = tsTxt, f = S.varFit(Y, 2); nearA(f.B.map(r => r[0]), PV.varB, 1e-8, 'varB'); nearA(f.se.map(r => r[1]), PV.varse, 1e-8, 'varse'); nearA([f.aic, f.bic, f.hqic, f.fpe, f.llf], PV.varic, 1e-8, 'varic');
  nearA(S.varSelect(Y, 4).map(r => r.aic), PV.selaic, 1e-8, 'select'); nearA(S.irf(f, 4).Theta[4].flat(), PV.irf, 1e-8, 'irf'); nearA(S.fevd(f, 5)[2][4], PV.fevd, 1e-8, 'fevd');
  const vg = S.varGranger(f, 0, [1]); near(vg.F, PV.vg[0], 1e-8); near(vg.p, PV.vg[1], 1e-8);
  // ARIMA = R arima(method = "ML")
  const M1 = S.arima(col(0), { p: 1, d: 0, q: 0 }); nearA(M1.coef, RV.a1.slice(0, 2), 2e-6, 'ar1'); near(M1.loglik, RV.a1[2], 1e-8, 'll'); nearA(M1.se, RV.a1.slice(3, 5), 5e-4, 'se');
  const F1 = M1.forecast(2); nearA(F1.map(o => o.f), RV.a1.slice(5, 7), 1e-6, 'fc'); nearA(F1.map(o => o.se), RV.a1.slice(7, 9), 1e-6, 'fcse');
  const M2 = S.arima(col(0), { p: 1, d: 1, q: 1 }); assert(M2.loglik >= RV.a2[0] - 1e-6, 'arima(1,1,1) ll'); const F2 = M2.forecast(3); nearA(F2.map(o => o.f), RV.a2.slice(1, 4), 1e-4, 'fc2'); nearA(F2.map(o => o.se), RV.a2.slice(4, 7), 1e-4, 'fcse2');
  nearA(S.acf(col(0), 4).slice(1), RV.acf, 1e-10, 'acf'); nearA(S.pacf(col(0), 4), RV.pacf, 1e-10, 'pacf');
  near(S.qnorm(0.025), -1.959963984540054, 1e-12); near(S.pnorm(-6), 9.865876450376946e-10, 1e-12);
  // alat: keluaran
  const out = id => tool(id).run(ex(tool(id))).html;
  assert(/I\(1\) — stasioner pada beda pertama/.test(out('panelur'))); assert(/Dumitrescu/.test(out('panelcoint'))); assert(/KPSS/.test(out('tsur')));
  assert(/Ljung–Box/.test(out('arima'))); assert(/Granger-menyebabkan|terima H0/.test(out('granger'))); assert(tool('var').run({ ...ex(tool('var')), sel: 'Tetap', p: '2' }).html.includes((1 / PV.roots[0]).toFixed(4).replace('.', ',')), 'modulus akar invers'); assert(/Stabil/.test(out('var')) && /ya \(semua akar invers/.test(out('var')));
  assert(/Hadri, K\. \(2000\)/.test(html) && /Dumitrescu, E\.-I\./.test(html));
  assert.deepStrictEqual(errs, []); console.log('v3.20 OK'); process.exit(0);
}, 1500);
