const assert = require('assert');
const N = require('../zelf/nulregels/logica.js');

let u = N.bouwPrompt({});
assert.strictEqual(u.ok, false);
assert.strictEqual(u.fouten.length, 3);

u = N.bouwPrompt({ vraag: 'Waarom  vond Watt de stoommachine niet uit?', modelantwoord: 'Newcomens machine werkte al in 1712; Watt verbeterde ze met een aparte condensor (1769).', punten: 2, regels: ['leeg', 'weetniet'], bewijs: true, feedback: true });
assert.ok(u.ok);
assert.match(u.prompt, /VRAAG: Waarom vond Watt/); // spaties opgekuist
assert.match(u.prompt, /MAXIMUM: 2 punten/);
assert.match(u.prompt, /Een leeg antwoord krijgt 0 punten/);
assert.doesNotMatch(u.prompt, /één woord krijgt 0/);
assert.match(u.prompt, /volle 2 punten alleen als/);
assert.match(u.prompt, /\| feedback/);
assert.match(u.prompt, /Er staan geen namen bij/);
assert.match(u.prompt, /enkel de inhoud/);
assert.deepStrictEqual(u.waarschuwingen, []);

u = N.bouwPrompt({ vraag: 'x', modelantwoord: 'y', punten: 1, regels: [] });
assert.match(u.prompt, /MAXIMUM: 1 punt\n/);
assert.doesNotMatch(u.prompt, /feedback/);
assert.strictEqual(N.puntTekst(0.5), '0,5 punten');

assert.strictEqual(N.waarschuwingen('mail mij op iemand@voorbeeld.be').length, 1);
assert.strictEqual(N.waarschuwingen('bel 04' + '78 12 34 56').length, 1);
assert.strictEqual(N.waarschuwingen('Leerling: Jan zei').length, 1);
assert.strictEqual(N.waarschuwingen('Het jaar 1769 en 1712').length, 0);
console.log('nulregels: logica OK');
