// v3.28.1: hapus satu foto di Import Images (tombol × per foto mini)
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = '<!doctype html><html><head></head><body>' + fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8') + '</body></html>';
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/scrollTo|getContext/.test(e.message)) errs.push(e.message); });
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc });
const w = dom.window; w.scrollTo = () => {}; w.TextEncoder = TextEncoder; const d = w.document;
const click = s => { const el = d.querySelector(s); assert(el, 'missing ' + s); el.click(); };
setTimeout(() => {
  const fs0 = d.querySelector('[data-setup="full"]'); if (fs0) fs0.click();
  const b = d.createElement('button'); b.dataset.modgo = 'orange'; d.body.appendChild(b); b.click(); b.remove();
  click('[data-owtpl="citra"]');
  const ow = w.__OW(), imp = ow.nodes.find(n => n.t === 'imgimport'), hc = ow.nodes.find(n => n.t === 'hclust');
  const n0 = imp.p.imgs.length; assert(n0 > 2, 'contoh dimuat');
  const g = d.querySelector(`[data-own="${imp.id}"]`); assert(g, 'node Import Images');
  g.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  const btns = d.querySelectorAll('[data-iadel]'); assert.strictEqual(btns.length, Math.min(120, n0), 'tombol × per foto');
  const victim = btns[0].getAttribute('data-iadel'); btns[0].click();
  const imp2 = w.__OW().nodes.find(n => n.t === 'imgimport');
  assert.strictEqual(imp2.p.imgs.length, n0 - 1, 'satu foto terhapus'); assert(!imp2.p.imgs.some(i => String(i.id) === victim), 'foto yang dipilih hilang');
  const r = w.__owEval(hc.id); assert.strictEqual(r.data.n, n0 - 1, 'hierarki dihitung ulang tanpa foto itu');
  assert.strictEqual(d.querySelectorAll('[data-iadel]').length, Math.min(120, n0 - 1), 'panel diperbarui');
  assert.deepStrictEqual(errs, []); console.log('v3.28.1 OK'); process.exit(0);
}, 1500);
