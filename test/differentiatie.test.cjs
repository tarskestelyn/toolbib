const assert = require('assert');
const D = require('../builds/differentiatie/logica.js');

// Tijd klopt altijd op tot de lesduur.
for (const L of [25, 50, 60, 100, 150, 240]) {
  const t = D.minuten(L);
  assert.strictEqual(t.instructie + t.check + t.routes + t.afronden + t.pauze, L, `som voor ${L}`);
  assert.ok(t.routes >= Math.round(L * 0.4), `routes krijgen het grootste deel bij ${L}`);
}
assert.strictEqual(D.minuten(50).pauze, 0);
assert.strictEqual(D.minuten(150).pauze, 10);
assert.strictEqual(D.minuten(150, { buso: true }).blokjes, 3);
assert.strictEqual(D.minuten(50, { buso: true }).blokjes, 1);

// Fouten
let p = D.maakPlan({});
assert.strictEqual(p.ok, false);
assert.strictEqual(p.fouten.length, 3);

// Gewoon plan
p = D.maakPlan({ lesdoel: 'De leerling kan een bron dateren aan de hand van een tijdlijn.', vak: 'Geschiedenis', doelgroep: 'sec1', lesduur: 50 });
assert.ok(p.ok);
assert.deepStrictEqual(p.fases.map((f) => f.id), ['instructie', 'check', 'routes', 'afronden']);
assert.strictEqual(p.fases.reduce((s, f) => s + f.min, 0), 50);
assert.match(p.routes.kern.opdracht, /\(Geschiedenis\)/);
assert.match(p.routes.uitdaging.opdracht, /dieper/);
assert.ok(p.tips.some((t) => /tijdelijk/.test(t)));

// BuSO + praktijk + lange les
p = D.maakPlan({ lesdoel: 'De leerling kan veilig een plank op maat zagen.', doelgroep: 'buso', lesduur: 150, praktijk: true, checkvraag: 'Waar hou je je tweede hand?' });
assert.ok(p.fases.some((f) => f.id === 'pauze'));
assert.match(p.fases[0].wat, /blokjes van hoogstens 10 minuten/);
assert.match(p.fases[1].wat, /Waar hou je je tweede hand\?/);
assert.ok(p.routes.instap.steun.includes('Eén opdracht per kaart, met pictogram'));
assert.ok(p.routes.instap.steun.some((s) => /werkbank/.test(s)));
assert.ok(p.tips.some((t) => /Veiligheid eerst/.test(t)));
assert.ok(p.tips.some((t) => /Zorgnoden/.test(t)));

// Avond
p = D.maakPlan({ lesdoel: 'De cursist kan een budget opstellen in een rekenblad.', doelgroep: 'avond', lesduur: 180 });
assert.strictEqual(p.fases.reduce((s, f) => s + f.min, 0), 180);
assert.ok(p.routes.uitdaging.steun.some((s) => /eigen werk/.test(s)));
console.log('differentiatie: logica OK');
