const assert = require('node:assert');
const T = require('../zelf/tijdsbesef/logica.js');
const g = Object.fromEntries(T.GEBEURTENISSEN.map((x) => [x.id, x]));

// Geen jaar 0: van 1 v.C. naar 1 n.C. is één jaar.
assert.equal(T.afstand(-1, 1), 1);
assert.equal(T.afstand(-30, 1969), 1998);
assert.equal(T.afstand(-2560, -30), 2530);
assert.throws(() => T.as(0));

// De klassieker: Cleopatra ligt dichter bij de maanlanding dan bij de piramide.
const v = T.verrassing(g.piramide, g.cleopatra, g.maan);
assert.equal(v.dichterId, 'maan');
assert.equal(v.kort, 1998);
assert.equal(v.lang, 2530);
assert.equal(v.tekst, 'Cleopatra: 1998 jaar voor de maanlanding, maar 2530 jaar na de piramide van Cheops.');
// Mammoets leefden nog toen de piramide er al stond.
assert.equal(T.verrassing(g.piramide, g.mammoet, g.cleopatra).dichterId, 'piramide');

// Verrassingen staan in tijdsvolgorde.
for (const [a, b, c] of T.VERRASSINGEN) {
  assert.ok(T.as(g[a].jaar) < T.as(g[b].jaar) && T.as(g[b].jaar) < T.as(g[c].jaar), `${a} ${b} ${c}`);
}

// Schatten
assert.equal(T.beoordeelSchatting(1830, 1830).richting, 'precies');
assert.equal(T.beoordeelSchatting(1500, 1830).richting, 'te vroeg');
assert.equal(T.beoordeelSchatting(-500, -2560).fout, 2060);

// Touw: oudste op 0, nu op het einde, alles daartussen.
const t = T.touw(T.GEBEURTENISSEN, 1000, 2026);
assert.equal(t[0].id, 'piramide');
assert.equal(t[0].cm, 0);
for (const x of t) assert.ok(x.cm >= 0 && x.cm <= 1000);
assert.ok(t.find((x) => x.id === 'maan').cm === 988); // 57 jaar voor 2026 op 4585 jaar

// Vergelijken
assert.deepEqual(T.vergelijk(g.belgie, g.maan), { jaren: 139, generaties: 6, meterBijMmPerJaar: 0.1 });

// Tekst
assert.equal(T.jaarTekst(-30, false), '30 v.C.');
assert.equal(T.jaarTekst(1450, true), 'ca. 1450');
console.log('tijdsbesef: logica OK');
