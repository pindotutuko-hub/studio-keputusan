// v3.21: Johansen, VECM, selang kepercayaan IRF — angka acuan dari statsmodels 0.14 (dicek silang dengan R urca::ca.jo), data contoh bawaan
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = '<!doctype html><html><head></head><body>' + fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8') + '</body></html>';
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/scrollTo/.test(e.message)) errs.push(e.message); });
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc });
const w = dom.window; w.scrollTo = () => {};
const near = (a, b, t = 1e-6, m = '') => assert(Math.abs(a - b) <= t * Math.max(1, Math.abs(b)), `${m} ${a} != ${b}`);
const nearA = (a, b, t, m) => b.forEach((v, i) => near(a[i], v, t, m + '[' + i + ']'));
const PV = {"eig": [0.244639439872, 0.14460258079, 0.0020682294216], "tr": [34.2279250606, 12.3442387702, 0.161488950609], "mx": [21.8836862904, 12.1827498196, 0.161488950609], "cvt": [29.7961, 15.4943, 3.8415], "cvm": [21.1314, 14.2639, 3.8415], "tr_n2": [38.6297360072, 13.5842481415, 0.64532672989], "beta": [1.0, -0.933209078648, 0.0563763116871], "alpha": [-0.540492973807, 0.0248334658933, -0.376768224514], "seA": [0.17145720515, 0.144698144408, 0.236458846601], "seB": [0.0617741323486, 0.0750284872264], "gamma0": [0.0925951015925, -0.327145698447, -0.104624757253], "seG0": [0.160983630731, 0.188440478564, 0.0828388592292], "const": [0.231442186378, 0.00450096720517, 0.163430012529], "llf": [595.733883439], "beta_ci": [1.0, -1.10134625844, 0.298858741443, -0.823558568487], "llf_ci": [584.380444064], "irfse3": [0.0771633975881, 0.0679852186864, 0.0628278526127, 0.0355611269572, 0.032619486469, 0.026101096786, 0.0781433200687, 0.0702704244586, 0.0619470087866], "irfse0": [0.0397390012486, 0.0, 0.0, 0.0377955529623, 0.026702858562, 0.0, 0.0667462125705, 0.0655424416923, 0.045876731727]};
setTimeout(() => {
  const T = w.__SCI_TOOLS.sains, tool = id => T.find(t => t.id === id), ex = t => Object.fromEntries(t.f.map(f => [f[0], f[3]])), S = w.__TS;
  const Y = tool('vecm').f[0][3].split('\n').slice(1).map(l => l.split(';').slice(1).map(Number));
  const J = w.__vecmCheck(Y);
  nearA(J.j.lam, PV.eig, 1e-9, 'eig'); nearA(J.j.tests.map(t => t.trace), PV.tr, 1e-9, 'trace'); nearA(J.j.tests.map(t => t.maxeig), PV.mx, 1e-9, 'max');
  nearA(J.j.tests.map(t => t.cvt[1]), PV.cvt, 1e-12, 'cvt'); nearA(J.j.tests.map(t => t.cvm[1]), PV.cvm, 1e-12, 'cvm'); nearA(J.jn2.tests.map(t => t.trace), PV.tr_n2, 1e-8, 'trace n');
  const V = J.v; nearA(V.beta.map(r => r[0]), PV.beta, 1e-9, 'beta'); nearA(V.alpha.map(r => r[0]), PV.alpha, 1e-9, 'alpha'); nearA(V.seA.map(r => r[0]), PV.seA, 1e-9, 'seA'); nearA(V.seB.slice(1).map(r => r[0]), PV.seB, 1e-9, 'seB');
  nearA(V.gamma[0].slice(0, 3), PV.gamma0, 1e-9, 'gamma'); nearA(V.seG[0].slice(0, 3), PV.seG0, 1e-9, 'seG'); nearA(V.gamma.map(r => r[3]), PV.const, 1e-9, 'const'); near(V.llf, PV.llf[0], 1e-10, 'llf');
  nearA(J.vci.beta.map(r => r[0]), PV.beta_ci, 1e-8, 'beta ci'); near(J.vci.llf, PV.llf_ci[0], 1e-10, 'llf ci');
  const ts = tool('var').f[0][3].split('\n').slice(1).map(l => l.split(';').slice(1).map(Number)), f = S.varFit(ts, 2), se = S.irfSE(f, 6).se;
  nearA(se[3].flat(), PV.irfse3, 1e-9, 'irf se 3'); nearA(se[0].flat(), PV.irfse0, 1e-9, 'irf se 0');
  const hv = tool('vecm').run(ex(tool('vecm'))).html; assert(/Rank dipakai<\/span><b>1/.test(hv) && /ECT1 = /.test(hv) && /Kecepatan penyesuaian/.test(hv));
  assert(/selang kepercayaan 95%/.test(tool('var').run(ex(tool('var'))).html));
  assert(/MacKinnon, J\. G\., Haug, A\. A\., &amp; Michelis, L\. \(1999\)/.test(html));
  assert.deepStrictEqual(errs, []); console.log('v3.21 OK'); process.exit(0);
}, 1500);
