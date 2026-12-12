const assert = require('assert');
const G = require('../zelf/ai-gesprek/logica.js');

assert.strictEqual(G.RUBRIEK.length, 4, 'vier lijnen');
for (const r of G.RUBRIEK) assert.strictEqual(r.opties.length, 3, `${r.id}: drie opties`);

// Onvolledig
let u = G.beoordeel({ vragen: 0 });
assert.strictEqual(u.compleet, false);
assert.strictEqual(u.ontbreekt, 'bijvragen');
u = G.beoordeel({ vragen: 0, bijvragen: 0, prompt: 0, beeld: 0 });
assert.strictEqual(u.ontbreekt, 'privacy');

// Alles sterk, privacy ok
u = G.beoordeel({ vragen: 0, bijvragen: 0, prompt: 0, beeld: 0, privacy: 'nee' });
assert.ok(u.klaar);
assert.strictEqual(u.kop, 'Klaar om te delen. Sterk gesprek!');
assert.strictEqual(u.eerst.length, 0);

// Beeld niet van toepassing telt niet mee
u = G.beoordeel({ vragen: 0, bijvragen: 0, prompt: 0, beeld: 2, privacy: 'nee' });
assert.strictEqual(u.totaal, 3);
assert.strictEqual(u.kop, 'Klaar om te delen. Sterk gesprek!');

// Op weg = klaar met tips
u = G.beoordeel({ vragen: 1, bijvragen: 0, prompt: 0, beeld: 0, privacy: 'nee' });
assert.ok(u.klaar);
assert.match(u.kop, /paar tips/);

// Nog niet = niet klaar, tip in "eerst"
u = G.beoordeel({ vragen: 2, bijvragen: 0, prompt: 0, beeld: 0, privacy: 'nee' });
assert.strictEqual(u.klaar, false);
assert.strictEqual(u.eerst.length, 1);
assert.match(u.eerst[0], /op papier/);

// Privacy gaat altijd voor, ook als alles sterk is
for (const p of ['ja', 'weetniet']) {
  u = G.beoordeel({ vragen: 0, bijvragen: 0, prompt: 0, beeld: 0, privacy: p });
  assert.strictEqual(u.klaar, false);
  assert.match(u.kop, /privacy/);
  assert.match(u.eerst[0], /herkent/);
}
console.log('ai-gesprek: logica OK');
