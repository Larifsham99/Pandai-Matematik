const assert = require('assert'), E = require('../js/enjin.js');

// Semak jawapan aritmetik secara bebas daripada teks soalan.
function kira(t) {
  let m;
  if (m = t.match(/^(\d+) ([+−×÷]) (\d+) = \?$/)) { const a = +m[1], b = +m[3]; return { '+': a + b, '−': a - b, '×': a * b, '÷': a / b }[m[2]]; }
  if (m = t.match(/^(\d+) \+ \? = (\d+)$/)) return m[2] - m[1];
  if (m = t.match(/hilang\? (.*)$/)) { const s = m[1].split(', ').map(Number), i = s.findIndex(isNaN), j = [0, 1, 2, 3].find(j => j !== i && j + 1 !== i), d = s[j + 1] - s[j]; return s[j] + (i - j) * d; }
  if (/paling/.test(t)) return null;
  if (m = t.match(/ada (\d+) .*beri (\d+) .*lagi/)) return +m[1] + +m[2];
  if (m = t.match(/ada (\d+) .*beri (\d+) .*tinggal/)) return m[1] - m[2];
  if (m = t.match(/Ada (\d+) bakul. Setiap bakul ada (\d+)/)) return m[1] * m[2];
  if (m = t.match(/^(\d+) .*kepada (\d+) orang/)) return m[1] / m[2];
  if (m = t.match(/1\/(\d)\) daripada (\d+)/)) return m[2] / m[1];
  if (m = t.match(/RM(\d+)\. Kamu bayar RM(\d+)/)) return m[2] - m[1];
  return null;
}
// Boleh difahami tanpa membaca: arahan pendek, dan ada gambar atau ayat matematik.
const MATE = /^[\d +−×÷=?]+$/;
function tanpaBaca(q, ctx) {
  assert(q.text.split(' ').length <= 4 || MATE.test(q.text) || /^1\/\d daripada \d+ = \?$/.test(q.text), ctx);
  assert(q.vis || q.main === 'seret' || MATE.test(q.text), ctx);
  if (q.opts && q.opts.some(o => /[a-z]{4}/i.test(o))) assert(q.gambar, ctx); // pilihan perkataan mesti dilukis
}
const penuh = q => q.baca || q.text;
const had = { 2: 10, 3: 10, 5: 20, 8: 100, 9: 100 };
let n = 0, disemak = 0;
E.LEVEL.forEach(L => L.ajar.forEach(([t, v]) => assert(v && t.split(' ').length <= 14, t))); // pelajaran: sentiasa bergambar
E.LEVEL.forEach((L, lv) => [0, 1, 2].forEach(st => {
  for (let i = 0; i < 3000; i++) {
    const q = E.soalan(lv, st), ctx = `${L.nama} ${st}: ${JSON.stringify(q)}`; n++;
    assert(!/undefined|NaN/.test(JSON.stringify(q)), ctx);
    assert(q.why && q.hint, ctx); tanpaBaca(q, ctx);
    if (q.opts) { assert(q.opts.includes(q.ans), ctx); assert.equal(new Set(q.opts).size, q.opts.length, ctx); assert(q.opts.length >= 3, ctx); assert(!q.opts.some(o => /^-/.test(o)), ctx); }
    else assert(/^\d{1,4}$/.test(q.ans), ctx);
    if (lv === 16) assert(/^[A-Z\d].*(bakul|kongsi|beri)/.test(penuh(q)), ctx);
    const k = kira(penuh(q)); if (k !== null) { disemak++; assert.equal(+q.ans, k, ctx); }
    if (had[lv]) for (const x of q.text.match(/\d+/g).concat(q.ans)) assert(+x <= had[lv], ctx);
    if (q.vis && q.vis.k === 'duit' && q.vis.d.length > 1) assert.equal(+q.ans.replace(/\D/g, ''), q.vis.d.reduce((a, b) => a + b), ctx);
    if (q.vis && q.vis.k === 'tens') assert.equal(+q.ans, q.vis.n, ctx);
  }
}));

// Semua betul: naik dari level 1 hingga tamat, level tidak pernah turun.
let p = E.pemain('a', 'A', 6, 0), naik = 0, langkah = 0;
while (!p.tamat && langkah < 1000) { const q = E.seterusnya(p); const r = E.jawab(p, q, 1, 'd'); naik += r.naikLevel; langkah++; }
assert(p.tamat); assert.equal(naik, E.LEVEL.length - 1);
assert.equal(p.days.d, p.pts);
const tetap = { ...E.seterusnya(p) }; assert(tetap.ulang);

// Semua salah di tahap 1: tidak naik, minta pelajaran semula.
p = E.pemain('b', 'B', 7, 0); let ajar = 0;
for (let i = 0; i < 6; i++) ajar += E.jawab(p, E.soalan(p.lv, p.st), 0, 'd').ajar;
assert.equal(p.lv, 4); assert.equal(p.st, 0); assert.equal(ajar, 2); assert.equal(p.pts, 0);
// Salah di tahap 2: turun ke tahap 1.
p.st = 1; p.win = []; for (let i = 0; i < 3; i++) E.jawab(p, E.soalan(4, 1), 2, 'd'); assert.equal(p.st, 0);
// 4 daripada 5 cukup untuk naik level dari tahap 3; 3 berturut belum cukup.
p.st = 2; p.win = []; [1, 1, 1].forEach(c => E.jawab(p, E.soalan(4, 2), c, 'd')); assert.equal(p.lv, 4);
E.jawab(p, E.soalan(4, 2), 0, 'd'); assert(E.jawab(p, E.soalan(4, 2), 1, 'd').naikLevel); assert.equal(p.lv, 5);
// Latihan ulang kaji beri mata tetapi tidak ubah level.
const l = [p.lv, p.st, p.win.length]; for (let i = 0; i < 20; i++) E.jawab(p, E.seterusnya(p, 0), 1, 'd'); assert.deepEqual([p.lv, p.st, p.win.length], l);
// Gabung: terbaru menang.
assert.equal(E.gabung([{ id: 'x', t: 1, pts: 5 }], [{ id: 'x', t: 2, pts: 9 }, { id: 'y', t: 1 }]).find(x => x.id === 'x').pts, 9);

// ---- Permainan: seret, susun, bayar ----
const jenis = {}, jumlah = a => a.reduce((x, y) => x + y, 0);
const bolehBayar = (d, t) => { let s = new Set([0]); for (const x of d) s = new Set([...s, ...[...s].map(y => y + x)]); return s.has(t); };
E.LEVEL.forEach((L, lv) => [0, 1, 2].forEach(st => {
  for (let i = 0; i < 1500; i++) {
    const q = E.permainan(E.soalan(lv, st)), ctx = JSON.stringify(q); if (!q.main) continue; tanpaBaca(q, ctx);
    jenis[q.main] = (jenis[q.main] || 0) + 1;
    assert(!/undefined|NaN/.test(ctx) && q.why && q.hint && q.lv === lv && q.st === st, ctx);
    if (q.main === 'seret') {
      const betul = q.keping.filter(k => { const [a, o, b, , c] = q.eq.map(x => x === null ? k : x); return { '+': a + b, '−': a - b, '×': a * b, '÷': a / b }[o] === c; });
      assert.deepEqual(betul.map(String), [q.ans], ctx); assert.equal(new Set(q.keping).size, 4, ctx); assert(q.keping.every(k => k >= 0), ctx);
    } else if (q.main === 'susun') {
      const s = q.keping.slice().sort((a, b) => /besar kepada kecil/.test(penuh(q)) ? b - a : a - b);
      assert.equal(s.join(), q.ans, ctx); assert.notEqual(q.keping.join(), q.ans, ctx); assert.equal(new Set(s).size, s.length, ctx);
    } else {
      assert(bolehBayar(q.keping, +q.ans), ctx); assert.equal(jumlah(q.contoh), +q.ans, ctx);
      const sisa = q.keping.slice(); q.contoh.forEach(x => { const j = sisa.indexOf(x); assert(j >= 0, ctx); sisa.splice(j, 1); });
    }
  }
}));
assert(jenis.seret && jenis.susun && jenis.bayar);

// Soalan bonus: jawapan betul, tidak menyentuh level, ketepatan atau rentetan.
for (const k of ['duit', 'darab', 'bahagi']) for (const t of [0, 1, 2]) for (let i = 0; i < 1000; i++) {
  const q = E.bonus(k, t), m = penuh(q).match(/\d+/g).map(Number), ctx = JSON.stringify(q); tanpaBaca(q, ctx);
  assert(q.why && q.hint && q.bonus === k && !/undefined|NaN/.test(ctx), ctx);
  if (k === 'duit') assert(bolehBayar(q.keping, +q.ans), ctx);
  else assert.equal(+q.ans, k === 'darab' ? m[0] * m[1] : m[0] / m[1], ctx);
  if (q.opts) assert(q.opts.includes(q.ans) && new Set(q.opts).size === 4, ctx);
}
const kumpul = (p, n, f) => { const h = []; for (let i = 0; i < n; i++) { const q = E.seterusnya(p); if (q.bonus) h.push(q.bonus); f(p, q); } return h; };
const kekal = (p, q) => { const lv = p.lv; q.bonus ? E.jawab(p, q, 1, 'd') : E.langkau(p, q); assert.equal(p.lv, lv); };
p = E.pemain('c', 'C', 6, 0); assert.equal(kumpul(p, 50, kekal).length, 0); // level 1: belum ada bonus
p.lv = 3; assert.deepEqual([...new Set(kumpul(p, 50, kekal))], ['duit']);
p = E.pemain('c', 'C', 7, 0); let h = kumpul(p, 100, kekal); // minat: makin kerap
for (const k of ['duit', 'darab', 'bahagi']) { assert(h.includes(k)); assert.equal(E.statusBonus(p, k), 'sedia'); }
assert(h.filter(x => x !== 'duit').length > 12);
p.lv = 11; h = kumpul(p, 60, kekal); assert(h.includes('bahagi') && !h.includes('darab') && !h.includes('duit'));
p.lv = 14; assert.equal(kumpul(p, 60, kekal).length, 0);

// Tidak minat: dua kali langkau, tangguh 40 soalan, kemudian cuba semula.
p = E.pemain('e', 'E', 7, 0); h = kumpul(p, 41, (p, q) => E.langkau(p, q));
assert.equal(h.filter(x => x === 'darab').length, 2); assert.equal(E.statusBonus(p, 'darab'), 'tangguh');
assert(h.filter(x => x === 'duit').length === 2);
assert.deepEqual([p.pts, p.n, p.lv, p.st, p.win.length, Object.keys(p.skill).length], [0, 0, 4, 0, 0, 0]);
assert(kumpul(p, 45, (p, q) => E.langkau(p, q)).includes('darab'));
// Bonus salah tidak merosakkan rekod.
p = E.pemain('f', 'F', 7, 0); p.run = 4; E.jawab(p, E.bonus('darab', 0), 0, 'd'); assert.deepEqual([p.run, p.lv, p.win.length, Object.keys(p.skill).length], [4, 4, 0, 0]);

// Lompat level.
p = E.pemain('g', 'G', 6, 0); p.st = 1; p.win = [1];
assert.equal(E.cabaran(p, 3).naikLevel, false); assert.deepEqual([p.lv, p.st, p.win], [0, 1, [1]]);
assert(E.cabaran(p, 4).naikLevel); assert.deepEqual([p.lv, p.st, p.win], [1, 0, []]);
p.lv = E.LEVEL.length - 1; assert(E.cabaran(p, 5).tamat && p.tamat);
// Tawaran automatik: sekali sahaja, selepas 5 soalan pertama betul.
p = E.pemain('h', 'H', 6, 0); let tw = []; for (let i = 0; i < 7; i++) tw.push(E.jawab(p, E.soalan(p.lv, p.st), 1, 'd').tawar); assert.deepEqual(tw, [false, false, false, false, true, false, false]);
p = E.pemain('i', 'I', 6, 0); tw = []; for (let i = 0; i < 7; i++) tw.push(E.jawab(p, E.soalan(p.lv, p.st), i === 1 ? 0 : 1, 'd').tawar); assert(!tw.includes(true));
// Rekod lama tanpa medan baharu masih boleh digunakan.
p = E.pemain('j', 'J', 7, 0); p.n = 23; for (const k of ['k', 'b', 'awal']) delete p[k]; kumpul(p, 60, (p, q) => E.jawab(p, q, 1, 'd')); assert(p.lv > 4);
console.log(`Lulus: ${n} soalan dijana, ${disemak} jawapan dikira semula, ${langkah} soalan betul untuk tamat semua level.`);
