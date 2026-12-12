const assert = require('assert');
const F = require('../zelf/feedbackstroken/logica.js');

// Voorbeelden: volledig en zonder tips van de taal-check.
assert.ok(F.VOORBEELDEN.length >= 3);
for (const v of F.VOORBEELDEN) {
  const r = F.voorbeeld(v.id);
  assert.ok(r.criteria.length >= 1 && r.criteria.length <= F.MAX_CRITERIA, v.id);
  for (const c of r.criteria) assert.strictEqual(c.niveaus.length, F.NIVEAUS, `${v.id}: drie niveaus`);
  assert.deepStrictEqual(F.check(r), [], `${v.id}: geen tips verwacht, kreeg ${JSON.stringify(F.check(r))}`);
}
// voorbeeld() geeft een kopie
const a = F.voorbeeld('geschiedenis'); a.taak = 'x';
assert.notStrictEqual(F.voorbeeld('geschiedenis').taak, 'x');

// Lege rubriek: tips voor doel, naam, beschrijvingen en stappen (ook op het hoogste niveau).
let tips = F.check(F.leeg());
assert.ok(tips.some((t) => t.plek === 'doel'));
assert.ok(tips.some((t) => t.plek === 'c0-naam'));
assert.ok(tips.some((t) => t.plek === 'c0-n2-stap' && /ook wie er al staat/.test(t.tekst)));

// Taal-check
const r = F.voorbeeld('geschiedenis');
r.doel = 'De leerling analyseert een bron.';
r.criteria[0].niveaus[0].stap = 'Werk beter.';
r.criteria[0].niveaus[1].stap = 'Goed zo, super gedaan!';
r.criteria[0].niveaus[2].stap = 'Oefen meer';
r.criteria[1].niveaus[0].zie = 'Zwak antwoord.';
r.criteria[1].niveaus[1].zie = 'Je haalt 4/10.';
r.criteria[1].niveaus[2].stap = r.criteria[1].niveaus[1].stap;
tips = F.check(r);
const op = (plek) => tips.filter((t) => t.plek === plek).map((t) => t.tekst).join(' | ');
assert.match(op('doel'), /Ik kan/);
assert.match(op('c0-n0-stap'), /te algemeen|vaag/);
assert.match(op('c0-n1-stap'), /lof is geen stap/);
assert.match(op('c0-n2-stap'), /te algemeen/);
assert.match(op('c1-n0-zie'), /oordeel/);
assert.match(op('c1-n1-zie'), /score/);
assert.match(op('c1-n2-stap'), /dezelfde stap/);
// Lange, concrete stap met "meer" is geen probleem
const r2 = F.voorbeeld('geschiedenis');
r2.criteria[0].niveaus[0].stap = 'Zoek in de bron twee details meer over de maker en schrijf ze in de kantlijn.';
assert.deepStrictEqual(F.check(r2), []);

// Link: heen en terug, ook met accenten en aanhalingstekens
const c = F.voorbeeld('nederlands');
c.taak = 'Één "mail" <b>vet</b> ✂';
const h = F.codeer(c);
assert.match(h, /^r=[A-Za-z0-9_-]+$/);
const terug = F.decodeer('#' + h);
assert.strictEqual(terug.taak, c.taak);
assert.deepStrictEqual(terug.criteria, c.criteria);
assert.strictEqual(F.decodeer('#r=@@@'), null);
assert.strictEqual(F.decodeer(''), null);
assert.strictEqual(F.decodeer('#r=' + Buffer.from('{"criteria":"x"}').toString('base64url')), null);

// Normaliseren: kapt af, max 4 criteria, vult niveaus aan, negeert rommel
const n = F.normaliseer({ taak: 'x'.repeat(500), doel: 7, criteria: Array.from({ length: 9 }, () => ({ naam: 'a', niveaus: [{ zie: 1 }] })) });
assert.strictEqual(n.taak.length, 120);
assert.strictEqual(n.doel, '');
assert.strictEqual(n.criteria.length, 4);
assert.strictEqual(n.criteria[0].niveaus.length, 3);
assert.strictEqual(n.criteria[0].niveaus[0].zie, '');
assert.strictEqual(F.normaliseer(null), null);
assert.strictEqual(F.normaliseer({ criteria: [] }), null);

assert.strictEqual(F.bestandsnaam({ taak: 'Één bronanalyse!' }), 'feedbackstroken-een-bronanalyse.json');
assert.strictEqual(F.bestandsnaam({ taak: '' }), 'feedbackstroken-rubriek.json');
console.log('feedbackstroken: alle tests ok');
