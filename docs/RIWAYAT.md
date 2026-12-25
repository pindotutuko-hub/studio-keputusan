# Riwayat Versi (isi menu ☰ Menu › Bantuan › Riwayat Versi)

Ringkasan untuk pengguna, dua bahasa. Rincian teknis ada di CHANGELOG.md.
Format: `## versi | tanggal | judul ID | judul EN`, lalu butir `- teks ID || teks EN`.
Setiap rilis wajib menambah satu entri di sini dan di CHANGELOG.md, lalu jalankan `node tools/riwayat-embed.js`.

## 3.29.4 | 2026-12-25 | Proyek aman saat penyimpanan penuh | Projects stay safe when storage is full
- Membuat, mengganti, atau menghapus proyek tidak lagi menghilangkan isi proyek yang sedang dibuka ketika penyimpanan peramban hampir penuh. Bila tidak muat, proyek tidak diganti dan isinya tetap utuh. || Creating, switching, or deleting a project no longer loses the open project when browser storage is nearly full. If it does not fit, the project is not switched and stays intact.
- Perubahan yang gagal tersimpan ditandai bilah peringatan dengan tombol Simpan proyek (.json). || Changes that could not be saved are marked by a warning bar with a Save project (.json) button.
- Berkas proyek lengkap kini juga memuat Kajian pustaka metode, Kerangka & alur analisis, Kalkulator Sains, dan Kalkulator Kesehatan. || The full project file now also holds the methods literature, the framework and analysis flow, the Science Calculator, and the Health Calculator.

## 3.29.3 | 2026-12-25 | DR rumah Jawa seperti disertasi | House DR as in the dissertation
- Modul Javanese House Depth menulis DR = (d ÷ TD) ÷ BDR, sama dengan disertasi dan buku. Nilai d ÷ TD, yang dulu diberi nama DR, tampil dengan namanya sendiri, dan 1 ÷ DR (bentuk pada makalah 2014) menjadi kolom tersendiri. || The Javanese House Depth module writes DR = (d ÷ TD) ÷ BDR, as in the dissertation and the book. The value d ÷ TD, formerly labelled DR, now has its own name, and 1 ÷ DR (the form in the 2014 paper) has its own column.
- Denah yang dikirim dari Javanese House dan Rumah Tradisional membawa titik acuan dan peran ruang, sehingga TD dan DR sama di ketiga aplikasi. || Plans sent from Javanese House and the traditional house app carry the reference point and room roles, so TD and DR agree across the three apps.
- Rumah yang tidak punya salah satu ruang kunci tidak lagi dihitung 0 dalam rata-rata. || A house that lacks one of the key rooms is no longer counted as 0 in the mean.

## 3.29.2 | 2026-12-25 | Kanvas alur kerja nyaman di ponsel | Workflow canvas made for phones
- Kanvas digambar pada ukuran yang terbaca dan digeser ke samping. Tombol Lihat semua memadatkannya ke lebar layar. || The canvas is drawn at a readable size and scrolls sideways. The View all button fits it to the screen width.
- Sambungan antarwidget dapat diputus dengan tombol di bawah kanvas. || Connections between widgets can be removed with a button below the canvas.
- Garis pada template tidak lagi lewat di belakang widget lain. || Lines in the templates no longer pass behind other widgets.

## 3.29.1 | 2026-12-25 | Menu Riwayat Versi | Version History menu
- Menu baru Riwayat Versi di ☰ Menu › Bantuan memuat semua versi sejak 1.1.0 dengan tanggal dan perubahannya, kotak cari, saringan seri, dan tanda versi yang terpasang. || A new Version History page under ☰ Menu › Help lists every version since 1.1.0 with its date and changes, a search box, a series filter, and a mark on the installed version.
- Dialog awal kini menunjuk tempat yang benar untuk mengganti tampilan dan tema: ☰ Menu › Tampilan. || The start dialog now points to the right place for changing the view and theme: ☰ Menu › View.
- Label diagram tetap berurutan kata benar saat aplikasi dimuat ulang dalam mode Inggris. || Diagram labels keep the correct word order when the app is reloaded in English.

## 3.29.0 | 2026-12-25 | Laporan Word, grafik lebih rapi, dan bahasa Inggris lengkap | Word report, tidier charts, and full English
- Laporan gabungan dapat diunduh sebagai Word (.docx) di web dan desktop. Semua modul yang berisi data selalu ikut. || The combined report can be downloaded as Word (.docx) on the web and desktop. Every module that holds data is always included.
- Label grafik ditata otomatis, panah diagram yang hilang muncul lagi, berkas SVG yang diunduh sah, dan tulisan grafik terbaca di ponsel. || Chart labels are arranged automatically, missing diagram arrows are back, downloaded SVG files are valid, and chart text is readable on phones.
- Bilah atas diringkas dengan tombol ☰ Menu. Mode terang atau gelap dapat dipilih. || The top bar is shorter, with a ☰ Menu button. Light or dark mode can be chosen.
- Nama proyek mengikuti judulnya. Bahasa, tema, dan riwayat pemakaian berlaku untuk semua proyek. || The project name follows its title. Language, theme, and usage history apply to all projects.
- Bahasa Inggris mencakup alat hitung, grafik, pesan, dan laporan. || English covers the calculators, charts, messages, and reports.

## 3.28.1 | 2026-12-21 | Hapus satu foto di Import Images | Remove a single photo in Import Images
- Setiap foto mini memiliki tombol × untuk mengeluarkan foto itu. Widget berikutnya dihitung ulang. || Each thumbnail has a × button that removes the photo. The widgets after it are recalculated.

## 3.28.0 | 2026-12-21 | Dendrogram lebih jelas dan laporan alur kerja | Clearer dendrogram and workflow report
- Cabang dendrogram berwarna per klaster, dengan legenda, sumbu tinggi penggabungan, dan label sampai 300 kasus. || Dendrogram branches are colored by cluster, with a legend, a merge-height axis, and labels for up to 300 cases.
- Alur kerja kanvas dapat dilaporkan sebagai Excel (satu lembar per widget) dan Word (gambar, tabel bernomor, catatan). || Canvas workflows can be reported as Excel (one sheet per widget) and Word (images, numbered tables, notes).
- Test & Score menjelaskan cara memperbaiki data yang belum memiliki kolom target. || Test & Score explains how to fix data that has no target column yet.

## 3.27.0 | 2026-12-14 | Tautan dengan EnvelopeSim | Link with EnvelopeSim
- OTTV dan RTTV setiap rancangan selubung dari EnvelopeSim menjadi satu alternatif TOPSIS. || The OTTV and RTTV of each envelope design from EnvelopeSim become one TOPSIS alternative.

## 3.26.0 | 2026-12-13 | Tautan dengan lebih banyak aplikasi pindotutuko.id | Links with more pindotutuko.id apps
- Beranda menerima data dari Rancang Perumahan, Rumah Tradisional Indonesia, Lensa HBEs, dan CDL. Setiap kiriman menjadi satu alternatif TOPSIS. || The home page accepts data from Rancang Perumahan, Rumah Tradisional Indonesia, Lensa HBEs, and CDL. Each transfer becomes one TOPSIS alternative.

## 3.25.1 | 2026-12-04 | Perbaikan posisi gulir di Cari riset terdahulu | Scroll position fixed in Search previous research
- Mencentang artikel tidak lagi membuat halaman dan daftar hasil melompat ke atas. || Ticking an article no longer makes the page and the result list jump to the top.

## 3.25.0 | 2026-12-01 | Pusat Visualisasi dan 17 jenis grafik baru | Visualization Hub and 17 new chart types
- Menu Visualisasi memuat katalog 69 jenis grafik dan diagram dengan gambar mini dan pencarian. || The Visualization menu holds a catalogue of 69 chart and diagram types with thumbnails and search.
- Grafik baru langsung dari tabel atau Excel, antara lain Pareto, waterfall, treemap, sunburst, violin, ridgeline, Sankey, dan koordinat paralel. || New charts straight from a table or Excel, including Pareto, waterfall, treemap, sunburst, violin, ridgeline, Sankey, and parallel coordinates.

## 3.24.0 | 2026-12-01 | Tata letak grafik dan impor Excel | Chart layout and Excel import
- Tombol Tata letak pada setiap grafik mengatur font, ukuran huruf, posisi label, dan ukuran keluaran untuk jurnal, A4, atau slide, dengan ekspor PNG 300 dpi dan SVG. || The Layout button on every chart sets the font, text size, label position, and output size for journals, A4, or slides, with 300 dpi PNG and SVG export.
- Dataset membuka berkas .xlsx dan .xls, termasuk memilih sheet. || Datasets open .xlsx and .xls files, including choosing the sheet.
- Variabel yang ditampilkan pada heatmap korelasi, peta SOM, dan grid kurva dapat dipilih. || The variables shown in the correlation heatmap, SOM map, and curve grid can be chosen.

## 3.23.0 | 2026-12-01 | Scatter berzona, grid kurva, dan peta SOM | Zoned scatter, curve grid, and SOM map
- Tiga grafik lanjutan di Statistik › Visualize, dengan contoh data iklim–energi yang bersifat ilustratif. || Three advanced charts in Statistics › Visualize, with an illustrative climate–energy sample.

## 3.22.0 | 2026-11-30 | ARDL dan GARCH | ARDL and GARCH
- ARDL dengan uji kointegrasi bounds (Pesaran–Shin–Smith), koefisien jangka panjang, dan koreksi galat. || ARDL with the bounds cointegration test (Pesaran–Shin–Smith), long-run coefficients, and error correction.
- ARCH/GARCH dan GJR-GARCH dengan diagnostik residu dan ramalan volatilitas. || ARCH/GARCH and GJR-GARCH with residual diagnostics and volatility forecasts.

## 3.21.0 | 2026-11-30 | Kointegrasi Johansen dan VECM | Johansen cointegration and VECM
- Uji trace dan maximum eigenvalue, pemilihan rank, dan estimasi VECM. || Trace and maximum eigenvalue tests, rank selection, and VECM estimation.
- Respons impuls VAR disertai selang kepercayaan 95%. || VAR impulse responses come with 95% confidence intervals.

## 3.20.0 | 2026-11-30 | Deret waktu dan dinamika data panel | Time series and panel data dynamics
- Enam alat baru: akar unit panel, kointegrasi dan kausalitas Granger panel, uji stasioneritas ADF dan KPSS, ARIMA, kausalitas Granger, dan VAR. || Six new tools: panel unit roots, panel cointegration and Granger causality, ADF and KPSS stationarity tests, ARIMA, Granger causality, and VAR.

## 3.19.0 | 2026-11-30 | Ekonometrika data panel gaya EViews | EViews-style panel data econometrics
- Tabel data panel unit × tahun, dengan konversi format panjang dan lebar. || A unit × year panel data table, with conversion between long and wide formats.
- Regresi panel CEM, FEM, dan REM dengan pemilihan model Chow, Hausman, dan LM, galat baku robust, serta uji asumsi. || CEM, FEM, and REM panel regression with Chow, Hausman, and LM model selection, robust standard errors, and assumption tests.

## 3.18.3 | 2026-11-27 | Standarisasi fitur pada Distances | Feature standardization in Distances
- Pilihan standarisasi fitur untuk jarak Cosine dan Pearson, supaya foto yang berbeda tidak tampak mirip semua. || An option to standardize features for Cosine and Pearson distances, so different photos no longer all look alike.

## 3.18.2 | 2026-11-27 | Perbaikan Import Images | Import Images fixed
- Foto dari perangkat kembali dapat dimuat di versi web, tetap diolah di perangkat tanpa diunggah. || Photos from the device load again on the web version and are still processed on the device without being uploaded.
- Label tab metode di kanvas tidak lagi tampil sebagai kode. || Method tab labels on the canvas no longer appear as code.

## 3.18.1 | 2026-11-27 | Cara mengutip aplikasi | How to cite the app
- Menu Tentang memuat sitasi APA 7, IEEE, Harvard, BibTeX, dan RIS, beserta nomor pencatatan ciptaan DJKI. || The About menu holds APA 7, IEEE, Harvard, BibTeX, and RIS citations, together with the DJKI copyright record number.

## 3.18.0 | 2026-11-27 | Klasterisasi foto dan Text Mining di kanvas | Photo clustering and Text Mining on the canvas
- Widget Distances baru. Hierarchical Clustering dapat meneruskan satu klaster terpilih ke Image Viewer. || A new Distances widget. Hierarchical Clustering can pass one selected cluster to the Image Viewer.
- Kelompok Text Mining: Corpus, Preprocess Text, Bag of Words, dan Word Cloud. || A Text Mining group: Corpus, Preprocess Text, Bag of Words, and Word Cloud.

## 3.17.2 | 2026-11-23 | Daftar Pustaka naskah otomatis | Automatic reference list for manuscripts
- Daftar Pustaka naskah riset dan proposal memuat artikel di matriks, artikel yang dicentang, dan rujukan metode yang benar-benar dikutip. || The reference list of research manuscripts and proposals includes the articles in the matrix, the ticked articles, and the method references that are actually cited.
- Baris tabel di Word dan PDF tidak lagi terpotong antarhalaman. || Table rows in Word and PDF are no longer split across pages.

## 3.17.1 | 2026-11-23 | Pencarian artikel lebih luas | Wider article search
- Pencarian literatur menargetkan minimal 40 artikel dan memperluas kata kunci bila hasilnya kurang. || Literature searches aim for at least 40 articles and broaden the keywords when there are too few results.

## 3.17.0 | 2026-11-22 | Modul Proposal Riset | Research Proposal module
- Enam langkah dari pendahuluan sampai naskah proposal Bab I–IV, termasuk tim, jadwal, anggaran, dan luaran. || Six steps from the introduction to a Chapter I–IV proposal manuscript, including team, schedule, budget, and outputs.
- Metadata artikel dapat diekspor ke BibTeX dan RIS untuk Zotero, Mendeley, dan EndNote. || Article metadata can be exported to BibTeX and RIS for Zotero, Mendeley, and EndNote.

## 3.16.5 | 2026-11-22 | Penjelasan 77 istilah metodologi | Explanations for 77 methodology terms
- Tombol ⓘ di Riset Terpadu membuka definisi, kapan dipakai, contoh, dan rujukan setiap istilah. || The ⓘ button in Integrated Research opens each term's definition, when to use it, an example, and references.

## 3.16.4 | 2026-11-22 | Hipotesis moderasi | Moderation hypotheses
- Variabel moderator otomatis mendapat hipotesis, dengan arah memperkuat, memperlemah, atau tidak berarah. || Moderator variables automatically get a hypothesis that strengthens, weakens, or has no direction.

## 3.16.3 | 2026-11-22 | Kerangka konseptual mediasi dan moderasi | Mediation and moderation in the conceptual framework
- Kerangka konseptual digambar menurut model jalur yang lazim, sehingga mediasi dan moderasi mudah dibedakan. || The conceptual framework follows the usual path model, so mediation and moderation are easy to tell apart.
- Seluruh langkah Riset Terpadu tersedia dalam bahasa Inggris. || All Integrated Research steps are available in English.

## 3.16.2 | 2026-11-21 | Naskah Word dan PDF | Word and PDF manuscripts
- Naskah Bab I–V diekspor ke Word dan PDF dengan tata letak naskah ilmiah, gambar, dan Daftar Pustaka. || The Chapter I–V manuscript exports to Word and PDF with an academic layout, figures, and a reference list.
- Label peta jejaring tidak lagi bertumpuk, dan tersedia peta kolaborasi penulis. || Network map labels no longer overlap, and an author collaboration map is available.

## 3.16.1 | 2026-11-21 | Peta kata kunci dan celah penelitian | Keyword map and research gaps
- Peta jejaring gaya VOSviewer dan daftar indikasi celah penelitian dari artikel terpilih. || A VOSviewer-style network map and a list of indicated research gaps from the selected articles.
- Variabel dan hubungannya disusun dari judul penelitian. || Variables and their relationships are drawn from the research title.

## 3.16.0 | 2026-11-21 | Cari riset terdahulu | Search previous research
- Artikel jurnal dicari lewat OpenAlex dengan cadangan Crossref, lalu dimasukkan ke matriks pustaka atau dipakai menyusun draf Bab I. || Journal articles are found through OpenAlex with Crossref as a fallback, then added to the literature matrix or used to draft Chapter I.

## 3.15.2 | 2026-11-21 | Isian Riset Terpadu lebih lebar | Wider Integrated Research fields
- Kolom isian memakai lebar penuh. Bidang ilmu dipilih bertingkat dari rumpun sampai program studi. || Fields use the full width. The field of study is chosen in levels, from the group of sciences to the study program.

## 3.15.1 | 2026-11-21 | Pintu masuk Riset Terpadu | Entry points to Integrated Research
- Tombol Riset Terpadu di bilah atas dan kartu "Menyusun penelitian?" di Beranda. || An Integrated Research button in the top bar and a "Planning a research project?" card on the home page.

## 3.15.0 | 2026-11-21 | Perbaikan heat index, CBA, dan OTTV/RTTV | Heat index, CBA, and OTTV/RTTV corrections
- Heat index di bawah 80 °F mengikuti rumus NWS. || Heat index below 80 °F follows the NWS formula.
- CBA menampilkan semua IRR bila arus kas berganti tanda lebih dari sekali, ditambah MIRR. || CBA shows every IRR when the cash flow changes sign more than once, and adds MIRR.
- Konduksi atap dihitung per rakitan, dan WWR yang diisi dalam persen dibaca benar. || Roof conduction is calculated per assembly, and a WWR entered as a percentage is read correctly.

## 3.14.0 | 2026-11-21 | Perbaikan bug seluruh modul | Bug fixes across all modules
- Angka dengan pemisah ribuan Indonesia dan Inggris dibaca benar. Proyek lama tidak lagi membuat aplikasi macet. || Numbers with Indonesian and English thousand separators are read correctly. Old projects no longer freeze the app.
- Perbaikan hitungan pada statistik, PLS-SEM, TOPSIS, Delphi, space syntax, CBA, CPM, BSC, psikometri, dan mikroklimat. || Calculation fixes in statistics, PLS-SEM, TOPSIS, Delphi, space syntax, CBA, CPM, BSC, psychometrics, and microclimate.

## 3.13.1 | 2026-11-21 | Perbaikan Riset Terpadu | Integrated Research fixes
- Hipotesis dapat ditautkan ke rumusan masalah, dan penomorannya sama di semua langkah. || Hypotheses can be linked to research questions, and their numbering is the same in every step.

## 3.13.0 | 2026-11-21 | Modul Riset Terpadu | Integrated Research module
- Tujuh langkah penelitian dari pendahuluan sampai naskah Bab I–V, termasuk ukuran sampel, uji hipotesis otomatis, dan hasil gaya APA. || Seven research steps from the introduction to a Chapter I–V manuscript, including sample size, automatic hypothesis tests, and APA-style results.
- Kalkulator Tobin's Q. || A Tobin's Q calculator.

## 3.12.1 | 2026-11-09 | Perbaikan cadangan Crossref | Crossref fallback fixed
- Pencarian cadangan Crossref berjalan di web dan desktop. || The Crossref fallback search works on the web and desktop.

## 3.12.0 | 2026-11-09 | Literatur tanpa kunci API pribadi | Literature search without a personal API key
- Pencarian literatur berjalan lewat server pindotutuko.id, dengan cadangan otomatis Crossref. || Literature searches run through the pindotutuko.id server, with Crossref as an automatic fallback.

## 3.11.1 | 2026-11-09 | Saran mengikuti bidang ilmu dan alat elektronika | Field-aware suggestions and electronics tools
- Saran metode mendahulukan rumusan yang lazim di bidang ilmu yang dikenali. || Method suggestions put first the formulations that are common in the recognized field.
- Alat baru analisis sinyal dan karakteristik statis instrumen. || New tools for signal analysis and static instrument characteristics.
- Tombol pencarian di Google Scholar, Garuda, SINTA, dan Scopus. || Search buttons for Google Scholar, Garuda, SINTA, and Scopus.

## 3.11.0 | 2026-11-09 | Bidang Ilmu Komunikasi dan pemilih rumpun ilmu | Communication Science and the field picker
- Tujuh tujuan riset komunikasi, termasuk efektivitas humas dan analisis framing. || Seven communication research goals, including public relations effectiveness and framing analysis.
- Jendela rumpun ilmu memandu pemilihan program studi sejak Beranda. || The field picker guides the choice of study program from the home page.

## 3.10.1 | 2026-11-09 | Perbaikan Peta riset | Research map fixed
- Tombol Peta riset membuka peta yang sama dengan kartu latar belakang. || The Research map button opens the same map as the background card.

## 3.10.0 | 2026-11-09 | Grafik teknik lintas bidang | Engineering charts across fields
- Diagram Cremona, denah skematik, diagram psikrometrik, hidrograf banjir, kurva S, dan interaksi kolom beton P–M. || Cremona diagram, schematic plan, psychrometric chart, flood hydrograph, S-curve, and P–M interaction of concrete columns.
- Widget kanvas tambahan, antara lain Curve Fit, Calibrated Learner, dan Save/Load Model. || More canvas widgets, including Curve Fit, Calibrated Learner, and Save/Load Model.

## 3.9.0 | 2026-11-09 | Widget kanvas lanjutan | Advanced canvas widgets
- PLS, SVM kernel, CN2, Scoring Sheet, Stacking, Nomogram, Paint Data, Datasets, SQL lokal, dan ekspor skrip Python. || PLS, kernel SVM, CN2, Scoring Sheet, Stacking, Nomogram, Paint Data, Datasets, local SQL, and Python script export.

## 3.8.0 | 2026-11-09 | Akuntansi forensik, grafik teknik, dan 574 program studi | Forensic accounting, engineering charts, and 574 study programs
- Hukum Benford, Altman Z, model Jones, Piotroski F-Score, Difference-in-Differences, dan rantai Markov. || Benford's law, Altman Z, the Jones model, Piotroski F-Score, Difference-in-Differences, and Markov chains.
- Peta pikiran, diagram alir, rangka batang, balok, aliran pipa, dan diagram hubungan ruang. || Mind map, flowchart, truss, beam, pipe flow, and room relationship diagram.
- Rumpun ilmu dengan 574 program studi, dan puluhan widget kanvas gaya Orange. || Fields of study with 574 study programs, and dozens of Orange-style canvas widgets.

## 3.7.0 | 2026-11-06 | Biologi laut, farmakologi, dan toksikologi | Marine biology, pharmacology, and toxicology
- Struktur komunitas, hubungan panjang–berat, CPUE dan MSY, serta bioakumulasi logam berat. || Community structure, length–weight relationship, CPUE and MSY, and heavy metal bioaccumulation.
- Dosis–respons EC50 dan IC50, LD50 probit, serta farmakokinetik non-kompartemen. || EC50 and IC50 dose–response, probit LD50, and non-compartmental pharmacokinetics.

## 3.6.4 | 2026-11-06 | Tautan kembali ke pindotutuko.id | Link back to pindotutuko.id
- Tautan ke beranda situs di kiri atas pada versi web. || A link to the site's home page at the top left of the web version.

## 3.6.3 | 2026-11-06 | Saran kata kunci literatur | Literature keyword suggestions
- Minimal lima saran kata kunci. Kata kunci wajib dan alternatif dipisah. || At least five keyword suggestions. Required and alternative keywords are separated.

## 3.6.2 | 2026-11-06 | Perbaikan tombol Literatur | Literature button fixed
- Tombol Literatur di kotak tujuan terbaca jelas dan memberi petunjuk bila tujuan belum ditulis. || The Literature button in the goal box is easy to read and gives a hint when no goal has been written.

## 3.6.1 | 2026-11-06 | Literatur langsung dari kotak tujuan | Literature straight from the goal box
- Artikel, sitasi, peta kata kunci, metode, variabel kandidat, dan draf latar belakang tampil di tempat. || Articles, citations, a keyword map, methods, candidate variables, and a draft background appear in place.

## 3.6.0 | 2026-11-06 | Pemandu 17 bidang ilmu dan modul Pustaka | Guide for 17 fields and the Literature module
- Pemandu tujuan mengenali 17 bidang ilmu dan mengurai tujuan majemuk menjadi tahap. || The goal guide recognizes 17 fields and breaks compound goals into stages.
- Pustaka: OpenAlex, Scopus, impor CSV, metrik sitasi, peta jejaring, matriks literatur, dan draf pendahuluan. || Literature: OpenAlex, Scopus, CSV import, citation metrics, network maps, a literature matrix, and a draft introduction.
- Tabulasi silang dilengkapi residu terstandar, koreksi Yates, dan uji eksak Fisher. || Crosstabs add standardized residuals, Yates' correction, and Fisher's exact test.

## 3.5.0 | 2026-11-06 | Empat alat hitung baru | Four new calculators
- Regresi data panel, Beneish M-Score, rekayasa nilai, dan diagram alir PRISMA 2020. || Panel data regression, Beneish M-Score, value engineering, and the PRISMA 2020 flow diagram.

## 3.4.0 | 2026-11-06 | Kerangka dan alur analisis | Framework and analysis flow
- Kerangka penelitian dibangun otomatis dari tujuan dan dapat disunting. || The research framework is built automatically from the goal and can be edited.
- Alat baru: peramalan deret waktu, Location Quotient dan Shift-Share, model gravitasi, regresi logistik, dan Kaplan–Meier. || New tools: time series forecasting, Location Quotient and Shift-Share, the gravity model, logistic regression, and Kaplan–Meier.

## 3.3.0 | 2026-11-06 | Pemandu tujuan | Goal guide
- 49 rumusan maksud penelitian dengan rangkaian metode dan alasannya, disarankan saat mengetik. || 49 research intents with their sequence of methods and reasons, suggested as you type.

## 3.2.2 | 2026-11-05 | Pilih tampilan saat pertama dibuka | Choose a view on first use
- Jendela pilihan tampilan dan tema warna muncul sekali saat aplikasi pertama dibuka. || A window for choosing the view and color theme appears once, when the app is first opened.

## 3.2.1 | 2026-11-05 | Tema Senja sebagai bawaan | Dusk (Senja) as the default theme
- Tampilan Tujuan & panduan diperbarui, dan nama metode tidak lagi tampil sebagai kode. || The Objectives & guidance view is updated, and method names no longer appear as code.

## 3.2.0 | 2026-11-05 | Empat pilihan tampilan dan Galeri grafik | Four views and the Chart gallery
- Tampilan Klasik, Langkah demi langkah, Tujuan & panduan, dan Alur & grafik, dengan lima tema warna. || Classical, Step by step, Objectives & guidance, and Flow & charts views, with five color themes.
- Menu data di awal, riwayat pemakaian, dan Galeri grafik dengan 14 jenis grafik. || A data menu at the start, usage history, and a Chart gallery with 14 chart types.
- Judul aplikasi menjadi Studio Keputusan. || The app title becomes Studio Keputusan.

## 3.1.1 | 2026-10-31 | Versi Inggris dilengkapi | English version completed
- Dialog, kartu tautan, dan ±190 teks lain diterjemahkan. || Dialogs, link cards, and ±190 other texts are translated.

## 3.1.0 | 2026-10-31 | Versi bahasa Inggris | English version
- Tombol EN/ID mengganti bahasa antarmuka dan format angka. Sitasi tidak diterjemahkan. || The EN/ID button switches the interface language and number format. Citations are not translated.

## 3.0.1 | 2026-10-31 | Gelar pengembang dilengkapi | Developer's degrees completed
- Gelar Prof. Pindo Tutuko di halaman Tentang dilengkapi. || Prof. Pindo Tutuko's degrees on the About page are complete.

## 3.0.0 | 2026-10-30 | Rumpun Sains dan Kesehatan | Science and Health groups
- Kalkulator Sains: aljabar linear, akar persamaan, integral, persamaan diferensial, regresi, ketidakpastian, kimia, ekologi, dan lingkungan. || Science Calculator: linear algebra, equation roots, integrals, differential equations, regression, uncertainty, chemistry, ecology, and environment.
- Kalkulator Kesehatan & Terapan: tabel 2×2, uji diagnostik, farmakokinetik, analisis butir soal, dan rancangan percobaan RAL/RAK. || Health & Applied Calculator: 2×2 tables, diagnostic tests, pharmacokinetics, test item analysis, and CRD/RCBD experimental designs.

## 2.9.3 | 2026-10-30 | Panel kredit diringkas | Shorter credit panel
- Kredit di kiri bawah hanya memuat pengembang aplikasi. || The credit at the bottom left shows the app developer only.

## 2.9.2 | 2026-10-30 | Video tutorial bernarasi | Narrated video tutorials
- Empat video singkat diberi narasi suara, dan ada video baru Panduan lengkap seluruh fitur (±11 menit). || The four short videos have voice narration, and there is a new full tour of all features (±11 minutes).

## 2.9.1 | 2026-10-30 | Proyek terpisah | Separate projects
- Beberapa proyek dalam satu peramban, masing-masing dengan datanya sendiri. || Several projects in one browser, each with its own data.

## 2.9.0 | 2026-10-30 | Studio Kualitatif, Analisis Skala Psikologi, dan Analisis Citra | Qualitative Studio, Psychological Scale Analysis, and Image Analysis
- Studio Kualitatif gaya NVivo: coding bertingkat, query, matrix coding, visualisasi, dan Cohen's κ antarpengode. || NVivo-style Qualitative Studio: hierarchical coding, queries, matrix coding, visualization, and intercoder Cohen's κ.
- Analisis Skala Psikologi: Cronbach α, McDonald ω, dan norma skor. || Psychological Scale Analysis: Cronbach's α, McDonald's ω, and score norms.
- Analisis Citra di kanvas: Import Images, Image Embedding, Image Viewer, dan Image Grid. || Image Analysis on the canvas: Import Images, Image Embedding, Image Viewer, and Image Grid.

## 2.8.0 | 2026-10-30 | Lingkungan Bangunan dan tampilan Sederhana/Lanjutan | Building Environment and Simple/Advanced views
- Lintasan matahari, peneduh, radiasi, cahaya alami, PMV/PPD, akustik, dan mawar angin. || Sun path, shading, radiation, daylight, PMV/PPD, acoustics, and wind rose.
- Isovist pada VGA, heat index, kanvas layar penuh, serta tampilan Sederhana dan Lanjutan. || Isovists in VGA, heat index, a full-screen canvas, and Simple and Advanced views.

## 2.7.2 | 2026-10-30 | Galeri video tutorial | Video tutorial gallery
- Keempat video tutorial dapat diputar langsung di aplikasi dan di Panduan. || The four video tutorials play inside the app and in the Guide.

## 2.7.1 | 2026-10-30 | Formulir metode langsung dari kanvas | Method forms straight from the canvas
- Satu klik pada ikon metode di kanvas membuka formulir isiannya. || One click on a method icon on the canvas opens its input form.

## 2.7.0 | 2026-10-29 | Beranda menurut tujuan, MCDM Lab, dan kanvas alur kerja | Goal-based home page, MCDM Lab, and workflow canvas
- Sepuluh jalur belajar, panduan di setiap metode, glosarium, buku panduan PDF, dan empat video tutorial. || Ten learning paths, guidance in every method, a glossary, a PDF guidebook, and four video tutorials.
- Metode baru: MCDM Lab, Keputusan dalam ketidakpastian, Analisis kuadran, dan grafik di Statistik › Visualize. || New methods: MCDM Lab, Decisions under uncertainty, Quadrant analysis, and charts in Statistics › Visualize.
- Kanvas alur kerja gaya Orange Data Mining dan Pusat ekspor–impor. || An Orange Data Mining-style workflow canvas and an Export–import hub.

## 2.6.0 | 2026-10-26 | Tautan dengan Javanese House dan Ruang Syntax | Links with Javanese House and Ruang Syntax
- Indikator desain dari kedua aplikasi dapat menjadi alternatif TOPSIS. Graf ruang dapat dibuka sebagai denah di Javanese House. || Design indicators from both apps can become TOPSIS alternatives. A space graph can be opened as a plan in Javanese House.

## 2.5.0 | 2026-10-13 | Impor IFC | IFC import
- Model BIM (IFC2X3/IFC4) dapat dibaca untuk OTTV · RTTV, Space Syntax, dan Javanese House Depth. || BIM models (IFC2X3/IFC4) can be read for OTTV · RTTV, Space Syntax, and Javanese House Depth.

## 2.4.0 | 2026-10-11 | Identitas visual diselaraskan | Consistent visual identity
- Warna menu, panel langkah, dan tombol diselaraskan untuk mode terang dan gelap. || Menu, step panel, and button colors are aligned for light and dark modes.

## 2.3.0 | 2026-10-11 | Profil pemasangan dan Add-on Manager | Setup profiles and Add-on Manager
- Profil Basic/Core, Tipikal, Custom, atau Lengkap saat pertama dibuka. Paket bidang dapat diaktifkan kemudian. || Basic/Core, Typical, Custom, or Complete profiles on first use. Field packages can be switched on later.

## 2.2.0 | 2026-10-11 | Tujuh paket multidisiplin diperluas | Seven multidisciplinary packages expanded
- Analisis lanjutan untuk hukum, psikologi, mikroklimat, mesin, industri, sipil, dan elektro. || Advanced analysis for law, psychology, microclimate, mechanical, industrial, civil, and electrical engineering.

## 2.1.0 | 2026-10-11 | Tujuh modul bidang baru | Seven new field modules
- Hukum, psikometri, CFD/UHI, mesin, industri, sipil, dan elektro, lengkap dengan data contoh, interpretasi, dan rujukan. || Law, psychometrics, CFD/UHI, mechanical, industrial, civil, and electrical engineering, with sample data, interpretation, and references.

## 2.0.0 | 2026-10-11 | Palet baru dan Data & Model Hub | New palette and Data & Model Hub
- Satu tempat untuk gambar, model 3D, BIM/CAD, GIS, tabel, data cuaca, dan hasil simulasi. || One place for images, 3D models, BIM/CAD, GIS, tables, weather data, and simulation results.

## 1.6.0 | 2026-10-11 | Statistik, SEM, OTTV, dan Javanese House Depth | Statistics, SEM, OTTV, and Javanese House Depth
- Dataset bersama untuk statistik setara SPSS/Stata, PLS-SEM, dan CB-SEM/CFA. || A shared dataset for SPSS/Stata-level statistics, PLS-SEM, and CB-SEM/CFA.
- Javanese House Depth, OTTV · RTTV SNI 6389:2020, serta analisis segmen dan VGA pada Space Syntax. || Javanese House Depth, OTTV · RTTV SNI 6389:2020, and segment analysis and VGA in Space Syntax.

## 1.5.1 | 2026-10-11 | Perbaikan aplikasi Mac | Mac app fixed
- Aplikasi Mac ditandatangani saat dibuat supaya tidak ditolak macOS terbaru. || The Mac app is signed when it is built, so recent macOS versions do not reject it.

## 1.5.0 | 2026-10-11 | Fuzzy MICMAC, TISM, Fuzzy AHP, dan VIKOR | Fuzzy MICMAC, TISM, Fuzzy AHP, and VIKOR
- Empat pengembangan metode, menu Sumber & Referensi, dan ekspor Excel di aplikasi desktop. || Four method extensions, a Sources & References menu, and Excel export in the desktop app.

## 1.4.0 | 2026-10-11 | DEMATEL, TOPSIS, dan ISM multi-pakar | DEMATEL, TOPSIS, and multi-expert ISM
- Metode DEMATEL dan TOPSIS, SSIM konsensus beberapa pakar, dan Kendall's W pada Delphi. || DEMATEL and TOPSIS, a consensus SSIM from several experts, and Kendall's W in Delphi.

## 1.3.0 | 2026-10-11 | Sintesis, laporan gabungan, dan peta axial | Synthesis, combined report, and axial map
- Sintesis dan komparasi antarmetode, laporan gabungan, kirim data antarmodul, dan peta axial pada Space Syntax. || Synthesis and comparison across methods, a combined report, data transfer between modules, and an axial map in Space Syntax.

## 1.2.0 | 2026-10-11 | Rumpun Sosial & Arsitektur | Social & Architecture group
- SNA, analisis kualitatif, Space Syntax, Site Analysis, Behavioral Mapping, dan POE. || SNA, qualitative analysis, Space Syntax, Site Analysis, Behavioral Mapping, and POE.

## 1.1.0 | 2026-10-11 | Rilis pertama yang tercatat | First recorded release
- ISM–MICMAC, Delphi, AHP, SWOT, PESTEL, Porter's Five Forces, CBA, CPM/PERT, dan Balanced Scorecard. || ISM–MICMAC, Delphi, AHP, SWOT, PESTEL, Porter's Five Forces, CBA, CPM/PERT, and Balanced Scorecard.
