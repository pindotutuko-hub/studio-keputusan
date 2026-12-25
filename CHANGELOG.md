# Changelog

## 3.29.4 — 2026-12-25
- **Ganti proyek tidak lagi menghapus isi saat penyimpanan peramban penuh.** Sebelumnya `create`, `switchTo`, dan `remove` mengosongkan proyek yang terbuka walau salinannya (`skp-<id>`) gagal ditulis, sehingga isinya hilang. Kini isi lama dipegang di memori, ruangnya dibebaskan dulu, lalu ditulis; bila ada langkah yang gagal, semua kunci dikembalikan dan aplikasi memberi tahu (`ganti()` di `PROJ`). Berlaku juga untuk data yang datang dari Lensa Preseden.
- **Simpanan otomatis yang gagal diberi tahu.** `persist()` dan `saveK()` dulu diam; kini lewat `simpanLS()` dan bilah `#svFail` dengan tombol *Simpan proyek (.json)*. Bilah hilang sendiri setelah simpanan berhasil.
- **Berkas proyek lengkap** memuat juga Kajian pustaka metode (`literature`), Kerangka & alur analisis (`framework`), dan kedua kalkulator (`sains`, `kes`), yang sebelumnya tertinggal. Berkas lama tetap terbaca.
- Panduan: bagian *Simpanan otomatis*. Uji `tests/v3294.test.js` (22 kasus acak ukuran dan sisa ruang).

## 3.29.3 — 2026-12-25
- **DR di Javanese House Depth ditulis (d ÷ TD) ÷ BDR**, sama dengan disertasi (Tutuko, 2014), buku (Tutuko, 2020), dan aplikasi Javanese House serta Rumah Tradisional. Sebelumnya kolom "DR" berisi d ÷ TD dan "BDR ÷ DR" berisi kebalikannya. Kini d ÷ TD tampil dengan namanya sendiri, dan 1 ÷ DR (bentuk pada Tutuko & Shen, 2014, dan alat House Depth Calculation v1.0) menjadi kolom tersendiri.
- Tabel ekspor dan dataset: kolom `d/TD`, `DR`, `1/DR`, dan `TD/TD0`. **Perhatikan:** kolom `DR` pada berkas yang diekspor sebelum versi ini adalah d ÷ TD.
- Perbaikan: rumah yang tidak punya ruang tamu, ruang keluarga, atau dapur dulu dihitung 0 dalam rata-rata dan simpangan baku; kini tidak ikut.
- **Kiriman dari Javanese House 2.0.1 dan Rumah Tradisional 1.12.1** membawa titik acuan dan peran ruang (`bdr`), sehingga TD dan DR di sini sama dengan aplikasi asalnya (diuji pada 97 denah). Indikator tanpa nilai tidak lagi dibaca 0.
- Rujukan modul: Tutuko (2020) dan Tutuko & Shen (2014) ditambahkan. Panduan menjelaskan kedua bentuk DR. Uji `tests/v3293.test.js`.

## 3.29.2 — 2026-12-25
- **Kanvas alur kerja di ponsel.** Kanvas digambar pada skala terbaca (nama widget ±10 px, sebelumnya 4–5 px) dan digeser ke samping di dalam bingkainya. Halaman dapat digulir walau jari menyentuh kanvas, widget tetap bisa diseret dan disambungkan, dan menyeret ke tepi menggeser kanvas. Tombol *Lihat semua* memadatkan kanvas ke lebar layar.
- Sambungan dapat diputus dengan tombol: pilih garisnya, lalu *Putuskan sambungan* di bawah kanvas. Sebelumnya hanya dengan tombol Delete, yang tidak ada di ponsel dan tablet.
- Susunan enam template kanvas diperbaiki: garis tidak lagi lewat di belakang widget lain (mis. Hierarchical Clustering → Data Table lewat di belakang Box Plot), dan tulisan di atas garis tidak tercoret.
- Panduan (Kanvas alur kerja) menjelaskan pemakaian di ponsel. Uji `tests/v3292.test.js`.

## 3.29.1 — 2026-12-25
- **Menu Riwayat Versi** (☰ Menu › Bantuan, pemilih metode, dan halaman Tentang): semua versi sejak 1.1.0 dengan tanggal dan ringkasan perubahan dalam bahasa Indonesia dan Inggris, kotak cari, saringan seri, dan tanda versi yang terpasang. Isinya dari `docs/RIWAYAT.md`, ditanam dengan `node tools/riwayat-embed.js`.
- Dialog awal "Pilih tampilan aplikasi" menunjuk ☰ Menu › Tampilan untuk mengganti tampilan dan tema.
- Perbaikan: bila aplikasi dimuat ulang dalam mode Inggris, halaman pertama digambar ulang setelah kamus siap, sehingga label diagram tidak lagi diterjemahkan sebaris demi sebaris dengan urutan kata yang salah.
- Panduan (Memulai) menjelaskan Riwayat Versi dan pencantuman nomor versi pada sitasi. Tanggal versi 2.9.1–3.1.1 dilengkapi dari tanggal rilis GitHub. Uji `tests/v3291.test.js`.

## 3.29.0 — 2026-12-25
**Laporan dan unduhan**
- **Laporan gabungan sebagai Word (.docx)** di web dan desktop: judul bertingkat, tabel Word asli (sel gabungan dan warna sel ikut), gambar bernomor, rujukan tiap metode, nomor halaman; tabel lebih dari 12 kolom di halaman mendatar. Unduhan Excel dan cetak/simpan PDF kini juga tersedia di web.
- **Perbaikan: hasil modul baru tidak masuk laporan.** Hukum, psikometri, CFD/UHI, mesin, industri, sipil, elektro, studio kualitatif, analisis skala, dan bangunan hanya muncul bila halamannya kebetulan sudah dibuka. Kini semua modul berisi data selalu dihitung, termasuk setiap alat hitung sains dan kesehatan yang diisi. Kartu Beranda modul itu juga tidak lagi "Belum diisi" setelah aplikasi dimuat ulang.
- Laporan alur kerja kanvas (Word): lebar kolom tidak lagi memecah kata, gambar kanvas jelas walau diekspor dari mode gelap, dan isinya berbahasa Inggris pada mode EN. Naskah riset: "uji Sobel", "ANOVA", dan singkatan lain tidak lagi dikecilkan hurufnya. Tanggal pada nama berkas memakai tanggal setempat.
- **Perbaikan: berkas SVG tidak sah.** Sebagian besar grafik diunduh dengan atribut ganda sehingga tidak terbaca di Word/Illustrator dan gagal menjadi PNG. Berkas kini sah, berukuran jelas, tanpa var() dan color-mix(), dan selalu berwarna terang walau layar memakai mode gelap.

**Grafik**
- Label titik (sebar, kuadran, MICMAC, MICMAC fuzzy, DEMATEL, SWOT, IPA, gelembung, zona, graf justifikasi) ditata otomatis agar tidak saling menimpa, dengan garis penunjuk bila perlu.
- Radar Porter tidak lagi terpotong; huruf notasi Bow pada ruang luar rangka batang tampil; label batang dan nomor titik tidak menimpa garis; diagram Moody memuat kurva pipa halus sampai f = 0,005; sumbu batang 100% berhenti di 100; sumbu grafik batang memakai nama kolomnya; nilai negatif pada grafik batang digambar ke bawah.
- Nama kategori dimiringkan atau dijarangkan bila rapat; label grafik lereng disebar; kolom tahun/periode menjadi label sumbu; sel kosong memutus garis (dulu dianggap nol); irisan 100% pada diagram lingkaran tampil; kategori ke-9 dan seterusnya tidak lagi berwarna kembar.
- Keterangan warna memakai kotak contoh warna yang mengikuti tema, bukan nama warna yang bisa salah.
- Bagan Gantt CPM memuat nama aktivitas utuh; denah skematik dan diagram hubungan ruang membungkus nama ruang menurut ukuran petaknya; tulisan ranting peta pikiran tidak lagi tertimpa garis; label yang terpaksa dipotong diberi tanda elipsis.
- **Panah diagram muncul kembali.** Kepala panah pada diagram panduan setiap metode, kerangka penelitian, dan simulasi bayangan hilang karena id penandanya kembar dengan gambar di halaman lain. Pada laporan gabungan, model ISM dan peta DEMATEL juga kehilangan arah panahnya. Id kini unik per gambar.
- **Grafik di ponsel terbaca.** Sebelumnya tulisan pada sebagian besar grafik mengecil di bawah 7,5 px. Kini diagram panduan tersusun tegak dan grafik lebar digeser ke samping di dalam bingkainya. Ekspor gambar dan laporan Word tidak berubah.
- Pohon keputusan: cabang menyiku sehingga nama pilihan tidak tertimpa garis. Diagram kuadran: keterangan kuadran menghindari titik data. Garis regresi Connectivity–Integration berhenti di bingkai grafik.

**Tampilan**
- **Bilah atas ringkas.** Tombol yang dipakai terus tetap di bilah (Semua metode, pemilih metode, Riset Terpadu, Laporan, Panduan, proyek, ID/EN); selebihnya masuk ke tombol **☰ Menu** dengan kelompok Proyek, Alat, Tampilan, dan Bantuan. Tampilan Klasik tetap memperlihatkan semuanya.
- **Mode terang/gelap** dapat dipilih (Ikuti perangkat, Terang, Gelap); grafik di layar ikut berganti. Cetakan selalu memakai mode terang.
- Ponsel dan tablet: ruang kosong di bawah panel langkah dihapus, tabel lebar bergulir di dalam kartunya, tombol panjang tidak melebarkan halaman. Nama metode pada Riwayat pemakaian tidak lagi tertutup batangnya.
- Versi web tidak lagi menampilkan dialog pilihan paket instalasi; semua modul langsung aktif.
- Bilah atas muat dalam satu baris di laptop (lebar 1200 px ke atas), dua baris di tablet, dan tiga baris di ponsel.
- **Proyek.** Nama di bilah atas selalu mengikuti judul, dan memuat contoh atau Kosongkan tidak lagi menghapus judul yang Anda tulis. Bahasa, tema, mode, palet grafik, riwayat pemakaian, dan kunci API literatur kini berlaku untuk semua proyek; sebelumnya kembali ke bawaan setiap kali proyek baru dibuat.

**Perbaikan lain**
- Beranda berhenti tampil bila Riset Terpadu atau Proposal sudah berisi judul atau rumusan masalah; analisis biaya–manfaat dengan arus kas kosong menampilkan daftar IRR yang keliru; nilai p log-rank (Kaplan–Meier) memakai fungsi khi-kuadrat yang sama dengan uji lain; deret ketiga dan seterusnya pada grafik alat hitung berwarna berbeda.
- **Bahasa Inggris** dilengkapi: lebih dari 3.700 entri kamus baru, termasuk hasil 63 alat hitung, ekonometrika panel dan deret waktu, widget kanvas, pesan galat, dan saran tujuan. Kalimat yang memuat nama variabel atau data pengguna ikut diterjemahkan; label grafik dibungkus setelah diterjemahkan sehingga urutan katanya benar; penanda glosarium tidak lagi memecah kalimat saat bahasa diganti dan tidak lagi mengubah 0.169 menjadi 0,169; notasi seperti GARCH(1,1) tidak lagi berubah menjadi 1.1. Naskah riset, proposal, dan contoh kutipan tetap berbahasa Indonesia.
- Panduan (Memulai, Proposal Riset, Grafik lanjutan, Ekspor–impor) diperbarui. Uji `tests/v329.test.js`.

## 3.28.1 — 2026-12-21
- **Hapus satu foto di Import Images.** Setiap foto mini di panel Import Images kini memiliki tombol × di pojok kanan atas; satu klik mengeluarkan foto itu (misalnya foto contoh) dan widget berikutnya dihitung ulang. Tombol Kosongkan tetap menghapus semua foto.
- Panduan (bab Kanvas alur kerja) menjelaskan cara menghapus foto dan menyaring foto dengan Select Rows. Uji `tests/v3281.test.js`.

## 3.28.0 — 2026-12-21
- **Dendrogram alur kerja diperjelas.** Cabang diwarnai per klaster (C1, C2, …) dengan legenda jumlah anggota, ada sumbu tinggi penggabungan beserta judulnya, pita warna klaster di bawah label, dan label setiap kasus sampai 300 kasus. Penggabungan bertinggi nol (kasus kembar) kini tetap tampak tersambung. Panel Hierarchical Clustering menambahkan ringkasan (kasus, penghubung), catatan cara membaca, dan tabel keanggotaan klaster.
- **Laporan alur kerja Excel dan DOCX.** Tombol baru di kanvas: Excel berisi lembar Ringkasan (widget dan sambungan) serta satu lembar per widget (pengaturan, ringkasan, tabel, data keluaran klaster); DOCX berisi gambar kanvas, gambar setiap widget (dendrogram, grafik), tabel bernomor, dan catatan.
- Test & Score: pesan “Data belum memiliki kolom target” kini menjelaskan cara memperbaikinya; untuk foto tanpa kategori, dijelaskan bahwa foto perlu disusun dalam subfolder per kategori (nama subfolder menjadi target ‘category’), atau cukup memakai Hierarchical Clustering bila hanya ingin mengelompokkan.
- Panduan (bab Kanvas alur kerja) menjelaskan laporan dan cara membaca dendrogram. Uji `tests/v328.test.js`.

## 3.27.0 — 2026-12-14
- Registri tautan menerima EnvelopeSim (`?from=es`): OTTV dan RTTV tiap rancangan selubung menjadi satu alternatif TOPSIS.

## 3.26.0 — 2026-12-13
- **Tautan dengan lebih banyak aplikasi pindotutuko.id.** Kartu “⇄ Data dari …” di Beranda kini juga menerima kiriman dari Rancang Perumahan (kelayakan dan jaringan jalan tiap alternatif tapak), Rumah Tradisional Indonesia / Calculation of the Depth (depth, integrasi, VGA per ruang), Lensa HBEs (indikator rancangan denah), dan CDL (luas zona tiap skenario). Setiap kiriman menjadi satu alternatif TOPSIS; kiriman berikutnya menambah alternatif baru pada tabel yang sama.
- Daftar aplikasi tautan kini satu registri (`LINK_APPS`): aplikasi baru cukup menambah satu baris. Tombol “← Kembali ke …” membuka aplikasi pengirim yang benar.
- Uji `tests/link.test.js`: registri enam aplikasi, dua alternatif dari Rancang Perumahan menjadi dua baris TOPSIS, indikator yang tidak dicentang tidak ikut.

## 3.25.1 — 2026-12-04
- Perbaikan: di Riset Terpadu › Cari riset terdahulu, mencentang artikel tidak lagi membuat daftar hasil dan halaman melompat kembali ke baris paling atas. Posisi gulir kini dipertahankan setiap kali langkah Riset digambar ulang (centang, isian, tombol).

## 3.25.0 — 2026-12-01
- **Menu baru 📊 Visualisasi (Pusat Visualisasi)**: katalog semua grafik dan diagram aplikasi (69 jenis) dalam satu halaman dengan gambar mini, pencarian, jumlah per kelompok, dan grup baru *Multivariat & lanjutan* serta *Di metode lain* (38 penunjuk ke grafik khusus metode, misalnya hierarki ISM, MICMAC, SWOT, Gantt, graf justifikasi, lintasan matahari, mawar angin, psikrometrik, diagram jalur SEM, dan widget kanvas). Galeri grafik di bilah atas memakai katalog yang sama.
- **17 jenis grafik baru** langsung dari tabel/Excel: batang bertumpuk 100%, Pareto, waterfall, dumbbell, slope chart, treemap (squarified), sunburst, violin, ridgeline, Q-Q plot, gelembung, heatmap korelasi, Sankey, koordinat paralel, scatter berzona, grid kurva multi-seri, dan peta SOM. Semua ikut fitur Tata letak dan Sertakan/kecualikan kolom.
- Verifikasi: KDE (violin, ridgeline) identik dengan numpy/scipy gaussian_kde dengan lebar pita Silverman = R bw.nrd0 (selisih ≤ 1e-16); luas treemap sebanding nilai; uji otomatis `tests/v325.test.js`. Rujukan baru: Silverman (1986), Bruls dkk. (2000), Inselberg (1985).

## 3.24.0 — 2026-12-01
- **Tata letak grafik** untuk semua grafik di aplikasi (tombol *⚙ Tata letak* di atas setiap grafik): font (Times New Roman, Arial, Calibri, Georgia, Cambria), ukuran huruf 60–250%, skala grafik, geser label dengan diseret dan geser seluruh grafik; titik, batang, garis, dan nilai data tidak dapat diubah. **Ukuran keluaran**: jurnal 1 kolom 8,5 cm, lebar teks A4 17 cm, setengah A4 16 × 12 cm, satu halaman A4 16 × 24 cm, A4 lanskap, slide 16:9 dan 4:3, dengan cek ukuran huruf terkecil saat dicetak (pt), tombol penyesuaian otomatis (≥ 8 pt paper, ≥ 14 pt slide; aturan praktis), saran ukuran dari bentuk grafik, ekspor PNG 300 dpi dan SVG berukuran fisik (cm). Pengaturan tersimpan per grafik.
- Peta panas korelasi: label variabel panjang tidak lagi dipotong pada 22 karakter (hingga 36).
- **Gambar mini (thumbnail) jenis grafik** di semua pilihan grafik: kartu Statistik › Visualize (9 jenis), Galeri grafik (17 jenis, termasuk hierarki ISM, graf jaringan, Gantt), dan tombol tampilan cepat tabel. Digambar SVG dengan token warna (ikut tema dan mode gelap).
- **Sertakan/kecualikan variabel**: Heatmap korelasi kini punya daftar centang variabel (variabel baru otomatis ikut), dengan tombol *Sertakan semua* / *Kecualikan semua*; variabel yang dikecualikan disebut di catatan grafik. Tombol yang sama ada di peta SOM dan grid kurva. Galeri grafik mendapat pilihan *Kolom ditampilkan* dan impor .xlsx/.xls.
- **Dataset (Statistik/PLS-SEM/CB-SEM)**: tombol *Buka Excel/CSV…* kini membuka berkas Excel **.xlsx** dan **.xls** (Excel 97–2003) selain CSV/TSV. Bila buku kerja berisi beberapa sheet, pilih sheet dari menu *Sheet*; baris kosong di awal/akhir dibuang, angka dinormalkan (15 digit bermakna), nilai rumus memakai hasil tersimpan.
- Pembaca .xls baru (BIFF8 dalam berkas majemuk OLE2: SST beserta CONTINUE, LABELSST, NUMBER, RK, MULRK, LABEL, FORMULA/STRING, BOOLERR, mini stream) juga dipakai oleh impor MCDM, widget Data di kanvas, dan Ekspor–impor.
- Verifikasi: isi sel identik dengan xlrd 2.0 untuk berkas buatan xlwt (1.093 baris, teks 9.000 karakter, Unicode) dan LibreOffice (rumus, MULRK); uji otomatis `tests/v324.test.js` dengan berkas contoh di `tests/fixtures/`.

## 3.23.0 — 2026-12-01
- **Statistik › Visualize** mendapat tiga grafik lanjutan untuk publikasi:
  - **Scatter berzona**: titik per zona/kelompok dengan bidang selubung cembung (convex hull) berwarna, label zona, label titik (ujung kiri–kanan tiap zona, semua, atau daftar pilihan), rerata per label, dan panel kecil per zona dengan skala sendiri.
  - **Grid kurva multi-seri (small multiples)**: panel per kelompok, beberapa variabel Y (panel bawah) dan Y kedua (panel atas), gaya garis per kelompok (mis. WWR) dengan penanda titik data, kurva polinomial orde 2/linear/sambung titik, titik minimum kurva (×), garis acuan X, skala Y bersama atau per panel; CSV titik minimum beserta R².
  - **Peta SOM heksagonal**: Self-Organizing Map algoritma batch (tetangga Gauss, inisialisasi linear PCA, deterministik), U-matrix, peta jumlah anggota, bidang komponen setiap variabel dalam satuan asli, label kelompok terbanyak per node, quantization dan topographic error; CSV bobot node.
  - Tombol **Muat contoh iklim–energi**: dataset ilustratif 52 kota fiktif × 6 zona × 7 nilai U dinding × 3 WWR (bukan data nyata).
- Verifikasi: SOM (bobot node, U-matrix, QE, TE, hits) identik dengan implementasi numpy independen (selisih ≤ 1e-15); koefisien kurva dan puncak parabola identik dengan numpy.polyfit; selubung cembung sama dengan scipy ConvexHull; uji otomatis `tests/v323.test.js`.
- Rujukan baru (Kohonen 1982, 2001; Ultsch & Siemon 1990; Vesanto dkk. 2000; Kiviluoto 1996; Andrew 1979; Tufte 1983), glosarium (SOM, U-matrix, convex hull, small multiples), bab panduan “Grafik lanjutan”, dan PDF dibangun ulang.

## 3.22.0 — 2026-11-30
- Alat baru **ARDL dan uji kointegrasi bounds (Pesaran–Shin–Smith)**: pemilihan orde otomatis (AIC/SC/HQ, sampel sama), estimasi ARDL, uji bounds F kasus 1–5 dengan batas I(0)/I(1) dan nilai p asimtotik, koefisien jangka panjang (galat baku metode delta), dan UECM jangka pendek dengan koefisien ECT.
- Alat baru **volatilitas ARCH/GARCH**: uji ARCH-LM Engle, GARCH(p,q) dan GJR-GARCH(1,1) dengan maximum likelihood, galat baku robust Bollerslev–Wooldridge atau klasik, grafik volatilitas bersyarat, diagnostik residu terstandar (ARCH-LM, Ljung–Box residu²), dan ramalan volatilitas.
- Verifikasi: ARDL, uji bounds, dan koefisien jangka panjang identik dengan statsmodels; GARCH (log likelihood, parameter, ramalan) identik dengan paket Python arch, galat baku selisih ≤ 1e-4 karena turunan numerik; ARCH-LM identik dengan statsmodels het_arch; uji otomatis `tests/v322.test.js`.
- Panduan (bab Deret waktu, subbab ARDL dan GARCH) dan rujukan (Pesaran dkk. 2001; Engle 1982; Bollerslev 1986; Glosten dkk. 1993; Bollerslev & Wooldridge 1992) diperbarui; PDF dibangun ulang.

## 3.21.0 — 2026-11-30
- Alat baru **Kointegrasi Johansen dan VECM** (modul Sains & teknik): uji trace dan maximum eigenvalue dengan nilai kritis MacKinnon–Haug–Michelis, pemilihan rank otomatis (trace 5%), estimasi VECM (β dinormalisasi beserta galat baku, α kecepatan penyesuaian, Γ jangka pendek, konstanta) untuk kasus 1, 2, dan 3, serta persamaan koreksi galat (ECT).
- **VAR**: respons impuls kini disertai selang kepercayaan 95% asimtotik (Lütkepohl, 2005), respons signifikan ditebalkan.
- Verifikasi: Johansen identik dengan statsmodels dan R urca::ca.jo; VECM (β, α, Γ, galat baku, log likelihood) dan galat baku IRF identik dengan statsmodels (selisih ≤ 1e-9); uji otomatis `tests/v321.test.js`. Galat baku β untuk r > 1 mengikuti rumus Lütkepohl (statsmodels menyusun ulang urutannya), untuk r = 1 keduanya sama.
- Uji Pedroni dan Kao sengaja belum disediakan: satu-satunya implementasi acuan yang tersedia (paket R pco) memakai tabel momen Pedroni (1999) secara tidak konsisten antara kasus bivariat dan multivariat, sehingga angkanya tidak dapat diverifikasi.
- Panduan dan rujukan (Johansen 1988, 1991; MacKinnon–Haug–Michelis 1999) diperbarui; PDF dibangun ulang.

## 3.20.0 — 2026-11-30
- **Deret waktu & dinamika data panel** (modul Sains & teknik), enam alat baru:
  - **Uji akar unit data panel**: Levin–Lin–Chu, Im–Pesaran–Shin (W-t-bar), Fisher-ADF (Maddala–Wu), Choi (Z, Pm, logit), Hadri; level dan beda pertama; ringkasan orde integrasi I(0)/I(1); ADF per unit.
  - **Kointegrasi & kausalitas Granger panel**: Engle–Granger per unit + uji Fisher dan Choi Z; Dumitrescu–Hurlin (W̄, Z̄, Z̃) dua arah.
  - **Uji stasioneritas deret waktu**: ADF (lag AIC/BIC, nilai p MacKinnon 1994, nilai kritis MacKinnon 2010) dan KPSS, dengan grafik deret.
  - **ARIMA**: korelogram ACF/PACF, maximum likelihood eksak (filter Kalman), pemilihan p,q otomatis dengan AIC, Ljung–Box, ramalan dengan selang 80%/95%.
  - **Kausalitas Granger** berpasangan dan **VAR**: pemilihan lag (AIC, SC, HQ, FPE), estimasi per persamaan, stabilitas, block exogeneity, IRF Cholesky, FEVD.
  - Verifikasi: uji panel identik dengan R plm::purtest dan pgrangertest; ADF, KPSS, kointegrasi, Granger, dan VAR identik dengan statsmodels; ARIMA mencapai log likelihood R arima (ML), ramalan dan galat bakunya cocok; uji otomatis `tests/v320.test.js`.
  - Panduan bab baru "Deret waktu dan dinamika data panel", PDF dibangun ulang, 18 rujukan metode ditambahkan.

## 3.19.0 — 2026-11-30
- **Ekonometrika data panel gaya EViews** (modul Sains & teknik).
  - Alat baru **Tabel data panel (unit × tahun)**: pivot seperti workfile, konversi format panjang ↔ lebar, cek panel seimbang/sel kosong/duplikat, statistik per unit dan per tahun, dekomposisi keseluruhan–antar–dalam unit (gaya xtsum), grafik garis per unit.
  - **Regresi data panel** diperluas: CEM, FEM satu arah, FEM dua arah (unit + tahun), REM Swamy–Arora; alur otomatis Chow → Hausman atau LM Breusch–Pagan (bentuk Baltagi–Li untuk panel tak seimbang); galat baku klasik, robust White (HC1), atau klaster per unit (koreksi Stata).
  - Keluaran gaya EViews: koefisien, Std. Error, t, Prob.; R², adjusted R², S.E. of regression, SSR, log likelihood, F, Prob(F), rata-rata/S.D. variabel terikat, AIC, SC, HQ, Durbin–Watson; spesifikasi efek; efek tetap per unit/tahun; uji efek tetap redundan; tabel perbandingan model.
  - Uji asumsi: Jarque–Bera, VIF, Breusch–Pagan (Koenker), Wald termodifikasi (heteroskedastisitas antarunit), Wooldridge (autokorelasi orde 1).
  - Semua angka dicocokkan dengan statsmodels dan linearmodels (Python) pada tiga set data (seimbang, tak seimbang, data contoh), selisih ≤ 1e-12; uji otomatis `tests/v319.test.js`.
  - Panduan bab baru "Ekonometrika data panel (gaya EViews)", PDF dibangun ulang, dan 15 rujukan metode ditambahkan ke Sumber & Referensi.

## 3.18.3 — 2026-11-27
- **Distances**: pilihan baru *Standarkan fitur (z) dulu* untuk metrik Cosine dan Pearson, aktif secara bawaan pada template *Analisis citra*. Fitur Image Embedding di aplikasi ini berbeda skala (persen, entropi, jumlah tepi), sehingga tanpa standarisasi hampir semua foto tampak mirip. Uji pada 20 foto bangunan acak dari Album pindotutuko.id: tanpa standarisasi 16/2/1/1 foto per klaster (k = 4, Ward); Euclidean ter-normalisasi 9/5/4/2. Uji pada 17 foto preseden: 9/4/3/1 menjadi 6/5/4/2. Panduan (subbab Image Analytics – Clustering) diperbarui dan PDF dibangun ulang.

## 3.18.2 — 2026-11-27
- Perbaikan **Import Images** (Image Analytics): foto dari perangkat sebelumnya gagal dimuat ("0 foto dimuat") di versi web karena kebijakan keamanan halaman (CSP `img-src 'self' data:`) menolak alamat `blob:`. Foto kini dibaca sebagai data URL, tetap diolah di perangkat tanpa diunggah. Diuji dengan foto JPG nyata di Chromium memakai CSP yang sama.
- Label tab metode yang disematkan di kanvas (mis. SWOT, AHP) dan daftar "Langkah di aplikasi" tidak lagi tampil sebagai "[object Object]".

## 3.18.1 — 2026-11-27
- Menu **Tentang** mendapat kartu **❝ Cara mengutip Studio Keputusan**: sitasi APA 7, IEEE, Harvard, kutipan dalam teks, BibTeX, dan RIS (bahasa Indonesia/Inggris, tombol salin, unduh .bib/.ris), lengkap dengan versi yang sedang dipakai dan nomor pencatatan ciptaan DJKI 001594558, contoh kalimat untuk bagian Metode, serta rujukan pendamping (SmartISM untuk ISM/MICMAC, Orange untuk Alur Kerja Data). Tautan ke halaman pindotutuko.id/cara-mengutip untuk semua aplikasi.

## 3.18.0 — 2026-11-27
- Kanvas gaya Orange mengikuti alur video *Getting Started with Orange 14: Image Analytics – Clustering*: widget baru **Distances** (Euclidean, Manhattan, Cosine, Pearson; normalisasi z; peta panas matriks jarak). **Hierarchical Clustering** kini menerima matriks jarak dan bisa meneruskan **satu klaster terpilih** (tombol C1, C2, …) ke Image Viewer. Template *Analisis citra* menjadi Import Images → Image Embedding → Distances (cosine) → Hierarchical Clustering → Image Viewer.
- Kelompok widget baru **Text Mining**: Corpus (tempel teks, berkas .txt, kolom teks dari Data, atau contoh wawancara fiktif), Preprocess Text (stopword Indonesia/Inggris, panjang kata, angka, URL, bigram), Bag of Words (count/biner/log × IDF, normalisasi L2) dan **Word Cloud** (tata letak spiral, ketuk kata untuk melihat kalimat asli, tabel frekuensi, unduh SVG). Template *Teks* sekaligus mengelompokkan dokumen lewat TF-IDF → Distances (cosine) → Hierarchical Clustering.
- Angka diuji terhadap SciPy (pdist, linkage) dan scikit-learn (silhouette precomputed, TfidfVectorizer). Rujukan baru: Salton & Buckley (1988), Viégas, Wattenberg & Feinberg (2009). Panduan mendapat subbab alur Image Analytics – Clustering dan Text Mining & Word Cloud (PDF dibangun ulang); terjemahan Inggris ditambahkan.

## 3.17.2 — 2026-11-23
- Daftar Pustaka naskah Riset Terpadu dan Proposal Riset kini selalu ada dan memuat: artikel di matriks penelitian terdahulu, artikel yang **dicentang** pada hasil Cari riset terdahulu (format APA, DOI), serta rujukan metode yang benar-benar dikutip di Bab III — paradigma (Guba & Lincoln, 1994; Creswell & Creswell, 2018), strategi (Groat & Wang, 2013), rumus ukuran sampel (Krejcie & Morgan, Cochran, Green, Cohen), dan reliabilitas (Cronbach, 1951). Rujukan yang tidak dikutip tidak dimasukkan.
- Word (.docx): baris tabel tidak lagi terpotong antarhalaman, lebar kolom menyesuaikan isi (kolom No sempit). PDF: baris tabel juga tidak terbelah.

## 3.17.1 — 2026-11-23
- Cari riset terdahulu (Riset Terpadu dan Proposal Riset) kini menargetkan **minimal 40 artikel** (hingga 80): bila kueri lengkap memberi kurang dari 40, pencarian diperluas bertahap — dua kata kunci utama, lalu salah satu kata kunci — dan ditambah Crossref. Hasil yang paling cocok tetap di atas; pesan hasil menyebut sumber perluasan.
- Modul Pustaka: jumlah hasil minimal 40 (pilihan 40/50/100) dengan perluasan yang sama bila hasil OpenAlex kurang dari 40.

## 3.17.0 — 2026-11-22
- Modul baru **Proposal Riset** (📄 di bilah atas, Beranda, dan pilihan metode): enam langkah — pendahuluan, pustaka & hipotesis, metodologi, populasi & sampel (berbagi isian dengan Riset Terpadu), lalu **tim, jadwal & anggaran** dan **naskah proposal**.
- Langkah tim, jadwal & anggaran: identitas proposal (pengusul, institusi, skema, tahun, durasi), susunan tim, jadwal dengan bagan Gantt, rencana anggaran biaya (jumlah, total, rekap per pos dalam persen), dan luaran. Tombol isian baku tidak pernah mengisi harga satuan.
- Naskah proposal Bab I–IV + Daftar Pustaka dengan halaman judul “PROPOSAL PENELITIAN”, daftar kelengkapan, dan ekspor Word (.docx), PDF, serta Markdown. Naskah Riset Terpadu tetap Bab I–V.
- Ekspor metadata artikel ke **BibTeX (.bib)** dan **RIS (.ris)** untuk Zotero, Mendeley, EndNote, dan JabRef: dari hasil *Cari riset terdahulu*, matriks penelitian terdahulu, naskah proposal, dan modul Pustaka. Penulis ditulis “Nama belakang, Nama depan”, DOI dinormalkan, karakter khusus diloloskan, kunci sitasi unik.
- Rujukan baru di Sumber & Referensi: Punch (2016) dan Locke, Spirduso & Silverman (2014). Panduan mendapat bab “Proposal Riset dan ekspor BibTeX/RIS”.

## 3.16.5 — 2026-11-22
- Riset Terpadu: setiap istilah metodologi kini punya tombol **ⓘ** yang membuka balon penjelasan — definisi, kapan dipakai, contoh, dan rujukan — untuk 77 istilah: paradigma, pendekatan, desain metode campuran, jenis penelitian (tujuan, manfaat, dimensi waktu, latar), tujuh strategi Groat & Wang (2013), desain spesifik, teknik pengumpulan data, keabsahan data kualitatif, dan teknik sampling. Tombol ⓘ di samping daftar pilihan menjelaskan semua opsi, opsi terpilih dibuka lebih dulu.
- Semua rujukan balon tercantum di Sumber & Referensi (diuji otomatis); rujukan baru: Campbell & Stanley (1963) dan Preiser, Rabinowitz & White (1988).
- Istilah-istilah itu masuk Glosarium dan bab baru Panduan “Riset Terpadu: istilah metodologi”; PDF Panduan dibangun ulang (79 halaman). Tersedia juga dalam versi bahasa Inggris.

## 3.16.4 — 2026-11-22
- Riset Terpadu · moderasi: variabel berperan Z yang belum punya hipotesis kini otomatis mendapat hipotesis moderasi untuk setiap jalur pengaruh X → Y (sekali per variabel; hapusan pengguna tidak dibuat ulang), sehingga panah Z ke jalur X → Y selalu tampil di kerangka konseptual.
- Arah hipotesis moderasi: *memperkuat (+)*, *memperlemah (−)* (uji satu sisi, bila landasan teori/penelitian terdahulu cukup kuat), atau *tidak berarah* — “Z memoderasi pengaruh X terhadap Y” (uji dua sisi). Kalimat Hₐ, label panah, dan kesimpulan mengikuti pilihan ini.
- Satu moderator pada beberapa jalur: setiap panah Z menuju titik yang berbeda pada jalurnya, tidak lagi saling menimpa.

## 3.16.3 — 2026-11-22
- Kerangka konseptual Riset Terpadu digambar menurut model jalur yang lazim: **mediasi** — M di atas jalur X → Y dengan panah X → M → Y dan jalur langsung X → Y; **moderasi** — Z di atas dengan panah (oranye) menuju tengah jalur yang dimoderasi; moderasi pada jalur M → Y (moderated mediation) menunjuk ke jalur tersebut; mediasi ganda (M1, M2, M3) disusun atas–bawah; moderator jalur X → Y diletakkan di bawah bila ada mediator; variabel kontrol di bawah. Sebelumnya M dan Z ditempatkan di posisi yang sama sehingga gambar keduanya serupa.
- Tentang: menambah kontributor **Diyah Sukanti Cahyaningsih**.
- Versi bahasa Inggris dilengkapi: ±880 teks antarmuka baru diterjemahkan (Riset Terpadu seluruh langkah, Beranda “mulai dari tujuan”, pemilih rumpun ilmu, kalkulator & widget baru, rujukan). Naskah Bab I–V yang disusun aplikasi tetap berbahasa Indonesia.

## 3.16.2 — 2026-11-21
- Naskah Riset Terpadu dapat diekspor rapi ke **Word (.docx)** dan **PDF / cetak A4**: Times New Roman 12, spasi 1,5, margin kiri & atas 4 cm, kanan & bawah 3 cm, halaman judul, BAB di halaman baru, subjudul tebal, paragraf rata kanan-kiri dengan inden, tabel bergaris, nomor halaman (Word), **Gambar 2.x** peta jejaring kata kunci, peta kolaborasi penulis, dan kerangka konseptual, serta **DAFTAR PUSTAKA** (gaya APA dari artikel terpilih: penulis, tahun, judul, jurnal, DOI). DOCX dibuat tanpa pustaka luar (OOXML).
- Peta jejaring gaya VOSviewer: label tidak lagi bertumpuk (simpul didorong agar lingkaran + label tidak menindih; posisi label dicari bawah/atas/kanan/kiri; label kecil yang tetap bertabrakan disembunyikan seperti VOSviewer, nama tetap muncul saat kursor diarahkan). Berlaku juga di modul Literatur.
- Peta **penulis (ko-kepengarangan)** selain peta kata kunci; tombol **⬇ PNG** untuk peta dan kerangka konseptual (latar putih); berkas VOSviewer mengikuti mode peta.

## 3.16.1 — 2026-11-21
- Cari riset terdahulu: tombol **Centang semua**, **Hapus centang**, dan **10 sitasi teratas**; tata letak hasil diperbaiki (judul tidak lagi turun ke baris baru).
- **Peta jejaring kata kunci gaya VOSviewer** (klaster atau overlay tahun terbit) dari artikel terpilih atau seluruh hasil, unduh berkas map/network VOSviewer, dan daftar **indikasi celah penelitian** (istilah topik yang belum/jarang dibahas, pasangan istilah yang belum dikaitkan, tema terbaru, istilah pinggiran); indikasi ikut masuk ke draf celah Bab I.
- Kartu pencarian juga tersedia di langkah 2 (Pustaka & hipotesis); tombol lama yang berpindah ke Beranda dihapus.
- Variabel dan hubungan kini disusun dari **judul penelitian** (pola “Pengaruh X (dan X2) terhadap Y dengan M sebagai variabel mediasi/moderasi”, “Hubungan X dengan Y”, “Perbedaan Y berdasarkan X”, “X dan Y”), bukan dari potongan abstrak berbahasa Inggris; tombol **↻ Dari judul** dan usulan istilah dominan dari literatur yang dapat ditambahkan sebagai variabel. Rumusan masalah draf mengikuti variabel tersebut.

## 3.16.0 — 2026-11-21
- Riset Terpadu · Pendahuluan: kartu **Cari riset terdahulu** — pencarian artikel jurnal dari judul, fenomena, atau kata kunci (OpenAlex melalui server pindotutuko.id, cadangan Crossref), dengan penulis, tahun, jurnal, sitasi, abstrak singkat, dan tautan DOI; tautan Google Scholar, Garuda, SINTA, dan Scopus.
- Artikel yang dicentang dapat dimasukkan ke matriks pustaka (penulis, tahun, judul, metode terdeteksi, temuan) atau dipakai untuk **menyusun draf Bab I sementara**: latar (masalah dan celah dari literatur), rumusan masalah, tujuan, kontribusi, manfaat, serta variabel dan hipotesis awal bila belum ada. Fenomena tulisan pengguna dipertahankan; bagian bertanda [ ] wajib dilengkapi; menimpa isian yang sudah ada memerlukan klik konfirmasi.
- Tes `tests/v316.test.js` (sumber pustaka tiruan).

## 3.15.2 — 2026-11-21
- Riset Terpadu: kolom isian memakai lebar penuh (label di atas, teks tidak terpotong); judul berupa kotak teks dua baris.
- Bidang ilmu dipilih bertingkat: rumpun → subrumpun → program studi menurut Kepdirjen Diktiristek No. 163/E/KPT/2022, atau “Lainnya — tulis sendiri”; tombol untuk memakai pilihan Rumpun ilmu dari Beranda.

## 3.15.1 — 2026-11-21
- Pintu masuk **Riset Terpadu** dibuat jelas: tombol “📝 Riset Terpadu” di bilah atas (di samping Kanvas) dan kartu “Menyusun penelitian?” di Beranda, di atas kolom tujuan.

## 3.15.0 — 2026-11-21
- **Heat index:** di bawah 80 °F nilai kini mengikuti NWS, yakni rumus sederhana yang dirata-ratakan dengan suhu udara (contoh 20 °C/50 %: 19,68 °C).
- **Visual 3D:** STL biner kini terbaca (selain STL ASCII).
- **CBA:** bila arus kas bersih berganti tanda lebih dari sekali, semua IRR ditampilkan beserta peringatan, ditambah **MIRR** (reinvestasi dan pembiayaan pada tingkat diskonto); MIRR juga ada di salinan Excel.
- **OTTV/RTTV:** konduksi atap dihitung per rakitan, Σ αᵢ·Aᵢ·Uᵢ·TDekᵢ (TDek menurut massa tiap rakitan), bukan perkalian rata-rata α × U.
- **OTTV:** WWR yang diisi sebagai persen (mis. 40) dibaca 0,40 dengan keterangan; nilai di luar 0–1 dibatasi.
- **Kanvas:** hasil widget dipakai ulang selama node, sambungan, dan data tidak berubah (memilih node tidak lagi menghitung ulang seluruh alur).
- **Tabulasi silang:** urutan kategori alami (1, 2, 10).
- Tes `tests/v315.test.js`.

## 3.14.0 — 2026-11-21
Perbaikan hasil pemeriksaan bug seluruh modul (4 pemeriksaan paralel):
- **Umum:** proyek lama/parsial (impor, berkas proyek, penyimpanan lokal) dilengkapi otomatis dengan nilai bawaan sehingga tidak membuat aplikasi macet; angka bergaya Indonesia dengan beberapa titik ribuan (1.500.000; 1.234,5) dan gaya Inggris (1,500,000.5) dibaca benar.
- **Dataset:** pemisah desimal ditentukan per kolom (kolom teks berisi koma tidak lagi merusak kolom angka); tanda kutip dipahami untuk pemisah koma, titik koma, dan tab, termasuk "" di dalam kutip.
- **Statistik:** regresi dengan banyak prediktor tidak lagi membeku (VIF tidak lagi dihitung berulang secara rekursif); Kruskal–Wallis membuang kelompok tanpa data.
- **PLS-SEM:** hasil bootstrap ditandai usang bila isi data berubah, bukan hanya panjangnya.
- **TOPSIS:** tidak menampilkan peringkat bila alternatif belum dapat dibedakan. **Delphi:** penilaian di atas skala baru dihapus saat skala diperkecil. **DEMATEL/VIKOR:** suntingan α, nama pakar, dan v pada contoh tidak hilang.
- **Space syntax:** ruang yang terhubung langsung ke semua ruang (RA = 0) bernilai integrasi ∞ dan menjadi yang paling terintegrasi.
- **CBA:** payback benar bila tahun 0 kosong; angka Rupiah bertitik ribuan dibaca sama saat diketik maupun ditempel. **CPM:** peringatan kode aktivitas ganda. **OTTV:** baris 0° pada sapuan orientasi memakai SF yang sama dengan hasil utama. **BSC:** realisasi 0 dihitung 0 %.
- **Psikometri:** responden dengan butir kosong tidak dihitung 0 (listwise), α hanya dihitung bila n ≥ 2. **Mikroklimat:** RH atau suhu acuan kosong tidak lagi dianggap 0. **Industri:** μ = 0 berstatus "Tidak stabil".
- **MIPA:** batas n pada integral (≤ 1 000 000) dan periode kurva S (≤ 1000); Δt hidrograf harus > 0.
- **Visual 3D:** mesh besar (ratusan ribu titik) tidak lagi galat; indeks negatif OBJ didukung.
- Rujukan uji eksak Fisher dikoreksi: Fisher (1935), *The design of experiments*; Fisher (1922) untuk derajat kebebasan χ². Salah ketik nama prodi diperbaiki.
- Tes `tests/v314.test.js`.

## 3.13.1 — 2026-11-21
Perbaikan Riset Terpadu hasil pemeriksaan bug:
- Proyek lama/parsial (impor, berkas proyek, penyimpanan lokal) dinormalisasi sehingga tidak lagi memunculkan galat.
- Setiap hipotesis dapat ditautkan ke rumusan masalah (RM); jawaban RM di langkah 7 kini mengambil hipotesis yang tertaut, bukan menurut urutan.
- Penomoran hipotesis sama di semua langkah; hubungan yang belum lengkap ditandai dan tidak diuji.
- Prediktor nominal tidak lagi menggagalkan regresi lain pada Y yang sama (dikeluarkan dari model dengan catatan).
- Label jenis mediasi memakai α dan arah uji yang sama dengan keputusan.
- Tobin's Q pada Dataset: CSV berkutip tidak lagi bergeser; kolom lama selalu diganti.
- N dan Nₕ dengan pemisah ribuan titik (mis. 1.200) dibaca benar; peringatan bila jumlah Nₕ ≠ N.
- Tanda “|” dalam isian tidak merusak tabel naskah .md/.doc.
- Menghapus RM tidak lagi menghapus semua tujuan buatan sendiri.
- Warna keputusan uji memakai token tema (mode gelap).

## 3.13.0 — 2026-11-21
- **Modul baru “Riset Terpadu”** (7 langkah) yang menuntun penelitian dari pendahuluan sampai kesimpulan:
  1. Pendahuluan: fenomena → masalah → celah, rumusan masalah → tujuan otomatis, manfaat, uji kelayakan FINER (Hulley dkk., 2013).
  2. Pustaka & hipotesis: matriks penelitian terdahulu, landasan teori, variabel (X/Y/mediasi/moderasi/kontrol), hubungan antarvariabel → H₀/Hₐ berarah/tidak berarah, diagram kerangka konseptual SVG; fokus & proposisi untuk kualitatif.
  3. Metodologi: paradigma (Guba & Lincoln, 1994; Creswell & Creswell, 2018), pendekatan kuantitatif/kualitatif/campuran, jenis penelitian, tujuh strategi Groat & Wang (2013), desain, definisi operasional & skala Stevens, pemetaan ke kolom Dataset, teknik pengumpulan, keabsahan data kualitatif (Lincoln & Guba, 1985; Moleong, 2017).
  4. Populasi & sampel: Slovin, Krejcie & Morgan (1970), Cochran (1977), Green (1991), daya uji Cohen (1988), teknik probability/non-probability, alokasi proporsional per strata, informan & kejenuhan (Guest dkk., 2006).
  5. Analisis data: peta teknik univariat/bivariat/multivariat (Hair dkk., 2019), deskriptif + Shapiro–Wilk, validitas & reliabilitas, uji asumsi klasik (Ghozali, 2018), uji hipotesis otomatis (regresi sederhana/berganda, Pearson/Spearman, t/Welch/Mann–Whitney, ANOVA/Welch/Kruskal–Wallis, χ², moderasi MRA, mediasi Sobel), satu/dua sisi menurut hipotesis; analisis kualitatif (Miles dkk., 2014; Braun & Clarke, 2006).
  6. Hasil & pembahasan: hasil gaya APA, keputusan, draf pembahasan + catatan peneliti.
  7. Kesimpulan, saran, keterbatasan, dan **naskah Bab I–V** (salin, .md, .doc).
- Kalkulator **Tobin's Q** (nilai perusahaan) di langkah Metodologi: rumus Chung & Pruitt (1994) dan versi praktis (MVE + TL)/TA, tafsiran Q < 1 / ≈ 1 / > 1, serta penghitungan per baris Dataset (kolom TobinsQ_CP, TobinsQ_Simple). Rujukan: Tobin (1969); Chung & Pruitt (1994).
- Contoh ilustratif memakai data contoh survei 150 penghuni; 33 rujukan baru di Sumber & Referensi.
- Tes `tests/v313.test.js` (angka dicocokkan dengan SciPy).

## 3.12.1 — 2026-11-09
- Kebijakan keamanan konten (CSP) mengizinkan `api.crossref.org` dan perantara `pindotutuko.id/sk-api` (juga untuk versi desktop), sehingga cadangan Crossref benar-benar berjalan.

## 3.12.0 — 2026-11-09
- **Literatur untuk banyak pengguna:** pencarian kini lewat perantara di server pindotutuko.id (`server/openalex.php` → `/sk-api/openalex.php`) yang memakai satu kunci API OpenAlex milik pengelola (disimpan di luar public_html), menyimpan hasil yang sama 7 hari (cache), dan membatasi 60 pencarian baru per jaringan per hari. Urutan: kunci pribadi pengguna (bila diisi) → perantara server → OpenAlex tanpa kunci → **cadangan otomatis Crossref** (judul, penulis, tahun, jurnal, sitasi, sebagian abstrak; peta kata kunci dibentuk dari judul/abstrak).
- Pemandu tujuan: “mencari tapak yang potensial untuk bangunan …” kini mengarah ke Analisis Tapak (sebelumnya optimasi yang belum tersedia).

## 3.11.1 — 2026-11-09
- **Saran metode mengikuti bidang ilmu:** bila bidang dikenali, rumusan yang lazim di bidang itu didahulukan; bila tujuan masih umum, ditampilkan “rumusan penelitian yang lazim di bidang …”. Bidang yang sama-sama cocok dengan satu kata (mis. “farmasi”) kini diputuskan ke bidang yang paling spesifik.
- **Teknik Elektro — elektronika & instrumentasi:** alat baru *analisis sinyal* (spektrum FFT radix-2 dengan jendela persegi/Hann dan koreksi ENBW, DC, RMS, puncak-ke-puncak, faktor puncak, frekuensi dominan, THD, SNR, SINAD, tapis RC lolos-rendah) dan *karakteristik statis instrumen* (sensitivitas, ofset, nonlinearitas % FSO, histeresis, galat akurasi, keterulangan); 5 rumusan riset elektronika/instrumentasi. Teknik Sipil: rumusan analisis struktur (rangka batang, balok, kolom).
- **Literatur:** tombol pencarian di Google Scholar, Garuda (artikel jurnal nasional/SINTA), daftar jurnal SINTA, dan Scopus pada kartu literatur dan panel Pustaka; bila kuota OpenAlex tanpa kunci habis, tampil pesan jelas dengan kolom kunci API, tautan membuat kunci gratis, dan alternatif impor CSV; tombol Cari menampilkan status “Mencari…”.
- Rujukan baru: Cooley & Tukey (1965), Harris (1978), Bentley (2005).

## 3.11.0 — 2026-11-09
- **Ilmu Komunikasi:** bidang analisis baru (terpisah dari Sosial & Politik) dengan konsep humas/public relations, komunikasi, warga/partisipasi, dan reputasi; 7 tujuan riset komunikasi (evaluasi efektivitas humas, pengaruh komunikasi → kepercayaan/partisipasi dengan SEM, studi kasus kualitatif relasi humas–warga, jejaring komunikasi warga, partisipasi warga, analisis isi/framing, strategi komunikasi). Perbaikan salah kenal: “komunikasi” tidak lagi dibaca “komunitas” (ekologi), “warga kampung” tidak lagi dibaca “rumah”. Prodi komunikasi pada Lampiran I dipetakan ke bidang ini.
- **Langkah 1 · Bidang ilmu di beranda:** bilah di atas kotak tujuan untuk memilih rumpun ilmu & program studi (Kepdirjen Diktiristek 163/E/KPT/2022) sebelum mulai; menampilkan jalur rumpun › kelompok › prodi yang dipakai, dan menyarankan prodi bila kalimat tujuan menyebut nama program studi (mis. “di bidang ilmu komunikasi”). - **Jendela Rumpun ilmu & program studi diperbesar dan dipandu:** tampil di tengah layar (hampir layar penuh, latar diredupkan), dengan langkah 1 Rumpun ilmu → 2 Kelompok ilmu → 3 Program studi → 4 Pakai; kartu rumpun memuat jumlah kelompok/prodi, ada kartu Profesi & spesialis, pencarian langsung lintas rumpun, dan bidang yang sedang dipakai tampil di judul. Uji `tests/v311.test.js`.

## 3.10.1 — 2026-11-09
- **Peta riset:** tombol “Peta riset” dan klik peta di kartu latar belakang kini membuka peta yang sama (ko-okurensi kata kunci, overlay tahun) — sebelumnya membuka jenis peta terakhir yang dipilih (mis. ko-kepengarangan). Jejaring kecil digambar rapat di tengah, tinggi peta dibatasi agar tidak terpotong, dan ada petunjuk bila simpul terlalu sedikit.

## 3.10.0 — 2026-11-09
- **Grafik teknik lintas bidang:** diagram Cremona utuh (diagram resiprokal Maxwell–Cremona, notasi Bow, garis beban, cek ketertutupan) pada alat rangka batang; denah skematik dari program ruang (zona publik–privat–servis, sirkulasi); diagram psikrometrik (Magnus–Alduchov & Eskridge, titik embun, rasio kelembapan, entalpi); hidrograf banjir (SCS-CN, hidrograf satuan segitiga NRCS); kurva S proyek (rencana vs realisasi); diagram interaksi kolom beton P–M (Whitney, φ ACI 318-14/SNI 2847:2019).
- **Kanvas gaya Orange — widget tersisa:** Color (palet, termasuk Okabe–Ito), Apply Domain, Select by Data Index, Create Instance, FreeViz, Pythagorean Forest, Calibrated Learner (sigmoid/Platt, isotonik), Curve Fit (Levenberg–Marquardt; model siap pakai atau rumus sendiri), Save Model / Load Model (.skmodel.json).
- **Rumpun ilmu:** Lampiran II Kepdirjen Diktiristek 163/E/KPT/2022 bagian I (20 program profesi) dan II (61 program spesialis) ditambahkan; subspesialis (bagian III) belum dimuat.
- Rujukan baru (Demšar dkk. 2007, Platt 1999, Zadrozny & Elkan 2002, Marquardt 1963, Okabe & Ito 2008, Alduchov & Eskridge 1996, ASHRAE 2017, USDA NRCS 2007, ACI 318-14, SNI 2847:2019); uji `tests/v310.test.js`.

## 3.9.0 — 2026-11-09
- **Kanvas gaya Orange dilengkapi:** PLS (NIPALS), SVM kernel RBF/polinomial (SMO; regresi kernel = kernel ridge), CN2 Rule Induction + CN2 Rule Viewer, Scoring Sheet (poin bilangan bulat, ambang terbaik tiap fitur), Stacking (prediksi validasi silang → model meta), Nomogram (regresi logistik & Scoring Sheet), Paint Data, Datasets luring (Iris, kuartet Anscombe, harga rumah fiktif, 40 kelurahan fiktif), SQL lokal (SELECT/WHERE/GROUP BY/ORDER BY/LIMIT, agregat), Python Script (ekspor skrip pandas/scikit-learn + CSV).
- **Save Images:** foto yang dibuka pada sesi berjalan disimpan dalam ukuran asli; daftar CSV mencatat asli/pratinjau.
- Rujukan baru (Clark & Niblett 1989, Wold dkk. 2001, Wolpert 1992, Platt 1998, Možina dkk. 2004, Ustun & Rudin 2016, Anscombe 1973); uji `tests/v39.test.js`.

## 3.8.0 — 2026-11-09
- **Akuntansi forensik & lintas bidang:** Hukum Benford (digit pertama/dua digit, χ², z, MAD Nigrini), Altman Z/Z′/Z″, akrual diskresioner model Jones modifikasian, Piotroski F-Score, Difference-in-Differences, rantai Markov (perubahan lahan/pangsa). Pemandu tujuan mengenali fraud triangle/diamond, manajemen laba, financial distress, uji Benford, dampak kebijakan, dan perubahan penggunaan lahan.
- **Visualisasi & grafik teknik:** peta pikiran (mind map), diagram alir (simbol ISO 5807), rangka batang 2D (gaya batang, reaksi, poligon gaya titik buhul/Cremona), balok (SFD, BMD, lendutan), aliran pipa (Reynolds, Colebrook, Darcy–Weisbach, diagram Moody), diagram hubungan ruang (bubble diagram).
- **Rumpun ilmu & program studi:** 5 rumpun, 53 kelompok, 574 program studi dari Kepdirjen Diktiristek 163/E/KPT/2022 (Lampiran I); pencarian per rumpun, kata kunci Indonesia/Inggris, metode lazim, contoh tujuan, dan pilihan bidang yang memfokuskan pemandu metode dan Pustaka. Bidang baru: Humaniora, Pertahanan & Militer, Matematika & Logika, Kebumian & Kebencanaan, Keolahragaan, Transportasi & Logistik.
- **Kanvas gaya Orange — widget baru:** Data (Data Info, Column Statistics, Edit Domain, Save Data), Transform (Data Sampler, Select Rows, Transpose, Merge Data, Concatenate, Unique, Aggregate Columns, Group by, Pivot Table, Preprocess, Continuize, Discretize, Randomize, Purge Domain, Melt, Formula, Create Class, Split), Visualize (Violin Plot, Bar Plot, Line Plot, Heat Map, Silhouette Plot, Mosaic Display, Sieve Diagram, Venn Diagram, Linear Projection/LDA, Radviz, Tree Viewer, Pythagorean Tree), Model (Constant, Logistic Regression, Random Forest, AdaBoost, Gradient Boosting, SVM linear, Neural Network, SGD), Evaluate (Predictions, ROC Analysis, Performance Curve, Calibration Plot, Feature as Predictor, Permutation Plot, Parameter Fitter; AUC di Test & Score), Image Analytics (Save Images ke ZIP). Setiap widget menautkan ke dokumentasi Orange dan mencantumkan kredit Orange (Demšar dkk., 2013); kode dan ikon ditulis ulang.
- Rujukan baru di Sumber & Referensi; uji angka `tests/v38.test.js` (numpy/hitung tangan).

## 3.7.0 — 2026-11-06
- **Biologi laut & perikanan (Sains & Matematika)**: struktur komunitas (kepadatan & kepadatan relatif, frekuensi, pola sebaran Morisita dengan uji χ², ketidakmiripan Bray–Curtis + dendrogram UPGMA); hubungan panjang–berat (W = aLᵇ, uji b = 3, faktor kondisi Fulton K dan Kn); CPUE & model surplus produksi Schaefer (E-MSY, MSY, 80% MSY); bioakumulasi logam berat (BCF, BSAF, perbandingan dengan batas yang diisi pengguna, THQ konsumsi).
- **Farmakologi & toksikologi (Kesehatan)**: dosis–respons 4 parameter (EC50 relatif, IC50 absolut, IK 95%) dan IC50 regresi linear untuk uji antioksidan DPPH; LD50/LC50 probit Finney (kemungkinan maksimum, koreksi Abbott, IK 95%, uji χ²); farmakokinetik non-kompartemen (Cmax, Tmax, AUC linear atau linear-naik/log-turun, λz, t½, AUC₀–∞, MRT, CL/F, Vz/F).
- **Pemandu tujuan**: bidang baru *Kelautan, Perikanan & Biologi Perairan* dan *Farmasi & Farmakologi*; kosakata terumbu karang, plankton, bentos, lamun, mangrove, ikan, kerang, logam berat, ekstrak, antioksidan, DPPH, IC50, LD50, toksisitas, farmakokinetik; delapan rumusan maksud baru langsung menuju alat yang tepat. Pustaka mengenali metode-metode ini dan menerjemahkan istilahnya.
- Semua hasil diuji terhadap scipy/numpy. Rujukan baru: Morisita (1959), Bray & Curtis (1957), Sokal & Michener (1958), Le Cren (1951), Froese (2006), Schaefer (1954), Arnot & Gobas (2006), U.S. EPA (1989), Motulsky & Christopoulos (2004), Brand-Williams dkk. (1995), Finney (1971), Abbott (1925), Yamaoka dkk. (1978).

## 3.6.4 — 2026-11-06
- Tautan **‹ pindotutuko.id** di kiri atas untuk kembali ke beranda situs (hanya pada versi web; tidak tampil di aplikasi desktop).

## 3.6.3 — 2026-11-06
- **Saran kata kunci** di Pustaka (minimal 5): dari topik (diterjemahkan ke istilah bahasa Inggris), istilah terkait/sinonim, metode yang disarankan, bidang ilmu, konteks lokasi (mis. Indonesia, Malang), dan kata kunci dari artikel yang sudah ditemukan.
- Kata kunci **wajib** (DAN) dan **alternatif** (ATAU) dipisah dan tetap dapat diketik manual; pratinjau kueri ditampilkan. Bawaan kini 3 istilah inti agar hasil tidak terlalu sempit; istilah yang tumpang tindih (mis. housing vs housing adequacy) dirapikan.

## 3.6.2 — 2026-11-06
- Perbaikan: tombol **📚 Literatur** di kotak tujuan kini terlihat jelas (sebelumnya teks putih di atas putih); bila tujuan belum ditulis, tombol membuka laci Pustaka dan memberi petunjuk, tidak lagi diam.

## 3.6.1 — 2026-11-06
- **Literatur langsung di kotak "Apa yang ingin Anda putuskan atau ketahui?"**: tombol **📚 + Literatur** (di samping Sarankan metode) atau **🔎 Cari literatur** pada kartu saran mencari artikel OpenAlex untuk tujuan itu, lalu menampilkan di tempat: jumlah artikel, sitasi, indeks-h; peta kata kunci (overlay tahun); tema utama dan tema baru; metode yang dipakai literatur (✓ bila sejalan dengan saran); ukuran sampel; variabel X/M/Y kandidat; celah konteks; dan draf latar belakang ringkas beserta rujukan. Tombol menuju draf pendahuluan lengkap, peta riset, variabel & hipotesis, serta matriks & daftar pustaka.
- Metode yang sering dipakai pada literatur yang ditemukan ikut menaikkan peringkat saran metode yang sesuai.

## 3.6.0 — 2026-11-06
- **Pemandu tujuan mengenali bidang ilmu** (17 bidang: Arsitektur & Desain, Perencanaan Wilayah & Kota, Teknik Sipil, Teknik Mesin & Industri, Teknik Elektro & Energi, Lingkungan, Ekonomi & Akuntansi, Manajemen & Bisnis, Kesehatan & Farmasi, Pendidikan, Psikologi, Hukum, Sosial-Politik-Komunikasi, Pertanian & Perikanan, Pariwisata, Sains/MIPA, Informatika & SI). Bidang terdeteksi dari kata dalam tujuan atau dipilih manual; saran diarahkan ke metode yang lazim di bidang itu. Bidang yang ambigu tidak dipaksakan.
- **Perbaikan salah arah**: "layak huni" tidak lagi dibaca sebagai kelayakan finansial; NPV/IRR hanya muncul untuk kelayakan finansial/ekonomi/investasi.
- Maksud baru: **menilai kelayakan huni rumah/permukiman** (POE + persepsi penghuni) dan **merumuskan usulan/arahan desain atau pengembangan** (SWOT → AHP).
- **Tujuan majemuk**: kalimat yang memuat beberapa tujuan (mis. "… dan usulan …") diurai menjadi tahap-tahap dengan metode masing-masing, disertai catatan kritis (indikator, keterkaitan antartahap, responden, keluaran sesuai bidang) dan tombol **Kerangka gabungan** yang menyusun alur bertahap dalam satu diagram.
- **📚 Pustaka — kajian pustaka & peta riset** (tombol di kepala dan di setiap kartu saran):
  - Pencarian artikel di **OpenAlex** (terbuka; kunci API gratis opsional) dan **Scopus Search API** (kunci API Elsevier milik pengguna), atau **impor CSV** dari Scopus, Web of Science, dan Publish or Perish. Kata kunci bahasa Inggris disusun otomatis dari tujuan berbahasa Indonesia dan dapat disunting; kueri Scopus (TITLE-ABS-KEY) dapat disalin.
  - **Metrik sitasi ala Publish or Perish**: jumlah artikel & sitasi, sitasi/tahun, sitasi/artikel, penulis/artikel, indeks-h, indeks-g, hI,norm, indeks-m.
  - **Peta jejaring ala VOSviewer**: ko-okurensi kata kunci (atau + frasa judul) dan ko-kepengarangan; klaster modularitas (fase lokal Louvain), tata letak gaya-berarah, tampilan klaster atau **overlay tahun terbit**; tabel simpul; ekspor berkas map & network VOSviewer, SVG/PNG.
  - **Peta keilmuan**: sebaran domain → bidang → subbidang dari topik OpenAlex.
  - **Ringkasan metodologi**: metode yang lazim (dengan tautan ke modul), ukuran sampel yang dilaporkan (median, rentang).
  - **Variabel kandidat** dari pola kalimat abstrak (Inggris & Indonesia): independen, dependen, mediasi, moderasi, kontrol; peran dapat diubah dan variabel ditambah manual; **model konseptual** (SVG) dan **hipotesis** otomatis; kirim ke Kerangka.
  - **Draf pendahuluan** per tipe riset (survei/SEM, eksperimen/klinis, observasional kesehatan, kualitatif sosial-humaniora, MIPA, rekayasa, perencanaan/MCDM, SLR/bibliometrik): latar belakang, celah penelitian, rumusan masalah, tujuan, hipotesis/proposisi, metodologi, dan daftar pustaka APA — hanya dari artikel yang benar-benar ditemukan.
  - **Matriks literatur**: penulis, judul, sumber, metode, variabel, sitasi; ekspor TSV/CSV, BibTeX, RIS (Mendeley/Zotero), salin APA.
- **Tabulasi silang (Statistik) dilengkapi**: persentase baris/kolom/total, residu terstandar disesuaikan (sel penyebab χ² bermakna), koreksi Yates dan uji eksak Fisher untuk tabel 2×2, φ, peringatan sel harapan < 5, dan grafik batang berkelompok.
- Rujukan baru: Priem dkk. (2022) OpenAlex, Scopus Search API, Harzing (2007) Publish or Perish, Hirsch (2005), Egghe (2006), van Eck & Waltman (2010) VOSviewer, Blondel dkk. (2008), Fruchterman & Reingold (1991), Fisher (1922).

## 3.5.0 — 2026-11-06
- **Alat hitung baru (Sains & Matematika):**
  - Regresi data panel: common effect (pooled OLS), fixed effect (within), random effect (Swamy–Arora), uji Chow dan uji Hausman untuk memilih model.
  - Beneish M-Score: delapan indeks dari laporan keuangan dua tahun dan nilai M dengan ambang yang dapat diubah.
  - Rekayasa nilai (value engineering): rasio biaya/nilai fungsi, indeks nilai, dan penghematan alternatif per komponen.
  - Diagram alir PRISMA 2020 untuk kajian pustaka sistematis, dengan pemeriksaan konsistensi jumlah tiap tahap.
- **Pemandu tujuan**: maksud baru SLR/PRISMA, penelitian hukum yuridis normatif/empiris, rekayasa nilai, deteksi manipulasi laba; data panel kini dikenali dari pola "N provinsi/perusahaan … tahun" dan BEI; uji sebelum–sesudah (pretest–posttest), meta-analisis, dan klasifikasi data mining lebih tepat dikenali. Perbaikan salah tangkap kata (keputusan → putusan, sesudah → sudah, pengadilan → adil).
- Rujukan baru: Baltagi (2021), Swamy & Arora (1972), Hausman (1978), Beneish (1999), Miles (1972), Page dkk. (2021).

## 3.4.0 — 2026-11-06
- **Kerangka & alur analisis** (tombol "Kerangka" di kepala dan "🧭 Kerangka" pada setiap kartu saran):
  - Kerangka dibangun otomatis dari rumusan tujuan yang dipilih: tujuan → data → uji instrumen/metode → interpretasi → kesimpulan & rekomendasi.
  - Dapat diedit: jenis langkah, nama, uraian, keluaran, metode terkait; tambah, gandakan, hapus, naik/turun; langkah "sejajar" untuk analisis paralel; ganti templat dari maksud lain.
  - Diagram alur SVG diperbarui langsung; kotak metode dapat diklik untuk membuka modulnya; unduh SVG/PNG dan salin sebagai teks; tersimpan otomatis dan ikut ekspor–impor proyek.
- **Alat hitung baru**: peramalan deret waktu (naif, rata-rata bergerak, eksponensial, Holt, tren linear; RMSE/MAE/MAPE), Location Quotient & Shift-Share, model gravitasi (Sains & Matematika); regresi logistik biner (odds ratio, IK 95%, Wald, R² McFadden), Kaplan–Meier & uji log-rank (Kesehatan & Pendidikan).
- **Pemandu tujuan diperluas** setelah uji 100 pertanyaan acak lintas bidang: maksud baru (uji beda, regresi, logistik, survival, peramalan, sektor unggulan, gravitasi, percobaan pertanian, uji diagnostik, FMEA, matriks risiko, fuzzy AHP, analisis wacana/framing, fenomenologi & grounded theory, harga hedonik, AMDAL, ergonomi, CEA, ANP, MDS/Rapfish), saran langsung membuka alat hitung yang tepat.
- Metode yang belum ada di aplikasi (GIS, konjoin, DEA, meta-analisis, bibliometrik, sentimen, optimasi/RSM, sistem dinamik, data panel, klasifikasi citra) ditandai "Sebagian/Belum tersedia" dengan rekomendasi perangkat lunak dan tautan rujukan.
- Rujukan baru di Sumber & Referensi: Dunn (1960), Isard (1960), Haynes & Fotheringham (1984), Hyndman & Athanasopoulos (2021), Hosmer dkk. (2013), Kaplan & Meier (1958), Mantel (1966).

## 3.3.0 — 2026-11-06
- **Pemandu tujuan** pada kotak "Apa yang ingin Anda putuskan atau ketahui?":
  - Korpus 49 rumusan maksud penelitian (persepsi, kepuasan, pengaruh, perbedaan kelompok, IPA, SEM, lokasi, strategi, konsensus pakar, faktor kunci, aktor, wawancara, perilaku ruang, space syntax, kelayakan, jadwal, dll.), masing-masing dengan rangkaian metode dan alasannya.
  - Pencocokan kata: sinonim Indonesia–Inggris, pelepasan imbuhan (mis. *mempengaruhi* → pengaruh), toleransi salah ketik, pembobotan istilah (IDF); kata yang dikenali dan yang belum dikenali ditampilkan.
  - Bila tujuan masih umum (mis. "penelitian tentang persepsi"): beberapa rumusan yang lebih fokus untuk dipilih, tombol "Pakai rumusan", serta pertanyaan penajam — data yang dimiliki dan hasil yang ingin diperoleh — yang langsung menyaring saran.
  - Bila tidak ditemukan: tautan pencarian rujukan metode di Google Scholar, Semantic Scholar, dan repositori kampus (.ac.id).
  - Saran diperbarui saat mengetik (tanpa menekan tombol) dan dengan tombol Enter.
- Perbaikan: nomor versi aplikasi.

## 3.2.2 — 2026-11-05
- **Pilih tampilan saat pertama dibuka**: setelah paket instalasi dipilih, muncul jendela pilihan tampilan (Tujuan & panduan · Langkah demi langkah · Alur & grafik · Klasik) dengan gambar pratinjau dan tema warna. *Tujuan & panduan* bertema *Senja* sudah terpilih sebagai bawaan; pilihan langsung terlihat di belakang jendela. Hanya muncul sekali, dapat dibuka lagi lewat tombol "Pilih tampilan…" di kepala aplikasi.

## 3.2.1 — 2026-11-05
- Tampilan *Tujuan & panduan* disamakan dengan desain Opsi B: tema **Senja** menjadi bawaan untuk pengguna baru (pilihan tema yang sudah tersimpan tidak diubah); judul besar, tombol oranye "Sarankan metode", contoh saran langsung tampil (Paling cocok / Alternatif) beserta keterangan singkat.
- Kartu "Atau pilih jenis tujuan" dipindah tepat di bawah kotak tujuan, diberi ikon berwarna dan jumlah metode · rumpun ilmu; menu data dan riwayat pemakaian di bawahnya.
- Perbaikan: nama metode tampil terbaca (BWM, Sintesis lintas metode) — sebelumnya muncul kode mentah seperti "bwm" dan "sy-res".
- Perbaikan: nomor versi di aplikasi kini sama dengan paket (3.2.1).

## 3.2.0 — 2026-11-05
- **Empat pilihan tampilan** (menu Tampilan di kepala aplikasi; tersimpan per perangkat):
  - *Klasik* — tampilan sebelumnya.
  - *Langkah demi langkah* — penanda tahap tiap metode, bilah kemajuan, kartu bantuan (apa yang ditanyakan, data yang perlu disiapkan, yang dihitung otomatis), tombol "Simpan & lanjut".
  - *Tujuan & panduan* (**bawaan**) — tulis tujuan dengan kalimat biasa → saran metode; kartu jenis tujuan; kartu metode ramah pemula dengan "Mulai dengan panduan" dan "Buka contoh terisi".
  - *Alur & grafik* — bilah alur metode yang sudah berisi data.
- **Tema warna**: Asli, Senja, Laut, Hutan, Terakota (mode terang).
- **Menu data di awal**: ketik/tempel data, buka berkas proyek, impor hasil aplikasi lain (CSV/Excel, .txt/.docx, DXF/GeoJSON, IFC, JSON), buat grafik dari data.
- **Riwayat pemakaian** (perangkat ini): metode paling sering dipakai dan terakhir dibuka.
- **Galeri grafik**: 14 jenis grafik dari tabel mana pun di halaman atau data tempel/CSV (batang, batang horizontal, lollipop, bertumpuk, tornado, garis, area, pai, donat, radar, scatter, histogram, box plot, peta panas) + pintasan ke hierarki/MICMAC, graf jaringan, Gantt; saran ★ otomatis, palet ramah buta warna, teks penjelasan, unduh SVG/PNG.
- Judul tampilan menjadi **Studio Keputusan** (nama produk installer tetap agar data pengguna desktop tidak hilang).

## 3.1.1 — 2026-10-31
- Versi Inggris dilengkapi: kartu tautan Javanese House & Ruang Syntax, tombol "Denah di Javanese House", dialog Bantu saya memilih, dialog Video tutorial, dan ±190 teks lain yang hanya tampil di situs web atau setelah interaksi. Diaudit di Chromium dengan alamat situs asli (`tools/i18n-audit-browser.js`): semua langkah, data contoh, menu atas, dan dialog — tidak ada teks Indonesia tersisa selain sitasi/judul resmi.

## 3.1.0 — 2026-10-31
- **Versi bahasa Inggris (English version)**: tombol **EN / ID** di bilah atas mengganti seluruh antarmuka ke bahasa Inggris dan kembali, pilihan diingat per perangkat. Kamus ±5.100 entri mencakup semua 111 langkah (audit otomatis: 13.571 teks, sisa 5 berupa sitasi dan judul resmi SNI/Kepmen yang sengaja tidak diubah).
- Mode EN memakai format angka Inggris (0.25; 1,234,567). Salin ke Excel, ekspor .xlsx, dan CSV ikut berbahasa Inggris; CSV mode EN memakai pemisah koma. Berkas proyek .json tidak diubah sehingga tetap dapat dibuka di mode mana pun.
- Rujukan/sitasi tidak diterjemahkan (kebijakan tanpa halusinasi). Alat: `tools/i18n-collect.js` (kumpulkan teks), `tools/i18n-embed.js` (tanam kamus), `tools/i18n-audit.js` (audit cakupan); uji `tests/i18n.test.js`.

## 3.0.1 — 2026-10-31
- Gelar pengembang di halaman Tentang dilengkapi: Prof. Pindo Tutuko, ST., MT., PhD., PgDip.

## 3.0.0 — 2026-10-30
- **Rumpun baru: Sains & Matematika (MIPA)** — Kalkulator Sains: aljabar linear (determinan, invers, Ax = b, nilai eigen), akar persamaan (bagi dua & Newton–Raphson), integral (Simpson & trapesium), PD biasa (Runge–Kutta 4), regresi & kurva kalibrasi, ketidakpastian pengukuran (GUM), massa molar & penyetaraan reaksi, pH, keanekaragaman spesies, Hardy–Weinberg, Michaelis–Menten, proyeksi penduduk, indeks pencemaran air, Streeter–Phelps.
- **Rumpun baru: Kesehatan, Farmasi, Pendidikan & Pertanian** — Kalkulator Kesehatan & Terapan: tabel 2×2 (OR, RR, χ² Pearson & Yates), uji diagnostik (IK Wilson), farmakokinetik 1 kompartemen, analisis butir soal (KR-20/21), RAL/RAK dengan uji BNT dan notasi huruf.
- Nilai p (χ², F, t) dihitung dengan fungsi gamma/beta tak lengkap; diverifikasi terhadap SciPy (tests/v30.test.js).

## 2.9.3 — 2026-10-30
- Kredit "Contributor" dihapus dari footer kiri bawah menu (atas permintaan pemilik). Kredit "Dikembangkan versi lain oleh: Pindo Tutuko" tetap.

## 2.9.2 — 2026-10-30
- Video tutorial kini bernarasi suara (narator laki-laki, bahasa Indonesia) pada keempat video singkat.
- Video baru **Panduan lengkap seluruh fitur** (±11 menit): direkam langsung dari aplikasi yang sedang dioperasikan, dengan narasi dan keterangan teks.

## 2.9.1 — 2026-10-30
- **Proyek terpisah** dalam satu browser: pilih/ganti/gandakan/hapus proyek di header (＋ Proyek). Tiap proyek menyimpan datanya sendiri, laporan gabungan hanya berisi proyek aktif.
- Data dari **Lensa Preseden** otomatis dibuka di proyek tersendiri "Lensa Preseden (foto)"; proyek lain (mis. perbankan) tetap utuh.
- Tombol "Baru" diganti "Kosongkan" (mengosongkan proyek aktif).
- Laporan tidak lagi mencentang Lingkungan Bangunan bila modul itu belum dipakai.

## 2.9.0 — 2026-10-30
- **Studio Kualitatif (gaya NVivo)**, enam langkah:
  - **Sumber & kasus**: transkrip/dokumen (tempel, impor .txt/.docx), kasus per sumber atau **per nama pembicara** (FGD), *classification sheet* atribut; panduan 6 fase analisis tematik (Braun & Clarke 2006); ambil data dari Analisis Kualitatif lama.
  - **Coding**: node bertingkat (induk–anak) dengan memo, coding stripes, anotasi paragraf, **dua pengode** (A/B).
  - **Query**: frekuensi kata + word cloud (stopword Indonesia/Inggris), pencarian teks dengan konteks (KWIC) + kodekan hasil, query coding dengan saringan atribut kasus.
  - **Matrix coding** (node × kasus/nilai atribut; jumlah, % baris, % kolom) dan **framework matrix** (kasus × tema).
  - **Visualisasi**: hierarchy chart (treemap), cluster analysis node (Jaccard, average linkage), ko-okurensi.
  - **Perbandingan pengode**: persen kesepakatan dan **Cohen's κ** per node (tafsiran Landis & Koch).
- **Analisis Skala Psikologi**: butir unfavorable, korelasi butir-total terkoreksi, α jika butir dihapus, **Cronbach α**, **McDonald ω**, skor total, z, T, persentil, kategori norma (3 atau 5); skor bisa ditambahkan ke dataset.
- **Analisis Citra di kanvas (gaya Orange Image Analytics)**: widget Import Images (subfolder = kategori), Image Embedding (fitur visual lokal: warna HSV, colourfulness, tekstur GLCM, arah tepi, entropi, perkiraan hijau/langit, piksel mini — bukan jaringan saraf), Image Viewer, **Image Grid** (algoritma Orange: ukuran grid berkurtosis + penugasan Hungarian); template *Analisis citra* dengan 24 citra sintetis.
- Perbaikan: menu langkah di kiri tidak lagi tertutup panel kredit.
- Angka diverifikasi terhadap scikit-learn, SciPy, scikit-image, dan NumPy — `tests/v29.test.js`.

## 2.8.0 — 2026-10-30
- **Metode baru: Lingkungan Bangunan (gaya Ecotect)** di jalur *Ruang, bangunan & lingkungan*, tujuh langkah:
  - **Lintasan matahari** stereografik (tanggal 21 tiap bulan + garis jam/analema), tabel posisi per jam, terbit/terbenam, panjang bayangan; 17 kota preset (Indonesia + Kanazawa) atau koordinat sendiri. Algoritma NOAA/Meeus, selisih < 0,01° terhadap NREL SPA (pvlib).
  - **Peneduh**: overhang + sirip, HSA/VSA (Olgyay & Olgyay 1957), **topeng bayangan** pada lintasan matahari, % kaca terkena sinar per bulan × jam, kedalaman overhang minimum.
  - **Radiasi langit cerah** pada 8 orientasi dinding + atap (Hottel 1976, Liu & Jordan 1960, model isotropik), harian, per jam, dan sepanjang tahun.
  - **Faktor cahaya alami rata-rata** (BRE, Littlefair 1988), kriteria BS 8206-2, uji kedalaman ruang, luas kaca untuk target DF.
  - **Kenyamanan termal PMV/PPD** (ISO 7730, cocok dengan pythermalcomfort), kategori A/B/C, peringatan rentang berlaku, **diagram psikrometrik** dengan zona |PMV| ≤ 0,5, pengaruh kecepatan udara.
  - **Akustik ruang**: waktu dengung Sabine & Eyring per pita oktaf 125–4000 Hz.
  - **Mawar angin** dari data tempelan (derajat atau U/TL/…/N/NE).
- **CFD · ENVI-met · UHI** dilengkapi: tempel CSV hasil ENVI-met/CFD (kolom dikenali otomatis), MRT dari **termometer bola** (ISO 7726), **heat index** (Rothfusz 1990), grafik antarskenario.
- **Space Syntax › VGA**: metrik **isovist** per titik (luas, keliling, radial maks/min, kekompakan, drift; Benedikt 1979); klik sel peta untuk melihat poligon isovist.
- **Dua pilihan tampilan: Sederhana dan Lanjutan** (tombol di kepala halaman dan beranda). Sederhana menampilkan metode tingkat Dasar–Menengah dan menu ringkas; Lanjutan menampilkan semuanya. Pilihan diingat.
- **Kanvas layar penuh** (⛶): kanvas di kiri, isian & hasil metode di panel kanan; Esc untuk keluar.
- Glosarium bertambah 12 istilah (sun path, HSA/VSA, PMV/PPD, clo/met, isovist, MRT, dll.).
- Angka diverifikasi terhadap pvlib dan pythermalcomfort — `tests/v28.test.js`.

## 2.7.2 — 2026-10-30
- **Galeri video tutorial** di aplikasi: tombol 🎬 Video tutorial (beranda dan Panduan) membuka keempat video sekaligus dengan gambar sampul; bab *Video tutorial* di Panduan memuat pemutar langsung.

## 2.7.1 — 2026-10-30
- Kanvas: satu klik pada ikon metode (AHP, ISM, SWOT, …) langsung membuka formulir isiannya di bawah kanvas dan menggulir ke sana, dengan petunjuk "isi di bawah". Kartu metode menjelaskan tempat mengisi data.
- Situs: lencana "Data dari Lensa Preseden" kini punya tombol ✕ (pt-bridge.js di tema situs).

## 2.7.0 — 2026-10-29
- **Beranda baru menurut tujuan analisis**: 10 jalur belajar (memahami konteks → menggali pendapat → memetakan hubungan → membobot & memilih → ketidakpastian & kelayakan → statistik → penggalian data → ruang & bangunan → rekayasa → melaporkan), peta alur keputusan, kotak cari, label tingkat (Dasar/Menengah/Lanjut), dan **pemandu memilih metode**. Tampilan lama per rumpun ilmu tetap tersedia.
- **Panduan metode** di setiap metode: pertanyaan yang dijawab, contoh pemakaian, diagram Masukan → Proses → Keluaran, **animasi cara kerja**, tautan ke panduan/PDF, video, dan ekspor/impor.
- **Metode baru**
  - **MCDM Lab**: SAW, WP, TOPSIS, VIKOR, PROMETHEE II (usual/linear), MOORA; bobot Manual, AHP, **Entropy**, **CRITIC**, **BWM** (model linear Rezaei 2016, simpleks); peringkat konsensus, Spearman antarmetode, **uji sensitivitas bobot**.
  - **Keputusan dalam ketidakpastian**: maximax, maximin, Hurwicz (+ sensitivitas α), Laplace, minimax regret, EMV, EVPI, **pohon keputusan**.
  - **Analisis kuadran (Diagram Kartesius)**: variabel X/Y bebas, pembagi rerata/median/acuan, nomor & nama kuadran bebas; preset IPA (Martilla & James 1977) dan Tipologi Klassen (Klaassen 1965); narasi temuan otomatis.
  - **Statistik › Visualize**: histogram, box plot, scatter + regresi, diagram batang, heatmap korelasi, Q-Q plot (unduh SVG/PNG).
- **Kanvas alur kerja gaya Orange Data Mining** (kredit: Demšar dkk., 2013, JMLR 14): widget Data, Data Table, Select Columns, Impute, Normalize, Distributions, Box Plot, Scatter Plot, Correlations, k-Means (k otomatis via silhouette), Hierarchical Clustering (dendrogram), PCA, kNN, Tree (CART, pohon digambar), Naive Bayes, Linear Regression, Test & Score (validasi silang berstrata), Confusion Matrix, Rank; plus **ikon semua metode Studio** yang bisa ditarik, disambung (Ambil: bobot AHP → TOPSIS, data → dataset/kuadran/MCDM, dst.), dan dibuka langsung di kanvas termasuk tab **Tabel & grafik** dan Laporan. Template: klasterisasi, klasifikasi, eksplorasi, alur keputusan, alur masalah, alur survei.
- **Pusat ekspor–impor**: proyek lengkap, paket metode terpilih (.json), Excel per metode/semua, CSV, grafik SVG/PNG; impor .json dengan pilihan metode, impor tabel .xlsx/.csv ke dataset, MCDM, TOPSIS, kuadran, payoff, atau kanvas. Modul baru otomatis ikut lewat `regStore()`. Menu ⇅ di setiap metode.
- **Glosarium pop-up**: 95 istilah ditandai otomatis di halaman metode, definisi singkat + tautan sumber; halaman Glosarium yang bisa dicari.
- **Panduan (manual)** di aplikasi + **PDF** (`docs/Panduan-Studio-Keputusan-2-v2.7.0.pdf`), dengan tautan langsung ke halaman PDF tiap bab; bab *Belajar statistik* (memilih uji).
- **4 video tutorial** di aplikasi (`src/video/`).
- Kredit: Contributor **You Ari Faeni** di kiri bawah menu. Lencana integrasi situs dipindah ke kanan bawah agar kredit tidak tertutup.
- Catatan rilis GitHub kini berbahasa awam (unduh yang mana, cara membuka pertama kali).
- Angka baru diverifikasi terhadap NumPy/SciPy (linprog, linkage) dan scikit-learn (KMeans, silhouette, PCA, GaussianNB, DecisionTree, KNN, f_classif) — `tests/v27.test.js`.

## 2.6.0 — 2026-10-26
- **Tautan dengan Javanese House dan Ruang Syntax** (versi web di pindotutuko.id, satu origin, lewat localStorage):
  - Dari Javanese House/Ruang Syntax, tombol *⇄ Studio Keputusan* mengirim indikator desain (kedalaman, integrasi, cincin, VGA, intelligibility axial, NACH/NAIN, UNA). Di beranda muncul kartu data masuk: pilih indikator, tetapkan benefit/cost, lalu tambahkan sebagai **alternatif desain TOPSIS**, jadikan **ruang sebagai alternatif TOPSIS**, atau muat graf ruangnya ke **Javanese House Depth** / **Space Syntax (convex)**.
  - Arah balik: tombol *⇄ Denah 2D/3D di Javanese House* pada modul Javanese House Depth dan Space Syntax (convex) membuka graf ruang sebagai denah yang disusun otomatis per kedalaman.
- Uji `tests/link.test.js`.

## 2.5.0 — 2026-10-13
- **Impor IFC (IFC2X3/IFC4)** tanpa pustaka luar — pembaca STEP sendiri (satuan, placement, property/quantity set, material, bukaan, space boundary, sumbu dinding):
  - **OTTV · RTTV**: dinding luar (luas dari quantity set, arah hadap dari placement → 8 oktan SNI, koreksi utara sejati), jendela pada bukaan, atap (IfcSlab ROOF/IfcRoof), lapisan material (IfcMaterialLayerSet; IfcMaterialList dibaca namanya, tebal diisi pengguna), laporan per dinding, tombol batalkan impor. Aturan mengikuti EnvelopeSim; diuji sama dengan `read_ifc` EnvelopeSim pada contoh kantor dan model ArchiCAD.
  - **Space Syntax**: graf ruang dari IfcSpace + pintu pada IfcRelSpaceBoundary (pintu luar → ruang "Luar"); dinding VGA dari sumbu IfcWall dengan celah pintu.
  - **Javanese House Depth**: ruang dari IfcSpace, akses dari pintu, akar = ruang berpintu luar.

## 2.4.0 — 2026-10-11
- Penyempurnaan identitas visual: menu atas memakai indigo gelap, panel langkah kiri memakai lavender–slate, dan pilihan aktif memakai aksen terakota.
- Token warna navigasi terpisah untuk mode terang dan gelap dengan kontras teks yang lebih jelas.
- Tombol, pemilih metode, judul proyek, panel kredit, hover, dan status aktif diselaraskan dalam satu tema warna.
- Buku panduan versi 2.4.0 mencakup instalasi Windows/macOS, konfigurasi Basic/Tipikal/Custom/Lengkap, seluruh rumpun analisis, Data & Model Hub, lintas metode, sintesis, laporan, dan add-on.

## 2.3.0 — 2026-10-11
- Konfigurasi pembukaan pertama: pilih **Basic/Core**, **Tipikal**, **Custom**, atau **Lengkap**. Profil Tipikal menyediakan preset kota dan bangunan, manusia dan tata kelola, serta rekayasa dan operasi.
- **Add-on Manager** untuk mengaktifkan dan menonaktifkan paket hukum, psikologi, mikroklimat, mesin, industri, sipil, dan elektro setelah aplikasi terpasang.
- Impor/ekspor manifest paket JSON yang aman: hanya ID add-on resmi yang diterima; kode eksternal tidak dieksekusi.
- Tautan katalog add-on menuju GitHub Releases resmi.
- Menu dan kartu metode otomatis mengikuti add-on yang aktif tanpa menghapus data proyek.

## 2.2.0 — 2026-10-11
- Memperluas tujuh paket multidisiplin dari penyaringan dasar menjadi analisis lanjutan.
- Hukum: kekuatan bukti dan penanda konflik norma memengaruhi prioritas telaah.
- Psikologi: evaluasi berpasangan pre–post, perubahan rerata, dan Cohen's dz bersama Cronbach's alpha.
- Mikroklimat: temperatur permukaan, reduksi temperatur terhadap baseline, dan selisih MRT–temperatur udara.
- Mesin: margin termal, MTBF, MTTR, dan availability bersama FMEA dan faktor keamanan.
- Industri: Economic Order Quantity (EOQ) bersama OEE dan antrian M/M/1.
- Sipil: utilisasi demand/capacity struktur dan debit puncak metode rasional bersama prioritas aset.
- Elektro: jatuh tegangan tiga fase dan energi operasi bersama SAIFI, SAIDI, daya aktif, dan faktor daya.

## 2.1.0 — 2026-10-11
- Mengaktifkan seluruh kartu analisis yang sebelumnya masih **Tahap berikutnya**.
- **Legal & Regulatory Analysis**: matriks hierarki instrumen, kemungkinan, dampak, gap kepatuhan, skor risiko, dan prioritas.
- **Psychometrics & Intervention**: data respons per item, statistik item, dan konsistensi internal Cronbach's alpha.
- **CFD · ENVI-met · UHI**: analisis keluaran skenario berupa intensitas UHI, apparent temperature, MRT, angin, kelembapan, dan kategori beban panas. Modul membaca ringkasan hasil—bukan menggantikan solver CFD/ENVI-met.
- **Mechanical & Thermal**: FMEA/RPN, tegangan, kekuatan izin, faktor keamanan, dan status tindakan.
- **Industrial Systems**: OEE, utilisasi, serta indikator antrian M/M/1.
- **Civil Infrastructure**: kondisi aset, risiko, biaya, indeks prioritas, dan rekomendasi penanganan.
- **Electrical Systems**: daya aktif, faktor daya, SAIFI, SAIDI, dan status sistem.
- Semua modul baru memiliki data contoh, penyimpanan lokal, ekspor/impor proyek, salin tabel, interpretasi, rujukan, dan pengujian otomatis.

## 2.0.0 — 2026-10-11
- Identitas visual baru dengan palet **indigo–terakota**, tetap mendukung mode terang dan gelap, untuk membedakan generasi v2 tanpa mengubah pola navigasi yang telah dikenal.
- **Data & Model Hub** sebagai pintu masuk aset penelitian: gambar, model 3D OBJ/STL/GLB/glTF, BIM/CAD IFC/DXF, GIS GeoJSON, tabel, cuaca EPW, dan hasil simulasi NetCDF/VTK.
- Pratinjau gambar dan ilustrasi isometrik lokal untuk OBJ/STL; metadata aset ikut tersimpan dalam proyek tanpa memasukkan berkas besar ke JSON.
- Peta pengembangan lintas disiplin untuk hukum, psikologi, CFD/ENVI-met/UHI, teknik mesin, industri, sipil, dan elektro. Kartu yang belum aktif ditandai jelas sebagai tahap berikutnya.
- Ekspor/impor proyek v2 kini menyertakan metadata Data & Model Hub; pengosongan proyek juga membersihkan daftar aset.

## 1.6.0 — 2026-10-11
- Rumpun baru **Statistik & Pemodelan Kuantitatif** dengan **dataset bersama** (tempel dari Excel/CSV, data view & variable view):
  - **Statistik setara SPSS/Stata**: deskriptif (skewness/kurtosis + SE), frekuensi, Shapiro–Wilk (Royston), korelasi Pearson/Spearman, regresi OLS (dummy otomatis, beta baku, VIF, Durbin–Watson, SE robust HC1), uji t (independen + Levene + Welch, berpasangan, satu sampel), ANOVA satu arah (+ Levene, Welch, Bonferroni, η²), Mann–Whitney, Wilcoxon, Kruskal–Wallis, crosstab χ² (+ LR, Cramér's V), Cronbach's α (item-total), analisis faktor (KMO, MSA, Bartlett, PCA + varimax Kaiser); log hasil masuk Laporan.
  - **PLS-SEM**: algoritma PLS skema path weighting, mode A/B, outer loading/weight/VIF, α, ρA, ρC, AVE, HTMT, Fornell–Larcker, cross loading, R², R² adj, f², VIF inner, efek tidak langsung/total, bootstrapping (seed, t, p, IK persentil).
  - **CB-SEM/CFA**: Maximum Likelihood (Wishart, RAM, Fisher scoring), estimasi baku, S.E./C.R./P, χ², CMIN/DF, CFI, TLI, NFI, RMSEA + IK 90% + PCLOSE, SRMR, GFI, AGFI, AIC, CR/AVE, SMC.
  - Angka diverifikasi terhadap SciPy, statsmodels, pingouin, factor_analyzer, implementasi NumPy PLS (konvensi SEMinR/SmartPLS), SciPy (ML), dan semopy.
- **Javanese House Depth** (Tutuko, 2014): depth dari titik akses, Total Depth, DR ruang tamu/keluarga/dapur, pembanding Basic Depth Ratio (TD 34), banyak rumah, kirim tabel ke dataset statistik.
- **OTTV · RTTV SNI 6389:2020** (dari EnvelopeSim): rakitan berlapis (Tabel 4–7, 9), WWR, SC efektif peneduh (Lampiran A), SF 54 kota (Tabel 8), U fenestrasi (Lampiran C), simulasi orientasi, rekomendasi butir 5.1; mereproduksi contoh Lampiran D.
- **Space Syntax**: analisis segmen angular (radius metrik, choice dengan ties eksak), VGA (grid visibilitas, clustering), pembersihan segmen duplikat DXF, ringkasan statistik per metrik.
- Menu **Tentang** di kepala halaman.

## 1.5.1 — 2026-10-11
- macOS: aplikasi kini ditandatangani **ad-hoc** saat build (hook `build/adhoc-sign.js`) dan diverifikasi di CI. Sebelumnya aplikasi Mac tidak bertanda tangan sehingga macOS terbaru dapat menolaknya dengan pesan "Malware Blocked". Notarisasi resmi Apple tetap memerlukan Apple Developer ID.

## 1.5.0 — 2026-10-11
- Menu **Sumber & Referensi**: pernyataan keaslian, rujukan semua metode per rumpun ilmu, rujukan algoritma, lisensi komponen pihak ketiga, dan cara mensitasi aplikasi.
- **Fuzzy MICMAC** (pendekatan singleton, komposisi max–min sampai konvergen; Ahmad, 2024 — SmartISM 2.0): kekuatan hubungan P/F/G/VG, perbandingan kuadran biasa vs fuzzy.
- **TISM**: tafsiran setiap hubungan langsung (Sushil, 2012), tampil di panah model dan di laporan.
- **Fuzzy AHP** (rata-rata geometrik fuzzy Buckley, 1985) sebagai pembanding AHP klasik untuk kriteria dan skor global.
- **VIKOR** (Opricovic & Tzeng, 2004) pada matriks TOPSIS: S, R, Q, syarat C1/C2, solusi kompromi.
- **Ekspor buku kerja Excel (.xlsx)** di aplikasi desktop: satu lembar per tabel hasil.
- Ekspor/impor proyek menyimpan tingkat kekuatan fuzzy dan tafsiran TISM. `license` di package.json diubah ke `UNLICENSED` sampai pemilik menetapkan lisensi.

## 1.4.0 — 2026-10-11
- **ISM multi-pakar**: setiap pakar mengisi SSIM sendiri; SSIM konsensus (modus, aturan seri terdokumentasi) dipakai untuk perhitungan; % kesepakatan per sel dan rata-rata; ekspor/impor ikut menyimpan SSIM per pakar.
- **Delphi: Kendall's W** dengan koreksi peringkat seri, uji χ² dan nilai p, tafsiran mengacu Schmidt (1997).
- Metode baru **DEMATEL**: matriks hubungan total, D+R / D−R, diagram kausal, peta pengaruh dengan ambang α, multi-pakar; tombol **ISM–DEMATEL** menyusun SSIM dari matriks T.
- Metode baru **TOPSIS**: kriteria benefit/cost, normalisasi vektor, jarak ke solusi ideal, nilai kedekatan; impor kriteria & bobot dari AHP (**AHP–TOPSIS**).
- Sintesis: ukuran baru DEMATEL (D+R, D−R) dan TOPSIS (C). Uji otomatis diperluas; angka dicocokkan dengan NumPy/SciPy.

## 1.3.0 — 2026-10-11
- Modul **Sintesis & komparasi**: gabungkan ukuran beberapa metode (normalisasi min–maks, bobot), peringkat gabungan, korelasi Spearman antarmetode.
- **Laporan gabungan**: salin ke Word/Google Docs; simpan PDF di desktop.
- **Kirim antarmodul** dari PESTEL, Kualitatif, SNA, POE, BSC, SWOT, Porter, Site Analysis, ISM, AHP ke Delphi/ISM/AHP; Site Analysis → SWOT.
- **Space Syntax v2**: mode peta axial (gambar di atas denah/peta, impor DXF/GeoJSON), Integration HH global & R3, Choice, NACH/NAIN (topologis), intelligibility, synergy, peta gradasi warna, ekspor CSV/GeoJSON.
- Uji otomatis (`npm test`) di CI sebelum build.

## 1.2.0 — 2026-10-11
- Rumpun Sosial & Arsitektur: SNA, analisis kualitatif (CDA/Etnografi/FGD), Space Syntax (convex), Site Analysis, Behavioral Mapping, POE (IPA).
- Halaman awal dikelompokkan per rumpun ilmu.

## 1.1.0 — 2026-10-11
- Rumpun Ekonomi & Manajemen: PESTEL, Porter's Five Forces, CBA, CPM/PERT, Balanced Scorecard.
- Delphi, AHP, SWOT; kombinasi Delphi→ISM/AHP, ISM→AHP, SWOT→AHP, PESTEL→SWOT.
- ISM–MICMAC dengan SSIM seret-dan-lepas, istilah Indonesia, kredit Pindo Tutuko.
