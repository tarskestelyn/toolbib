const assert = require('assert');
const zlib = require('zlib');
const V = require('../zelf/vraaganalyse/logica.js');

// CSV: scheidingsteken, aanhalingstekens, regeleinden in een veld, BOM.
let t = V.leesCsv('﻿Naam;Vraag 1;"Vraag; 2"\r\nA;"x ""y""";B\r\nC;"lijn\nnog";D\r\n');
assert.deepStrictEqual(t.koppen, ['Naam', 'Vraag 1', 'Vraag; 2']);
assert.deepStrictEqual(t.rijen, [['A', 'x "y"', 'B'], ['C', 'lijn\nnog', 'D']]);
assert.strictEqual(V.raadScheiding('a,b,c\n1;2'), ',');
assert.strictEqual(V.raadScheiding('a\tb\tc'), '\t');

// Identiteit herkennen, maar een lange vraag met "naam" erin blijft.
for (const k of ['Naam', 'E-mailadres', 'Email', 'ID', 'Tijdstempel', 'Begintijd', 'Tijd van voltooien', 'Klas', 'Klasnummer', 'Start time', 'Volgnummer', '']) {
  assert.ok(V.isIdentiteit(k), `"${k}" hoort weg`);
}
assert.ok(!V.isIdentiteit('[Begrippen] Welke naam gaf men aan de arbeidersklasse in de 19de eeuw?'));
assert.ok(!V.isIdentiteit('Vraag 3'));

assert.deepStrictEqual(V.leesScore('7 / 10'), { behaald: 7, max: 10 });
assert.deepStrictEqual(V.leesScore('7,50 / 10'), { behaald: 7.5, max: 10 });
assert.strictEqual(V.leesScore('7'), null);
assert.strictEqual(V.raadDeel('[Kaart] Kaart 1: welke letter?'), 'Kaart');
assert.strictEqual(V.raadDeel('Hoeveel is 3 + 4?'), '');

// Anonimiseren van de demo: naam, mail, tijd, klas, score en de open vraag gaan weg.
const csv = V.demoCsv('A', 24, 5);
const ruw = V.leesCsv(csv);
const set = V.anonimiseer(ruw, { rnd: () => 0 });
assert.deepStrictEqual(set.weg.identiteit, ['Tijdstempel', 'E-mailadres', 'Naam', 'Klas']);
assert.strictEqual(set.weg.open.length, 1);
assert.deepStrictEqual(set.weg.score, ['Score']);
assert.strictEqual(set.vragen.length, 12);
assert.strictEqual(set.rijen.length, 24);
const json = JSON.stringify(set);
assert.ok(!/testleerling|voorbeeld\.invalid|Verzonnen klas|14\/12\/2026/i.test(json), 'geen naam, mail, klas of tijdstip in de anonieme set');
assert.ok(!('naam' in set.rijen[0]) && Object.keys(set.rijen[0]).sort().join() === 'antwoorden,punten,score,versie');

// De volgorde wordt echt door elkaar gehaald, en de uitkomst hangt er niet van af.
let teller = 0;
const andere = V.anonimiseer(ruw, { rnd: (n) => (teller++ * 7) % n });
assert.notDeepStrictEqual(andere.rijen.map((r) => r.antwoorden.join()), set.rijen.map((r) => r.antwoorden.join()));
const r1 = V.analyseer(set, V.demoSleutel('A'));
const r2 = V.analyseer(andere, V.demoSleutel('A'));
for (let i = 0; i < 12; i++) {
  assert.ok(Math.abs(r1.vragen[i].sterk - r2.vragen[i].sterk) < 1e-9, `vraag ${i + 1}: sterke groep hangt niet af van de volgorde`);
  assert.ok(Math.abs(r1.vragen[i].p - r2.vragen[i].p) < 1e-9);
}

// Het verhaal van de demo: foute sleutel bij Kaart 2 in versie A, verschil in waar of niet waar.
const sleutelA = r1.vragen.filter((q) => q.signalen.some((s) => s.soort === 'sleutel')).map((q) => q.i);
assert.deepStrictEqual(sleutelA, [5], 'enkel Kaart 2 van versie A krijgt "sleutel nakijken"');
assert.ok(r1.vragen[5].r < 0);
const setB = V.anonimiseer(V.leesCsv(V.demoCsv('B', 23, 1017)));
const rB = V.analyseer(setB, V.demoSleutel('B'));
assert.ok(!rB.vragen.some((q) => q.signalen.some((s) => s.soort === 'sleutel')), 'versie B heeft geen foute sleutel');
const delen = V.vergelijkDelen([{ naam: 'A', resultaat: r1 }, { naam: 'B', resultaat: rB }]);
const wnw = delen.find((d) => d.deel === 'Waar of niet waar');
assert.ok(wnw.opvallend && wnw.perVersie[0].p > wnw.perVersie[1].p, 'versie B is zwaarder bij waar of niet waar');
for (const d of delen.filter((x) => x.deel !== 'Waar of niet waar')) assert.ok(!d.opvallend, `${d.deel}: geen groot verschil`);

// Sleutel uit een inzending met alle punten (Google Forms).
const g = V.anonimiseer(V.leesCsv('Score,V1 lang genoeg,V2 lang genoeg\n2 / 2,A,B\n1 / 2,A,C\n0 / 2,B,C\n1 / 2,B,B'));
const vg = V.stelSleutelVoor(g);
assert.strictEqual(vg.herkomst, 'volle-score');
assert.deepStrictEqual(vg.sleutel.map((s) => s.antwoord), ['A', 'B']);

// Een vraag zonder sleutel telt niet mee.
const zonder = V.analyseer(g, [vg.sleutel[0], null]);
assert.strictEqual(zonder.aantalVragen, 1);
assert.strictEqual(zonder.vragen[1].telt, false);

// Lange keuzeteksten zijn geen open vraag; veel verschillende antwoorden wel.
const lang = 'Omdat de stoommachine van Watt veel zuiniger was dan die van Newcomen en dus overal bruikbaar werd';
assert.ok(!V.isOpen(Array.from({ length: 20 }, (_, k) => `${lang} ${k % 4}`)));
assert.ok(V.isOpen(Array.from({ length: 20 }, (_, k) => `antwoord ${k}`)));

// Een versiekolom, ook als vraag gesteld.
const vv = V.anonimiseer(V.leesCsv('Welke versie had je?,V1 lang genoeg\nA,x\nB,y\nA,y'));
assert.ok(vv.heeftVersieKolom);
assert.deepStrictEqual(V.splitsVersies(vv).map((x) => [x.naam, x.set.rijen.length]), [['A', 2], ['B', 1]]);

// Afschermen van kleine aantallen.
assert.strictEqual(V.toonAantal(0), '0');
assert.strictEqual(V.toonAantal(1), '<3');
assert.strictEqual(V.toonAantal(2), '<3');
assert.strictEqual(V.toonAantal(3), '3');

// Elke drempel heeft een herkomst.
for (const [k, d] of Object.entries(V.DREMPELS)) assert.ok(['onderzoek', 'richting', 'aanname'].includes(d.herkomst) && d.bron, `drempel ${k}`);

// Kleine groep krijgt een signaal.
const klein = V.analyseer(g, vg.sleutel);
assert.ok(klein.klein && klein.vragen[0].signalen.some((s) => s.soort === 'klein'));

// Excel (.xlsx) zoals Microsoft Forms: een kleine zip met gedeelde tekst en punten per vraag.
function zip(bestanden) {
  const lokaal = [], centraal = [];
  let offset = 0;
  for (const [naam, tekst, comprimeer] of bestanden) {
    const naamB = Buffer.from(naam);
    const data = comprimeer ? zlib.deflateRawSync(Buffer.from(tekst)) : Buffer.from(tekst);
    const kop = Buffer.alloc(30);
    kop.writeUInt32LE(0x04034b50, 0); kop.writeUInt16LE(comprimeer ? 8 : 0, 8);
    kop.writeUInt32LE(data.length, 18); kop.writeUInt16LE(naamB.length, 26);
    lokaal.push(kop, naamB, data);
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(comprimeer ? 8 : 0, 10);
    c.writeUInt32LE(data.length, 20); c.writeUInt16LE(naamB.length, 28); c.writeUInt32LE(offset, 42);
    centraal.push(c, naamB);
    offset += 30 + naamB.length + data.length;
  }
  const cd = Buffer.concat(centraal);
  const eind = Buffer.alloc(22);
  eind.writeUInt32LE(0x06054b50, 0); eind.writeUInt16LE(bestanden.length, 8); eind.writeUInt16LE(bestanden.length, 10);
  eind.writeUInt32LE(cd.length, 12); eind.writeUInt32LE(offset, 16);
  const b = Buffer.concat([...lokaal, cd, eind]);
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
}
const gedeeld = ['ID', 'Naam', 'E-mail', 'Totaal aantal punten', 'Welke stad kreeg de eerste spoorlijn?', 'Punten - Welke stad kreeg de eerste spoorlijn?', 'Brussel', 'Gent', 'Test &amp; co'];
const ss = `<sst>${gedeeld.map((s) => `<si><t>${s}</t></si>`).join('')}</sst>`;
const rij = (nr, cellen) => `<row r="${nr}">${cellen.map(([ref, v, s]) => (s ? `<c r="${ref}" t="s"><v>${v}</v></c>` : `<c r="${ref}"><v>${v}</v></c>`)).join('')}</row>`;
const blad = `<worksheet><sheetData>${rij(1, [['A1', 0, 1], ['B1', 1, 1], ['C1', 2, 1], ['D1', 3, 1], ['E1', 4, 1], ['F1', 5, 1]])}${[1, 2, 3, 4].map((k) => rij(k + 1, [['A' + (k + 1), k], ['B' + (k + 1), 8, 1], ['E' + (k + 1), k % 2 ? 6 : 7, 1], ['F' + (k + 1), k % 2 ? 1 : 0]])).join('')}</sheetData></worksheet>`;
V.leesXlsx(zip([['xl/sharedStrings.xml', ss, true], ['xl/worksheets/sheet1.xml', blad, false]])).then((tx) => {
  assert.deepStrictEqual(tx.koppen.slice(0, 6), gedeeld.slice(0, 6));
  assert.strictEqual(tx.rijen.length, 4);
  assert.strictEqual(tx.rijen[0][1], 'Test & co');
  const sx = V.anonimiseer(tx);
  assert.deepStrictEqual(sx.weg.identiteit, ['ID', 'Naam', 'E-mail']);
  assert.strictEqual(sx.vragen.length, 1);
  assert.ok(sx.vragen[0].metPunten);
  const vx = V.stelSleutelVoor(sx);
  assert.strictEqual(vx.herkomst, 'punten');
  assert.strictEqual(vx.sleutel[0].antwoord, 'Brussel');
  const ax = V.analyseer(sx, vx.sleutel);
  assert.strictEqual(ax.vragen[0].p, 0.5);
  assert.ok(!JSON.stringify(sx).includes('Test & co'));
  console.log('OK: vraaganalyse (inlezen, anonimiseren, sleutel, analyse, demo, xlsx).');
}).catch((e) => { console.error(e); process.exit(1); });
