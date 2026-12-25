// Tanam docs/RIWAYAT.md (ID || EN) ke app.html, di antara /*RIWAYAT*/ dan /*/RIWAYAT*/. Jalankan sebelum build-page.js setiap rilis.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
function baca(t) {
  const L = [];
  t.split(/\r?\n/).forEach((l, i) => {
    const no = 'docs/RIWAYAT.md baris ' + (i + 1) + ': ';
    if (l.startsWith('## ')) {
      const p = l.slice(3).split(' | ').map(x => x.trim());
      if (p.length !== 4 || !/^\d+\.\d+\.\d+$/.test(p[0]) || !/^\d{4}-\d\d-\d\d$/.test(p[1]) || !p[2] || !p[3]) throw new Error(no + 'judul versi harus "## versi | tanggal | judul ID | judul EN"');
      L.push({ v: p[0], d: p[1], t: [p[2], p[3]], b: [] });
    } else if (l.startsWith('- ')) {
      const p = l.slice(2).split(' || ').map(x => x.trim());
      if (!L.length) throw new Error(no + 'butir sebelum versi pertama');
      if (p.length !== 2 || !p[0] || !p[1]) throw new Error(no + 'butir harus "- teks ID || teks EN"');
      L[L.length - 1].b.push(p);
    }
  });
  return L;
}
module.exports = { baca };
if (require.main === module) {
  const f = path.join(root, 'app.html'), L = baca(fs.readFileSync(path.join(root, 'docs', 'RIWAYAT.md'), 'utf8'));
  let t = fs.readFileSync(f, 'utf8'); const A = '/*RIWAYAT*/', Z = '/*/RIWAYAT*/', i = t.indexOf(A), j = t.indexOf(Z);
  if (i < 0 || j < i) throw new Error('penanda RIWAYAT tidak ditemukan di app.html');
  const js = JSON.stringify(L).replace(/<\//g, '<\\/');
  t = t.slice(0, i + A.length) + js + t.slice(j); fs.writeFileSync(f, t);
  console.log('riwayat tertanam:', L.length, 'versi,', (js.length / 1024).toFixed(0) + ' KB');
}
