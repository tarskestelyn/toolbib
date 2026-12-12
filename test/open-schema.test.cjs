const assert = require('node:assert');
const S = require('../zelf/open-schema/logica.js');
const soorten = (r, c) => S.checkRij(r, c).map((s) => s.soort);
const teksten = (r, c) => S.checkRij(r, c).map((s) => s.tekst).join(' | ');

// Het voorbeeld: drie open rijen zijn oké, de bewuste invulrij krijgt een let-op.
const v = S.VOORBEELD;
assert.deepEqual(soorten(v.rijen[0], ''), ['goed']);
assert.deepEqual(soorten(v.rijen[1], ''), ['goed']);
assert.deepEqual(soorten(v.rijen[2], ''), ['goed']);
assert.match(teksten(v.rijen[3], ''), /Halve zin/);
assert.deepEqual(S.checkLes(v), [], 'het voorbeeld heeft een lesvraag en doelen');

// Signalen
assert.match(teksten({ hint: 'Is Napoleon belangrijk?' }), /Ja\/nee/);
assert.match(teksten({ hint: 'Wie was Napoleon?' }), /los feit/);
assert.match(teksten({ hint: 'Wat is een revolutie?' }), /Definitievraag/);
assert.deepEqual(soorten({ hint: 'Waarom was Napoleon populair bij het leger?' }), ['goed']);
assert.deepEqual(soorten({ hint: 'Wanneer en waarom werd België onafhankelijk?' }), ['goed'], 'feit met waarom is oké');
assert.doesNotMatch(teksten({ hint: 'Waarom werkte men in de fabriek?' }), /los feit/, '"waarom" is geen "waar"-vraag');
assert.match(teksten({ hint: 'Vul aan: de hoofdstad is ___' }), /Halve zin/);
assert.match(teksten({ hint: '' }), /Lege rij/);
assert.match(teksten({ hint: Array(32).fill('woord').join(' ') + '?' }), /Lange hintvraag \(32 woorden\)/);

// Overlap met de cursustekst: vanaf 6 woorden op een rij, hoofdletters en leestekens tellen niet.
const cursus = 'In 1769 verbeterde James Watt de stoommachine. De stoommachine zette water om in stoom, en dreef zo een zuiger aan.';
assert.equal(S.overlap('Leg uit: de stoommachine zette water om in stoom', cursus).lengte, 7);
assert.match(teksten({ hint: 'Leg uit hoe de Stoommachine zette water om in stoom.' }, cursus), /6 woorden op een rij|woorden op een rij/);
assert.deepEqual(soorten({ hint: 'Hoe werkte een stoommachine? Teken het.' }, cursus), ['goed']);
assert.match(teksten({ hint: 'Hoe werkte het?', woorden: 'de stoommachine zette water om in stoom' }, cursus), /kernwoorden bevatten/);

// Les als geheel
const leeg = { onderwerp: '', lesvraag: '', doelen: [''], rijen: [{ hint: 'Hoe?', lijnen: 4, woorden: '', tip: '' }] };
const l = S.checkLes(leeg).map((s) => s.tekst).join(' | ');
assert.match(l, /geen lesvraag/);
assert.match(l, /geen doelen/);
assert.match(S.checkLes({ ...v, lesvraag: 'Was de industriële revolutie goed?' }).map((s) => s.tekst).join(), /ja\/nee/);

// Versie B: houvast kost één schrijflijn, nooit minder dan 2.
assert.equal(S.lijnenVoor({ lijnen: 4, woorden: 'a', tip: '' }, true), 3);
assert.equal(S.lijnenVoor({ lijnen: 4, woorden: '', tip: '' }, true), 4);
assert.equal(S.lijnenVoor({ lijnen: 2, woorden: 'a', tip: 'b' }, true), 2);
assert.equal(S.lijnenVoor({ lijnen: 4, woorden: 'a', tip: '' }, false), 4);

// Bestand: heen en terug, cursustekst gaat niet mee, rommel wordt geweigerd of begrensd.
const bestand = S.naarBestand(v);
assert.doesNotMatch(bestand, /cursus/);
const terug = S.valideer(bestand);
assert.deepEqual(terug, S.valideer({ ...v, soort: 'open-schema', versie: 1 }));
assert.equal(terug.rijen.length, 4);
assert.throws(() => S.valideer('geen json'), /geen geldig/);
assert.throws(() => S.valideer({ soort: 'iets anders', versie: 1, rijen: [{}] }), /komt niet uit/);
assert.throws(() => S.valideer({ soort: 'open-schema', versie: 2, rijen: [{}] }), /versie/);
assert.throws(() => S.valideer({ soort: 'open-schema', versie: 1, rijen: [] }), /geen rijen/);
assert.throws(() => S.valideer({ soort: 'open-schema', versie: 1, rijen: [{ hint: { x: 1 } }] }), /geen tekst/);
const groot = S.valideer({ soort: 'open-schema', versie: 1, doelen: Array(9).fill('d'), rijen: Array(9).fill({ hint: 'x'.repeat(999), lijnen: 99 }) });
assert.equal(groot.rijen.length, 6);
assert.equal(groot.doelen.length, 4);
assert.equal(groot.rijen[0].lijnen, 8);
assert.equal(groot.rijen[0].hint.length, 300);
assert.equal(S.valideer({ soort: 'open-schema', versie: 1, rijen: [{ hint: 'a', lijnen: 'x' }] }).rijen[0].lijnen, 4);
assert.equal(S.bestandsnaam(v), 'open-schema-de-industriele-revolutie-in-groot-brittannie.json');
assert.equal(S.bestandsnaam({ onderwerp: '' }), 'open-schema-schema.json');

// Prompt: bevat de les, geen leerlingwerk.
const p = S.prompt(v, '4e jaar secundair');
assert.match(p, /\(4e jaar secundair\)/);
assert.match(p, /1\. Welke grondstoffen/);
assert.match(p, /Verzin geen leerstof/);

console.log('open-schema: alles in orde');
