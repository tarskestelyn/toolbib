// Browsertest (Playwright, lokaal te draaien: node test/browser/stemronde.pw.cjs). Controleert de ronde, het bestand, de afdrukbladen en dat er geen netwerkverkeer is.
const { chromium } = require('playwright');
const assert = require('node:assert');
const path = require('node:path');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1100, height: 900 }, acceptDownloads: true });
  const p = await ctx.newPage();
  const verzoeken = [];
  const fouten = [];
  p.on('request', (r) => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) verzoeken.push(r.url()); });
  p.on('pageerror', (e) => fouten.push(String(e)));
  p.on('console', (m) => { if (m.type() === 'error') fouten.push(m.text()); });
  const url = 'file://' + path.resolve(__dirname, '../../zelf/stemronde/index.html');
  await p.goto(url);
  assert.ok(await p.locator('#ronde-inhoud .vraag-groot').count(), 'ronde toont vraag');
  // stemming 1: A 5, B 7, C 12 (juist = B)
  const zet = async (id, n) => { await p.fill('#' + id, String(n)); };
  await zet('tel-s1-0', 5); await zet('tel-s1-1', 7); await zet('tel-s1-2', 12);
  assert.match(await p.textContent('.totaal'), /24/);
  await p.click('text=Toon de verdeling');
  assert.match(await p.textContent('#ronde-inhoud'), /De verdeling/);
  // geen ✓ juist op het bord voor het antwoord
  assert.ok(!(await p.textContent('#ronde-inhoud')).includes('✓ juist'), 'antwoord nog verborgen');
  await p.click('details.advies summary');
  assert.match(await p.textContent('details.advies'), /29 %.*uitleggen|onder 35 %/s);
  await p.click('text=Buurgesprek klaar');
  await zet('tel-s2-0', 2); await zet('tel-s2-1', 16); await zet('tel-s2-2', 6);
  await p.click('text=Toon het antwoord');
  const tekst = await p.textContent('#ronde-inhoud');
  assert.match(tekst, /✓ juist/);
  assert.match(tekst, /Van 29 % naar 67 % juist: 38 procentpunten meer/);
  // vaakste fout (C, 12) komt eerst in de uitleg, dan A
  const kopjes = await p.locator('.uitleg-kaart h4').allTextContents();
  assert.match(kopjes[0], /^C/); assert.match(kopjes[1], /^A/); assert.match(kopjes[2], /^Juist/);
  // Vraag toevoegen en bestand heen en terug
  await p.click('#nieuwe-vraag');
  await p.fill('#v-tekst', 'Tweede vraag?');
  await p.fill('#o0-tekst', 'Eerste'); await p.fill('#o1-tekst', 'Tweede');
  await p.check('#o1-juist');
  assert.match(await p.textContent('#vraag-melding'), /Klaar voor de ronde/);
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#bewaar')]);
  const f = '/tmp/vragen.json'; await dl.saveAs(f);
  const json = JSON.parse(require('fs').readFileSync(f, 'utf8'));
  assert.equal(json.vragen.length, 2);
  await p.reload();
  await p.setInputFiles('#open-bestand', f);
  await p.waitForSelector('text=2 vragen geopend');
  assert.equal(await p.locator('#vraagkeuze button').count(), 2);
  await p.setInputFiles('#open-bestand', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('rommel') });
  await p.waitForSelector('text=geen bestand van de Stemronde');
  // Print: kaartjes
  await p.emulateMedia({ media: 'print' });
  await p.evaluate(() => { document.body.dataset.print = 'kaartjes'; });
  const zichtbaar = await p.evaluate(() => [...document.body.children].filter((e) => getComputedStyle(e).display !== 'none').map((e) => e.id || e.tagName));
  assert.deepEqual(zichtbaar, ['print-kaartjes-blad']);
  const r = await p.evaluate(() => [...document.querySelectorAll('#print-kaartjes-blad .kaartje')].map((k) => { const b = k.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; }));
  assert.equal(r.length, 6);
  await p.pdf({ path: '/tmp/kaartjes.pdf', preferCSSPageSize: true });
  await p.screenshot({ path: '/tmp/kaartjes.png' });
  await p.evaluate(() => { document.body.dataset.print = 'sjabloon'; });
  await p.pdf({ path: '/tmp/sjabloon.pdf', preferCSSPageSize: true });
  await p.emulateMedia({ media: 'screen' });
  await p.evaluate(() => { delete document.body.dataset.print; });
  // Toetsenbord: tab bereikt knoppen
  await p.keyboard.press('Tab');
  // Axe-achtige check zonder bibliotheek: elk invoerveld heeft een label
  const zonder = await p.evaluate(() => [...document.querySelectorAll('input,textarea,select')].filter((e) => !e.labels || !e.labels.length).map((e) => e.id));
  assert.deepEqual(zonder, [], 'velden zonder label');
  await p.screenshot({ path: '/tmp/scherm.png', fullPage: true });
  await p.setViewportSize({ width: 375, height: 800 });
  const breed = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(breed <= 1, 'horizontale scroll op 375px: ' + breed);
  assert.deepEqual(verzoeken, [], 'netwerkverzoeken: ' + verzoeken);
  assert.deepEqual(fouten, [], 'consolefouten: ' + fouten);
  console.log('playwright OK, bladen:', r.length);
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
