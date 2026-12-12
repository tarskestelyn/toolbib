const assert = require('node:assert');
const T = require('../zelf/tijdsbesef/logica.js');
globalThis.Tijdsbesef = T;
const V = require('../zelf/tijdsbesef2/logica2.js');
const g = Object.fromEntries(T.GEBEURTENISSEN.map((x) => [x.id, x]));
const NU = 2026;

// Lengtes leesbaar
assert.equal(V.lengteTekst(57), '6 cm');
assert.equal(V.lengteTekst(4585), '4,6 m');
assert.equal(V.lengteTekst(5), '5 mm');

// Uitleg: precies, te vroeg, en de zinnen kloppen met de rekenkunde
let u = V.uitleg(1969, g.maan, NU, T.GEBEURTENISSEN);
assert.equal(u.richting, 'precies');
assert.match(u.zinnen[0], /klopt/);
assert.match(u.zinnen[1], /57 jaar/);
assert.match(u.zinnen[1], /2 generaties/);
u = V.uitleg(-500, g.piramide, NU, T.GEBEURTENISSEN);
assert.equal(u.fout, 2060);
assert.match(u.zinnen[0], /Je schatte 500 v\.C\. Het was ca\. 2560 v\.C\. Dat is 2\.?060 jaar te laat\./);
assert.match(u.zinnen[1], /4\.?585 jaar/); // 2560 v.C. -> 2026 = 2559 + 2026
assert.ok(u.zinnen.some((z) => /tel je achteruit/.test(z)));
// Dichtstbijzijnde: voor Cleopatra is dat Karel (829 jaar) of de piramide (2530)? Cleopatra (-30) -> Karel 800: 830
assert.match(V.uitleg(0 + 1, g.cleopatra, NU, T.GEBEURTENISSEN).zinnen[2], /Karel de Grote: 829 jaar later/);
// Zonder andere gebeurtenissen geen "dichtstbijzijnde"
assert.equal(V.uitleg(1900, g.maan, NU, [g.maan]).zinnen.length, 2);

// Herhaalronde
const h = V.herhaalUitleg(1000, 1900, g.maan);
assert.equal(h.f1, 969);
assert.equal(h.f2, 69);
assert.match(h.tekst, /900 jaar dichterbij/);
assert.match(V.herhaalUitleg(1900, 1000, g.maan).tekst, /verder weg/);
assert.match(V.herhaalUitleg(1900, 1900, g.maan).tekst, /Even ver weg/);

const r = V.vergelijkRondes([
  { id: 'maan', gok1: 1000, gok2: 1900, echt: 1969 },
  { id: 'belgie', gok1: 1800, gok2: 1700, echt: 1830 },
  { id: 'karel', gok1: 800, gok2: 800, echt: 800 },
]);
assert.equal(r.gem1, Math.round((969 + 30 + 0) / 3));
assert.equal(r.gem2, Math.round((69 + 130 + 0) / 3));
assert.equal([r.beter, r.slechter, r.gelijk].join(), '1,1,1');
assert.deepEqual(V.vergelijkRondes([]).rijen, []);

// Kaarten en markeringen
const k = V.kaarten(T.GEBEURTENISSEN, 1000, NU);
assert.equal(k[0].id, 'piramide');
assert.equal(k[0].cm, 0);
assert.match(k[0].hang, /Begin van het touw/);
assert.equal(k.length, 7);
const m = V.markeringen(T.GEBEURTENISSEN, 1000, NU);
assert.equal(m[0].jaar, -2500);
assert.ok(m.every((x) => x.jaar !== 0 && x.cm >= 0 && x.cm <= 1000));
assert.equal(m[m.length - 1].jaar, 2000);
console.log('tijdsbesef2: ok');
