const assert = require('node:assert');
const S = require('../zelf/stemronde/logica.js');

const v = S.voorbeeld();
// Het voorbeeld is volledig ingevuld: geen fouten, geen waarschuwingen.
assert.deepEqual(S.controleer(v), { fouten: [], waarschuwingen: [] });
assert.deepEqual(S.actief(v), [0, 1, 2]);

// De cijfers in het voorbeeld komen uit de tijdlijn-tool.
const T = require('../zelf/tijdsbesef/logica.js');
assert.equal(T.afstand(-30, 1969), 1998);
assert.equal(T.afstand(-2560, -30), 2530);
assert.ok(v.opties[0].uitleg.includes('2530') && v.opties[1].uitleg.includes('1998'));

// Controle van een nieuwe, lege vraag.
let q = S.leegVraag();
assert.equal(S.controleer(q).fouten.length, 3);
q.tekst = 'Vraag?';
q.opties[0].tekst = 'a';
q.opties[1].tekst = 'b';
q.juist = 3; // niet ingevuld
assert.ok(S.controleer(q).fouten.some((f) => /juist/.test(f)));
q.juist = 0;
let c = S.controleer(q);
assert.equal(c.fouten.length, 0);
assert.equal(c.waarschuwingen.length, 1); // optie B zonder misvatting
q.opties[1].misvatting = 'denkt x';
assert.match(S.controleer(q).waarschuwingen[0], /uitleg/);

// Verdeling: enkel bestaande opties tellen mee, procenten kloppen.
let d = S.verdeling([6, 12, 6, 99], v); // 99 bij lege optie D telt niet
assert.equal(d.totaal, 24);
assert.deepEqual(d.delen.map((x) => x.procent), [25, 50, 25]);
assert.equal(d.procentJuist, 50);
assert.deepEqual(S.verdeling([0, 0, 0, 0], v), { totaal: 0, delen: d.delen.map((x) => ({ ...x, aantal: 0, procent: 0 })), procentJuist: 0 });

// Rare invoer wordt 0 of afgetopt.
assert.deepEqual(S.schoon(['x', -3, 2.9, 5000]), [0, 0, 2, 999]);
assert.deepEqual(S.schoon(undefined), [0, 0, 0, 0]);

// Vaakste fout: het juiste antwoord telt nooit, ook niet als het het vaakst gekozen werd.
assert.deepEqual(S.vaakstFout([5, 20, 3, 0], v), { index: 0, gelijk: [0], aantal: 5 });
assert.equal(S.vaakstFout([0, 10, 0, 0], v), null);
assert.deepEqual(S.vaakstFout([4, 9, 4, 0], v).gelijk, [0, 2]);
assert.equal(S.vaakstFout([4, 9, 4, 0], v).index, 0);

// Volgorde van de uitleg.
assert.deepEqual(S.uitlegVolgorde([2, 9, 7, 0], v), { fout: [2, 0], juist: 1 });
assert.deepEqual(S.uitlegVolgorde([0, 9, 0, 0], v), { fout: [], juist: 1 });

// Advies met instelbare grenzen.
assert.equal(S.advies(29, 20, 30, 70), 'uitleggen');
assert.equal(S.advies(30, 20, 30, 70), 'buurgesprek');
assert.equal(S.advies(69, 20, 30, 70), 'buurgesprek');
assert.equal(S.advies(70, 20, 30, 70), 'doorgaan');
assert.equal(S.advies(50, 0, 30, 70), 'geen');
assert.equal(S.advies(50, 20, 80, 40), 'geen'); // ondergrens boven bovengrens
assert.equal(S.advies(50, 20, 30, 120), 'geen');

// Vergelijken van twee stemmingen, ook met een ander aantal stemmers.
const a = S.verdeling([6, 12, 6, 0], v);
const b = S.verdeling([2, 18, 4, 0], v);
assert.deepEqual(S.vergelijk(a, b), { verschil: 25, richting: 'meer', anderTotaal: false });
assert.deepEqual(S.vergelijk(a, S.verdeling([6, 4, 6, 0], v)), { verschil: -25, richting: 'minder', anderTotaal: true });
assert.equal(S.vergelijk(a, S.verdeling([0, 0, 0, 0], v)), null);

// Bestand: heen en terug, met vervuilde invoer.
const uit = S.exporteer([v], { onder: 25, boven: 75 });
const terug = S.importeer(uit);
assert.deepEqual(terug.vragen[0], v);
assert.deepEqual(terug.grenzen, { onder: 25, boven: 75 });
assert.throws(() => S.importeer('geen json'), /Stemronde/);
assert.throws(() => S.importeer('{"a":1}'), /Stemronde/);
assert.throws(() => S.importeer('{"stemronde":1,"vragen":[]}'), /geen vragen/);
const vuil = S.importeer(JSON.stringify({ stemronde: 1, grenzen: { onder: 90, boven: 10 }, vragen: [{ tekst: 'x'.repeat(5000), juist: 9, opties: 'kapot' }] }));
assert.equal(vuil.vragen[0].tekst.length, S.MAX_TEKST);
assert.equal(vuil.vragen[0].juist, 0);
assert.deepEqual(vuil.grenzen, S.START_GRENZEN);
assert.equal(S.importeer(JSON.stringify({ stemronde: 1, vragen: new Array(20).fill({ tekst: 'a' }) })).vragen.length, S.MAX_VRAGEN);

console.log('stemronde: logica OK');
