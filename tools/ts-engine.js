/* ===== v3.20 — Deret waktu & akar unit panel (mesin hitung murni) =====
   Dipakai di app.html (disalin ke blok v3.20) dan diuji terhadap R (plm 2.6, urca, stats::arima) dan statsmodels (tests/v320.test.js).
   Bergantung pada: inv(A), SFp = {chi2p, fp, tp2, gammp}, MK = tabel MacKinnon (1994, 2010) dari statsmodels. */
function makeTS(inv, SFp, MK) {
  const sum = a => a.reduce((s, v) => s + v, 0), mean = a => sum(a) / a.length;
  const mm = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
  const tr = A => A[0].map((_, j) => A.map(r => r[j]));
  const eye = n => [...Array(n)].map((_, i) => [...Array(n)].map((_, j) => +(i === j)));
  /* ---------- distribusi normal (presisi tinggi lewat gamma tak lengkap a = 1/2) ---------- */
  function gq05(z) { /* Q(1/2, z) = erfc(√z) */
    if (z <= 0) return 1;
    if (z < 1.5) { let ap = .5, s = 2, d = 2; for (let n = 0; n < 400; n++) { ap++; d *= z / ap; s += d; if (Math.abs(d) < Math.abs(s) * 1e-17) break; } return 1 - s * Math.exp(-z + .5 * Math.log(z)) / Math.sqrt(Math.PI); }
    let b = z + .5, c = 1e300, d = 1 / b, h = d; for (let i = 1; i < 400; i++) { const an = -i * (i - .5); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-16) break; }
    return Math.exp(-z + .5 * Math.log(z)) * h / Math.sqrt(Math.PI);
  }
  const pnorm = x => x < 0 ? .5 * gq05(x * x / 2) : 1 - .5 * gq05(x * x / 2);
  const pnormU = x => pnorm(-x);
  function qnorm(p) {
    if (!(p > 0 && p < 1)) return p <= 0 ? -Infinity : Infinity;
    const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239], b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572], c = [-.007784894002430293, -.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783], d = [.007784695709041462, .3224671290700398, 2.445134137142996, 3.754408661907416];
    let x; const pl = .02425;
    if (p < pl) { const q = Math.sqrt(-2 * Math.log(p)); x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    else if (p <= 1 - pl) { const q = p - .5, r = q * q; x = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
    else { const q = Math.sqrt(-2 * Math.log(1 - p)); x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    for (let i = 0; i < 3; i++) { const e = (p < .5 ? pnorm(x) - p : (1 - p) - pnormU(x)) * (p < .5 ? 1 : -1), u = e * Math.sqrt(2 * Math.PI) * Math.exp(x * x / 2); x = x - u / (1 + x * u / 2); }
    return x;
  }
  const ptLower = (t, df) => { const p2 = SFp.tp2(Math.abs(t), df) / 2; return t < 0 ? p2 : 1 - p2; };
  /* ---------- OLS umum ---------- */
  function ols(X, y, dfcor = true) {
    const n = X.length, k = X[0] ? X[0].length : 0;
    if (!k) { const ssr = sum(y.map(v => v * v)); return { b: [], se: [], e: y.slice(), ssr, n, k, I: [], llf: -n / 2 * (1 + Math.log(2 * Math.PI) + Math.log(ssr / n)) }; }
    const XtX = [...Array(k)].map((_, i) => [...Array(k)].map((_, j) => { let s = 0; for (let t = 0; t < n; t++) s += X[t][i] * X[t][j]; return s; }));
    const Xty = [...Array(k)].map((_, i) => { let s = 0; for (let t = 0; t < n; t++) s += X[t][i] * y[t]; return s; });
    const I = inv(XtX); if (!I) throw new Error("Matriks singular (variabel kolinear atau data terlalu pendek).");
    const b = I.map(r => r.reduce((s, v, j) => s + v * Xty[j], 0)), e = y.map((v, t) => v - X[t].reduce((s, x, j) => s + x * b[j], 0)), ssr = sum(e.map(v => v * v));
    const s2 = ssr / (dfcor ? n - k : n), se = I.map((r, j) => Math.sqrt(r[j] * s2));
    return { b, se, t: b.map((v, j) => v / se[j]), e, ssr, n, k, I, s2, llf: -n / 2 * (1 + Math.log(2 * Math.PI) + Math.log(ssr / n)) };
  }
  /* ---------- MacKinnon (1994) nilai p, MacKinnon (2010) nilai kritis ---------- */
  function mackP(t, reg = "c", N = 1) {
    const T = MK[reg]; if (t > T.max[N - 1]) return 1; if (t < T.min[N - 1]) return 0;
    const c = t <= T.star[N - 1] ? T.sm[N - 1] : T.lg[N - 1]; let v = 0; for (let i = c.length - 1; i >= 0; i--) v = v * t + c[i]; return pnorm(v);
  }
  const mackCrit = (N, reg, nobs) => MK[reg].cr[Math.min(N, MK[reg].cr.length) - 1].map(b => b[0] + b[1] / nobs + b[2] / nobs ** 2 + b[3] / nobs ** 3);
  /* ---------- ADF gaya statsmodels.adfuller (pilih lag pada sampel tetap, lalu estimasi ulang) ---------- */
  function adf(x, opt = {}) {
    const reg = opt.reg || "c", nt = reg === "n" ? 0 : reg.length, n0 = x.length;
    let maxlag = opt.maxlag != null && opt.maxlag !== "" ? +opt.maxlag : Math.min(Math.floor(n0 / 2) - nt - 1, Math.ceil(12 * Math.pow(n0 / 100, .25)));
    if (maxlag < 0) throw new Error("Deret terlalu pendek untuk uji ADF.");
    if (maxlag > Math.floor(n0 / 2) - nt - 1) maxlag = Math.floor(n0 / 2) - nt - 1;
    const dx = x.slice(1).map((v, i) => v - x[i]);
    const build = L => { const rows = [], yy = []; for (let t = L; t < dx.length; t++) { yy.push(dx[t]); rows.push([x[t], ...[...Array(L)].map((_, j) => dx[t - j - 1])]); } return { rows, yy }; };
    const det = (n, off) => [...Array(n)].map((_, i) => reg === "n" ? [] : reg === "c" ? [1] : [1, i + 1 + off]);
    let lag = maxlag, ic = null;
    if (opt.autolag !== null && opt.autolag !== "none") {
      const meth = opt.autolag || "aic", B = build(maxlag), D = det(B.rows.length, 0); let best = Infinity;
      for (let L = 0; L <= maxlag; L++) {
        const X = B.rows.map((r, i) => [...D[i], ...r.slice(0, L + 1)]), o = ols(X, B.yy), kk = X[0].length, nn = B.yy.length;
        const v = meth === "bic" ? -2 * o.llf + Math.log(nn) * kk : -2 * o.llf + 2 * kk; if (v < best - 1e-12) { best = v; lag = L; }
      }
      ic = best;
    }
    const B = build(lag), D = det(B.rows.length, 0), X = B.rows.map((r, i) => [...r, ...D[i]]), o = ols(X, B.yy);
    /* tren statsmodels: indeks 1..nobs pada sampel terpakai */
    const stat = o.t[0], nobs = B.yy.length;
    return { stat, p: mackP(stat, reg, 1), lag, nobs, crit: mackCrit(1, reg, nobs), ic, maxlag, rho: o.b[0] };
  }
  /* ---------- KPSS (Kwiatkowski dkk., 1992) gaya statsmodels ---------- */
  function kpss(x, opt = {}) {
    const reg = opt.reg || "c", n = x.length; let e;
    if (reg === "ct") { const o = ols(x.map((_, i) => [1, i + 1]), x); e = o.e; } else { const m = mean(x); e = x.map(v => v - m); }
    const crit = reg === "ct" ? [.119, .146, .176, .216] : [.347, .463, .574, .739], pv = [.10, .05, .025, .01];
    const dot = i => { let s = 0; for (let t = i; t < n; t++) s += e[t] * e[t - i]; return s; };
    let L;
    if (opt.nlags == null || opt.nlags === "auto" || opt.nlags === "") { const cl = Math.floor(Math.pow(n, 2 / 9)); let s0 = dot(0) / n, s1 = 0; for (let i = 1; i <= cl; i++) { const r = dot(i) / (n / 2); s0 += r; s1 += i * r; } const sh = s1 / s0; L = Math.min(Math.floor(1.1447 * Math.pow(sh * sh, 1 / 3) * Math.pow(n, 1 / 3)), n - 1); }
    else L = +opt.nlags;
    let cs = 0, eta = 0; e.forEach(v => { cs += v; eta += cs * cs; }); eta /= n * n;
    let s = dot(0); for (let i = 1; i <= L; i++) s += 2 * dot(i) * (1 - i / (L + 1)); s /= n;
    const stat = eta / s; let p;
    if (stat <= crit[0]) p = pv[0]; else if (stat >= crit[3]) p = pv[3]; else { for (let i = 0; i < 3; i++) if (stat <= crit[i + 1]) { p = pv[i] + (stat - crit[i]) / (crit[i + 1] - crit[i]) * (pv[i + 1] - pv[i]); break; } }
    return { stat, p, lags: L, crit, pBound: stat <= crit[0] ? ">" : stat >= crit[3] ? "<" : "" };
  }
  /* ---------- akar unit panel (mengikuti plm::purtest, dfcor = TRUE, fixedT = TRUE) ---------- */
  const LLC_T = [25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 250, 500];
  const LLC_ADJ = { none: [[.004, .003, .002, .002, .001, .001, .001, 0, 0, 0, 0, 0, 0], [1.049, 1.035, 1.027, 1.021, 1.017, 1.014, 1.011, 1.008, 1.007, 1.006, 1.005, 1.001, 1]], intercept: [[-.554, -.546, -.541, -.537, -.533, -.531, -.527, -.524, -.521, -.52, -.518, -.509, -.5], [.919, .889, .867, .85, .837, .826, .81, .798, .789, .782, .776, .742, .707]], trend: [[-.703, -.674, -.653, -.637, -.624, -.614, -.598, -.587, -.578, -.571, -.566, -.533, -.5], [1.003, .949, .906, .871, .842, .818, .78, .751, .728, .71, .695, .603, .5]] };
  /* IPS (2003) tabel 3: rata-rata dan varians t-bar menurut lag 0..8 dan T (10..100) */
  const IPS_T = [10, 15, 20, 25, 30, 40, 50, 60, 70, 100];
  const IPS = {
    intercept: { mean: [[-1.504, -1.514, -1.522, -1.52, -1.526, -1.523, -1.527, -1.519, -1.524, -1.532], [-1.488, -1.503, -1.516, -1.514, -1.519, -1.52, -1.524, -1.519, -1.522, -1.53], [-1.319, -1.387, -1.428, -1.443, -1.46, -1.476, -1.493, -1.49, -1.498, -1.514], [-1.306, -1.366, -1.413, -1.433, -1.453, -1.471, -1.489, -1.486, -1.495, -1.512], [-1.171, -1.26, -1.329, -1.363, -1.394, -1.428, -1.454, -1.458, -1.47, -1.495], [NaN, NaN, -1.313, -1.351, -1.384, -1.421, -1.451, -1.454, -1.467, -1.494], [NaN, NaN, NaN, -1.289, -1.331, -1.38, -1.418, -1.427, -1.444, -1.476], [NaN, NaN, NaN, -1.273, -1.319, -1.371, -1.411, -1.423, -1.441, -1.474], [NaN, NaN, NaN, -1.212, -1.266, -1.329, -1.377, -1.393, -1.415, -1.456]],
      var: [[1.069, .923, .851, .809, .789, .77, .76, .749, .736, .735], [1.255, 1.011, .915, .861, .831, .803, .781, .77, .753, .745], [1.421, 1.078, .969, .905, .865, .83, .798, .789, .766, .754], [1.759, 1.181, 1.037, .952, .907, .858, .819, .802, .782, .761], [2.08, 1.279, 1.097, 1.005, .946, .886, .842, .819, .801, .771], [NaN, NaN, 1.171, 1.055, .98, .912, .863, .839, .814, .781], [NaN, NaN, NaN, 1.114, 1.023, .942, .886, .858, .834, .795], [NaN, NaN, NaN, 1.164, 1.062, .968, .91, .875, .851, .806], [NaN, NaN, NaN, 1.217, 1.105, .996, .929, .896, .871, .818]] },
    trend: { mean: [[-2.166, -2.167, -2.168, -2.167, -2.172, -2.173, -2.176, -2.174, -2.174, -2.177], [-2.173, -2.169, -2.172, -2.172, -2.173, -2.177, -2.18, -2.178, -2.176, -2.179], [-1.914, -1.999, -2.047, -2.074, -2.095, -2.12, -2.137, -2.143, -2.146, -2.158], [-1.922, -1.977, -2.032, -2.065, -2.091, -2.117, -2.137, -2.142, -2.146, -2.158], [-1.75, -1.823, -1.911, -1.968, -2.009, -2.057, -2.091, -2.103, -2.114, -2.135], [NaN, NaN, -1.888, -1.955, -1.998, -2.051, -2.087, -2.101, -2.111, -2.135], [NaN, NaN, NaN, -1.868, -1.923, -1.995, -2.042, -2.065, -2.081, -2.113], [NaN, NaN, NaN, -1.851, -1.912, -1.986, -2.036, -2.063, -2.079, -2.112], [NaN, NaN, NaN, -1.761, -1.835, -1.925, -1.987, -2.024, -2.046, -2.088]],
      var: [[1.132, .869, .763, .713, .69, .655, .633, .621, .61, .597], [1.453, .975, .845, .769, .734, .687, .654, .641, .627, .605], [1.627, 1.036, .882, .796, .756, .702, .661, .653, .634, .613], [2.482, 1.214, .983, .861, .808, .735, .688, .674, .65, .625], [3.947, 1.332, 1.052, .913, .845, .759, .705, .685, .662, .629], [NaN, NaN, 1.165, .991, .899, .792, .73, .705, .673, .638], [NaN, NaN, NaN, 1.055, .945, .828, .753, .725, .689, .65], [NaN, NaN, NaN, 1.145, 1.009, .872, .786, .747, .713, .661], [NaN, NaN, NaN, 1.208, 1.063, .902, .808, .766, .728, .67]] } };
  const interp = (Ts, row, l) => { if (l <= Ts[0]) return row[0]; if (l >= Ts[Ts.length - 1]) return row[Ts.length - 1]; const j = Ts.findIndex(v => v >= l); if (Ts[j] === l) return row[j]; return row[j - 1] + (l - Ts[j - 1]) / (Ts[j] - Ts[j - 1]) * (row[j] - row[j - 1]); };
  const detM = (exo, n) => [...Array(n)].map((_, i) => exo === "none" ? [] : exo === "intercept" ? [1] : [1, i + 1]);
  /* matriks ADF ala plm: [Ly, ΔLy_1..L, deterministik], baris 1..drop dibuang */
  function plmX(x, L, exo, drop) {
    const n = x.length, D = detM(exo, n), dy = x.map((v, i) => i ? v - x[i - 1] : NaN), X = [], y = [], aux = [];
    for (let t = drop; t < n; t++) { const lags = [...Array(L)].map((_, j) => dy[t - j - 1]); X.push([x[t - 1], ...lags, ...D[t]]); aux.push([...lags, ...D[t]]); y.push(dy[t]); }
    return { X, y, aux };
  }
  function lagsel(x, exo, method, pmax) {
    let best = Infinity, lag = 0;
    for (let L = pmax; L >= 0; L--) { const M = plmX(x, L, exo, pmax + 1), o = ols(M.X, M.y), v = Math.log(o.ssr / o.n) + (method === "AIC" ? 2 : Math.log(o.n)) * o.k / o.n; if (v < best) { best = v; lag = L; } }
    return lag;
  }
  function tsadf(x, exo, L, aux) {
    const M = plmX(x, L, exo, L + 1), o = ols(M.X, M.y, true), sigma = Math.sqrt(o.s2), t = o.t[0];
    const pexo = exo === "none" ? "n" : exo === "intercept" ? "c" : "ct";
    const r = { rho: o.b[0], sdrho: o.se[0], trho: t, sigma, T: x.length, lags: L, p: mackP(t, pexo, 1) };
    if (aux) {
      if (!M.aux[0].length) { r.rd = M.y.map(v => v / sigma); r.rl = M.X.map(v => v[0] / sigma); }
      else { const a1 = ols(M.aux, M.y), a2 = ols(M.aux, M.X.map(v => v[0])); r.rd = a1.e.map(v => v / sigma); r.rl = a2.e.map(v => v / sigma); }
    }
    return r;
  }
  function longrunvar(x, exo) {
    const T = x.length, q = Math.round(3.21 * Math.pow(T, 1 / 3)); let dx = x.slice(1).map((v, i) => v - x[i]);
    if (exo === "intercept") { const m = mean(dx); dx = dx.map(v => v - m); }
    if (exo === "trend") dx = ols(dx.map((_, i) => [1, i + 1]), dx).e;
    let r = sum(dx.map(v => v * v)) / (T - 1);
    for (let L = 1; L <= q; L++) { let s = 0; for (let t = L; t < dx.length; t++) s += dx[t] * dx[t - L]; r += 2 * s / (T - 1) * (1 - L / (q + 1)); }
    return r;
  }
  /* S: [{u, x:[...]}]; opt: {exo:'none'|'intercept'|'trend', lags:'SIC'|'AIC'|angka, pmax} */
  function purtest(S, opt = {}) {
    const exo = opt.exo || "intercept", pmax = opt.pmax != null ? +opt.pmax : 4, n = S.length;
    const lags = S.map(s => typeof opt.lags === "number" ? opt.lags : lagsel(s.x, exo, opt.lags || "SIC", pmax));
    const id = S.map((s, i) => ({ u: s.u, ...tsadf(s.x, exo, lags[i], true) }));
    const out = { exo, n, idres: id, lags };
    const ps = id.map(r => Math.min(Math.max(r.p, 1e-300), 1 - 1e-16)), Ts = [...new Set(S.map(s => s.x.length))], balanced = Ts.length === 1;
    /* LLC */
    if (balanced) {
      const T = Ts[0], mu = interp(LLC_T, LLC_ADJ[exo][0], T), sg = interp(LLC_T, LLC_ADJ[exo][1], T);
      const sST = id.map(r => r.sigma), sLT = S.map(s => Math.sqrt(longrunvar(s.x, exo))), sbar = mean(sLT.map((v, i) => v / sST[i]));
      const rl = id.flatMap(r => r.rl), rd = id.flatMap(r => r.rd), z = ols(rl.map(v => [v]), rd, true), tT = T - mean(lags) - 1, se2 = z.ssr / (n * tT);
      const trho = z.b[0] / z.se[0], stat = (trho - n * tT * sbar / se2 * z.se[0] * mu) / sg;
      out.llc = { stat, p: pnorm(stat), rho: z.b[0], trho, tableT: T < 25 ? "T < 25: memakai nilai penyesuaian T = 25" : "" };
    }
    /* IPS W-tbar */
    if (exo !== "none") {
      const tbar = mean(id.map(r => r.trho)), adj = id.map(r => { const l = Math.min(r.lags, 8), L = r.T - r.lags - 1; return [interp(IPS_T, IPS[exo].mean[l], L), interp(IPS_T, IPS[exo].var[l], L)]; });
      const E = mean(adj.map(a => a[0])), V = mean(adj.map(a => a[1])), stat = Math.sqrt(n) * (tbar - E) / Math.sqrt(V);
      out.ips = Number.isFinite(stat) ? { stat, p: pnorm(stat), tbar } : { stat: NaN, p: NaN, tbar, note: "tabel IPS tidak memuat kombinasi lag dan T ini" };
    }
    /* Fisher (Maddala–Wu), Choi */
    const P = -2 * sum(ps.map(Math.log)); out.madwu = { stat: P, df: 2 * n, p: SFp.chi2p(P, 2 * n) };
    const Pm = 1 / (2 * Math.sqrt(n)) * sum(ps.map(p => -2 * Math.log(p) - 2)); out.pm = { stat: Pm, p: pnormU(Pm) };
    const Z = sum(ps.map(qnorm)) / Math.sqrt(n); out.invnormal = { stat: Z, p: pnorm(Z) };
    const Ls = sum(ps.map(p => Math.log(p / (1 - p)))), kk = 3 * (5 * n + 4) / (Math.PI ** 2 * n * (5 * n + 2)), Lst = Math.sqrt(kk) * Ls; out.logit = { stat: Lst, df: 5 * n + 4, p: ptLower(Lst, 5 * n + 4) };
    /* Hadri (2000), heteroskedastisitas-konsisten */
    if (balanced && exo !== "none") {
      const L = Ts[0], res = S.map(s => exo === "intercept" ? (m => s.x.map(v => v - m))(mean(s.x)) : ols(s.x.map((_, i) => [1, i + 1]), s.x).e);
      const adjH = exo === "intercept" ? [1 / 6, 1 / 45] : [1 / 15, 11 / 6300];
      const LMi = res.map(e => { let c = 0, s2 = 0; e.forEach(v => { c += v; s2 += c * c; }); return s2 / (L * L) / mean(e.map(v => v * v)); });
      const stat = Math.sqrt(n) * (mean(LMi) - adjH[0]) / Math.sqrt(adjH[1]); out.hadri = { stat, p: pnormU(stat) };
    }
    return out;
  }
  /* ---------- kointegrasi Engle–Granger (gaya statsmodels.coint) ---------- */
  function coint(y, X, opt = {}) {
    const k = X[0].length, o = ols(X.map(r => [...r, 1]), y), A = adf(o.e, { reg: "n", maxlag: opt.maxlag, autolag: opt.autolag || "aic" });
    const N = k + 1; return { stat: A.stat, p: mackP(A.stat, "c", N), lag: A.lag, crit: mackCrit(N, "c", y.length - 1), b: o.b };
  }
  function panelCoint(U, opt = {}) {
    const id = U.map(s => ({ u: s.u, ...coint(s.y, s.X, opt) })), n = id.length, ps = id.map(r => Math.min(Math.max(r.p, 1e-12), 1 - 1e-12));
    const P = -2 * sum(ps.map(Math.log)), Z = sum(ps.map(qnorm)) / Math.sqrt(n);
    return { id, fisher: { stat: P, df: 2 * n, p: SFp.chi2p(P, 2 * n) }, choi: { stat: Z, p: pnorm(Z) }, clipped: id.some(r => r.p <= 1e-12 || r.p >= 1 - 1e-12) };
  }
  /* ---------- kausalitas Granger (uji F SSR, gaya statsmodels; χ² Wald = p·F, gaya lmtest) ---------- */
  function granger(y, x, p) {
    const n = y.length, rows = [], yy = []; for (let t = p; t < n; t++) { yy.push(y[t]); rows.push([...[...Array(p)].map((_, j) => y[t - j - 1]), ...[...Array(p)].map((_, j) => x[t - j - 1]), 1]); }
    const u = ols(rows, yy), r = ols(rows.map(v => [...v.slice(0, p), 1]), yy), df2 = yy.length - 2 * p - 1;
    const F = ((r.ssr - u.ssr) / p) / (u.ssr / df2); return { F, df1: p, df2, p: SFp.fp(F, p, df2), W: p * F, pW: SFp.chi2p(p * F, p), n: yy.length };
  }
  /* Dumitrescu & Hurlin (2012), seperti plm::pgrangertest */
  function pgranger(U, K) {
    const W = U.map(s => granger(s.y, s.x, K).W), N = U.length, Ti = U.map(s => s.y.length), bal = new Set(Ti).size === 1, Wbar = mean(W);
    const Zbar = Math.sqrt(N / (2 * K)) * (Wbar - K); let Zt;
    if (bal) { const T = Ti[0]; Zt = Math.sqrt(N / (2 * K) * (T - 3 * K - 5) / (T - 2 * K - 3)) * ((T - 3 * K - 3) / (T - 3 * K - 1) * Wbar - K); }
    else Zt = Math.sqrt(N) * (Wbar - mean(Ti.map(T => K * (T - 3 * K - 1) / (T - 3 * K - 3)))) / Math.sqrt(mean(Ti.map(T => 2 * K * (T - 3 * K - 1) ** 2 * (T - 2 * K - 3) / ((T - 3 * K - 3) ** 2 * (T - 3 * K - 5)))));
    return { W, Wbar, Zbar, pZbar: bal ? 2 * pnormU(Math.abs(Zbar)) : NaN, Ztilde: Zt, pZtilde: 2 * pnormU(Math.abs(Zt)), ok: Ti.every(T => T > 5 + 3 * K) };
  }
  /* ---------- VAR (gaya statsmodels) ---------- */
  function varFit(Y, p, off = 0) {
    const T = Y.length, K = Y[0].length, Z = [], YY = [];
    for (let t = p + off; t < T; t++) { Z.push([1, ...[...Array(p)].flatMap((_, j) => Y[t - j - 1])]); YY.push(Y[t]); }
    const n = Z.length, m = Z[0].length, ZtZ = mm(tr(Z), Z), I = inv(ZtZ); if (!I) throw new Error("Matriks singular pada VAR.");
    const B = mm(mm(I, tr(Z)), YY), U = YY.map((y, t) => y.map((v, k) => v - Z[t].reduce((s, z, j) => s + z * B[j][k], 0)));
    const S = mm(tr(U), U), Su = S.map(r => r.map(v => v / (n - m))), Sm = S.map(r => r.map(v => v / n));
    const ld = Math.log(det(Sm)), fp = p * K * K + K;
    const llf = -n * K / 2 * (1 + Math.log(2 * Math.PI)) - n / 2 * ld;
    const se = B.map((r, j) => r.map((_, k) => Math.sqrt(Su[k][k] * I[j][j])));
    const A = [...Array(p)].map((_, l) => [...Array(K)].map((_, i) => [...Array(K)].map((_, j) => B[1 + l * K + j][i])));
    return { p, K, n, m, B, se, U, Su, Sm, I, A, c: B[0], llf, aic: ld + 2 / n * fp, bic: ld + Math.log(n) / n * fp, hqic: ld + 2 * Math.log(Math.log(n)) / n * fp, fpe: Math.pow((n + m) / (n - m), K) * Math.exp(ld) };
  }
  function det(A) { const n = A.length, M = A.map(r => r.slice()); let d = 1; for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; if (M[p][c] === 0) return 0; if (p !== c) { [M[p], M[c]] = [M[c], M[p]]; d = -d; } d *= M[c][c]; for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; for (let k = c; k < n; k++) M[r][k] -= f * M[c][k]; } } return d; }
  function varSelect(Y, maxlags) { const R = []; for (let p = 0; p <= maxlags; p++) { if (p === 0) { const f = varFit0(Y, maxlags); R.push(f); } else R.push(varFit(Y, p, maxlags - p)); } return R.map((f, p) => ({ p, aic: f.aic, bic: f.bic, hqic: f.hqic, fpe: f.fpe })); }
  function varFit0(Y, off) { /* VAR(0): konstanta saja */ const YY = Y.slice(off), n = YY.length, K = Y[0].length, mu = [...Array(K)].map((_, k) => mean(YY.map(r => r[k]))), U = YY.map(r => r.map((v, k) => v - mu[k])), S = mm(tr(U), U), Sm = S.map(r => r.map(v => v / n)), ld = Math.log(det(Sm)), fp = K; return { aic: ld + 2 / n * fp, bic: ld + Math.log(n) / n * fp, hqic: ld + 2 * Math.log(Math.log(n)) / n * fp, fpe: Math.pow((n + 1) / (n - 1), K) * Math.exp(ld) }; }
  function chol(S) { const n = S.length, L = [...Array(n)].map(() => Array(n).fill(0)); for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = S[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k]; L[i][j] = i === j ? Math.sqrt(s) : s / L[j][j]; } return L; }
  function irf(f, h) { const K = f.K, Phi = [eye(K)]; for (let i = 1; i <= h; i++) { let M = [...Array(K)].map(() => Array(K).fill(0)); for (let j = 1; j <= Math.min(i, f.p); j++) M = M.map((r, a) => r.map((v, b) => v + mm(Phi[i - j], f.A[j - 1])[a][b])); Phi.push(M); }
    const P = chol(f.Su); return { Phi, Theta: Phi.map(M => mm(M, P)) }; }
  /* catatan: Φ_i = Σ Φ_{i−j} A_j (statsmodels ma_rep); A_j[i][k] = koefisien variabel k lag j di persamaan i */
  function fevd(f, h) { const Th = irf(f, h - 1).Theta, K = f.K; return [...Array(K)].map((_, k) => [...Array(h)].map((_, s) => { const c = [...Array(K)].map((_, j) => sum(Th.slice(0, s + 1).map(M => M[k][j] ** 2))), tot = sum(c); return c.map(v => v / tot); })); }
  function varGranger(f, caused, causing) {
    const K = f.K, p = f.p, m = f.m, idx = []; causing.forEach(j => { for (let l = 0; l < p; l++) idx.push([caused, 1 + l * K + j]); });
    const b = idx.map(([k, r]) => f.B[r][k]), V = idx.map(([k1, r1]) => idx.map(([k2, r2]) => f.Su[k1][k2] * f.I[r1][r2])), Vi = inv(V);
    const W = sum(b.map((bi, i) => bi * sum(Vi[i].map((v, j) => v * b[j])))), J = idx.length, df2 = K * (f.n - m);
    return { F: W / J, df1: J, df2, p: SFp.fp(W / J, J, df2) };
  }
  function companionEig(f, eig) { const K = f.K, p = f.p, n = K * p, C = [...Array(n)].map(() => Array(n).fill(0)); for (let l = 0; l < p; l++) for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) C[i][l * K + j] = f.A[l][i][j]; for (let i = K; i < n; i++) C[i][i - K] = 1; return eig(C); }
  /* ---------- ACF/PACF (seperti R acf/pacf) ---------- */
  function acf(x, L) { const n = x.length, m = mean(x), d = x.map(v => v - m), c0 = sum(d.map(v => v * v)) / n; return [...Array(L + 1)].map((_, k) => { let s = 0; for (let t = k; t < n; t++) s += d[t] * d[t - k]; return s / n / c0; }); }
  function pacf(x, L) { const r = acf(x, L), out = []; let phi = []; for (let k = 1; k <= L; k++) { let num = r[k], den = 1; for (let j = 1; j < k; j++) { num -= phi[j - 1] * r[k - j]; den -= phi[j - 1] * r[j]; } const a = num / den, np = phi.map((v, j) => v - a * phi[k - j - 2]); np.push(a); phi = np; out.push(a); } return out; }
  function ljung(r, L, fitdf = 0) { const n = r.length, a = acf(r, L); let Q = 0; for (let k = 1; k <= L; k++) Q += a[k] ** 2 / (n - k); Q *= n * (n + 2); const df = L - fitdf; return { Q, df, p: df > 0 ? SFp.chi2p(Q, df) : NaN }; }
  /* ---------- ARIMA(p,d,q) ML eksak (Kalman; seperti R arima method = "ML") ---------- */
  const th1 = v => Math.max(-0.99999999, Math.min(0.99999999, Math.tanh(v)));
  const pacf2ar = r => { let phi = []; r.forEach((a, k) => { const np = phi.map((v, j) => v - a * phi[k - j - 1]); np.push(a); phi = np; }); return phi; };
  const ar2pacf = phi => { let a = phi.slice(); const r = []; for (let k = a.length; k >= 1; k--) { const rk = a[k - 1]; r.unshift(rk); if (Math.abs(rk) >= 1) return null; a = a.slice(0, k - 1).map((v, j) => (v + rk * a[k - 2 - j]) / (1 - rk * rk)); } return r; };
  function ssModel(phi, theta) {
    const p = phi.length, q = theta.length, r = Math.max(p, q + 1), T = [...Array(r)].map((_, i) => [...Array(r)].map((_, j) => (j === 0 ? (phi[i] || 0) : 0) + (j === i + 1 ? 1 : 0)));
    const R = [...Array(r)].map((_, i) => i === 0 ? 1 : (theta[i - 1] || 0)), RR = R.map(a => R.map(b => a * b));
    /* P0: vec(P) = (I − T⊗T)^{-1} vec(RR') */
    const r2 = r * r, M = [...Array(r2)].map((_, a) => [...Array(r2)].map((_, b) => (a === b ? 1 : 0) - T[Math.floor(a / r)][Math.floor(b / r)] * T[a % r][b % r]));
    const Mi = inv(M); if (!Mi) return null; const v = Mi.map(row => row.reduce((s, c, b) => s + c * RR[Math.floor(b / r)][b % r], 0));
    return { r, T, RR, P0: [...Array(r)].map((_, i) => [...Array(r)].map((_, j) => v[i * r + j])) };
  }
  function kalman(z, ss) {
    const { r, T, RR } = ss, phi = T.map(row => row[0]); let a = new Float64Array(r), P = ss.P0.map(x => Float64Array.from(x)); let ssq = 0, sl = 0, conv = false; const v = new Array(z.length), F = new Array(z.length);
    const TP0 = new Float64Array(r), an = new Float64Array(r);
    for (let t = 0; t < z.length; t++) {
      const vt = z[t] - a[0], Ft = P[0][0]; v[t] = vt; F[t] = Ft; ssq += vt * vt / Ft; sl += Math.log(Ft);
      /* T berbentuk pendamping: (T x)_i = φ_i x_0 + x_{i+1} */
      for (let i = 0; i < r; i++) { TP0[i] = phi[i] * P[0][0] + (i + 1 < r ? P[i + 1][0] : 0); an[i] = phi[i] * a[0] + (i + 1 < r ? a[i + 1] : 0) + TP0[i] * vt / Ft; }
      a.set(an);
      if (!conv) {
        const TP = [...Array(r)].map((_, i) => { const row = new Float64Array(r); for (let j = 0; j < r; j++) row[j] = phi[i] * P[0][j] + (i + 1 < r ? P[i + 1][j] : 0); return row; });
        let dmax = 0; const Pn = [...Array(r)].map((_, i) => { const row = new Float64Array(r); for (let j = 0; j < r; j++) { const tpt = TP[i][0] * phi[j] + (j + 1 < r ? TP[i][j + 1] : 0); row[j] = tpt - TP0[i] * TP0[j] / Ft + RR[i][j]; dmax = Math.max(dmax, Math.abs(row[j] - P[i][j])); } return row; });
        P = Pn; if (dmax < 1e-13) conv = true;
      }
    }
    return { v, F, ssq, sl, a: Array.from(a), P: P.map(row => Array.from(row)) };
  }
  function bfgs(f, x0, maxit = 400) {
    const n = x0.length, g = x => x.map((_, i) => { const h = 1e-6 * Math.max(1, Math.abs(x[i])), a = x.slice(), b = x.slice(); a[i] += h; b[i] -= h; return (f(a) - f(b)) / (2 * h); });
    let x = x0.slice(), fx = f(x), gx = g(x), H = eye(n);
    for (let it = 0; it < maxit; it++) {
      const d = H.map(r => -r.reduce((s, v, j) => s + v * gx[j], 0)), dm = Math.max(...d.map(Math.abs)); let st = dm > 1 ? 1 / dm : 1, xn, fn; const gd = sum(d.map((v, i) => v * gx[i]));
      for (let k = 0; k < 60; k++) { xn = x.map((v, i) => v + st * d[i]); fn = f(xn); if (Number.isFinite(fn) && fn <= fx + 1e-4 * st * gd) break; st /= 2; }
      if (!(fn <= fx)) break;
      const gn = g(xn), s = xn.map((v, i) => v - x[i]), y = gn.map((v, i) => v - gx[i]), sy = sum(s.map((v, i) => v * y[i]));
      const conv = Math.abs(fx - fn) < 1e-12 * (Math.abs(fx) + 1e-12) && Math.max(...gn.map(Math.abs)) < 1e-6;
      x = xn; fx = fn; gx = gn; if (conv) break;
      if (sy > 1e-14) { const Hy = H.map(r => r.reduce((a, v, j) => a + v * y[j], 0)), yHy = sum(y.map((v, i) => v * Hy[i])); H = H.map((r, i) => r.map((v, j) => v + ((sy + yHy) * s[i] * s[j]) / (sy * sy) - (Hy[i] * s[j] + s[i] * Hy[j]) / sy)); }
    }
    return { x, fx };
  }
  function arima(y, opt = {}) {
    const p = +opt.p || 0, d = +opt.d || 0, q = +opt.q || 0, incMean = opt.mean != null ? !!opt.mean : d === 0;
    let w = y.slice(); for (let i = 0; i < d; i++) w = w.slice(1).map((v, t) => v - w[t]);
    const n = w.length; if (n < p + q + 3) throw new Error("Deret terlalu pendek untuk orde ARIMA ini.");
    const npar = p + q + (incMean ? 1 : 0), my = mean(w);
    /* parameter tak berkendala: [μ, r_AR (PACF→atanh), r_MA (PACF dari −θ → atanh)] */
    const unpack = u => { const mu = incMean ? u[0] : 0, o = incMean ? 1 : 0; const phi = pacf2ar(u.slice(o, o + p).map(th1)); const th = pacf2ar(u.slice(o + p, o + p + q).map(th1)).map(v => -v); return { mu, phi, theta: th }; };
    const nll = (mu, phi, theta) => { const ss = ssModel(phi, theta); if (!ss) return Infinity; const K = kalman(w.map(v => v - mu), ss); const s2 = K.ssq / n; return .5 * n * Math.log(s2) + .5 * K.sl; };
    /* nilai awal: CSS sederhana */
    const css = u => { const { mu, phi, theta } = unpack(u), e = Array(n).fill(0); let s = 0; for (let t = 0; t < n; t++) { let v = w[t] - mu; for (let i = 0; i < p; i++) if (t - i - 1 >= 0) v -= phi[i] * (w[t - i - 1] - mu); for (let j = 0; j < q; j++) if (t - j - 1 >= 0) v -= theta[j] * e[t - j - 1]; e[t] = v; if (t >= p) s += v * v; } return .5 * (n - p) * Math.log(s / (n - p)); };
    let u0 = [...(incMean ? [my] : []), ...Array(p + q).fill(0)];
    if (p + q) u0 = bfgs(css, u0, 200).x;
    let best = bfgs(u => { const P = unpack(u); return nll(P.mu, P.phi, P.theta); }, u0);
    const P0u = unpack(best.x); let coef = [...P0u.phi, ...P0u.theta, ...(incMean ? [P0u.mu] : [])];
    const fo = c => { const phi = c.slice(0, p), th = c.slice(p, p + q), mu = incMean ? c[p + q] : 0; if (p && !ar2pacf(phi)) return Infinity; return nll(mu, phi, th); };
    /* pemolesan pada skala asli (MA tidak dikekang, seperti R) */
    if (npar) { const pol = bfgs(fo, coef, 300); if (pol.fx < fo(coef)) coef = pol.x; }
    const P = { phi: coef.slice(0, p), theta: coef.slice(p, p + q), mu: incMean ? coef[p + q] : 0 };
    const names = [...P.phi.map((_, i) => "ar" + (i + 1)), ...P.theta.map((_, i) => "ma" + (i + 1)), ...(incMean ? [d ? "drift" : "mean"] : [])];
    /* galat baku: Hessian numerik pada skala asli (seperti R) */
    let se = coef.map(() => NaN), V = null;
    if (npar && !opt.noSE) { const H = coef.map((_, i) => coef.map((_, j) => { const hi = 1e-4 * Math.max(1, Math.abs(coef[i])), hj = 1e-4 * Math.max(1, Math.abs(coef[j])), e = (di, dj) => { const c = coef.slice(); c[i] += di; c[j] += dj; return fo(c); }; return (e(hi, hj) - e(hi, -hj) - e(-hi, hj) + e(-hi, -hj)) / (4 * hi * hj); })); V = inv(H); if (V) se = V.map((r, i) => Math.sqrt(r[i])); }
    const ss = ssModel(P.phi, P.theta), K = kalman(w.map(v => v - P.mu), ss), s2 = K.ssq / n, ll = -.5 * n * (Math.log(2 * Math.PI * s2) + 1) - .5 * K.sl;
    const kk = npar + 1, aic = -2 * ll + 2 * kk, bic = aic + (Math.log(n) - 2) * kk, aicc = aic + 2 * kk * (kk + 1) / (n - kk - 1);
    const resid = [...Array(d).fill(0), ...K.v.map((v, t) => v / Math.sqrt(K.F[t]))], /* d nol awal: seperti residu R untuk orde integrasi d */ fittedW = w.map((v, t) => v - K.v[t]);
    /* ramalan h langkah: ruang keadaan diperluas dengan d level terakhir */
    function forecast(h) {
      const del = d === 0 ? [] : d === 1 ? [1] : [2, -1], r = ss.r, m = r + del.length;
      const Ta = [...Array(m)].map(() => Array(m).fill(0)); for (let i = 0; i < r; i++) for (let j = 0; j < r; j++) Ta[i][j] = ss.T[i][j];
      if (del.length) { Ta[r][0] = 1; del.forEach((dl, j) => Ta[r][r + j] = dl); if (del.length > 1) Ta[r + 1][r] = 1; }
      /* keadaan α_{n+1|n}: ARMA + [y_n, y_{n-1}] */
      let a = [...K.a, ...del.map((_, j) => y[y.length - 1 - j])], Pm = [...Array(m)].map((_, i) => [...Array(m)].map((_, j) => (i < r && j < r ? K.P[i][j] : 0)));
      const RRa = [...Array(m)].map((_, i) => [...Array(m)].map((_, j) => (i < r && j < r ? ss.RR[i][j] : 0)));
      const Z = [1, ...Array(r - 1).fill(0), ...del], out = [];
      for (let k = 0; k < h; k++) {
        const mean0 = sum(Z.map((z, i) => z * a[i])) + P.mu * (d ? 1 : 1), vv = sum(Z.map((zi, i) => zi * sum(Z.map((zj, j) => zj * Pm[i][j]))));
        out.push({ f: mean0, se: Math.sqrt(vv * s2) });
        /* α berikut: komponen level menyimpan y yang diramalkan (termasuk drift) */
        const an = Ta.map(row => row.reduce((s, c, j) => s + c * a[j], 0)); if (del.length) an[r] += P.mu;
        a = an; Pm = Ta.map(ri => Ta.map(rj => ri.reduce((s, c, kx) => s + c * Pm[kx].reduce((s2_, dd, l) => s2_ + dd * rj[l], 0), 0))).map((row, i) => row.map((x, j) => x + RRa[i][j]));
      }
      return out;
    }
    return { p, d, q, incMean, coef, names, se, V, sigma2: s2, loglik: ll, aic, bic, aicc, n, resid, fittedW, w, forecast, phi: P.phi, theta: P.theta, mu: P.mu };
  }

  /* ---------- galat baku asimtotik IRF ortogonal (Lütkepohl 2005, pers. 3.7.8; seperti statsmodels irf.stderr(orth=True)) ---------- */
  const kron = (A, B) => { const ra = A.length, ca = A[0].length, rb = B.length, cb = B[0].length, R = [...Array(ra * rb)].map(() => Array(ca * cb).fill(0)); for (let i = 0; i < ra; i++) for (let j = 0; j < ca; j++) if (A[i][j]) for (let k = 0; k < rb; k++) for (let l = 0; l < cb; l++) R[i * rb + k][j * cb + l] = A[i][j] * B[k][l]; return R; };
  function elimL(k) { const rows = []; for (let j = 0; j < k; j++) for (let i = j; i < k; i++) { const r = Array(k * k).fill(0); r[j * k + i] = 1; rows.push(r); } return rows; }
  function commK(k) { const M = [...Array(k * k)].map(() => Array(k * k).fill(0)); for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) M[i * k + j][j * k + i] = 1; return M; }
  function dupD(k) { const n = k * (k + 1) / 2, D = [...Array(k * k)].map(() => Array(n).fill(0)); let c = 0; for (let j = 0; j < k; j++) for (let i = j; i < k; i++) { D[j * k + i][c] = 1; D[i * k + j][c] = 1; c++; } return D; }
  const vecF = M => M[0].map((_, j) => M.map(r => r[j])).flat();
  function irfSE(f, h) {
    const K = f.K, p = f.p, R = irf(f, h), Phi = R.Phi, Th = R.Theta, P = chol(f.Su), Ik = eye(K);
    /* kovarians vec([A1..Ap]) tanpa konstanta: kron((Z'Z)^-1, Σu) */
    const Ia = f.I.slice(1).map(r => r.slice(1)), covA = kron(Ia, f.Su);
    const n = K * p, C = [...Array(n)].map(() => Array(n).fill(0)); for (let l = 0; l < p; l++) for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) C[i][l * K + j] = f.A[l][i][j]; for (let i = K; i < n; i++) C[i][i - K] = 1;
    const Ct = tr(C), pw = [eye(n)]; for (let i = 1; i < h; i++) pw.push(mm(pw[i - 1], Ct));
    const G = i => { let S = null; for (let m = 0; m < i; m++) { const piece = kron(pw[i - 1 - m].slice(0, K), Phi[m]); S = S ? S.map((r, a) => r.map((v, b) => v + piece[a][b])) : piece; } return S; };
    const L = elimL(K), Kk = commK(K), A1 = mm(kron(Ik, P), Kk), A2 = kron(P, Ik), Bm = mm(mm(L, A1.map((r, a) => r.map((v, b) => v + A2[a][b]))), tr(L)), Hm = mm(tr(L), inv(Bm));
    const D = dupD(K), Dp = mm(inv(mm(tr(D), D)), tr(D)), covS = mm(mm(Dp, kron(f.Su, f.Su)), tr(Dp)).map(r => r.map(v => 2 * v));
    const PIk = kron(tr(P), Ik), out = [];
    for (let i = 0; i <= h; i++) {
      let cov = null; if (i > 0) { const Ci = mm(PIk, G(i)); cov = mm(mm(Ci, covA), tr(Ci)); }
      const Cb = mm(kron(Ik, Phi[i]), Hm), bp = mm(mm(Cb, covS), tr(Cb)).map(r => r.map(v => v / f.n)); cov = cov ? cov.map((r, a) => r.map((v, b) => v + bp[a][b])) : bp;
      const sd = cov.map((r, a) => Math.sqrt(Math.max(0, r[a]))); out.push([...Array(K)].map((_, r) => [...Array(K)].map((_, c) => sd[c * K + r])));
    }
    return { Theta: Th, se: out };
  }
  /* ---------- Johansen & VECM (Lütkepohl 2005 bab 7; seperti statsmodels VECM / select_coint_rank) ---------- */
  function vecmMats(Y, kd, det) {
    const T0 = Y.length, K = Y[0].length, p = kd + 1, dY = Y.slice(1).map((r, t) => r.map((v, k) => v - Y[t][k]));
    const rows = []; for (let t = p; t < T0; t++) { const dx = [...Array(kd)].flatMap((_, j) => dY[t - 2 - j]); rows.push({ dy: dY[t - 1], yl: [...Y[t - 1], ...(det === "ci" ? [1] : [])], dx: [...dx, ...(det === "co" ? [1] : [])] }); }
    return { K, T: rows.length, DY: rows.map(r => r.dy), YL: rows.map(r => r.yl), DX: rows.map(r => r.dx) };
  }
  const resid2 = (Ymat, X) => { if (!X[0].length) return Ymat.map(r => r.slice()); const XtX = mm(tr(X), X), I = inv(XtX), B = mm(mm(I, tr(X)), Ymat); return Ymat.map((r, t) => r.map((v, k) => v - X[t].reduce((s, x, j) => s + x * B[j][k], 0))); };
  function symEig(A, jac) { const r = jac(A); return { vals: r.vals, vecs: r.vecs }; }
  function sqrtInvSym(S, jac) { const e = jac(S), n = S.length; return [...Array(n)].map((_, i) => [...Array(n)].map((_, j) => e.vals.reduce((s, l, k) => s + e.vecs[k][i] * e.vecs[k][j] / Math.sqrt(l), 0))); }
  function johansen(Y, kd, det, jac, JC) {
    const M = vecmMats(Y, kd, det), T = M.T, R0 = resid2(M.DY, M.DX), R1 = resid2(M.YL, M.DX);
    const S00 = mm(tr(R0), R0).map(r => r.map(v => v / T)), S01 = mm(tr(R0), R1).map(r => r.map(v => v / T)), S11 = mm(tr(R1), R1).map(r => r.map(v => v / T)), S11h = sqrtInvSym(S11, jac);
    const Q = mm(mm(mm(S11h, tr(S01)), inv(S00)), mm(S01, S11h)), Qs = Q.map((r, i) => r.map((v, j) => (v + Q[j][i]) / 2)), E = symEig(Qs, jac);
    const lam = E.vals.slice(0, M.K), K = M.K, dkey = det === "n" ? "-1" : "0";
    const tests = lam.map((_, r) => { const trc = -T * lam.slice(r).reduce((s, l) => s + Math.log(1 - l), 0), mx = -T * Math.log(1 - lam[r]); return { r, trace: trc, maxeig: mx, cvt: JC[dkey].t[K - r - 1], cvm: JC[dkey].a[K - r - 1] }; });
    return { lam, tests, T, M, S00, S01, S11, S11h, vecs: E.vecs };
  }
  function vecm(Y, kd, r, det, jac, JC) {
    const J = johansen(Y, kd, det, jac, JC), M = J.M, K = M.K, T = M.T;
    const V = J.vecs.slice(0, r).map(v => v);   /* vektor eigen (baris) */
    let bt = tr(mm(V, J.S11h)); /* (K+det) × r */
    const top = inv(bt.slice(0, r)); bt = mm(bt, top);
    const al = mm(mm(J.S01, bt), inv(mm(mm(tr(bt), J.S11), bt)));
    const ecm = M.YL.map(y => [...Array(r)].map((_, j) => y.reduce((s, v, i) => s + v * bt[i][j], 0)));
    const DYa = M.DY.map((d, t) => d.map((v, k) => v - ecm[t].reduce((s, e, j) => s + e * al[k][j], 0)));
    const nx = M.DX[0].length, Gm = nx ? tr(mm(mm(inv(mm(tr(M.DX), M.DX)), tr(M.DX)), DYa)) : [...Array(K)].map(() => []);
    const U = DYa.map((d, t) => d.map((v, k) => v - M.DX[t].reduce((s, x, j) => s + x * Gm[k][j], 0))), Su = mm(tr(U), U).map(row => row.map(v => v / T));
    const llf = -K * T * Math.log(2 * Math.PI) / 2 - T * (Math.log(det2(J.S00)) + J.lam.slice(0, r).reduce((s, l) => s + Math.log(1 - l), 0)) / 2 - K * T / 2;
    /* kovarians: kron(mat1, Σu) dengan Ω = [β'y_{-1}; Δx] */
    const BY = ecm, Om = [...Array(r + nx)].map((_, a) => [...Array(r + nx)].map((_, b) => { let s = 0; for (let t = 0; t < T; t++) { const za = a < r ? BY[t][a] : M.DX[t][a - r], zb = b < r ? BY[t][b] : M.DX[t][b - r]; s += za * zb; } return s; }));
    const Oi = inv(Om), nb = bt.length, bid = [...Array(nb + nx)].map((_, i) => [...Array(r + nx)].map((_, j) => i < nb && j < r ? bt[i][j] : (i >= nb && j >= r && i - nb === j - r ? 1 : 0)));
    const mat1 = mm(mm(bid, Oi), tr(bid)), sdp = i => Math.sqrt(mat1[Math.floor(i / K)][Math.floor(i / K)] * Su[i % K][i % K]);
    const seA = al.map((row, k) => row.map((_, j) => sdp(j * K + k))), st = K * nb, seG = Gm.map((row, k) => row.map((_, j) => sdp(st + j * K + k)));
    /* galat baku β (baris r+1..): Lütkepohl (2005) hlm. 297, Var = (R12R12')^-1 ⊗ (α'Σu^-1 α)^-1; untuk r = 1 sama dengan statsmodels stderr_coint */
    const R1 = resid2(M.YL, M.DX), r12 = R1.map(row => row.slice(r)), nb2 = nb - r; let seB = bt.map(() => Array(r).fill(0));
    if (nb2 > 0) { const m1 = inv(mm(tr(r12), r12)), m2 = inv(mm(mm(tr(al), inv(Su)), al)); for (let i = 0; i < nb2; i++) for (let j = 0; j < r; j++) seB[r + i][j] = Math.sqrt(m1[i][i] * m2[j][j]); }
    return { K, T, r, kd, det, alpha: al, beta: bt, gamma: Gm, seA, seB, seG, Su, llf, lam: J.lam, tests: J.tests, resid: U };
  }
  const det2 = A => det(A);

  /* ---------- ARDL & uji bounds Pesaran–Shin–Smith (seperti statsmodels ARDL/UECM) ---------- */
  /* y: deret; X: [[x1..xk] per t]; p: lag y (≥1); q: lag tiap x (≥0); trend: 'n'|'c'|'ct'; hb: observasi awal yang ditahan */
  function ardlDesign(y, X, p, q, trend, hb) {
    const n = y.length, rows = [], yy = []; for (let t = hb; t < n; t++) { const r = []; if (trend !== "n") r.push(1); if (trend === "ct") r.push(t + 1); for (let i = 1; i <= p; i++) r.push(y[t - i]); q.forEach((qj, j) => { for (let i = 0; i <= qj; i++) r.push(X[t - i][j]); }); rows.push(r); yy.push(y[t]); }
    return { rows, yy };
  }
  function ardl(y, X, p, q, trend = "c", hb) {
    const H = hb != null ? hb : Math.max(p, ...q), D = ardlDesign(y, X, p, q, trend, H), o = ols(D.rows, D.yy), n = o.n, k = o.k;
    const llf = o.llf, kk = k + 1, my = mean(D.yy), sst = sum(D.yy.map(v => (v - my) ** 2)), r2 = 1 - o.ssr / sst;
    const nd = (trend !== "n") + (trend === "ct"), sphi = sum(o.b.slice(nd, nd + p));
    /* koefisien jangka panjang θ_j = Σβ_j / (1 − Σφ) dengan galat baku metode delta */
    let off = nd + p; const lr = q.map((qj, j) => { const idx = [...Array(qj + 1)].map((_, i) => off + i); off += qj + 1; const sb = sum(idx.map(i => o.b[i])), th = sb / (1 - sphi);
      const g = Array(k).fill(0); idx.forEach(i => g[i] = 1 / (1 - sphi)); for (let i = nd; i < nd + p; i++) g[i] = sb / (1 - sphi) ** 2;
      const V = o.I.map(r => r.map(v => v * o.s2)), se = Math.sqrt(sum(g.map((gi, a) => gi * sum(g.map((gj, b) => gj * V[a][b]))))); return { th, se }; });
    const lrc = nd ? (() => { const g = Array(k).fill(0); g[0] = 1 / (1 - sphi); for (let i = nd; i < nd + p; i++) g[i] = o.b[0] / (1 - sphi) ** 2; const V = o.I.map(r => r.map(v => v * o.s2)); return { th: o.b[0] / (1 - sphi), se: Math.sqrt(sum(g.map((gi, a) => gi * sum(g.map((gj, b) => gj * V[a][b]))))) }; })() : null;
    const dw = sum(o.e.slice(1).map((v, t) => (v - o.e[t]) ** 2)) / o.ssr;
    return { p, q, trend, hb: H, b: o.b, se: o.se, t: o.t, df: n - k, n, k, ssr: o.ssr, s2: o.s2, llf, r2, ar2: 1 - (1 - r2) * (n - 1) / (n - k), aic: -2 * llf + 2 * kk, bic: -2 * llf + Math.log(n) * kk, hqic: -2 * llf + 2 * Math.log(Math.log(n)) * kk, dw, lr, lrc, e: o.e, nd };
  }
  function ardlSelect(y, X, maxlag, maxorder, trend = "c", ic = "aic") {
    const k = X[0].length, H = Math.max(maxlag, maxorder), out = [];
    const rec = (j, q) => { if (j === k) { for (let p = 1; p <= maxlag; p++) { const r = ardl(y, X, p, q, trend, H); out.push({ p, q: q.slice(), v: r[ic] }); } return; } for (let a = 1; a <= maxorder; a++) rec(j + 1, [...q, a]); };
    rec(0, []); out.sort((a, b) => a.v - b.v); return out;
  }
  /* UECM: Δy = det + π_y y_{t-1} + Σπ_j x_{j,t-1} + Σγ Δy_{t-i} (i=1..p−1) + Σ δ Δx_{j,t-i} (i=0..q_j−1) */
  function uecm(y, X, p, q, trend = "c") {
    const n = y.length, H = Math.max(p, ...q), rows = [], yy = []; const dy = t => y[t] - y[t - 1], dx = (t, j) => X[t][j] - X[t - 1][j];
    for (let t = H; t < n; t++) { const r = []; if (trend !== "n") r.push(1); if (trend === "ct") r.push(t + 1); r.push(y[t - 1]); q.forEach((_, j) => r.push(X[t - 1][j])); for (let i = 1; i < p; i++) r.push(dy(t - i)); q.forEach((qj, j) => { for (let i = 0; i < qj; i++) r.push(dx(t - i, j)); }); rows.push(r); yy.push(dy(t)); }
    const o = ols(rows, yy), nd = (trend !== "n") + (trend === "ct"); return { o, nd, nvar: 1 + q.length };
  }
  function bounds(y, X, p, q, cs, PSS) {
    const trend = cs === 1 ? "n" : cs <= 3 ? "c" : "ct", U = uecm(y, X, p, q, trend), o = U.o, nv = U.nvar;
    const rest = cs === 1 ? [...Array(nv)].map((_, i) => i) : cs === 2 ? [...Array(nv + 1)].map((_, i) => i) : cs === 3 ? [...Array(nv)].map((_, i) => i + 1) : cs === 4 ? [...Array(nv + 1)].map((_, i) => i + 1) : [...Array(nv)].map((_, i) => i + 2);
    const V = rest.map(a => rest.map(b => o.I[a][b] * o.s2)), c = rest.map(i => o.b[i]), Vi = inv(V), F = sum(c.map((ci, a) => ci * sum(Vi[a].map((v, b) => v * c[b])))) / rest.length;
    const key = i1 => `${nv}_${cs}_${i1 ? 1 : 0}`, pv = i1 => { const kk = key(i1), lp = PSS.lp[kk], sp = PSS.sp[kk], ss = PSS.ss[kk], ls = Math.log(F), cc = F > ss ? sp : lp; let x = 0; cc.forEach((ci, i) => x += ci * ls ** i); return 1 - pnorm(x); };
    const ok = nv <= 10; return { F, k: nv, case: cs, lower: ok ? PSS.cv[key(false)] : null, upper: ok ? PSS.cv[key(true)] : null, pct: PSS.pct, pI0: ok ? pv(false) : NaN, pI1: ok ? pv(true) : NaN, ect: o.b[U.nd], ectSe: o.se[U.nd], ectT: o.t[U.nd], uecm: o };
  }

  /* ---------- GARCH(p,q) / GJR-GARCH dengan rata-rata konstan, distribusi normal (seperti paket Python arch) ---------- */
  function garchVar(par, e, p, o, q, bc) {
    const om = par[0], al = par.slice(1, 1 + p), ga = par.slice(1 + p, 1 + p + o), be = par.slice(1 + p + o, 1 + p + o + q), n = e.length, s2 = new Float64Array(n);
    for (let t = 0; t < n; t++) { let v = om; for (let i = 1; i <= p; i++) v += al[i - 1] * (t - i >= 0 ? e[t - i] * e[t - i] : bc); for (let i = 1; i <= o; i++) v += ga[i - 1] * (t - i >= 0 ? (e[t - i] < 0 ? e[t - i] * e[t - i] : 0) : .5 * bc); for (let j = 1; j <= q; j++) v += be[j - 1] * (t - j >= 0 ? s2[t - j] : bc); s2[t] = v; }
    return s2;
  }
  function garch(y, opt = {}) {
    const p = opt.p != null ? +opt.p : 1, o = opt.o != null ? +opt.o : 0, q = opt.q != null ? +opt.q : 1, n = y.length, my = mean(y), r0 = y.map(v => v - my);
    const tau = Math.min(75, n), w = [...Array(tau)].map((_, i) => .94 ** i), sw = sum(w), bc = sum(w.map((wi, i) => wi * r0[i] * r0[i])) / sw;
    const ll = th => { const mu = th[0], e = y.map(v => v - mu), s2 = garchVar(th.slice(1), e, p, o, q, bc); let L = 0; for (let t = 0; t < n; t++) { if (!(s2[t] > 0)) return -Infinity; L += -.5 * (Math.log(2 * Math.PI) + Math.log(s2[t]) + e[t] * e[t] / s2[t]); } return L; };
    const llt = th => { const mu = th[0], e = y.map(v => v - mu), s2 = garchVar(th.slice(1), e, p, o, q, bc); return e.map((v, t) => -.5 * (Math.log(2 * Math.PI) + Math.log(s2[t]) + v * v / s2[t])); };
    const vy = mean(r0.map(v => v * v)), k = p + o + q;
    /* reparametrisasi: ω = e^u, (α, γ/2, β, sisa) = softmax → positif dan persistensi < 1 */
    const unpack = u => { const ex = [...u.slice(2), 0].map(Math.exp), tot = sum(ex), sh = ex.slice(0, k).map(v => v / tot); const al = sh.slice(0, p), ga = sh.slice(p, p + o).map(v => 2 * v), be = sh.slice(p + o); return [u[0], Math.exp(u[1]), ...al, ...ga, ...be]; };
    const a0 = .05, g0 = o ? .05 : 0, b0 = .9 - (o ? .025 : 0), start = [my, Math.log(vy * (1 - a0 - g0 / 2 - b0)), ...Array(p).fill(Math.log(a0 / p / (1 - a0 - g0 / 2 - b0) * 1)), ...Array(o).fill(Math.log(g0 / 2 / o / (1 - a0 - g0 / 2 - b0))), ...Array(q).fill(Math.log(b0 / q / (1 - a0 - g0 / 2 - b0)))];
    const r = bfgs(u => -ll(unpack(u)), start, 500);
    let th = unpack(r.x);
    const fo = t => { const om = t[1], a = t.slice(2, 2 + p), g = t.slice(2 + p, 2 + p + o), b = t.slice(2 + p + o); if (om <= 0 || a.some(v => v < 0) || b.some(v => v < 0) || a.some((v, i) => i < o && v + g[i] < 0) || sum(a) + .5 * sum(g) + sum(b) >= 1) return Infinity; return -ll(t); };
    const pol = bfgs(fo, th, 300); if (pol.fx < fo(th)) th = pol.x;
    const L = ll(th), m = th.length;
    /* kovarians: Hessian numerik (dibagi n) dan skor per observasi; robust = sandwich Bollerslev–Wooldridge */
    /* langkah turunan numerik seperti statsmodels approx_hess3 / approx_fprime (dipakai arch) */
    const EPS = 2.220446049250313e-16, hs = th.map(v => Math.pow(EPS, .25) * Math.max(Math.abs(v), .1)), hf = th.map(v => Math.sqrt(EPS) * Math.max(Math.abs(v), .1));
    const H = th.map((_, i) => th.map((_, j) => { const f = (di, dj) => { const c = th.slice(); c[i] += di; c[j] += dj; return ll(c); }; return (f(hs[i], hs[j]) - f(hs[i], -hs[j]) - f(-hs[i], hs[j]) + f(-hs[i], -hs[j])) / (4 * hs[i] * hs[j]) / n; }));
    const Hi = inv(H), l0 = llt(th), S = th.map((_, i) => { const a = th.slice(); a[i] += hf[i]; const la = llt(a); return la.map((v, t) => (v - l0[t]) / hf[i]); });
    const Sm = S.map(r => mean(r)), Jm = th.map((_, i) => th.map((_, j) => sum(S[i].map((v, t) => (v - Sm[i]) * (S[j][t] - Sm[j]))) / (n - 1))); /* np.cov skor, seperti arch */
    const Vc = Hi.map(r => r.map(v => -v / n)), Vr = mm(mm(Hi, Jm), Hi).map(r => r.map(v => v / n));
    const e = y.map(v => v - th[0]), s2 = garchVar(th.slice(1), e, p, o, q, bc);
    const names = ["mu", "omega", ...[...Array(p)].map((_, i) => `alpha[${i + 1}]`), ...[...Array(o)].map((_, i) => `gamma[${i + 1}]`), ...[...Array(q)].map((_, i) => `beta[${i + 1}]`)];
    const persist = sum(th.slice(2, 2 + p)) + .5 * sum(th.slice(2 + p, 2 + p + o)) + sum(th.slice(2 + p + o));
    function forecast(h) { const om = th[1], a = th.slice(2, 2 + p), g = th.slice(2 + p, 2 + p + o), b = th.slice(2 + p + o), E2 = Array.from(e, v => v * v), S2 = Array.from(s2), N2 = Array.from(e, v => v < 0 ? v * v : 0), out = [];
      for (let k2 = 1; k2 <= h; k2++) { const T0 = E2.length; let v = om; for (let i = 1; i <= p; i++) v += a[i - 1] * E2[T0 - i]; for (let i = 1; i <= o; i++) v += g[i - 1] * N2[T0 - i]; for (let j = 1; j <= q; j++) v += b[j - 1] * S2[T0 - j]; out.push(v); E2.push(v); N2.push(.5 * v); S2.push(v); } return out; }
    return { params: th, names, seC: Vc.map((r, i) => Math.sqrt(r[i])), seR: Vr.map((r, i) => Math.sqrt(r[i])), loglik: L, aic: -2 * L + 2 * m, bic: -2 * L + Math.log(n) * m, n, s2: Array.from(s2), e, std: e.map((v, t) => v / Math.sqrt(s2[t])), persist, uncond: th[1] / (1 - persist), forecast, bc };
  }
  /* uji ARCH-LM Engle (seperti statsmodels het_arch) */
  function archLM(e, L) { const e2 = e.map(v => v * v), X = [], y = []; for (let t = L; t < e2.length; t++) { X.push([1, ...[...Array(L)].map((_, j) => e2[t - j - 1])]); y.push(e2[t]); } const o = ols(X, y), my = mean(y), r2 = 1 - o.ssr / sum(y.map(v => (v - my) ** 2)), LM = y.length * r2, F = (r2 / L) / ((1 - r2) / (y.length - L - 1)); return { LM, p: SFp.chi2p(LM, L), F, pF: SFp.fp(F, L, y.length - L - 1), L }; }
  return { garch, archLM, ardl, ardlSelect, uecm, bounds, irfSE, johansen, vecm, kron, pnorm, qnorm, ols, mackP, mackCrit, adf, kpss, purtest, coint, panelCoint, granger, pgranger, varFit, varSelect, irf, fevd, varGranger, companionEig, acf, pacf, ljung, arima, chol, det };
}
if (typeof module !== "undefined") module.exports = { makeTS };
