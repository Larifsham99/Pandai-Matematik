// Enjin Pandai Matematik: sukatan, penjana soalan dan peraturan naik level.
// Tiada DOM di sini supaya boleh diuji dengan Node: node test/enjin.test.js
(function (root) {
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[ri(0, a.length - 1)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const BENDA = [['rambutan', 'biji'], ['ikan', 'ekor'], ['belon', 'biji'], ['guli', 'biji']];

  // Pilihan jawapan nombor: jawapan betul dan tiga nombor yang hampir.
  function near(ans, step = 1, min = 0) {
    const s = new Set([ans]);
    for (const d of shuffle([1, -1, 2, -2, 3, -3])) if (s.size < 4 && ans + d * step >= min) s.add(ans + d * step);
    for (let i = 4; s.size < 4; i++) s.add(ans + i * step);
    return shuffle([...s]);
  }
  // text: arahan pendek di skrin; baca: ayat penuh; gambar: pilihan jawapan dilukis ('shape' atau 'pejal').
  const Q = (text, ans, o = {}) => ({ text: o.text || text, ans: String(ans), opts: o.opts ? o.opts.map(String) : null, unit: o.unit || '', vis: o.vis || null, hint: o.hint || '', hvis: o.hvis || null, why: o.why || '', ...(o.baca ? { baca: o.baca } : {}), ...(o.gambar ? { gambar: o.gambar } : {}) });
  const tens = n => ({ k: 'tens', n });
  const hop = (a, d) => ({ k: 'line', a, d });

  function tambah(a, b, o = {}) {
    const s = a + b;
    let hint = `Mula di ${a}. Lompat ${b} ke depan.`;
    let hvis = s <= 20 ? hop(a, b) : null;
    if (s > 20) {
      const u = a % 10 + b % 10;
      hint = `Biru dahulu: ${a % 10} + ${b % 10} = ${u}. ${u >= 10 ? '10 biru jadi 1 merah.' : 'Kemudian merah.'}`;
      hvis = { k: 'tens2', a, b };
    }
    return Q(`${a} + ${b} = ?`, s, { hint, hvis, why: `${a} + ${b} = ${s}`, ...o });
  }
  function tolak(a, b, o = {}) {
    const s = a - b;
    let hint = `Mula di ${a}. Lompat ${b} ke belakang.`;
    let hvis = a <= 20 ? hop(a, -b) : null;
    if (a > 20) {
      hint = a % 10 >= b % 10 ? `Biru dahulu: ${a % 10} − ${b % 10} = ${a % 10 - b % 10}. Kemudian merah.`
        : `Biru tidak cukup. Tukar 1 merah: ${a % 10 + 10} − ${b % 10} = ${a % 10 + 10 - b % 10}.`;
      hvis = tens(a);
    }
    return Q(`${a} − ${b} = ?`, s, { hint, hvis, why: `${a} − ${b} = ${s}`, ...o });
  }
  function darab(a, b, o = {}) {
    const lompat = Array.from({ length: a }, (_, i) => (i + 1) * b).join(', ');
    return Q(`${a} × ${b} = ?`, a * b, { hint: `Kira semua titik: ${b}, ${b * 2}...`, hvis: { k: 'groups', a, b }, why: `${lompat}. Jadi ${a} × ${b} = ${a * b}`, ...o });
  }
  function bahagi(b, c, o = {}) {
    const a = b * c;
    return Q(`${a} ÷ ${b} = ?`, c, { hint: `Kongsi ${a} sama banyak. Kira satu kumpulan.`, hvis: { k: 'groups', a: b, b: c }, why: `${b} × ${c} = ${a}, jadi ${a} ÷ ${b} = ${c}`, ...o });
  }
  const jam = (h, m) => `${h}:${String(m).padStart(2, '0')}`;

  const BENTUK = { 'bulatan': 0, 'segi tiga': 3, 'segi empat sama': 4, 'segi empat tepat': 4, 'pentagon': 5, 'heksagon': 6 };
  const CIRI = { 'bulatan': 'Bulatan bulat dan tiada sisi lurus.', 'segi tiga': 'Segi tiga ada 3 sisi.', 'segi empat sama': 'Segi empat sama ada 4 sisi yang sama panjang.', 'segi empat tepat': 'Segi empat tepat ada 2 sisi panjang dan 2 sisi pendek.', 'pentagon': 'Pentagon ada 5 sisi.', 'heksagon': 'Heksagon ada 6 sisi.' };
  const PEJAL = [['bola', 'sfera'], ['guli', 'sfera'], ['dadu', 'kubus'], ['kotak', 'kuboid'], ['buku', 'kuboid'], ['tin', 'silinder'], ['topi', 'kon'], ['aiskrim', 'kon']];
  const CP = { sfera: 'Sfera bulat dan boleh bergolek ke semua arah.', kubus: 'Kubus ada 6 muka segi empat sama.', kuboid: 'Kuboid macam kotak yang panjang.', silinder: 'Silinder ada dua muka bulat, atas dan bawah.', kon: 'Kon ada satu muka bulat dan satu hujung tajam.' };
  const NAMA = ['Aina', 'Hafiz', 'Mei Ling', 'Kavin', 'Siti', 'Danial', 'Priya', 'Adam'];

  const pecahan = (n, d) => ({ k: 'frac', n, d });
  const digitQ = n => {
    const ds = String(n).split('').map(Number), i = ri(0, ds.length - 1), p = 10 ** (ds.length - 1 - i);
    const opts = new Set([ds[i] * p]);
    for (const x of [1, 10, 100, 1000]) if (opts.size < 4) opts.add(ds[i] * x);
    return Q('Berapa nilainya?', ds[i] * p, { baca: `Berapa nilai ${ds[i]} dalam ${n}?`, vis: { k: 'digit', n, i }, opts: shuffle([...opts]), hint: `Cari ${ds[i]} dalam gambar.`, why: `Digit ${ds[i]} di rumah ${{ 1: 'sa', 10: 'puluh', 100: 'ratus' }[p]}, jadi nilainya ${ds[i] * p}` });
  };
  const beza = (n, a, b) => { const s = new Set(); while (s.size < n) s.add(ri(a, b)); return [...s]; };
  function paling(n, a, b) {
    const s = beza(n, a, b), big = Math.random() < .5, ans = big ? Math.max(...s) : Math.min(...s);
    return Q(`Paling ${big ? 'besar' : 'kecil'}?`, ans, { baca: `Nombor mana paling ${big ? 'besar' : 'kecil'}?`, vis: { k: 'saiz', besar: big }, opts: s, hint: `Cari tiang paling ${big ? 'tinggi' : 'rendah'}.`, hvis: { k: 'tiang', s }, why: `${ans} paling ${big ? 'besar' : 'kecil'}` });
  }
  function pola(a, step, pad) {
    const s = [0, 1, 2, 3, 4].map(i => a + i * step), i = ri(1, 4), ans = s[i];
    const siri = s.map((x, j) => j === i ? null : x);
    return Q('Isi yang kosong', ans, { baca: `Apakah nombor yang hilang? ${siri.map(x => x === null ? '?' : x).join(', ')}`, vis: { k: 'siri', s: siri }, opts: pad ? null : near(ans, step), hint: `Tambah ${step} setiap kali.`, hvis: { k: 'siri', s: siri, d: step }, why: s.join(', ') });
  }

  const ZON = [
    { nama: 'Padang', umur: 'Sekitar 6 tahun' }, { nama: 'Awan', umur: 'Sekitar 7 tahun' },
    { nama: 'Langit tinggi', umur: '7 hingga 8 tahun' }, { nama: 'Bintang', umur: 'Sekitar 8 tahun' }];

  const LEVEL = [
    { zon: 0, nama: 'Kira hingga 10', ajar: [['Sentuh dan kira: 1, 2, 3, 4, 5.', { k: 'objs', n: 5, s: 'rambutan' }], ['Selepas 5 ialah 6.', hop(5, 1)]],
      gen(st) {
        if (st < 2) { const [s, j] = pick(BENDA), n = st ? ri(5, 10) : ri(1, 5); return Q('Berapa?', n, { baca: `Berapa ${j} ${s}?`, opts: near(n, 1, 1), vis: { k: 'objs', n, s }, hint: 'Sentuh dan kira satu-satu.', why: `Ada ${n} ${j} ${s}` }); }
        const after = Math.random() < .5, n = after ? ri(1, 9) : ri(2, 10), a = after ? n + 1 : n - 1;
        return Q('Isi yang kosong', a, { baca: `Nombor apa ${after ? 'selepas' : 'sebelum'} ${n}?`, vis: { k: 'siri', s: after ? n > 1 ? [n - 1, n, null] : [n, null, n + 2] : n < 10 ? [null, n, n + 1] : [n - 2, null, n] }, opts: near(a, 1, 0), hint: `Lompat satu ${after ? 'ke depan' : 'ke belakang'}.`, hvis: hop(n, after ? 1 : -1), why: `${after ? 'Selepas' : 'Sebelum'} ${n} ialah ${a}` });
      } },
    { zon: 0, nama: 'Besar, kecil dan susunan', ajar: [['8 lebih banyak. 8 lebih besar.', { k: 'banding', a: 8, b: 3 }], ['Kecil → besar: 11, 12, 13, 14, 15.', hop(11, 4)]],
      gen: st => st === 0 ? paling(3, 1, 10) : st === 1 ? paling(4, 5, 20) : pola(ri(1, 16), 1) },
    { zon: 0, nama: 'Tambah hingga 10', ajar: [['3 dan 2 jadi 5.', { k: 'add', a: 3, b: 2, s: 'guli' }], ['3 + 2 = 5. Lompat 2 ke depan.', hop(3, 2)]],
      gen(st) { const s = st ? ri(5, 10) : ri(2, 5), a = ri(1, s - 1); return tambah(a, s - a, st < 2 ? { opts: near(s, 1, 1), vis: { k: 'add', a, b: s - a, s: pick(BENDA)[0] } } : {}); } },
    { zon: 0, nama: 'Tolak hingga 10', ajar: [['Ada 5. Ambil 2. Tinggal 3.', { k: 'objs', n: 5, x: 2, s: 'ikan' }], ['5 − 2 = 3. Lompat 2 ke belakang.', hop(5, -2)]],
      gen(st) { const a = st ? ri(5, 10) : ri(2, 5), b = ri(1, a - 1); return tolak(a, b, st < 2 ? { opts: near(a - b), vis: { k: 'objs', n: a, x: b, s: pick(BENDA)[0] } } : {}); } },

    { zon: 1, nama: 'Puluh dan sa', ajar: [['1 batang merah ialah 10.', tens(10)], ['3 merah ialah 30. 4 biru ialah 4. Semua 34.', tens(34)]],
      gen(st) { if (st === 2) { let n; do n = ri(21, 99); while (n % 10 === 0 || n % 11 === 0); return digitQ(n); } const n = st ? ri(21, 99) : ri(11, 29); return Q('Berapa?', n, { baca: 'Nombor apakah ini?', opts: st ? null : near(n), vis: tens(n), hint: 'Merah: 10, 20, 30... Biru: 1, 2, 3...', why: `${Math.floor(n / 10)} puluh dan ${n % 10} sa ialah ${n}` }); } },
    { zon: 1, nama: 'Tambah dan tolak hingga 20', ajar: [['8 + 5 = 13. Lompat 2 sampai 10, lompat 3 lagi.', hop(8, 5)], ['13 − 4 = 9. Lompat ke belakang.', hop(13, -4)]],
      gen(st) {
        if (st === 0) { const b = ri(1, 9), a = 10 + ri(0, 9 - b); return tambah(a, b, { opts: near(a + b) }); }
        if (st === 1) { const a = ri(5, 9), b = ri(11 - a, 9); return tambah(a, b); }
        const a = ri(11, 18), b = ri(a - 9, 9);
        if (Math.random() < .6) return tolak(a, b);
        return Q(`${b} + ? = ${a}`, a - b, { hint: `Kira lompatan dari ${b} ke ${a}.`, hvis: hop(b, a - b), why: `${b} + ${a - b} = ${a}` });
      } },
    { zon: 1, nama: 'Bentuk', ajar: [['Segi tiga: 3 sisi.', { k: 'shape', s: 'segi tiga', tanda: 'sisi' }], ['3 bucu juga.', { k: 'shape', s: 'segi tiga', tanda: 'bucu' }], ['Segi empat sama: 4 sisi sama panjang.', { k: 'shape', s: 'segi empat sama' }], ['Segi empat tepat: 2 sisi panjang, 2 sisi pendek.', { k: 'shape', s: 'segi empat tepat' }], ['Benda pun ada bentuk.', { k: 'padan' }]],
      gen(st) {
        const names = Object.keys(BENTUK);
        if (st === 0) { const s = pick(names.slice(0, 4)); return Q('Cari yang sama', s, { baca: 'Cari bentuk yang sama.', gambar: 'shape', opts: shuffle(names.slice(0, 4)), vis: { k: 'shape', s, putar: pick([-20, 20, 35]) }, hint: s === 'bulatan' ? 'Bulat, tiada sisi.' : 'Kira sisi merah.', hvis: { k: 'shape', s, tanda: 'sisi' }, why: CIRI[s] }); }
        if (st === 1) { const s = pick(names.slice(1)); const t = pick(['sisi', 'bucu']); return Q(`Berapa ${t}?`, BENTUK[s], { opts: [3, 4, 5, 6], vis: { k: 'shape', s, tanda: t }, hint: `Sentuh dan kira ${t === 'sisi' ? 'garisan' : 'titik'} merah.`, why: CIRI[s] }); }
        const [b, s] = pick(PEJAL), lain = shuffle(Object.keys(CP).filter(x => x !== s)).slice(0, 3);
        return Q('Cari yang sama', s, { baca: `Bentuk ${b} sama dengan yang mana?`, gambar: 'pejal', vis: { k: 'barang', s: b }, opts: shuffle([s, ...lain]), hint: 'Bulat? Berpetak? Tajam?', why: CP[s] });
      } },
    { zon: 1, nama: 'Duit ringgit dan sen', ajar: [['Kira: 50, 60, 70 sen.', { k: 'duit', d: [50, 10, 10], sen: 1 }], ['RM10 dan RM5 jadi RM15.', { k: 'duit', d: [10, 5] }], ['Bayar RM10. Harga RM7. Baki RM3.', { k: 'baki', h: 7, by: 10, j: 3 }]],
      gen(st) {
        if (st < 2) {
          const sen = st === 0, src = sen ? [50, 20, 20, 10, 10, 5] : [20, 10, 10, 5, 5, 1, 1];
          const d = shuffle(src).slice(0, sen ? ri(2, 3) : ri(3, 4)).sort((x, y) => y - x), t = d.reduce((x, y) => x + y, 0);
          return Q('Berapa semua?', sen ? `${t} sen` : `RM${t}`, { opts: near(t, sen ? 5 : 1, 1).map(x => sen ? `${x} sen` : `RM${x}`), vis: { k: 'duit', d, sen: +sen }, hint: 'Mula dari kiri. Tambah satu-satu.', why: `${d.join(' + ')} = ${t}` });
        }
        const by = pick([10, 20]), h = ri(2, by - 1);
        return Q('Berapa baki?', by - h, { baca: `Harga mainan RM${h}. Kamu bayar RM${by}. Berapa bakinya?`, unit: 'RM', vis: { k: 'baki', h, by }, hint: `Kira dari ${h} ke ${by}.`, hvis: hop(h, by - h), why: `${by} − ${h} = ${by - h}` });
      } },

    { zon: 2, nama: 'Tambah hingga 100', ajar: [['23 + 14 = 37. Biru dengan biru, merah dengan merah.', { k: 'tens2', a: 23, b: 14 }], ['27 + 15 = 42. 10 biru jadi 1 merah.', { k: 'tens2', a: 27, b: 15 }]],
      gen(st) {
        const p = ri(1, 7), u = ri(1, 8);
        if (st === 0) { const b = ri(1, 9 - u); return tambah(p * 10 + u, b, { opts: near(p * 10 + u + b) }); }
        if (st === 1) return tambah(p * 10 + u, ri(1, 9 - p) * 10 + ri(0, 9 - u));
        const x = ri(2, 9); return tambah(p * 10 + x, ri(1, 8 - p) * 10 + ri(10 - x, 9));
      } },
    { zon: 2, nama: 'Tolak hingga 100', ajar: [['48 − 15 = 33. Ambil 5 biru dan 1 merah.', tens(48)], ['42 − 7 = 35. Biru tidak cukup? Tukar 1 merah jadi 10 biru.', tens(42)]],
      gen(st) {
        const p = ri(2, 9), u = ri(1, 9);
        if (st === 0) { const b = ri(1, u); return tolak(p * 10 + u, b, { opts: near(p * 10 + u - b) }); }
        if (st === 1) return tolak(p * 10 + u, ri(1, p - 1) * 10 + ri(0, u));
        const x = ri(0, 8); return tolak(p * 10 + x, ri(0, p - 1) * 10 + ri(x + 1, 9));
      } },
    { zon: 2, nama: 'Baca jam', ajar: [['Merah di 3. Biru di 12. Pukul 3:00.', { k: 'jam', h: 3, m: 0 }], ['Biru di 6 ialah 30. Pukul 3:30.', { k: 'jam', h: 3, m: 30 }], ['Biru di 3 ialah 15. Pukul 7:15.', { k: 'jam', h: 7, m: 15 }], ['Biru di 9 ialah 45. Pukul 7:45.', { k: 'jam', h: 7, m: 45 }]],
      gen(st) {
        const h = ri(1, 12), m = st === 0 ? 0 : st === 1 ? pick([0, 30]) : pick([15, 45, 30]), nx = h % 12 + 1, pv = (h + 10) % 12 + 1;
        const o = st === 0 ? [jam(h, 0), jam(nx, 0), jam(pv, 0), jam((h + 5) % 12 + 1, 0)] : [jam(h, m), jam(nx, m), jam(h, m === 0 ? 30 : m === 30 ? 0 : 60 - m), jam(pv, m)];
        return Q('Pukul berapa?', jam(h, m), { opts: shuffle(o), vis: { k: 'jam', h, m }, hint: m ? 'Merah: jam. Biru: minit. 3 ialah 15, 6 ialah 30, 9 ialah 45.' : 'Tengok jarum merah.', why: `Jarum pendek ${m ? 'selepas' : 'di'} ${h}, jarum panjang di ${m / 5 || 12}: pukul ${jam(h, m)}` });
      } },
    { zon: 2, nama: 'Darab 2, 5 dan 10', ajar: [['3 kumpulan, setiap satu 2. 3 × 2 = 6.', { k: 'groups', a: 3, b: 2 }], ['Kira 5, 10, 15, 20. 4 × 5 = 20.', { k: 'groups', a: 4, b: 5 }]],
      gen(st) { const b = st === 0 ? pick([2, 5]) : pick([2, 5, 10]), a = st === 0 ? ri(2, 5) : ri(2, 9); return darab(a, b, st === 0 ? { opts: near(a * b, b, 1), vis: { k: 'groups', a, b } } : st === 1 ? { opts: near(a * b, b, 1) } : {}); } },

    { zon: 3, nama: 'Nombor hingga 1000', ajar: [['1 petak kuning ialah 100.', tens(100)], ['200, 40 dan 3 jadi 243.', tens(243)]],
      gen(st) {
        if (st === 0) { const n = ri(101, 499); return Q('Berapa?', n, { baca: 'Nombor apakah ini?', opts: shuffle([n, n + 10, n + 100, n % 100 >= 10 ? n - 10 : n + 1]), vis: tens(n), hint: 'Kuning 100. Merah 10. Biru 1.', why: `${Math.floor(n / 100)} ratus, ${Math.floor(n / 10) % 10} puluh dan ${n % 10} sa` }); }
        if (st === 1) return Math.random() < .5 ? pola(ri(10, 50) * 10, pick([10, 100])) : paling(4, 100, 999);
        if (Math.random() < .5) return pola(ri(100, 500), pick([10, 100]), true);
        const d = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]); return digitQ(d[0] * 100 + d[1] * 10 + d[2]);
      } },
    { zon: 3, nama: 'Darab 3 dan 4', ajar: [['Kira 3, 6, 9, 12, 15. 5 × 3 = 15.', { k: 'groups', a: 5, b: 3 }], ['Kira 4, 8, 12, 16, 20, 24. 6 × 4 = 24.', { k: 'groups', a: 6, b: 4 }]],
      gen(st) { const b = pick([3, 4]), a = st === 0 ? ri(2, 5) : ri(2, 9); return darab(a, b, st < 2 ? { opts: near(a * b, b, 1), vis: st ? null : { k: 'groups', a, b } } : {}); } },
    { zon: 3, nama: 'Bahagi', ajar: [['6 dikongsi 3 kumpulan. Setiap satu dapat 2.', { k: 'groups', a: 3, b: 2 }], ['20 ÷ 4 = 5, sebab 4 × 5 = 20.', { k: 'groups', a: 4, b: 5 }]],
      gen(st) { const b = st === 0 ? 2 : st === 1 ? pick([2, 5, 10]) : pick([3, 4]), c = st === 0 ? ri(2, 6) : ri(2, 9); return bahagi(b, c, st < 2 ? { opts: near(c, 1, 1), vis: st ? null : { k: 'objs', n: b * c, s: 'guli' } } : {}); } },
    { zon: 3, nama: 'Pecahan', ajar: [['1 daripada 2 bahagian: 1/2.', pecahan(1, 2)], ['3 daripada 4 bahagian: 3/4.', pecahan(3, 4)], ['Separuh daripada 8 ialah 4.', { k: 'groups', a: 2, b: 4 }]],
      gen(st) {
        if (st < 2) { const [n, d] = st ? pick([[1, 3], [2, 3], [1, 5], [2, 5], [3, 5], [4, 5], [3, 4]]) : pick([[1, 2], [1, 4], [2, 4], [3, 4]]); const o = new Set([`${n}/${d}`]); for (const x of shuffle([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [4, 5]])) if (o.size < 4 && x[0] * d !== n * x[1]) o.add(x.join('/')); return Q('Berapa yang merah?', `${n}/${d}`, { opts: shuffle([...o]), vis: pecahan(n, d), hint: 'Atas: kira merah. Bawah: kira semua.', why: `${n} daripada ${d} bahagian berwarna: ${n}/${d}` }); }
        const d = pick([2, 4]), c = d === 2 ? ri(2, 10) : ri(1, 5), n = d * c;
        return Q(`1/${d} daripada ${n} = ?`, c, { baca: `Berapa ${d === 2 ? 'separuh (1/2)' : 'suku (1/4)'} daripada ${n}?`, vis: { k: 'sebahagian', d, n }, hint: `Kongsi kepada ${d} kumpulan. Kira satu.`, hvis: { k: 'groups', a: d, b: c }, why: `${n} ÷ ${d} = ${c}` });
      } },
    { zon: 3, nama: 'Cerita matematik', ajar: [['Dapat lagi: tambah.', { k: 'cerita', o: '+', a: 5, b: 2, s: 'belon', j: 7 }], ['Beri kawan: tolak.', { k: 'cerita', o: '−', a: 5, b: 2, s: 'belon', j: 3 }], ['Isi sama banyak: darab.', { k: 'bakul', a: 3, b: 4, s: 'guli' }], ['Kongsi sama banyak: bahagi.', { k: 'kongsi', n: 6, b: 2, s: 'ikan' }]],
      gen(st) {
        const [n1, n2] = shuffle(NAMA), [s, j] = pick(BENDA);
        if (st < 2) {
          const m = st ? 99 : 20;
          if (Math.random() < .5) { const a = ri(st ? 12 : 3, st ? 60 : 12), b = ri(st ? 11 : 2, m - a > 35 ? 35 : m - a); return tambah(a, b, cerita('Berapa semua?', `${n1} ada ${a} ${j} ${s}. ${n2} beri ${b} ${j} lagi. Berapa ${j} ${s} semua sekali?`, 'Campur dua-dua.', { k: 'cerita', o: '+', a, b, s })); }
          const a = ri(st ? 31 : 6, m), b = ri(st ? 11 : 2, st ? a - 10 : a - 1); return tolak(a, b, cerita('Tinggal berapa?', `${n1} ada ${a} ${j} ${s}. ${n1} beri ${b} ${j} kepada ${n2}. Berapa ${j} ${s} yang tinggal?`, 'Ambil keluar.', { k: 'cerita', o: '−', a, b, s }));
        }
        const b = pick([2, 3, 4, 5]), c = ri(2, 9);
        return Math.random() < .5 ? darab(b, c, cerita('Berapa semua?', `Ada ${b} bakul. Setiap bakul ada ${c} ${j} ${s}. Berapa ${j} ${s} semua sekali?`, 'Kira isi semua bakul.', { k: 'bakul', a: b, b: c, s }))
          : bahagi(b, c, cerita('Seorang dapat berapa?', `${b * c} ${j} ${s} dikongsi sama banyak kepada ${b} orang. Berapa ${j} setiap orang dapat?`, 'Beri satu-satu sampai habis.', { k: 'kongsi', n: b * c, b, s }));
      } },
  ];
  function cerita(text, baca, hint, vis) { return { text, baca, hint, vis }; }

  function soalan(lv, st) {
    const q = LEVEL[lv].gen(st);
    return { ...q, lv, st };
  }

  // ---- Permainan: soalan biasa ditukar kepada seret, susun atau bayar ----
  // main: 'seret' (eq dengan satu kotak null), 'susun' (ans: nombor dipisah koma), 'bayar' (ans: jumlah duit).
  const RM = n => `RM${n}`, SEN = n => `${n} sen`;
  function seret(q) {
    const m = q.text.match(/^(\d+) ([+−×÷]) (\d+) = \?$/); if (!m) return q;
    const a = +m[1], o = m[2], b = +m[3], c = +q.ans, eq = [a, o, b, '=', c];
    // Kotak di sebelah kiri hanya selepas tahap 1, dan untuk nombor kecil atau sifir.
    const i = q.st && (/[×÷]/.test(o) || Math.max(a, c) <= 20) ? pick([0, 2, 4]) : 4, v = eq[i], x = {};
    if (i < 4) {
      const jejak = (dari, d) => ({ k: 'line', a: dari, d, t: 1 });
      if (o === '+') { const k = i ? a : b; x.hint = `Kira lompatan dari ${k} ke ${c}.`; x.hvis = jejak(k, v); }
      else if (o === '−' && i) { x.hint = `Kira lompatan dari ${a} ke ${c}.`; x.hvis = jejak(a, -b); }
      else if (o === '−') { x.hint = `Kira balik: ${c} tambah ${b}.`; x.hvis = hop(c, b); }
      else if (o === '×') x.hint = `Kira ${i ? a : b}, ${2 * (i ? a : b)}... sampai ${c}.`;
      else x.hint = i ? `Berapa kumpulan? Setiap satu ada ${c}.` : `Kira balik: ${b} × ${c}.`;
    }
    eq[i] = null;
    return { ...q, ...x, main: 'seret', text: 'Isi yang kosong', eq, ans: String(v), opts: null,
      keping: i === 4 && q.opts ? q.opts.map(Number) : near(v, i === 4 && o === '×' || i === 0 && o === '÷' ? b : 1, /[×÷]/.test(o) ? 1 : 0), baca: eq.map(y => y === null ? 'berapa' : y).join(' ') };
  }
  function susun(q) {
    const s = q.lv > 1 ? beza(4, 100, 999) : [() => beza(3, 1, 10), () => beza(4, 1, 20), () => beza(5, 1, 20)][q.st]();
    const turun = q.st > 0 && Math.random() < .4, u = s.slice().sort((x, y) => turun ? y - x : x - y);
    let k; do k = shuffle(s); while (k.join() === u.join());
    return { ...Q(turun ? 'Besar → kecil' : 'Kecil → besar', u.join(), { baca: `Susun daripada ${turun ? 'besar kepada kecil' : 'kecil kepada besar'}`, vis: { k: 'saiz', turun, susun: 1 }, hint: `Mula dengan paling ${turun ? 'besar' : 'kecil'}.`, hvis: { k: 'tiang', s: k }, why: u.join(', ') }), main: 'susun', keping: k };
  }
  const BARANG = ['bola', 'buku', 'kereta', 'patung', 'epal', 'pensel'];
  function bayar(t, baki) { // tahap 0: RM kecil, 1: hingga RM10, 2: sen
    const sen = t === 2 && !baki, L = sen ? SEN : RM, d = sen ? [50, 20, 20, 10, 10] : baki ? [10, 5, 1, 1, 1, 1] : t ? [5, 5, 1, 1, 1, 1] : [5, 1, 1, 1, 1];
    const by = pick([10, 20]), h = baki ? ri(1, by - 1) : sen ? ri(2, 10) * 10 : t ? ri(5, 10) : ri(2, 8), n = baki ? by - h : h;
    const contoh = []; let x = n; for (const v of d) if (v <= x) { contoh.push(v); x -= v; }
    const brg = pick(BARANG);
    return { ...Q(baki ? 'Beri baki' : `Bayar ${L(n)}`, n, { baca: baki ? `Harga RM${h}. Pembeli bayar RM${by}. Beri bakinya.` : `Harga ${brg} ini ${L(n)}. Bayar tepat-tepat.`, vis: baki ? { k: 'baki', h, by } : { k: 'harga', s: brg, h: L(n) }, hint: baki ? `Kira dari ${h} ke ${by}.` : 'Mula dengan duit besar.', why: `${contoh.map(L).join(' + ')} = ${L(n)}` }), main: 'bayar', keping: d, sen: +sen, contoh };
  }
  // Tukar soalan kepada permainan jika jenisnya sesuai. Lain-lain dipulangkan seperti asal.
  function permainan(q) {
    const g = q.lv === 1 || q.lv === 12 ? susun(q) : q.lv === 7 ? bayar([0, 2, 1][q.st], q.st === 2) : seret(q);
    return { ...g, lv: q.lv, st: q.st };
  }

  // ---- Bonus: topik awal diselit; ditangguhkan jika anak belum sedia ----
  const BONUS = { duit: { dari: 3, hingga: 7, nama: 'Kedai duit' }, darab: { dari: 4, hingga: 11, nama: 'Darab' }, bahagi: { dari: 4, hingga: 14, nama: 'Bahagi' } };
  function bonus(k, t) {
    let q;
    if (k === 'duit') q = bayar(t);
    else if (k === 'darab') {
      const a = ri(2, t ? 5 : 3), b = t === 0 ? ri(2, 3) : t === 1 ? pick([2, 3, 5]) : pick([2, 5, 10]);
      q = darab(a, b, { opts: near(a * b, 1, 1), vis: t < 2 ? { k: 'groups', a, b } : null, ...(t === 0 ? { text: 'Berapa semua?', vis: { k: 'bakul', a, b, s: 'guli' }, baca: `Ada ${a} bakul. Setiap bakul ada ${b} guli. Berapa guli semua sekali?`, hint: `Kira semua: ${Array(a).fill(b).join(' + ')}.` } : {}) });
    } else {
      const b = t ? ri(2, 3) : 2, c = ri(2, t ? 5 : 4);
      q = bahagi(b, c, { opts: near(c, 1, 1), vis: t < 2 ? { k: 'kongsi', n: b * c, b, s: 'guli' } : null, ...(t < 2 ? { text: 'Seorang dapat berapa?', baca: `${b * c} guli dikongsi sama banyak kepada ${b} orang. Berapa guli setiap orang dapat?` } : {}) });
    }
    return { ...q, bonus: k, lv: BONUS[k].hingga, st: t };
  }
  const ke = p => p.k == null ? p.n : p.k; // soalan yang sudah ditunjuk, termasuk yang dilangkau
  const rekodB = (p, k) => p.b && p.b[k] || { t: 0, r: 0, w: 0, tunda: 0, akhir: -1 };
  const statusBonus = (p, k) => { const b = rekodB(p, k); return ke(p) < b.tunda ? 'tangguh' : b.akhir < 0 ? 'belum' : b.t ? 'sedia' : 'cuba'; };
  function pilihBonus(p) {
    const s = ke(p) % 10, ada = k => p.lv >= BONUS[k].dari && p.lv < BONUS[k].hingga && ke(p) >= rekodB(p, k).tunda;
    if (s === 3) return ada('duit') ? 'duit' : null;
    if (s !== 7 && s !== 1) return null;
    return ['darab', 'bahagi'].filter(k => ada(k) && (s === 7 || rekodB(p, k).t > 0)).sort((a, b) => rekodB(p, a).akhir - rekodB(p, b).akhir)[0] || null;
  }
  // hasil: 1 betul kali pertama, 2 betul kali kedua, 0 salah atau langkau.
  function catatBonus(p, k, hasil) {
    const b = { ...rekodB(p, k), akhir: ke(p) };
    if (hasil === 1) { b.w = 0; if (++b.r >= 2) { b.r = 0; b.t = Math.min(2, b.t + 1); } }
    else { b.r = 0; b.w = hasil ? 0 : b.w + 1; if (b.w >= 2) { b.w = 0; b.t = Math.max(0, b.t - 1); b.tunda = ke(p) + 41; } }
    p.b = { ...p.b, [k]: b };
  }

  // ---- Kemajuan ----
  const MULA = { 6: 0, 7: 4, 8: 8 };
  const pemain = (id, name, umur, warna) => ({ id, name, warna, lv: MULA[umur] || 0, st: 0, win: [], skill: {}, pts: 0, days: {}, run: 0, best: 0, n: 0, tamat: false, t: Date.now() });

  // Pilih soalan seterusnya. Kadang-kadang bonus atau permainan. Setiap soalan ke-6 ialah ulang kaji level lama yang paling lemah.
  function seterusnya(p, latih, lama = []) {
    let lv = p.lv, st = p.st, ulang = false;
    const bn = latih == null && !p.tamat && pilihBonus(p);
    if (bn) { let q, i = 0; do q = bonus(bn, rekodB(p, bn).t); while (lama.includes(kunci(q)) && ++i < 30); return { ...q, ulang: true }; }
    if (latih != null) { lv = latih; st = ri(0, 2); ulang = true; }
    else if (p.tamat) { lv = ri(0, LEVEL.length - 1); st = ri(1, 2); ulang = true; }
    else if (ke(p) % 6 === 5) {
      const c = Object.keys(p.skill).map(Number).filter(x => x < p.lv).map(x => ({ x, a: tepat(p, x) + Math.random() * .3 })).sort((a, b) => a.a - b.a);
      if (c.length) { lv = c[0].x; st = 1; ulang = true; }
    }
    return { ...baharu(lv, st, lama), ulang };
  }
  function baharu(lv, st, lama = []) {
    let q, i = 0; do { q = soalan(lv, st); if (Math.random() < .45) q = permainan(q); } while (lama.includes(kunci(q)) && ++i < 30);
    return q;
  }
  const kunci = q => q.text + JSON.stringify([q.vis, q.eq, q.main === 'susun' && q.ans, q.vis && q.vis.k === 'saiz' && q.hvis]);
  const tepat = (p, lv) => { const s = p.skill[lv]; return s ? s.r / (s.r + s.w) : 0; };

  // Rekod jawapan. cuba: 1 = betul kali pertama, 2 = betul kali kedua, 0 = salah.
  // Naik: 3 betul berturut (tahap 1 dan 2), atau 4 daripada 5 terakhir. Tahap 3 perlu 5 jawapan.
  // Turun atau ulang pelajaran: 3 salah daripada 5 terakhir.
  function jawab(p, q, cuba, hari) {
    const ok = cuba === 1, r = { mata: 0, naikTahap: false, naikLevel: false, turun: false, ajar: false, tamat: false, tawar: false };
    if (q.bonus) catatBonus(p, q.bonus, cuba);
    else { const s = p.skill[q.lv] || (p.skill[q.lv] = { r: 0, w: 0 }); ok ? s.r++ : s.w++; }
    p.k = ke(p) + 1; p.n++;
    p.run = ok ? p.run + 1 : q.bonus ? p.run : 0; p.best = Math.max(p.best, p.run);
    r.mata = cuba === 1 ? 10 + (p.run % 5 === 0 ? 10 : 0) : cuba === 2 ? 5 : 0;
    p.pts += r.mata; p.days[hari] = (p.days[hari] || 0) + r.mata;
    if (!q.ulang && !q.bonus) {
      const w0 = p.awal && p.awal.lv === p.lv ? p.awal : { lv: p.lv, n: 0, r: 0 };
      p.awal = { lv: p.lv, n: w0.n + 1, r: w0.r + ok };
      p.win = [...p.win, ok ? 1 : 0].slice(-5);
      const w = p.win, sum = w.reduce((a, b) => a + b, 0);
      if (p.st < 2 && w.length >= 3 && w.slice(-3).every(Boolean) || w.length === 5 && sum >= 4) {
        p.win = [];
        if (p.st < 2) { p.st++; r.naikTahap = true; }
        else if (p.lv < LEVEL.length - 1) { p.lv++; p.st = 0; r.naikLevel = true; }
        else { p.tamat = true; r.tamat = true; }
      } else if (w.length - sum >= 3) {
        p.win = [];
        if (p.st > 0) { p.st--; r.turun = true; } else r.ajar = true;
      }
    }
    // Lima soalan pertama level ini semuanya betul: tawarkan lompat level.
    r.tawar = !q.ulang && !q.bonus && !r.naikLevel && !r.tamat && p.awal.n === 5 && p.awal.r === 5;
    p.t = Date.now();
    return r;
  }
  // Langkau: tiada mata ditolak dan tidak dikira salah. Hanya bonus mengambil kira tanda kurang minat.
  function langkau(p, q) { if (q.bonus) catatBonus(p, q.bonus, 0); p.k = ke(p) + 1; p.t = Date.now(); }
  // Cabaran lompat level: 4 daripada 5 soalan paling susah. Gagal tidak mengubah apa-apa.
  const CABAR = { jumlah: 5, lulus: 4 };
  function cabaran(p, betul) {
    const r = { naikLevel: false, tamat: false };
    if (betul >= CABAR.lulus) {
      p.win = [];
      if (p.lv < LEVEL.length - 1) { p.lv++; p.st = 0; r.naikLevel = true; } else { p.st = 2; p.tamat = r.tamat = true; }
      p.t = Date.now();
    }
    return r;
  }
  // Gabung dua senarai pemain (peranti ini dan simpanan akaun): yang terbaru menang.
  function gabung(a, b) { const m = {}; for (const p of [...a, ...b]) if (p && p.id && (!m[p.id] || p.t > m[p.id].t)) m[p.id] = p; return Object.values(m); }

  const api = { LEVEL, ZON, soalan, pemain, seterusnya, jawab, gabung, tepat, kunci, PEJAL, permainan, bonus, BONUS, statusBonus, baharu, langkau, cabaran, CABAR };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Enjin = api;
})(typeof self !== 'undefined' ? self : this);
