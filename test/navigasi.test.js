// Ujian butang back dan Kembali dalam pelayar sebenar. Perlu Playwright: node test/navigasi.test.js
const { chromium } = require('playwright'), assert = require('assert'), http = require('http'), fs = require('fs'), path = require('path');
const akar = path.join(__dirname, '..'), JENIS = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const pelayan = http.createServer((q, r) => { const f = path.join(akar, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': JENIS[path.extname(f)] || 'text/plain' }); r.end(d); }); });
(async () => {
  await new Promise(r => pelayan.listen(0, r));
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 780 }, serviceWorkers: 'block' }), p = await c.newPage(), ralat = [];
  await c.route(/fonts\./, r => r.abort()); p.on('pageerror', e => ralat.push(e.message));
  const gambar = process.env.GAMBAR, foto = async n => gambar && p.screenshot({ path: path.join(gambar, n + '.png') });
  const tekan = n => p.getByRole('button', { name: n, exact: true }).first().click();
  const ada = n => p.getByRole('heading', { name: n, exact: true }).waitFor({ timeout: 3000 });
  const undur = () => p.evaluate(() => history.back()), utama = () => p.locator('.scene').waitFor({ timeout: 3000 });
  const jawab = async () => { // jawab apa-apa sahaja sehingga Seterusnya muncul
    for (let i = 0; i < 20 && !await p.locator('#next').count(); i++) {
      const semak = p.locator('#ans .big:enabled');
      if (await p.locator('.opts').count()) await p.locator('.opts button:enabled').first().click();
      else if (await semak.count()) await semak.click();
      else if (await p.locator('[data-rak]').count()) await p.locator('[data-rak] .keping:enabled').first().click();
      else { await p.keyboard.press('1'); await p.keyboard.press('Enter'); }
    }
  };
  await p.goto('about:blank'); await p.goto(`http://localhost:${pelayan.address().port}/`);
  assert.equal(await p.getByRole('button', { name: 'Kembali' }).count(), 0); // pemain pertama: tiada tempat untuk kembali
  await p.fill('#nm', 'Ali'); await tekan('Mula'); await utama();

  // Tab: back pulang ke Main walaupun selepas beberapa tab.
  await tekan('Pelajaran'); await ada('Pelajaran'); await tekan('Papan skor'); await ada('Papan skor'); await undur(); await utama();
  // Tambah pemain dari Papan skor: Kembali pulang ke Papan skor.
  await tekan('Papan skor'); await tekan('Tambah pemain'); await ada('Pemain baharu'); await foto('baru'); await tekan('Kembali'); await ada('Papan skor');
  // Tukar pemain ada jalan pulang.
  await p.locator('.who').click(); await ada('Siapa main?'); await foto('tukar'); await tekan('Kembali'); await ada('Papan skor');
  // Tekan Kembali dua kali dengan pantas hanya undur satu skrin.
  await tekan('Tambah pemain'); await p.evaluate(() => { const k = document.querySelector('[data-a=kembali]'); k.click(); k.click(); }); await ada('Papan skor'); await p.waitForTimeout(300); await ada('Papan skor');

  // Pelajaran: kedudukan skrol dipulihkan.
  await tekan('Ibu bapa'); await p.selectOption('#setlv', '16'); await tekan('Pelajaran');
  await p.locator('.lv').nth(14).scrollIntoViewIfNeeded(); const y = await p.evaluate(() => scrollY); assert(y > 100);
  await p.locator('.lv').nth(14).click(); await tekan('Latih'); await p.locator('.prog').waitFor(); await tekan('Henti'); await ada('Pelajaran'); // belum jawab: tidak ditanya
  assert(Math.abs(await p.evaluate(() => scrollY) - y) < 5);
  await p.locator('.lv').nth(14).click(); await foto('ajar'); await undur(); await ada('Pelajaran');
  await undur(); await utama();

  // Pusingan: pelajaran pertama, kemudian soalan.
  await tekan('Main'); await tekan('Kembali'); await utama();
  await tekan('Main'); await tekan('Sambung'); await jawab(); await tekan('Seterusnya');
  const soalan = await p.locator('.q .t').textContent();
  await undur(); await ada('Berhenti sekarang?'); await foto('henti'); await tekan('Sambung main');
  assert.equal(await p.locator('.q .t').textContent(), soalan);
  await tekan('Henti'); await p.keyboard.press('Escape'); await p.waitForTimeout(100); assert.equal(await p.locator('.q .t').textContent(), soalan);
  await foto('soal'); await undur(); await tekan('Berhenti'); await utama();
  await tekan('Main'); await jawab(); await tekan('Henti'); await tekan('Berhenti'); await utama();

  // Cabaran lompat level: juga ditanya sebelum henti.
  await tekan('Ibu bapa'); await p.selectOption('#setlv', '5'); await tekan('Main');
  await tekan('Saya dah pandai'); await jawab(); await undur(); await ada('Berhenti sekarang?'); await p.getByText('1 daripada 5 soalan').waitFor(); await tekan('Sambung main');
  await tekan('Seterusnya'); await tekan('Henti'); await tekan('Berhenti'); await utama();

  // Habiskan satu pusingan; Papan skor dari keputusan, kemudian back ke Main.
  await tekan('Main');
  for (let i = 0; i < 60 && !await p.getByRole('button', { name: 'Main lagi' }).count(); i++) {
    if (await p.locator('.q').count()) { await jawab(); await tekan('Seterusnya'); } else await p.locator('#app .big').click();
  }
  await tekan('Main lagi'); await p.locator('.prog').waitFor(); await tekan('Henti'); await utama();
  // Maju ke pusingan yang sudah tamat tidak menunjukkan skrin rosak.
  await p.evaluate(() => history.forward()); await p.waitForTimeout(400); await utama();

  // Muat semula pada skrin dalam: mula di Main dan back seterusnya keluar.
  await tekan('Papan skor'); await tekan('Tambah pemain'); await p.reload(); await utama(); await p.waitForTimeout(300);
  assert.equal(await p.evaluate(() => history.state.d), 0);
  // Padam perlu disahkan.
  await tekan('Ibu bapa'); await tekan('Padam Ali'); await foto('padam'); await tekan('Jangan padam'); await ada('Laporan Ali');
  await tekan('Padam Ali'); await tekan('Ya, padam'); await ada('Pandai Matematik');
  await undur().catch(() => {}); await p.waitForURL('about:blank'); // di Main, back keluar dari app
  // Sejarah pelayar disekat (bingkai terhad): butang Kembali tetap berfungsi.
  await p.addInitScript(() => { history.pushState = history.replaceState = () => { throw new Error('sekat'); }; });
  await p.goto(`http://localhost:${pelayan.address().port}/`); await p.fill('#nm', 'Siti'); await tekan('Mula'); await utama();
  await tekan('Papan skor'); await tekan('Tambah pemain'); await tekan('Kembali'); await ada('Papan skor');
  await tekan('Tambah pemain'); await p.fill('#nm', 'Abu'); await tekan('Mula'); await utama();
  assert.deepEqual(ralat, []); console.log('Lulus: navigasi.');
  await b.close(); pelayan.close();
})().catch(e => { console.error(e); process.exit(1); });
