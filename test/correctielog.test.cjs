const assert = require('assert');
const C = require('../zelf/correctielog/logica.js');

// Voorbeeld: drie soorten, telling klopt
const vb = C.VOORBEELD.map(C.regel);
assert.deepStrictEqual(C.tel(vb), { correctie: 1, nuance: 1, nakijken: 1, totaal: 3 });
assert.deepStrictEqual(C.controleer(vb), [], 'voorbeeld geeft geen meldingen');

// regel(): enkel bekende velden, onbekende soort wordt correctie, tekst wordt ingekort
const r = C.regel({ waar: ' H1 ', was: 'x', soort: 'hack', extra: '<script>', geopend: 'ja', wordt: 'a'.repeat(5000) });
assert.strictEqual(r.waar, 'H1');
assert.strictEqual(r.soort, 'correctie');
assert.strictEqual(r.geopend, true);
assert.strictEqual(r.wordt.length, 4000);
assert.ok(!('extra' in r));

// ontbreekt()
assert.strictEqual(C.ontbreekt(C.regel({})), 'waar');
assert.strictEqual(C.ontbreekt(C.regel({ waar: 'p. 1' })), 'was');
assert.strictEqual(C.ontbreekt(C.regel({ waar: 'p. 1', was: 'x' })), 'wordt');
assert.strictEqual(C.ontbreekt(C.regel({ waar: 'p. 1', was: 'x', soort: 'nakijken' })), null);

// controleer(): bron, geopend, AI-verwijzing, lege wordt
let m = C.controleer([C.regel({ waar: 'p', was: 'x', wordt: 'y' })]);
assert.deepStrictEqual(m.map((x) => x.soort), ['bron']);
m = C.controleer([C.regel({ waar: 'p', was: 'x', wordt: 'y [1]', bron: 'b' })]);
assert.deepStrictEqual(m.map((x) => x.soort), ['geopend', 'ai']);
m = C.controleer([C.regel({ waar: 'p', was: 'x', wordt: 'y (bron nodig)', bron: 'b', geopend: true, soort: 'nuance' })]);
assert.deepStrictEqual(m.map((x) => x.soort), ['ai']);
m = C.controleer([C.regel({ waar: 'p', was: 'x', soort: 'nakijken' })]);
assert.strictEqual(m.length, 0, 'nog na te kijken geeft geen meldingen');

// JSON heen en terug
const terug = C.vanJson(C.naarJson(vb, '2026-12-12'));
assert.deepStrictEqual(terug, vb);
assert.throws(() => C.vanJson('niet json'), /geen correctielog/);
assert.throws(() => C.vanJson('{"a":1}'), /geen lijst/);

// CSV heen en terug, met puntkomma, aanhalingstekens, nieuwe regels en formule-bescherming
const lastig = [C.regel({ waar: 'H2; p. 3', was: 'Hij zei "nee"\nen ging', wordt: '=1+1', soort: 'nuance', bron: '-bron', geopend: true, opm: '@x' })];
const csv = C.naarCsv(lastig);
assert.ok(csv.startsWith('﻿Waar;Was;Wordt;Soort;Bron;Bron zelf geopend;Opmerking'));
assert.ok(csv.includes("'=1+1"), 'formule krijgt een apostrof');
assert.deepStrictEqual(C.vanCsv(csv), lastig);
assert.deepStrictEqual(C.lees(C.naarCsv(vb)), vb);
assert.deepStrictEqual(C.lees(C.naarJson(vb)), vb);
assert.throws(() => C.vanCsv('a;b;c\n1;2;3'), /Waar, Was en Wordt/);
assert.throws(() => C.lees('x'.repeat(C.MAX_BESTAND + 1)), /te groot/);

// Komma-CSV (bv. uit een andere spreadsheet) lukt ook
assert.strictEqual(C.vanCsv('Waar,Was,Wordt,Soort\np. 1,oud,nieuw,Nog na te kijken\n')[0].soort, 'nakijken');

// Prompt vraagt geen verzonnen bronnen
assert.match(C.PROMPT, /weet ik niet/);
console.log('correctielog: alle tests geslaagd');
