// v3.22: ARDL & uji bounds, GARCH — angka acuan dari statsmodels 0.14 (ARDL/UECM, het_arch) dan arch 9 (Python), data contoh bawaan
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = '<!doctype html><html><head></head><body>' + fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8') + '</body></html>';
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/scrollTo/.test(e.message)) errs.push(e.message); });
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc });
const w = dom.window; w.scrollTo = () => {};
const near = (a, b, t = 1e-6, m = '') => assert(Math.abs(a - b) <= t * Math.max(1, Math.abs(b)), `${m} ${a} != ${b}`);
const nearA = (a, b, t, m) => b.forEach((v, i) => near(a[i], v, t, m + '[' + i + ']'));
const PV = {"b": [0.169538542683, 0.402768266371, 0.0670168942313, 0.856392563193, -0.394154638061, 0.0389459819777, -0.0261337701298], "se": [0.0649914340414, 0.11274275265, 0.082743821285, 0.102030143913, 0.139490674067, 0.0663318948632, 0.0646409626079], "ic": [-423.483522802, -404.629852189, -415.936052145, 219.741761401], "F": [6.66478454193, 0.000240906884882, 0.00203065856906], "cv": [2.7295224, 3.2290217, 4.3110408, 5.7599206, 3.7471556, 4.3222818, 5.5425521, 7.1435458], "lr": [0.871793640588, 0.0241641894866], "lrse": [0.0741410173833, 0.0907277582356], "ect": [-0.530214839398, 0.119259009209], "F5": [6.58957175468], "selaic": [-419.21318937], "g": [0.0892403973626, 0.390648277625, 0.179666641053, 0.566828852829], "gll": [-802.862616819], "gse": [0.051497134856, 0.155693545614, 0.0668627733389, 0.145022055807], "gfc": [1.8630455378, 1.78140337649, 1.72045787096], "gjr": [0.0950468603137, 0.364334176935, 0.197970351113, -0.0468694419528, 0.590042276865], "gjrll": [-802.737672523], "lm": [34.1369673513, 2.23608455208e-06]};
setTimeout(() => {
  const T = w.__SCI_TOOLS.sains, tool = id => T.find(t => t.id === id), ex = t => Object.fromEntries(t.f.map(f => [f[0], f[3]])), S = w.__TS, PSS = w.__PSS;
  const D = tool('ardl').f[0][3].split('\n').slice(1).map(l => l.split(';').slice(1).map(Number)), y = D.map(r => r[0]), X = D.map(r => [r[1], r[2]]);
  const A = S.ardl(y, X, 2, [1, 1], 'c'); nearA(A.b, PV.b, 1e-8, 'ardl b'); nearA(A.se, PV.se, 1e-8, 'ardl se'); nearA([A.aic, A.bic, A.hqic, A.llf], PV.ic, 1e-10, 'ardl ic');
  nearA(A.lr.map(o => o.th), PV.lr, 1e-8, 'long run'); nearA(A.lr.map(o => o.se), PV.lrse, 1e-8, 'long run se');
  const B = S.bounds(y, X, 2, [1, 1], 3, PSS); nearA([B.F, B.pI0, B.pI1], PV.F, 1e-8, 'bounds'); nearA([...B.lower, ...B.upper], PV.cv, 1e-12, 'bounds cv'); nearA([B.ect, B.ectSe], PV.ect, 1e-8, 'ect');
  near(S.bounds(y, X, 2, [1, 1], 5, PSS).F, PV.F5[0], 1e-8, 'bounds case 5'); near(S.ardl(y, X, 1, [1, 2], 'c', 3).aic, PV.selaic[0], 1e-10, 'aic hold_back');
  const r = tool('garch').f[0][3].split('\n').slice(1).map(l => +l.split(';')[1]);
  const G = S.garch(r, { p: 1, o: 0, q: 1 }); nearA(G.params, PV.g, 2e-6, 'garch'); near(G.loglik, PV.gll[0], 1e-9, 'garch ll'); nearA(G.seR, PV.gse, 1e-4, 'garch se'); nearA(G.forecast(3), PV.gfc, 1e-6, 'garch fc');
  const G2 = S.garch(r, { p: 1, o: 1, q: 1 }); nearA(G2.params, PV.gjr, 2e-6, 'gjr'); near(G2.loglik, PV.gjrll[0], 1e-9, 'gjr ll');
  const m = r.reduce((a, b) => a + b, 0) / r.length, L = S.archLM(r.map(v => v - m), 5); nearA([L.LM, L.p], PV.lm, 1e-8, 'arch lm');
  const ha = tool('ardl').run(ex(tool('ardl'))).html; assert(/Uji kointegrasi bounds/.test(ha) && /Koefisien jangka panjang/.test(ha) && /ECT/.test(ha));
  const hg = tool('garch').run(ex(tool('garch'))).html; assert(/Volatilitas bersyarat/.test(hg) && /ARCH-LM/.test(hg));
  assert(/Pesaran, M\. H\., Shin, Y\., &amp; Smith, R\. J\. \(2001\)/.test(html) && /Bollerslev, T\. \(1986\)/.test(html));
  assert.deepStrictEqual(errs, []); console.log('v3.22 OK'); process.exit(0);
}, 1500);
