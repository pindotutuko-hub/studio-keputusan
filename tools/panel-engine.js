/* ===== v3.19 — Ekonometrika data panel gaya EViews (mesin hitung murni) =====
   Dipakai di app.html (disalin ke blok v3.19) dan diuji terhadap statsmodels/linearmodels (tests/v319.test.js).
   Bergantung pada: inv(A) (invers matriks), SFp = {chi2p, fp, tp2}. */
function makePNL(inv, SFp) {
  const sum = a => a.reduce((s, v) => s + v, 0), mean = a => a.length ? sum(a) / a.length : NaN;
  const mm = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
  const tr = A => A[0].map((_, j) => A.map(r => r[j]));
  /* kuadrat terkecil: b, (X'X)^-1, residu, SSR */
  function ls(X, y) {
    const k = X[0].length, XtX = [...Array(k)].map((_, i) => [...Array(k)].map((_, j) => X.reduce((s, r) => s + r[i] * r[j], 0)));
    const Xty = [...Array(k)].map((_, i) => X.reduce((s, r, t) => s + r[i] * y[t], 0)), I = inv(XtX);
    if (!I || I.some(r => r.some(v => !Number.isFinite(v)))) throw new Error("Matriks singular: periksa variabel yang konstan, kolinear, atau tidak bervariasi di dalam unit.");
    const b = I.map(r => r.reduce((s, v, j) => s + v * Xty[j], 0)), e = y.map((v, t) => v - X[t].reduce((s, x, j) => s + x * b[j], 0));
    return { b, I, e, ssr: sum(e.map(v => v * v)), k };
  }
  /* kovarians: klasik, robust White (HC1), atau klaster per unit (koreksi G/(G−1)·(n−1)/(n−K), konvensi Stata) */
  function cov(L, X, type, dfres, groups, Kc) {
    const n = X.length, k = L.k;
    if (type === "klaster") {
      const G = {}; groups.forEach((g, t) => { (G[g] = G[g] || Array(k).fill(0)); X[t].forEach((x, j) => G[g][j] += x * L.e[t]); });
      const gs = Object.values(G), M = [...Array(k)].map((_, i) => [...Array(k)].map((_, j) => gs.reduce((s, v) => s + v[i] * v[j], 0)));
      const c = gs.length / (gs.length - 1) * (n - 1) / (n - Kc); return mm(mm(L.I, M), L.I).map(r => r.map(v => v * c));
    }
    if (type === "robust") {
      const M = [...Array(k)].map((_, i) => [...Array(k)].map((_, j) => X.reduce((s, r, t) => s + r[i] * r[j] * L.e[t] * L.e[t], 0)));
      return mm(mm(L.I, M), L.I).map(r => r.map(v => v * n / dfres));
    }
    const s2 = L.ssr / dfres; return L.I.map(r => r.map(v => v * s2));
  }
  /* statistik ringkas gaya EViews; kTot = jumlah parameter (termasuk efek tetap) */
  function stats(y, e, kTot, kF) {
    const n = y.length, my = mean(y), sst = sum(y.map(v => (v - my) ** 2)), ssr = sum(e.map(v => v * v));
    const r2 = 1 - ssr / sst, ar2 = 1 - (1 - r2) * (n - 1) / (n - kTot), ll = -n / 2 * (1 + Math.log(2 * Math.PI) + Math.log(ssr / n));
    const F = kTot > 1 ? (r2 / (kTot - 1)) / ((1 - r2) / (n - kTot)) : NaN, dw = sum(e.slice(1).map((v, t) => (v - e[t]) ** 2)) / ssr;
    return { n, r2, ar2, ser: Math.sqrt(ssr / (n - kTot)), ssr, ll, F, Fp: Number.isFinite(F) ? SFp.fp(F, kTot - 1, n - kTot) : NaN, my, sdy: Math.sqrt(sst / (n - 1)),
      aic: -2 * ll / n + 2 * kTot / n, sc: -2 * ll / n + kTot * Math.log(n) / n, hq: -2 * ll / n + 2 * kTot * Math.log(Math.log(n)) / n, dw, kTot };
  }
  function coefRows(names, b, V, df, z) { return b.map((bj, j) => { const se = Math.sqrt(V[j][j]), t = bj / se; return { v: names[j], b: bj, se, t, p: se > 0 ? (z ? SFp.chi2p(t * t, 1) : SFp.tp2(Math.abs(t), df)) : NaN }; }); }

  /* R: [{u,t,y,x:[..]}] terurut; opt: {se:'klasik'|'robust'|'klaster', names:[..]} */
  function estimate(R0, opt = {}) {
    const R = R0.slice().sort((a, b) => (a.u < b.u ? -1 : a.u > b.u ? 1 : 0) || (+a.t - +b.t || (a.t < b.t ? -1 : a.t > b.t ? 1 : 0)));
    const se = opt.se || "klasik", names = opt.names || R[0].x.map((_, j) => "X" + (j + 1));
    const U = [...new Set(R.map(r => r.u))], Tt = [...new Set(R.map(r => String(r.t)))].sort((a, b) => (+a - +b) || (a < b ? -1 : 1));
    const n = R.length, N = U.length, k = R[0].x.length, y = R.map(r => r.y), g = R.map(r => r.u);
    const cnt = {}; R.forEach(r => cnt[r.u] = (cnt[r.u] || 0) + 1); const Ti = U.map(u => cnt[u]), balanced = new Set(Ti).size === 1;
    if (n - N - k < 1) throw new Error("Data terlalu sedikit: perlu n − jumlah unit − jumlah X ≥ 1.");
    const mu = {}; U.forEach(u => { const L = R.filter(r => r.u === u); mu[u] = { y: mean(L.map(r => r.y)), x: [...Array(k)].map((_, j) => mean(L.map(r => r.x[j]))), T: L.length }; });
    const gy = mean(y), gx = [...Array(k)].map((_, j) => mean(R.map(r => r.x[j])));
    /* CEM */
    const Xp = R.map(r => [1, ...r.x]), P = ls(Xp, y), Vp = cov(P, Xp, se, n - k - 1, g, k + 1);
    const cem = { name: "CEM", label: "Common effect (pooled least squares)", coef: coefRows(["C", ...names], P.b, Vp, n - k - 1), st: stats(y, P.e, k + 1), e: P.e, b: P.b };
    /* FEM satu arah (within + konstanta = ȳ − x̄b, seperti xtreg, fe) */
    const Xw = R.map(r => [1, ...r.x.map((v, j) => v - mu[r.u].x[j] + gx[j])]), yw = R.map(r => r.y - mu[r.u].y + gy), W = ls(Xw, yw);
    const Vw = cov(W, Xw, se, n - N - k, g, k + 1);
    const eF = W.e, femEff = U.map(u => ({ u, a: mu[u].y - mu[u].x.reduce((s, v, j) => s + v * W.b[j + 1], 0) - W.b[0] }));
    const fem = { name: "FEM", label: "Fixed effect satu arah (efek unit)", coef: coefRows(["C", ...names], W.b, Vw, n - N - k), st: stats(y, eF, N + k), e: eF, b: W.b, eff: femEff,
      r2w: 1 - W.ssr / sum(yw.map(v => (v - gy) ** 2)) };
    /* Chow (redundant cross-section FE) */
    const chowF = ((P.ssr - W.ssr) / (N - 1)) / (W.ssr / (n - N - k)), chowP = SFp.fp(chowF, N - 1, n - N - k);
    /* FEM dua arah: within unit + dummy tahun (ikut didemean per unit); tepat juga untuk panel tak seimbang */
    let fem2 = null, redund = null;
    if (Tt.length >= 2 && n - N - (Tt.length - 1) - k >= 1) {
      const D = R.map(r => Tt.slice(1).map(t => (String(r.t) === t ? 1 : 0)));
      const md = {}; U.forEach(u => { const idx = R.map((r, i) => r.u === u ? i : -1).filter(i => i >= 0); md[u] = Tt.slice(1).map((_, j) => mean(idx.map(i => D[i][j]))); });
      const gd = Tt.slice(1).map((_, j) => mean(D.map(d => d[j])));
      const X2 = R.map((r, i) => [1, ...r.x.map((v, j) => v - mu[r.u].x[j] + gx[j]), ...D[i].map((d, j) => d - md[r.u][j] + gd[j])]);
      const Z = ls(X2, yw), df2 = n - N - (Tt.length - 1) - k, V2 = cov(Z, X2, se, df2, g, k + 1 + Tt.length - 1);
      const kk = k + 1;
      /* efek tahun: koefisien dummy, dipusatkan agar rata-rata nol */
      const dt = [0, ...Z.b.slice(kk)], dbar = mean(dt);
      const effT = Tt.map((t, j) => ({ t, a: dt[j] - dbar }));
      const effU = U.map(u => { const rows = R.filter(r => r.u === u); return { u, a: mean(rows.map(r => r.y - r.x.reduce((s, v, j) => s + v * Z.b[j + 1], 0) - (dt[Tt.indexOf(String(r.t))] - dbar))) - (Z.b[0] + dbar) + 0 }; });
      const cU = mean(effU.map(o => o.a)); effU.forEach(o => o.a -= cU);
      fem2 = { name: "FEM2", label: "Fixed effect dua arah (efek unit + tahun)", coef: coefRows(["C", ...names], Z.b.slice(0, kk), V2.slice(0, kk).map(r => r.slice(0, kk)), df2), st: stats(y, Z.e, N + Tt.length - 1 + k), e: Z.e, b: Z.b.slice(0, kk), eff: effU, effT };
      /* uji efek tetap redundan: unit (dua arah vs tahun saja), tahun (dua arah vs unit saja), gabungan (dua arah vs CEM) */
      const Xt = R.map((r, i) => [1, ...r.x, ...D[i]]), Pt = ls(Xt, y);
      const f = (ssrR, q) => { const F = ((ssrR - Z.ssr) / q) / (Z.ssr / df2); return { F, df1: q, df2, p: SFp.fp(F, q, df2) }; };
      redund = { unit: f(Pt.ssr, N - 1), tahun: f(W.ssr, Tt.length - 1), gabung: f(P.ssr, N - 1 + Tt.length - 1) };
    }
    /* REM Swamy–Arora (panel seimbang) */
    let rem = null, haus = null;
    if (balanced && N > k + 1) {
      const T = Ti[0], s2e = W.ssr / (n - N - k), B = ls(U.map(u => [1, ...mu[u].x]), U.map(u => mu[u].y)), sb2 = B.ssr / (N - k - 1), s2u = Math.max(0, sb2 - s2e / T);
      const th = 1 - Math.sqrt(s2e / (s2e + T * s2u));
      const Xr = R.map(r => [1 - th, ...r.x.map((v, j) => v - th * mu[r.u].x[j])]), yr = R.map(r => r.y - th * mu[r.u].y), Q = ls(Xr, yr), Vr = cov(Q, Xr, se, n - k - 1, g, k + 1);
      const er = R.map((r, i) => r.y - Q.b[0] - r.x.reduce((s, v, j) => s + v * Q.b[j + 1], 0));
      const stW = stats(yr, Q.e, k + 1);
      rem = { name: "REM", label: "Random effect (Swamy–Arora)", coef: coefRows(["C", ...names], Q.b, Vr, n - k - 1), st: stW, stU: stats(y, er, k + 1), e: er, eT: Q.e, b: Q.b, th, s2u, s2e, rho: s2u / (s2u + s2e) };
      /* Hausman memakai kovarians klasik (seperti EViews/Stata hausman) */
      const Vf = cov(W, Xw, "klasik", n - N - k), Vrc = cov(Q, Xr, "klasik", n - k - 1);
      const d = names.map((_, j) => W.b[j + 1] - Q.b[j + 1]), M = inv(names.map((_, i) => names.map((_, j) => Vf[i + 1][j + 1] - Vrc[i + 1][j + 1])));
      if (M && M.every(r => r.every(Number.isFinite))) { const H = sum(d.map((di, i) => di * sum(M[i].map((v, j) => v * d[j])))); haus = H >= 0 ? { H, df: k, p: SFp.chi2p(H, k) } : { H: null, note: "χ² negatif (matriks selisih tidak definit positif)" }; }
    }
    /* LM Breusch–Pagan (1980), bentuk umum Baltagi–Li untuk panel tak seimbang */
    const eu = U.map(u => sum(P.e.filter((_, i) => g[i] === u))), see = P.ssr;
    const LM = (n * n / (2 * sum(Ti.map(t => t * (t - 1))))) * (sum(eu.map(v => v * v)) / see - 1) ** 2, lm = { LM, p: SFp.chi2p(LM, 1) };
    return { n, N, T: Tt.length, Tt, U, Ti, balanced, k, names, se, cem, fem, fem2, rem, chow: { F: chowF, df1: N - 1, df2: n - N - k, p: chowP }, haus, lm, redund, R, y, g };
  }
  /* pemilihan model: Chow → (Hausman | LM) */
  function choose(E) {
    const steps = []; let pick;
    steps.push(["Uji Chow (CEM vs FEM)", `F(${E.chow.df1}, ${E.chow.df2})`, E.chow.F, E.chow.p, E.chow.p < .05 ? "FEM lebih baik dari CEM" : "CEM memadai"]);
    if (E.chow.p < .05) {
      if (E.haus && E.haus.H != null) { steps.push(["Uji Hausman (FEM vs REM)", `χ²(${E.haus.df})`, E.haus.H, E.haus.p, E.haus.p < .05 ? "FEM" : "REM"]); pick = E.haus.p < .05 ? "FEM" : "REM"; }
      else { steps.push(["Uji Hausman (FEM vs REM)", "–", NaN, NaN, E.rem ? "tidak dapat dihitung; dipakai FEM" : "REM perlu panel seimbang; dipakai FEM"]); pick = "FEM"; }
    } else {
      steps.push(["Uji LM Breusch–Pagan (CEM vs REM)", "χ²(1)", E.lm.LM, E.lm.p, E.lm.p < .05 ? "REM lebih baik dari CEM" : "CEM"]);
      pick = E.lm.p < .05 && E.rem ? "REM" : "CEM";
    }
    return { pick, steps };
  }
  /* ---------- uji asumsi ---------- */
  function jb(e) { const n = e.length, m = mean(e), m2 = mean(e.map(v => (v - m) ** 2)), S = mean(e.map(v => (v - m) ** 3)) / m2 ** 1.5, K = mean(e.map(v => (v - m) ** 4)) / m2 ** 2, J = n / 6 * (S * S + (K - 3) ** 2 / 4); return { S, K, JB: J, p: SFp.chi2p(J, 2) }; }
  function vif(R, names) { if (names.length < 2) return names.map(v => ({ v, vif: 1 })); return names.map((v, j) => { const y = R.map(r => r.x[j]), X = R.map(r => [1, ...r.x.filter((_, i) => i !== j)]), L = ls(X, y), my = mean(y), r2 = 1 - L.ssr / sum(y.map(t => (t - my) ** 2)); return { v, vif: 1 / (1 - r2) }; }); }
  /* Breusch–Pagan (Koenker, studentized) pada residu pooled */
  function bp(R, e) { const n = e.length, e2 = e.map(v => v * v), X = R.map(r => [1, ...r.x]), L = ls(X, e2), m = mean(e2), r2 = 1 - L.ssr / sum(e2.map(v => (v - m) ** 2)), LMs = n * r2, df = R[0].x.length; return { LM: LMs, df, p: SFp.chi2p(LMs, df) }; }
  /* Wald termodifikasi untuk heteroskedastisitas antarunit pada FEM (Greene; xttest3) */
  function mwald(E, e) { const U = E.U, g = E.g; let W = 0; const s2 = mean(e.map(v => v * v)); U.forEach(u => { const ei = e.filter((_, i) => g[i] === u), T = ei.length, si = mean(ei.map(v => v * v)); if (T < 2) return; const V = (1 / T) * (1 / (T - 1)) * sum(ei.map(v => (v * v - si) ** 2)); if (V > 0) W += (si - s2) ** 2 / V; }); return { W, df: U.length, p: SFp.chi2p(W, U.length) }; }
  /* Wooldridge (2002) untuk autokorelasi orde-1 dalam panel (Drukker, 2003) */
  function wooldridge(E) {
    const R = E.R, k = E.k, dy = [], dX = [], gu = [], key = [];
    for (let i = 1; i < R.length; i++) { if (R[i].u !== R[i - 1].u) continue; if (+R[i].t - +R[i - 1].t !== 1) continue; dy.push(R[i].y - R[i - 1].y); dX.push(R[i].x.map((v, j) => v - R[i - 1].x[j])); gu.push(R[i].u); key.push(+R[i].t); }
    if (dy.length < k + 3) return null;
    const L = ls(dX, dy), e = L.e, ye = [], xe = [], gg = [];
    for (let i = 1; i < e.length; i++) { if (gu[i] !== gu[i - 1] || key[i] - key[i - 1] !== 1) continue; ye.push(e[i]); xe.push([e[i - 1]]); gg.push(gu[i]); }
    const G = new Set(gg).size; if (ye.length < 3 || G < 2) return null;
    const L2 = ls(xe, ye), V = cov(L2, xe, "klaster", ye.length - 1, gg, 1), rho = L2.b[0], F = (rho + 0.5) ** 2 / V[0][0];
    return { rho, F, df1: 1, df2: G - 1, p: SFp.fp(F, 1, G - 1) };
  }
  /* ---------- tabel panel ---------- */
  function table(rows, head, fmtWide) {
    /* rows: baris data mentah (array of array) tanpa judul */
    let L = [];
    if (fmtWide) { const yrs = head.slice(1); rows.forEach(r => yrs.forEach((t, j) => L.push({ u: r[0], t, v: [r[j + 1]] }))); }
    else rows.forEach(r => L.push({ u: r[0], t: r[1], v: r.slice(2) }));
    const vars = fmtWide ? [fmtWide] : head.slice(2), U = [...new Set(L.map(r => r.u))], Tt = [...new Set(L.map(r => String(r.t)))].sort((a, b) => (+a - +b) || (a < b ? -1 : 1));
    const key = {}, dup = []; L.forEach(r => { const kk = r.u + "\u0001" + r.t; if (key[kk]) dup.push(r.u + " · " + r.t); key[kk] = r; });
    const missCells = [], num = s => { const x = +String(s == null ? "" : s).replace(/\s/g, "").replace(",", "."); return String(s == null ? "" : s).trim() === "" ? NaN : x; };
    U.forEach(u => Tt.forEach(t => { const r = key[u + "\u0001" + t]; if (!r) missCells.push(u + " · " + t + " (baris tidak ada)"); else vars.forEach((v, j) => { if (!Number.isFinite(num(r.v[j]))) missCells.push(u + " · " + t + " · " + v); }); }));
    const per = vars.map((v, j) => {
      const val = (u, t) => { const r = key[u + "\u0001" + t]; return r ? num(r.v[j]) : NaN; };
      const all = []; U.forEach(u => Tt.forEach(t => { const x = val(u, t); if (Number.isFinite(x)) all.push({ u, t, x }); }));
      const m = mean(all.map(o => o.x)), sd = a => { const mm2 = mean(a); return a.length > 1 ? Math.sqrt(sum(a.map(x => (x - mm2) ** 2)) / (a.length - 1)) : NaN; };
      const byU = U.map(u => { const a = all.filter(o => o.u === u).map(o => o.x); return { u, n: a.length, mean: mean(a), sd: sd(a), min: Math.min(...a), max: Math.max(...a) }; });
      const byT = Tt.map(t => { const a = all.filter(o => o.t === t).map(o => o.x); return { t, n: a.length, mean: mean(a), sd: sd(a) }; });
      /* dekomposisi ala xtsum: keseluruhan, antar-unit (sd rata-rata unit), dalam-unit (sd x − x̄ᵢ + x̄) */
      const um = {}; byU.forEach(o => um[o.u] = o.mean);
      const within = all.map(o => o.x - um[o.u] + m), between = byU.filter(o => o.n).map(o => o.mean);
      return { v, pivot: U.map(u => Tt.map(t => val(u, t))), byU, byT, overall: { n: all.length, mean: m, sd: sd(all.map(o => o.x)), min: Math.min(...all.map(o => o.x)), max: Math.max(...all.map(o => o.x)) }, between: { n: between.length, sd: sd(between), min: Math.min(...between), max: Math.max(...between) }, within: { sd: sd(within), min: Math.min(...within), max: Math.max(...within) } };
    });
    const longTxt = [["unit", "tahun", ...vars].join(";"), ...U.flatMap(u => Tt.filter(t => key[u + "\u0001" + t]).map(t => [u, t, ...key[u + "\u0001" + t].v].join(";")))].join("\n");
    const wideTxt = per.map(p => [["unit", ...Tt].join(";"), ...U.map((u, i) => [u, ...p.pivot[i].map(x => Number.isFinite(x) ? x : "")].join(";"))].join("\n"));
    return { U, Tt, vars, n: L.length, dup, missCells, balanced: !missCells.some(s => /baris tidak ada/.test(s)) && !dup.length, per, longTxt, wideTxt };
  }
  return { ls, cov, stats, estimate, choose, jb, vif, bp, mwald, wooldridge, table };
}
if (typeof module !== "undefined") module.exports = { makePNL };
