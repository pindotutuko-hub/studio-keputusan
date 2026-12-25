# Arsitektur Studio Keputusan

## Gambaran besar

```
app.html            ← SUMBER TUNGGAL antarmuka + logika (HTML, CSS, JS dalam satu berkas, tanpa framework)
build-page.js       ← membungkus app.html → src/index.html (doctype, CSP, font lokal) untuk desktop
src/index.html      ← HASIL BUILD, jangan diedit manual
src/fonts/          ← font woff2 terbundel (Atkinson Hyperlegible, Familjen Grotesk, JetBrains Mono)
main.js, preload.js ← proses utama Electron & jembatan aman (window.ismDesktop)
tests/smoke.test.js ← uji otomatis (jsdom) semua modul + angka acuan
.github/workflows/  ← CI: test → build Windows/macOS → GitHub Release (versi dari package.json)
```

`app.html` juga dipublikasikan apa adanya sebagai versi web. Karena itu berkas ini **tidak** memuat `<!doctype>`, `<html>`, `<head>`, `<body>`; lingkungan web menambahkannya, dan `build-page.js` menambahkannya untuk desktop.

## Struktur di dalam app.html

Urutan blok (cari komentar `/* ===` atau `/* ---`):

| Blok | Isi |
|---|---|
| `<style>` | Token warna (`:root` + 2 blok dark mode), tipografi, komponen. Semua warna lewat token CSS. |
| Markup | `header.top`, `nav.rail` (berisi `.grp[data-mod]` per modul), `<main>` (berisi `<section data-sec="…">` per langkah), `footer.credit` (rujukan + kredit Pindo Tutuko). |
| ISM | State `S` (`ism-studio-v1`), `compute()` (IRM→FRM Warshall, partisi level, kondensasi SCC, reduksi transitif), render SSIM/RM/LP/Model/MICMAC. |
| Navigasi | `MODS` (modul → daftar langkah), `CREDIT` (rujukan per modul), `go(step)`, `render()` (peta langkah → fungsi render). |
| AHP, SWOT, Delphi | Masing-masing: state + `persistX()`, fungsi hitung murni, `renderXIn()`/`renderXRes()`. |
| Batch A | PESTEL, Porter, CBA, CPM/PERT, Balanced Scorecard. |
| Batch B | SNA, Kualitatif, Space Syntax (convex + axial), Site Analysis, Behavioral Mapping, POE/IPA. |
| Batch C | `TARGETS`/`SOURCES`/`sendBar()` (kirim antarmodul), Sintesis (`METRICS`, `syCalc()`), Laporan (`RES`, `buildReport()`). |
| Batch E (v1.6) | Javanese House Depth (`JH`, `jhCalc`), OTTV/RTTV (`OT`, tabel `OTD` dari SNI 6389:2020, `otCalc`, `otSC`), Space Syntax segmen/VGA (`sxSegCalc`, `sxVgaCalc`, `sxDedupe`), menu Tentang (`renderAbout`). |
| Statistik (v1.6) | Mesin murni `st*` (distribusi, aljabar linear, uji statistik, `plsRun/plsBoot`, `semFit`), dataset bersama `DS` (`dsParse`, `dsEditor`), modul `SS` (Statistik), `PL` (PLS-SEM), `CS` (CB-SEM) dengan editor model `semEditor`. |
| Registry | `CATS` (rumpun ilmu), `METHODS` (kartu halaman awal), `renderHome()`, `fillModSel()`. |

### Pola setiap modul

```js
const XX_KEY="sk-namamodul-v1";                 // kunci localStorage (naikkan versi bila format berubah)
const xxBlank=()=>({ ..., sample:false });      // keadaan kosong
const xxSample=()=>({ ..., sample:true });      // data contoh (ditandai, tidak dipersist sebagai milik user)
let XX=mkStore(XX_KEY,xxBlank); const persistXX=()=>saveK(XX_KEY,XX);
function xxCalc(){ ... }                         // FUNGSI MURNI: semua angka dihitung di sini
function renderXxIn(){ ... }                     // form input → #xxIn
function renderXxRes(){ ... }                    // hasil → #xxRes (memanggil xxCalc)
TSVX.xx=()=>...;                                 // "Salin untuk Excel"
```

Langkah menambah metode baru:
1. Tulis blok modul seperti pola di atas.
2. Tambahkan `<section data-sec="xx-in">` dan `xx-res` di `<main>`, dan `.grp[data-mod="xx"]` di `nav.rail`.
3. Daftarkan di `MODS`, peta fungsi `render()`, `CREDIT` (rujukan terverifikasi), dan `METHODS` (`ready:true`, kategori `c:[...]`).
4. Tambahkan ke `exportObj()`/`importText()`/reset “Proyek baru”, `statusA/B` (teks status kartu), dan bila relevan `SOURCES`, `METRICS`, `RES`.
5. Tambahkan pemeriksaan angka di `tests/smoke.test.js`, jalankan `npm test`.

## Bahasa Inggris (v3.1)
Blok `<script>` terakhir `app.html` berisi `window.I18N_EN` (kamus: teks Indonesia → Inggris, angka diganti `{n}`) dan mesin i18n DOM (`window.skLang`: `get`, `set("en"|"id")`, `t`, `tsv`). Mesin menerjemahkan teks & atribut (`title`, `placeholder`, `aria-label`, `data-tip`) lewat MutationObserver, menyimpan teks asli agar bisa kembali ke ID, dan mengubah format angka. Elemen ber-kelas `no-i18n`, input dan textarea tidak disentuh. Setelah menambah teks antarmuka baru: `node tools/i18n-collect.js` → terjemahkan kunci baru ke `tools/i18n/en.json` → `node tools/i18n-embed.js` → `node tools/i18n-audit.js`.

Sejak v3.29 kunci kamus boleh memuat `{s}` (sisipan teks: nama variabel, kolom, berkas) di samping `{n}` (angka); nilai boleh memakai `{s2}` bila urutannya berubah. Urutan pencocokan di `find()`: kunci persis → tanpa tanda baca di tepi → pola `{s}` (pola terpanjang lebih dulu) → kalimat demi kalimat, hanya bila semua kalimat dikenali. Kecocokan semu ditolak (sisipan yang memuat batas kalimat, atau potongan kalimat biasa pada pola pendek) agar tidak ada kalimat dua bahasa. Label SVG yang dibungkus atau dipotong harus melewati `trUI()` lebih dulu (`VG.wrap`, `CH.cut`, `wrapText`, `fwWrap` sudah melakukannya); saat bahasa diganti, peristiwa `sk-lang` merender ulang langkah aktif dan kartu panduan. `PROJ` menyimpan isian per proyek; pilihan pengguna (bahasa, tema, palet, riwayat, kunci API) ada di `GLOBAL` dan berlaku untuk semua proyek.

Kode yang mengubah teks yang sudah tampil tanpa mengganti maknanya (mis. penanda glosarium memecah simpul teks) wajib dibungkus `skLang.quiet(fn)`; bila tidak, potongan yang sudah berbahasa Inggris diterjemahkan sekali lagi dan 0.169 terbaca sebagai pemisah ribuan. Untuk menyalin halaman ke tempat lain pakai `skLang.clone(el)`, yang mengembalikan teks sumber supaya diterjemahkan sekali saja. Peristiwa `sk-lang-before` dikirim sebelum bahasa berganti (`unglossify()` menyatukan kembali teks yang terpecah).

**Gambar SVG di DOM (v3.29).** `svgUniq()` memberi akhiran unik pada id di `<defs>` setiap SVG yang masuk ke halaman, termasuk salinan di laporan gabungan, karena id kembar membuat peramban mengambil definisi dari halaman tersembunyi. Jangan menghapus id di dalam `<defs>`. `svgFit()` hanya bekerja di layar ≤ 700 px: mengukur kuartil bawah ukuran huruf grafik, lalu memberi `min-width` pada SVG dan membiarkan bingkainya (`.svgx`) bergulir. `viewBox` tidak disentuh, jadi ekspor tetap sama. Diagram panduan memakai `flowTall()` di ponsel.

## Konvensi

- **Bahasa UI**: Indonesia; istilah teknis Inggris diikuti padanan Indonesia dalam kurung, mis. *Reachability matrix (Matriks keterjangkauan)*.
- **Kebijakan rujukan**: tanpa halusinasi. Setiap rujukan di `CREDIT` harus terverifikasi; bila detail (mis. halaman) tidak pasti, hilangkan detailnya.
- **Angka**: format Indonesia (koma desimal) lewat `fmt()`/`pct()`/`rp()`. Rumus ditampilkan di catatan halaman hasil.
- **Tanpa dependensi runtime**: tidak ada CDN/library; semua diagram SVG digambar tangan. Hanya Google Fonts di versi web (opsional, ada fallback).
- **Tema**: warna hanya dari token CSS; dukung terang/gelap.
- **Interaksi**: dialog `alert/confirm/prompt` tidak dipakai; konfirmasi memakai `confirmArm()` (klik dua kali).
- **Penyimpanan**: `localStorage` per modul, dibungkus try/catch. Berkas proyek `.json` memuat semua modul.
- **Desktop**: fitur khusus desktop memakai `window.ismDesktop` (`save`, `open`, `pdf`) dan tombol `.desk-only`.

## Rujukan & versi
- Rujukan metode ada di objek `CREDIT` (tampil di kaki halaman metode dan laporan) dan `EXTRA_REFS` (rujukan algoritma). Menu **Sumber & Referensi** (`renderRefs`) menyusunnya otomatis per rumpun ilmu — menambah metode cukup mengisi `CREDIT`.
- `APP_VERSION` di `app.html` harus sama dengan `version` di `package.json` (diperiksa `npm test`).

## Uji & rilis

```bash
npm install
npm test               # wajib lulus sebelum commit
node build-page.js     # setelah mengubah app.html
npm start              # jalankan aplikasi desktop
```

Naikkan `version` di `package.json` → push ke `main` → GitHub Actions menjalankan test, membangun installer Windows (.exe) dan macOS (.dmg universal), lalu menerbitkan Release `v<versi>`. Perubahan yang hanya menyentuh `*.md` atau `docs/` tidak memicu build.

## Rujukan algoritma penting

- ISM: Ahmad & Qahmash (2021), SmartISM — FRM dengan transitivitas, partisi level, model tereduksi.
- AHP: vektor eigen utama (iterasi pangkat), CR = CI/RI dengan RI Saaty.
- Space Syntax: Integration HH = 1/RRA, RRA = RA/D_k (Hillier & Hanson 1984); Choice = Brandes (pasangan tak berurut); NACH = log(CH+1)/log(TD+3), NAIN = NC^1,2/TD (Hillier, Yang & Turner 2012), versi topologis.
- SNA: closeness dengan koreksi Wasserman–Faust; betweenness Brandes ternormalisasi.
- Sintesis: normalisasi min–maks per ukuran; Spearman = Pearson pada peringkat (ties dirata-rata).

- Segmen angular: bobot belok = sudut/90°; rute setara dipecah dengan jumlah segmen paling sedikit (epsilon 1e-6 per langkah) agar tautan lurus (0°) tidak membentuk siklus nol; radius metrik dari tengah segmen.
- VGA: grid dari titik isi, tetangga 4-arah tanpa menembus dinding; visibilitas = garis antarpusat tidak memotong/menyentuh dinding.
- PLS-SEM: skema path weighting (predecessor = koefisien regresi, successor = korelasi; sama dengan SEMinR/SmartPLS), kriteria henti 1e-7, HTMT korelasi mutlak, p bootstrap t(df = B−1).
- CB-SEM: ML Wishart (S/(N−1), χ² = (N−1)F), SE dari informasi Fisher harapan; semopy memakai N sehingga χ² dan SE berbeda faktor N/(N−1).

Angka acuan di `tests/smoke.test.js` sudah dicocokkan dengan NetworkX, Shapely, SciPy, statsmodels, pingouin, factor_analyzer, dan semopy.

## v2.7 — blok `/* ===== v2.7 BEGIN ===== */` di app.html

| Bagian | Isi |
|---|---|
| `V27` | Mesin murni: MCDM (SAW, WP, TOPSIS, VIKOR, PROMETHEE II, MOORA), bobot Entropy/CRITIC, BWM (`V27.lp` simpleks dua fase), `uncert`, data mining (`kmeans`, `silhouette`, `hclust`, `cutTree`, `pca`, `learners`, `evaluate`, `rankFeatures`). |
| `LGROUPS`, `MINFO`, `GLOSS` | Jalur belajar, info panduan per metode (pertanyaan, masukan, proses, keluaran, tingkat), glosarium (istilah, definisi, URL sumber). |
| `CH` | Grafik SVG bersama (hbars, bars, hist, box, scatter, lines, heat, qq) — warna lewat token `--c1..--c8`. |
| `regModule(k, steps, railBtns, meta)` | Mendaftarkan modul baru: MODS/STEPS, tombol rail, section, kartu METHODS. Render langkah didaftarkan di `V27_NEW[step]`. |
| `regStore({k,label,get,set,blank,has,extra})` | **Wajib untuk analisis baru** agar otomatis ikut Pusat ekspor–impor, menu ⇅, berkas proyek (`extra:true`), dan paket metode. |
| `WT` / `OW` | Widget kanvas & keadaan kanvas. Metode Studio menjadi widget `m:<k>`; pengiriman antarmetode di `xferFor()`. |
| `manSections()` / `window.__manualDoc()` | Isi panduan; PDF dibangun dengan `node tools/build-manual.js` (mengisi `MAN_PAGES`). |

Langkah menambah analisis baru (v2.7+): tulis modul seperti pola di atas → `regModule(...)` → `V27_NEW[...]` → `MINFO[k]` (panduan) → `CREDIT[k]` (rujukan terverifikasi) → `regStore({...})` → bila ada tabel hasil, `TSVX[key]` + `XLSHEETS.push([k, judul, key])` → uji di `tests/v27.test.js` → `node tools/build-manual.js` agar panduan/PDF ikut diperbarui.

## v3.23 — grafik lanjutan Statistik › Visualize
Blok `/* v3.23 — VISUALISASI LANJUTAN */` setelah handler `#v27_ss_viz`: mesin murni `SVX` (`hull` rantai monoton Andrew, `area`, `polyfit`, `fit` kurva + titik minimum, `som` batch Kohonen dengan U-matrix/QE/TE, `somSize`, `seq` warna dari token `--sq0…--sq4`), grafik `CH.zones`/`CH.zpanel`, `CH.facets`, `CH.hexmaps`, penyusun data `svZoneData`, `svFacetData`, `svSomData` (cache `SVSOM`), dan contoh `svClimSample()`. Jenis grafik didaftarkan di `SVT` (`zone`, `facet`, `som`); keadaan di `SV` (`sk-statviz-v1`). Uji: `tests/v323.test.js`.

## v3.24 — gambar mini, sertakan/kecualikan, tata letak grafik, impor .xls
- `CH.thumb(k)`: gambar mini SVG jenis grafik (Visualize `SVT`, Galeri `CTYPES`, tampilan cepat).
- `svVarPick(key, daftar, aktif, label, ex)`: daftar centang sertakan/kecualikan (ex = simpan daftar yang dikecualikan).
- Tata letak `CHL` (`sk-chlayout-v1`): MutationObserver memasang tombol *⚙ Tata letak* di atas setiap `.svgwrap`/`.chout`; `chlApply(svg, st)` hanya mengubah atribut font-size/font-family/transform teks dan viewBox (bingkai ukuran kertas `CHL_SIZES`), lalu menulis `data-wcm/hcm/pw/ph` yang dipakai `svgStandalone`/`dlSvgPng` (PNG 300 dpi). Elemen data tidak disentuh.
- Impor Excel: `readXls` (BIFF8/OLE2, `cfbStream`), `readXlsx`, `rowsToTSV`; semuanya lewat `readTableFile`.

## v3.29 — warna gambar, label titik, laporan Word
- **Warna di gambar.** `css("--x")` menulis `var(--x)`, bukan nilai heksa, supaya grafik di layar ikut berganti saat mode/tema diganti. Semua berkas keluar lewat `svgStandalone()` (atau `svgResolve()`): var() dan color-mix() diubah menjadi heksa dari **mode terang**, satu atribut `style`, dan `width/height` jelas. Jangan menulis `<svg …>` ke berkas tanpa melewati salah satunya. `withLight(fn)` menjalankan fungsi sinkron seolah layar bermode terang.
- **Label titik.** `lblSVG(P, o)` / `lblPlace(P, o)` mencari posisi label di sekitar titik (8 arah, beberapa jarak) yang tidak menimpa label, titik, garis (`segs`, `vx`, `hy`), atau keterangan lain (`avoid`), lalu memberi garis penunjuk bila label menjauh. Pakai ini untuk setiap grafik titik baru; jangan menaruh label dengan offset tetap.
- **Sumbu kategori.** `CH.cats(L, step)` (mendatar/miring/dijarangkan), `CH.dodge(ys, gap, lo, hi)` (menyebar label tegak), `CH.lgH(n)` (ruang legenda berbaris), `catData(k, D)` (kolom tahun/periode menjadi label).
- **Laporan gabungan.** `buildReport()` merender setiap langkah hasil lewat `render()` umum, jadi modul baru cukup didaftarkan di `RES[k]` dan `NEWHAS[k]`. `rpBlocks(root)` membaca laporan menjadi blok (judul, paragraf, tabel, gambar), `rpDocx(root)` menulis .docx. `docxCols()` menghitung lebar kolom Word.
- **Contoh warna di keterangan.** `clrSw("--token")`, bukan nama warna; nama warna berbeda di setiap tema.
- **Teks yang dipecah baris di SVG** harus lewat `trUI()` sebelum dipecah, dan langkahnya ditambahkan pada pendengar `sk-lang` agar digambar ulang saat bahasa diganti.
- **Menu atas.** Tombol baru untuk bilah atas ditaruh di `#topMore` (kelompok Proyek, Alat, Tampilan, Bantuan), kecuali yang dipakai terus-menerus.
- Dialog paket instalasi hanya tampil di desktop; uji yang membutuhkannya memakai `beforeParse: x => { x.__forceSetup = true; }`.

**Riwayat Versi (v3.29.1).** Halaman `versi` (`renderVersi()`) membaca konstanta `RIWAYAT` di app.html. Isinya ditulis di `docs/RIWAYAT.md` (dua bahasa, dipisah ` || `) dan ditanam oleh `tools/riwayat-embed.js`; jangan menyunting konstanta itu langsung. `CHANGELOG.md` tetap menjadi catatan teknis. `tests/v3291.test.js` menolak rilis bila versi teratas di `docs/RIWAYAT.md`, `CHANGELOG.md`, `package.json`, dan `APP_VERSION` tidak sama, atau bila data di app.html belum ditanam ulang. Di akhir `boot()` mesin bahasa mengirim `sk-lang` bila bahasa tersimpan Inggris, karena halaman pertama digambar sebelum kamus tersedia.
