// v3.29: bilah atas ringkas, mode terang/gelap, Beranda dengan data riset, IRR arus kas kosong, p log-rank, terjemahan
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs'), path = require('path'), assert = require('assert');
const src = fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8');
const HOOK = 'linkBoot(); fillModSel(); syncAll();';
assert.strictEqual(src.split(HOOK).length, 2, 'titik sisip uji');
const html = '<!doctype html><html><head></head><body>' + src.replace(HOOK, HOOK + ' window.__ev=c=>eval(c);') + '</body></html>';
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/scrollTo|getContext/.test(e.message)) errs.push(e.message); });
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc });
const w = dom.window; w.scrollTo = () => {}; w.TextEncoder = TextEncoder; const d = w.document, root = d.documentElement;
const tunggu = ms => new Promise(r => setTimeout(r, ms));
setTimeout(async () => {
  assert(!d.querySelector('[data-setup="full"]'), 'web: tanpa dialog paket instalasi');
  // menu
  const m = d.querySelector('#topMore'), b = d.querySelector('#bTopMenu'); assert(m && b, 'tombol Menu');
  for (const id of ['title', 'uiThm', 'uiView', 'uiPal']) assert(m.querySelector('#' + id), 'di dalam menu: ' + id);
  // mode
  assert(['light', 'dark'].includes(root.dataset.theme), 'tema eksplisit');
  const s = d.querySelector('#uiThm'); s.value = 'dark'; s.dispatchEvent(new w.Event('change', { bubbles: true })); assert.strictEqual(root.dataset.theme, 'dark');
  w.dispatchEvent(new w.Event('beforeprint')); assert.strictEqual(root.dataset.theme, 'light', 'cetak = terang');
  w.dispatchEvent(new w.Event('afterprint')); assert.strictEqual(root.dataset.theme, 'dark', 'kembali setelah cetak');
  // Beranda dengan data riset
  w.__ev('RS.title="Uji judul"; go("home"); render();'); assert(/Uji judul|Riset Terpadu/.test(d.querySelector('main').textContent), 'Beranda tampil');
  // khi-kuadrat: P(X>3,841459 | df 1) = 0,05
  assert(Math.abs(w.__ev('SF.chi2p(3.841459,1)') - 0.05) < 1e-5, 'chi2p');
  assert(/p:SF\.chi2p\(x,1\)/.test(src), 'log-rank memakai SF.chi2p');
  // ekspor SVG: satu atribut style, ukuran jelas, tanpa var()/color-mix(), sah sebagai XML
  const P = new w.DOMParser(), okSvg = t => { assert(!/var\(--|color-mix\(/.test(t), 'warna sudah heksa'); assert.strictEqual((t.match(/<svg[^>]*>/)[0].match(/\sstyle=/g) || []).length, 1, 'satu style'); assert(/<svg[^>]*\swidth="[\d.]+"/.test(t), 'lebar'); assert(!P.parseFromString(t, 'image/svg+xml').querySelector('parsererror'), 'XML sah'); };
  okSvg(w.__ev(`svgStandalone(CH.bars(["A","B"],[1,2],{title:"uji"}))`)); okSvg(w.__ev(`svgStandalone(VG.bubble([{t:"A",a:9,z:0},{t:"B",a:16,z:1}],[[0,1,2]],5))`));
  assert.strictEqual(w.__ev(`svgResolve("color-mix(in srgb,#ff0000 50%,#ffffff)")`), '#ff8080'); assert.strictEqual(w.__ev(`svgResolve("color-mix(in srgb, #000000 25%, transparent)")`), '#bfbfbf');
  assert.strictEqual(root.dataset.theme, 'dark', 'tema layar tidak berubah setelah ekspor');
  // penata label: 24 titik rapat, tidak ada label yang bertumpuk, semua di dalam bingkai
  const L = w.__ev(`JSON.stringify(lblPlace([...Array(24)].map((_,i)=>({x:120+(i%6)*34,y:90+Math.floor(i/6)*26,t:"Kota "+(i+1),r:4})),{fs:10,box:[0,0,420,260]}))`), Q = JSON.parse(L);
  let tumpuk = 0; Q.forEach((a, i) => Q.slice(i + 1).forEach(b => { const x = Math.min(a.B[2], b.B[2]) - Math.max(a.B[0], b.B[0]), y = Math.min(a.B[3], b.B[3]) - Math.max(a.B[1], b.B[1]); if (x > 0.5 && y > 0.5) tumpuk++; })); assert.strictEqual(tumpuk, 0, 'label bertumpuk');
  assert(Q.every(q => q.B[0] >= 0 && q.B[1] >= 0 && q.B[2] <= 420 && q.B[3] <= 260), 'label di dalam bingkai');
  // penyebaran tegak: jarak minimum terpenuhi, urutan tetap
  const dg = JSON.parse(w.__ev('JSON.stringify(CH.dodge([50,50,51,120],13,0,200))')); assert(dg[1] - dg[0] >= 13 - 1e-9 && dg[2] - dg[1] >= 13 - 1e-9 && dg[3] === 120, 'dodge ' + dg);
  // kolom tahun menjadi label; sel kosong memutus garis; batang 100% berhenti di 100
  const T = 'Tahun;Penduduk;Rumah\n2020;10;4\n2021;;5\n2022;14;6', cd = JSON.parse(w.__ev(`JSON.stringify(catData("line",__parseText(${JSON.stringify(T)})))`)); assert.deepStrictEqual(cd.labels, ['2020', '2021', '2022']); assert.deepStrictEqual(cd.cols.map(c => c.name), ['Penduduk', 'Rumah']);
  const ln = w.__drawChart('line', w.__parseText(T), { w: 700 }); assert.strictEqual((ln.match(/<polyline/g) || []).length, 3, 'garis terputus di sel kosong');
  const s100 = w.__drawChart('stack100', w.__parseText('Kota;A;B\nX;3;1\nY;1;1'), { w: 700 }); assert(/>100</.test(s100) && !/>1[12]\d</.test(s100), 'sumbu 100%');
  assert.strictEqual((w.__drawChart('pie', w.__parseText('Bahan;Jumlah\nBata;9\nKayu;0'), { w: 700 }).match(/<circle/g) || []).length, 1, 'irisan 100% tampil');
  // diagram Moody: f pipa halus pada Re 1e8 = 0,0059 berada di dalam sumbu
  assert(Math.abs(w.__ev('VG.colebrook(1e8,0)') - 0.0059) < 1e-4 && />0,005</.test(w.__ev('VG.moody(null,[0,0.001])')), 'Moody');
  // huruf Bow: semua ruang rangka contoh berada di dalam gambar
  w.__ev('SCI.sains.tool="truss"; SCI.sains.v.truss=sciVals("sains");'); const tr = w.__ev('sciCalc("sains")').html, bw = [...tr.matchAll(/<text x="([\d.-]+)" y="([\d.-]+)" text-anchor="middle" font-size="13" font-weight="700" fill="var\(--c3\)">([A-Z])</g)]; assert(bw.length >= 9 && bw.every(m => +m[1] > 0 && +m[1] < 680 && +m[2] > 0 && +m[2] < 340), 'huruf Bow ' + bw.length);
  // laporan gabungan memuat modul yang halamannya belum dibuka dan alat hitung yang terisi
  w.__ev('DM.legal.rows=JSON.parse(JSON.stringify(DM_CFG.legal.sample||[{name:"Perda RTRW",likelihood:4,impact:5,evidence:1,gap:0.5,hierarchy:1}])); Object.keys(RES).forEach(k=>RP.sel[k]=true); go("rp"); buildReport();');
  const sec = [...d.querySelectorAll('#reportOut .rpsec')], judul = sec.map(x => x.querySelector('h2').textContent); assert(judul.some(x => /Legal/.test(x)) && judul.some(x => /Sains/.test(x)), 'bab: ' + judul.join(' | '));
  assert(sec.find(x => /Legal/.test(x.querySelector('h2').textContent)).querySelector('table tbody tr'), 'hasil hukum ada'); assert(!d.querySelector('#reportOut .mguide') && !d.querySelector('#reportOut select'), 'tanpa kontrol');
  const B = JSON.parse(w.__ev('JSON.stringify(rpBlocks($("#reportOut")).map(b=>({k:b.k,lv:b.lv,n:b.n})))')); assert(B.some(b => b.k === 'title') && B.filter(b => b.lv === 1).length === sec.length && B.some(b => b.k === 't'), 'blok Word');
  // nama di pemilih proyek mengikuti judul; data contoh dan Kosongkan tidak menghapus judul pengguna
  const nama = () => d.querySelector('#projSel').selectedOptions[0].textContent, daftar = () => { const R = JSON.parse(w.localStorage.getItem('sk-projects-v1')); return R.list.find(p => p.id === R.cur).name; };
  const klik = id => d.querySelector(id).dispatchEvent(new w.Event('click', { bubbles: true })), judulBaru = t => { const i = d.querySelector('#title'); i.value = t; i.dispatchEvent(new w.Event('input', { bubbles: true })); };
  w.__ev('S=blank(); persist(); syncAll();'); assert.strictEqual(nama(), 'Proyek analisis baru');
  klik('#bSample'); assert.strictEqual(w.__ev('S.title'), 'Contoh: hambatan implementasi program'); assert.strictEqual(nama(), w.__ev('S.title'), 'nama ikut judul contoh'); assert.strictEqual(daftar(), 'Proyek analisis baru', 'nama tersimpan tidak diganti contoh');
  klik('#bClearSample'); assert.strictEqual(nama(), 'Proyek analisis baru');
  judulBaru('Tesis A'); assert.strictEqual(nama(), 'Tesis A'); assert.strictEqual(daftar(), 'Tesis A');
  klik('#bSample'); assert.strictEqual(w.__ev('S.title'), 'Tesis A', 'judul pengguna tetap saat contoh dimuat'); assert(w.__ev('S.sample'));
  klik('#bNew'); klik('#bNew'); assert.strictEqual(w.__ev('S.title'), 'Tesis A', 'judul tetap setelah dikosongkan'); assert.strictEqual(w.__ev('namedEls().length'), 0);
  w.__ev(`importText(JSON.stringify({elements:["A","B"],title:"Proyek kiriman"}))`); assert.strictEqual(nama(), 'Proyek kiriman'); assert.strictEqual(daftar(), 'Proyek kiriman'); assert.strictEqual(d.querySelector('#title').value, 'Proyek kiriman');
  // pilihan pengguna berlaku untuk semua proyek; isian tetap per proyek
  const glob = src.match(/GLOBAL=new Set\(\[([\s\S]*?)\]\)/)[1]; for (const k of ['sk-lang', 'sk-theme-v1', 'sk-pal-v1', 'sk-cpal-v1', 'sk-uiview-v1', 'sk-look-chosen-v1', 'sk-usage-v1', 'sk-lit-keys-v1']) assert(glob.includes('"' + k + '"'), 'pilihan umum: ' + k); assert(!/"sk-(ahp|riset|dataset)/.test(glob));
  // mode Inggris: gambar dibungkus setelah diterjemahkan (urutan kata utuh), nama aktivitas Gantt tidak terpotong
  const teks = q => [...d.querySelectorAll(q)].map(x => x.textContent.trim()).join(' ');
  w.__ev('go("de-in")'); w.skLang.set('en'); assert(/Direct influence scores? 0–4 between factors/.test(teks('section[data-sec="de-in"] .mguide svg text')), 'kartu panduan EN: ' + teks('section[data-sec="de-in"] .mguide svg text').slice(0, 160));
  w.__ev('S=sample(); persist(); go("model"); render();'); assert(/E3 Budget availability/.test(teks('section[data-sec="model"] svg text')), 'urutan kata model ISM'); w.skLang.set('id'); assert(/E3 Ketersediaan anggaran/.test(teks('section[data-sec="model"] svg text')));
  w.__ev('CP=cpSample(); go("cp-res"); render();'); assert(/A Survei & pengukuran tapak/.test(teks('#cpRes svg text')), 'nama aktivitas utuh');
  const mm = w.__ev('VG.mind("Topik\\n  Cabang\\n    Ranting satu\\n    Ranting dua")'); assert(mm.n === 4 && /text-anchor="(start|end)"[^>]*>Ranting satu/.test(mm.svg), 'peta pikiran');
  // penanda glosarium: label flex tetap satu butir; kalimat utuh saat bahasa diganti bolak-balik; angka Inggris tidak diubah lagi menjadi koma
  const G = 'glossify(document.querySelector("main section[data-sec]:not([hidden])"))', lab = () => [...d.querySelectorAll('section[data-sec="cp-in"] .fields label')].map(x => x.textContent.replace(/\s+/g, ' ').trim()).find(x => /arget/.test(x)) || '';
  w.__ev('go("cp-in")'); w.__ev(G); const l0 = lab(); assert(/^Target selesai \(opsional\)/.test(l0), l0); assert(d.querySelector('section[data-sec="cp-in"] .fields label .glw .gl'), 'pembungkus label');
  w.skLang.set('en'); await tunggu(10); assert(/^Target completion \(optional\)/.test(lab()), 'EN: ' + lab()); w.__ev(G); w.skLang.set('id'); await tunggu(10); assert.strictEqual(lab(), l0, 'kembali ke ID');
  { const sec = d.querySelector('main section[data-sec]:not([hidden])'), q = d.createElement('p'); q.textContent = 'Median = 0,169; p < 0,001'; w.skLang.set('en'); sec.appendChild(q); await tunggu(20); assert(/0\.169; p < 0\.001/.test(q.textContent), 'EN: ' + q.textContent); d.querySelectorAll('main .gl').forEach(x => x.removeAttribute('data-gl')); w.__ev(G); await tunggu(20); assert(/0\.169; p < 0\.001/.test(q.textContent), 'sesudah penanda: ' + q.textContent); w.skLang.set('id'); await tunggu(10); assert(/0,169; p < 0,001/.test(q.textContent), 'ID: ' + q.textContent); q.remove(); }
  // panah: id di <defs> unik per gambar, juga pada salinan di laporan gabungan
  const yatim = root => [...root.querySelectorAll('svg')].flatMap(v => [...new Set((v.outerHTML.match(/url\(#[^)]+\)/g) || []).map(x => x.slice(5, -1)))].filter(i => !v.querySelector('[id="' + i + '"]') || d.querySelectorAll('[id="' + i + '"]').length > 1));
  w.__ev('S=sample(); persist(); go("rp"); render();'); await tunggu(60); assert(/marker-end/.test(d.querySelector('#reportOut').innerHTML), 'laporan memuat panah'); assert.deepStrictEqual(yatim(d.querySelector('#reportOut')), [], 'panah laporan'); assert.deepStrictEqual(yatim(d.querySelector('main')), [], 'panah semua halaman');
  // ponsel: diagram panduan tegak, semua langkah ada; aturan lebar grafik tidak mengubah viewBox dan tidak ikut ke berkas ekspor
  const tall = w.__ev('flowTall(MINFO.cpm)'); assert.strictEqual((tall.match(/class="fstep"/g) || []).length, w.__ev('MINFO.cpm.inp.length+MINFO.cpm.proc.length+MINFO.cpm.out.length')); assert(/viewBox="0 0 360 /.test(tall) && ['0', '1', '2'].every(c => tall.includes('data-fc="' + c + '"')));
  assert(!/min-width/.test(w.__ev('(()=>{const b=document.createElement("div"); b.innerHTML=flowTall(MINFO.cpm); const g=b.firstChild; g.style.minWidth="700px"; return svgStandalone(g);})()')), 'lebar paksa tidak ikut ekspor');
  // garis regresi berhenti di bingkai grafik
  { const v = w.__ev('sxScatter({rows:[[1,.8],[2,.9],[2,1.2],[3,1.5],[5,2.2]].map(([conn,int])=>({conn,int}))})'), m = v.match(/<line x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"/).slice(1).map(Number); assert(m[1] <= 224.1 && m[3] >= 11.9 && m[0] >= 52 && m[2] <= 348.1, m.join()); }
  // terjemahan
  const E = w.I18N_EN || {}; for (const k of ['Judul proyek', 'Ikuti perangkat', 'Mode terang atau gelap']) assert(E[k], 'EN: ' + k);
  assert.deepStrictEqual(errs, []); console.log('✔ v3.29.0: menu, mode, Beranda, ekspor SVG, penata label, galeri grafik, laporan gabungan Word, terjemahan'); process.exit(0);
}, 900);
