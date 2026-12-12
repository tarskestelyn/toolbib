const assert = require('node:assert');
const S = require('../zelf/startvragen/logica.js');

// Voorbeeld is geldig en staat vast.
const bank = S.schoonVragen(S.VOORBEELD);
assert.equal(bank.length, 6);

// Thuis: de eerste drie van "deze les".
assert.deepEqual(S.kiesVragen(bank, 'thuis').map((v) => v.label), ['nu', 'nu', 'nu']);
// Gespreid: één per groep, altijd in volgorde nu, vorige, ouder.
const g = S.kiesVragen(bank, 'gespreid', () => 0);
assert.deepEqual(g.map((v) => v.label), ['nu', 'vorige', 'drie']);
const g2 = S.kiesVragen(bank, 'gespreid', () => 0.99);
assert.deepEqual(g2.map((v) => v.label), ['nu', 'vorige', 'maanden']);
// Een lege groep wordt overgeslagen.
assert.equal(S.kiesVragen(bank.filter((v) => v.label !== 'vorige'), 'gespreid', () => 0).length, 2);

// Percentage en drempel: exact, zonder afrondingsfouten.
const re = { drempel: 70, minNietGehaald: 1, actie: 'Herhalen.' };
// 20 leerlingen, drempel 70 %: 14 is net genoeg, 13 niet.
const u = S.uitslag(bank.slice(0, 3), [20, 14, 13], 20, re);
assert.deepEqual(u.rijen.map((x) => x.gehaald), [true, true, false]);
assert.deepEqual(u.rijen.map((x) => x.pct), [100, 70, 65]);
assert.equal(u.nietGehaald, 1);
assert.equal(u.ingrijpen, true);
assert.equal(u.zin, 'Bij 1 van de 3 vragen had minder dan 70 % van de klas het juist. Jouw regel: Herhalen.');

// Regel "vanaf 2": één lage vraag is dan geen reden om in te grijpen.
const u2 = S.uitslag(bank.slice(0, 3), [20, 20, 5], 20, { ...re, minNietGehaald: 2 });
assert.equal(u2.ingrijpen, false);
assert.match(u2.zin, /vanaf 2, dus: verder met de les/);
// Alles gehaald.
assert.equal(S.uitslag(bank.slice(0, 3), [20, 20, 20], 20, re).ingrijpen, false);
// Klas van 7: 5 op 7 is 71 %, haalt 70 %; 4 op 7 is 57 %.
assert.equal(S.uitslag(bank.slice(0, 1), [5], 7, re).rijen[0].gehaald, true);
assert.equal(S.uitslag(bank.slice(0, 1), [4], 7, re).rijen[0].gehaald, false);

// Foute invoer wordt geweigerd.
assert.throws(() => S.uitslag(bank.slice(0, 1), [21], 20, re), /klopt niet/);
assert.throws(() => S.uitslag(bank.slice(0, 1), [-1], 20, re), /klopt niet/);
assert.throws(() => S.uitslag(bank.slice(0, 1), [1.5], 20, re), /klopt niet/);
assert.throws(() => S.uitslag(bank.slice(0, 1), [1], 0, re), /tussen 1 en 60/);
assert.throws(() => S.schoonRegel({ drempel: 0 }), /1 tot 100/);
assert.throws(() => S.schoonRegel({ minNietGehaald: 4 }), /tussen 1 en 3/);
assert.throws(() => S.schoonVragen([]), /geen enkele vraag/);
assert.throws(() => S.schoonVragen([{ vraag: 'x', antwoord: '' }]), /Het antwoord/);
assert.throws(() => S.schoonVragen([{ vraag: 'x'.repeat(401), antwoord: 'y' }]), /langer dan/);
assert.equal(S.schoonRegel({}).drempel, 70);

// Bestand heen en terug; vreemde bestanden worden geweigerd.
const bestand = S.exporteer(bank, re);
const terug = S.importeer(bestand);
assert.deepEqual(terug.vragen, bank);
assert.equal(terug.regel.actie, 'Herhalen.');
assert.throws(() => S.importeer('{"a":1}'), /geen bestand van Startvragen/);
assert.throws(() => S.importeer('geen json'), /geen bestand van Startvragen/);
assert.throws(() => S.importeer('x'.repeat(100001)), /te groot/);
// Onbekend label valt terug op "deze les"; extra velden worden niet overgenomen.
assert.equal(S.schoonVragen([{ label: '<b>', vraag: 'v', antwoord: 'a', extra: 'z' }])[0].label, 'nu');
assert.deepEqual(Object.keys(S.schoonVragen([{ vraag: 'v', antwoord: 'a', extra: 'z' }])[0]), ['label', 'vraag', 'antwoord', 'uitleg']);

console.log('startvragen: ok');
