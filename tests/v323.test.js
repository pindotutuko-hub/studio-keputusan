// v3.23: grafik lanjutan (scatter berzona, grid kurva multi-seri, peta SOM) — angka acuan dari numpy 2.5 (implementasi independen SOM batch, polyfit) dan scipy 1.18 (ConvexHull)
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = '<!doctype html><html><head></head><body>' + fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8') + '</body></html>';
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/scrollTo/.test(e.message)) errs.push(e.message); });
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc });
const w = dom.window; w.scrollTo = () => {}; const d = w.document;
const near = (a, b, t = 1e-9, m = '') => assert(Math.abs(a - b) <= t * Math.max(1, Math.abs(b)), `${m} ${a} != ${b}`);
const nearA = (a, b, t, m) => { assert.strictEqual(a.length, b.length, m + ' panjang'); b.forEach((v, i) => near(a[i], v, t, m + '[' + i + ']')); };
const eq = (a, b, m) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b), m);
const PY = {"W":[[0.710702728946,-1.568576006268,-0.628576015439,-0.124223221278,-1.427305788618],[0.481107587443,-1.330469634359,-0.425820789369,-0.112096801391,-1.232900944312],[-0.316382127991,-0.558380429901,0.32205755507,-0.124030133139,-0.61017585494],[-1.044808673071,0.102802244025,0.806132547332,-0.288681987108,-0.072301250849],[-1.252802131782,0.26034172816,0.541434494661,-0.556858808056,0.075991456645],[-1.302730692778,0.273018324928,-0.0564548047,-0.878801326627,0.177806833954],[-1.298803647143,0.251326253614,-0.62257243458,-1.143719745523,0.314460131703],[0.670473524487,-1.444924510534,-0.180457013947,0.235367789209,-1.363269198594],[0.228292340661,-0.913416799403,0.181474401334,0.199178160457,-0.924498715395],[-0.530339927284,-0.04808620475,0.740523526891,0.056049014853,-0.206883975511],[-0.867516583259,0.284455332015,0.654186487947,-0.221336152981,0.085217748121],[-0.977062138089,0.332039153308,0.113433906514,-0.591700159375,0.205592500999],[-1.039137473769,0.301806171878,-0.553823746982,-0.975111573385,0.361760968304],[-1.090282431523,0.279029575455,-0.933016195331,-1.192422879125,0.490978965862],[0.821122295112,-1.410999168426,0.344164854861,0.802757184389,-1.373507880289],[0.605651898598,-0.970671606644,0.474738867001,0.751599380772,-0.99446201809],[0.104470526644,-0.068539063451,0.758741229567,0.589947619585,-0.221880541618],[-0.243582852221,0.420275953556,0.701696364002,0.282354144952,0.19938486654],[-0.350373528237,0.521343714713,0.236768108648,-0.107273331961,0.340151763587],[-0.435639601138,0.500946047621,-0.420215233212,-0.572299634958,0.502754210029],[-0.570832764916,0.457163517184,-0.902620307344,-0.935104535546,0.66581454365],[0.856609324137,-0.80157999165,0.933056654858,1.369683283276,-0.845231074718],[0.584365734436,0.058258914602,0.989176234168,1.197396483876,-0.084917964046],[0.313456816816,0.59495830315,0.818634109748,0.830348151046,0.380508577993],[0.20705319836,0.719802846726,0.366278141509,0.381029848536,0.502412311467],[0.184672298742,0.726550089353,-0.23590842886,-0.090555644425,0.634751377191],[0.11163324032,0.707946862741,-0.773303962633,-0.522971068711,0.85116240966],[-0.009463325157,0.689525073115,-1.060695733874,-0.788002740151,0.996606731706],[1.030157408505,-0.761738350582,1.238964256011,1.813268117874,-0.794044874842],[0.834512583895,0.007081957364,1.209808151731,1.61648162279,-0.108457546621],[0.615117042363,0.61975114267,1.016078463367,1.26132987214,0.436927425198],[0.503904491588,0.816559173567,0.588567511338,0.798375807487,0.604310369178],[0.496533849451,0.831947083192,-0.014317943873,0.283425868767,0.676383709567],[0.489647952212,0.819395425231,-0.583525914976,-0.182651385996,0.867874218519],[0.43094919451,0.823508882142,-0.959443017015,-0.512856101369,1.087347612591]],"um":[0.51333811314,0.825235737732,1.083636260149,0.677652648113,0.556378165349,0.600043434709,0.46070073413,0.760713616804,1.018397738924,0.854911469045,0.625305311466,0.689295166288,0.60457008734,0.502789409132,0.857442202247,1.01740081109,1.007712990089,0.753571995977,0.775525781392,0.782424522603,0.708229582613,0.981530484818,0.954257069413,0.718920559845,0.676443704512,0.705290755648,0.634032147623,0.570898141683,0.81851242641,0.92541158493,0.741544029924,0.624336547132,0.658408259354,0.599612215829,0.518834566772],"qe":0.8057023234856773,"te":0.01,"hits":[31,9,2,16,17,15,16,14,6,10,2,4,5,26,25,3,1,9,9,7,10,3,3,8,9,10,8,14,15,5,23,13,19,14,19],"q":[24.46969270684095,-27.965389950713163,23.408452583272762],"l":[19.88014184397164,-4.5750483558994315],"v":[0.5973352969665475,16.11733545134367],"r2":0.4842049393096379};
setTimeout(() => {
  const S = w.__SVX, rows = w.__svClimSample().split('\n').slice(1).map(l => l.split('\t'));
  assert.strictEqual(rows.length, 1092, 'contoh 52 kota × 21 baris');
  // selubung cembung (scipy ConvexHull): titik kolinear dan titik dalam dibuang
  const H = S.hull([[0,0],[4,0],[4,3],[0,3],[2,1],[1,2],[3,2.5],[2,0]]); near(S.area(H), 12, 1e-12, 'luas hull');
  eq(H.map(p => p.join(',')).sort(), ['0,0','0,3','4,0','4,3'], 'titik hull');
  // fit kurva (numpy.polyfit)
  const xs = rows.slice(0, 21).map(r => +r[4]), ys = rows.slice(0, 21).map(r => +r[7]);
  const q = S.fit(xs, ys, 'quad'), l = S.fit(xs, ys, 'lin'); nearA(q.coef, PY.q, 1e-9, 'kuadrat'); nearA(l.coef, PY.l, 1e-9, 'linear');
  nearA(q.min, PY.v, 1e-9, 'titik minimum (puncak parabola)'); near(q.r2, PY.r2, 1e-9, 'R²');
  const ln = S.fit([1,2,2,3], [5,1,3,4], 'line'); eq(ln.min, [2,2], 'sambung titik: rerata pada x sama');
  // SOM batch (implementasi numpy independen)
  const X = rows.slice(0, 400).map(r => [+r[2], +r[3], +r[4], +r[6], +r[7]]), R = S.som(X, { R: 5, C: 7, epochs: 12 });
  R.W.forEach((wv, i) => nearA(wv, PY.W[i], 1e-9, 'bobot node ' + i)); nearA(R.umat, PY.um, 1e-9, 'U-matrix');
  near(R.qe, PY.qe, 1e-10, 'quantization error'); near(R.te, PY.te, 1e-12, 'topographic error'); eq(R.hits, PY.hits, 'hits');
  const sz = S.somSize(1092, [4, 1]); eq([sz.R, sz.C], [9, 18], 'ukuran peta: 166 node, rasio 2');
  // antarmuka: tiga jenis grafik dengan data contoh
  const step = s => d.querySelector(`.rail button[data-step="${s}"]`).click();
  step('ss-data'); d.querySelector('.dsSample').click(); step('ss-viz'); d.querySelector('[data-svt="zone"]').click(); d.querySelector('[data-svsample]').click();
  const fig = () => d.querySelector('#svFig svg'), txt = () => d.querySelector('#v27_ss_viz').textContent;
  assert(fig() && fig().querySelectorAll('path[stroke-linejoin="round"]').length === 6, 'enam bidang zona'); assert(/52 titik dalam 6 zona/.test(txt()), txt().slice(0, 300));
  assert(/KOTA A1/.test(fig().innerHTML), 'label panel kecil');
  d.querySelector('[data-svt="facet"]').click(); assert(/6 panel \(Kota\), 4 variabel Y, gaya garis menurut WWR/.test(txt()), 'grid kurva');
  assert(fig().querySelectorAll('polyline').length === 6 * 4 * 3, 'kurva: 6 panel × 4 Y × 3 WWR'); assert(d.querySelector('[data-svdl="mincsv"]'), 'unduh CSV minimum');
  d.querySelector('[data-svt="som"]').click(); assert(/SOM \d+ × \d+ node heksagonal, 1092 baris lengkap, 8 variabel/.test(txt()), 'SOM'); assert(/Quantization error/.test(txt()) && /U-matrix/.test(fig().innerHTML));
  assert(fig().querySelectorAll('polygon').length >= 10 * 20, 'heksagon'); assert(d.querySelector('[data-svdl="somcsv"]'));
  assert(/Kohonen, T\. \(1982\)/.test(html) && /Ultsch, A\., &amp; Siemon/.test(html) && /Andrew, A\. M\. \(1979\)/.test(html) && /Kiviluoto, K\. \(1996\)/.test(html));
  assert.deepStrictEqual(errs, []); console.log('v3.23 OK'); process.exit(0);
}, 1500);
