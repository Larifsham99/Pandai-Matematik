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
const had = { 2: 10, 3: 10, 5: 20, 8: 100, 9: 100 };
let n = 0, disemak = 0;
E.LEVEL.forEach((L, lv) => [0, 1, 2].forEach(st => {
  for (let i = 0; i < 3000; i++) {
    const q = E.soalan(lv, st), ctx = `${L.nama} ${st}: ${JSON.stringify(q)}`; n++;
    assert(!/undefined|NaN/.test(JSON.stringify(q)), ctx);
    assert(q.why && q.hint, ctx);
    if (q.opts) { assert(q.opts.includes(q.ans), ctx); assert.equal(new Set(q.opts).size, q.opts.length, ctx); assert(q.opts.length >= 3, ctx); assert(!q.opts.some(o => /^-/.test(o)), ctx); }
    else assert(/^\d{1,4}$/.test(q.ans), ctx);
    if (lv === 16) assert(/^[A-Z\d].*(bakul|kongsi|beri)/.test(q.text), ctx);
    const k = kira(q.text); if (k !== null) { disemak++; assert.equal(+q.ans, k, ctx); }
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
console.log(`Lulus: ${n} soalan dijana, ${disemak} jawapan dikira semula, ${langkah} soalan betul untuk tamat semua level.`);
