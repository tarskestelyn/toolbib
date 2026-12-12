const assert = require('assert');
const D = require('../builds/differentiatie/logica.js');

const som = (p) => p.fases.reduce((s, f) => s + f.min, 0);
const ids = (p) => p.fases.map((f) => f.id);
const plan = (extra) => D.maakPlan({ lesdoel: 'De leerling kan een bron dateren aan de hand van een tijdlijn.', doelgroep: 'sec1', lesduur: 50, checkvraag: 'Welke bron is het oudst?', ...extra });

// Tijd klopt altijd op tot de lesduur, voor elke lesduur die de planner aanvaardt.
for (let L = 25; L <= 240; L += 5) {
  for (const doelgroep of Object.keys(D.DOELGROEPEN)) {
    const p = plan({ lesduur: L, doelgroep });
    assert.ok(p.ok, `plan voor ${L}`);
    assert.strictEqual(som(p), L, `som voor ${L} (${doelgroep})`);
    assert.ok(p.fases.every((f) => f.min > 0), `geen lege fase bij ${L}`);
    // Volgorde EDI: terugblik, doel, uitleg, check, zelfstandig, exit.
    const volgorde = ids(p).filter((x) => x !== 'pauze' && x !== 'samen');
    assert.deepStrictEqual([...new Set(volgorde)], ['voorkennis', 'doel', 'uitleg', 'check', 'zelfstandig', 'exit'], `volgorde bij ${L}`);
    // De checkvraag komt altijd vlak voor het zelfstandig werk, nooit gescheiden door een pauze.
    const i = ids(p).indexOf('check');
    assert.strictEqual(ids(p)[i + 1], 'zelfstandig', `check gevolgd door zelfstandig bij ${L}`);
    // Een pauze ligt ergens rond het midden (binnen 30 % van de lesduur).
    const pi = ids(p).indexOf('pauze');
    if (L >= 100) {
      assert.ok(pi > 0, `pauze bij ${L}`);
      const start = p.fases.slice(0, pi).reduce((s, f) => s + f.min, 0);
      assert.ok(Math.abs(start - L / 2) <= L * 0.3, `pauze rond het midden bij ${L} (start ${start})`);
    } else {
      assert.strictEqual(pi, -1, `geen pauze bij ${L}`);
    }
    // Geen uitlegstap langer dan 12 minuten (BuSO: 8) in één ruk.
    const t = p.tijd;
    const max = doelgroep === 'buso' ? 8 : 12;
    assert.ok(t.uitleg / t.rondes <= max + 0.5, `uitlegstap te lang bij ${L} (${doelgroep})`);
  }
}
for (const L of [50, 60, 100, 150, 240]) {
  const t = D.minuten(L);
  assert.ok(t.zelfstandig >= Math.round((L - t.pauze) * 0.35), `zelfstandig werk krijgt een groot deel bij ${L}`);
}
assert.strictEqual(D.minuten(50).rondes, 1);
assert.ok(D.minuten(240).rondes >= 4, 'lange les: uitleg in rondes, niet 40 minuten aan een stuk');
assert.ok(D.minuten(100, { buso: true }).rondes >= 2);

// Fouten
let p = D.maakPlan({});
assert.strictEqual(p.ok, false);
assert.strictEqual(p.fouten.length, 3);

// Gewoon plan (50 min): aparte fasen uitleg en samen oefenen
p = plan({ vak: 'Geschiedenis' });
assert.deepStrictEqual(ids(p), ['voorkennis', 'doel', 'uitleg', 'samen', 'check', 'zelfstandig', 'exit']);
assert.match(p.fases.find((f) => f.id === 'zelfstandig').wat, /\(Geschiedenis\)/);
assert.match(p.fases.find((f) => f.id === 'zelfstandig').differentiatie, /twee tot zes/);
assert.ok(p.fases.every((f) => f.id === 'pauze' || f.differentiatie), 'elke fase zegt hoe je differentieert');
assert.match(p.routes.kern.opdracht, /\(Geschiedenis\)/);
assert.strictEqual(p.waarschuwingen.length, 0);

// Leerlingtaal op de kaarten
assert.strictEqual(p.leerlingDoel, 'Ik kan een bron dateren aan de hand van een tijdlijn');
for (const r of Object.values(p.routes)) {
  assert.match(r.opdracht, /Ik kan een bron dateren/);
  assert.doesNotMatch(r.opdracht, /De leerling|ik doe het nog eens voor/i);
}
assert.strictEqual(D.ikKan('De cursisten kunnen een budget opstellen.'), 'Ik kan een budget opstellen');
assert.strictEqual(D.ikKan('ik kan zagen'), 'Ik kan zagen');
assert.strictEqual(D.ikKan('Bronnen dateren'), 'Doel: Bronnen dateren');

// Tussencheck volgt de echte lengte van het zelfstandig werk (niet vast "tien minuten")
const z = p.fases.find((f) => f.id === 'zelfstandig');
assert.match(z.wat, new RegExp(`Na ongeveer ${Math.max(5, Math.round(z.min / 2))} minuten`));

// Vaag doel en geen checkvraag: waarschuwing, maar wel een plan
p = D.maakPlan({ lesdoel: 'De leerling leert kennismaken met de Romeinen.', doelgroep: 'sec1', lesduur: 50 });
assert.ok(p.ok);
assert.strictEqual(p.waarschuwingen.length, 2);
assert.match(p.tips[0], /kennismaken/);

// BuSO + praktijk + lange les
p = D.maakPlan({ lesdoel: 'De leerling kan veilig een plank op maat zagen.', doelgroep: 'buso', lesduur: 150, praktijk: true, checkvraag: 'Waar hou je je tweede hand?', voorkennis: 'een plooimeter aflezen' });
assert.ok(ids(p).includes('pauze'));
assert.match(p.fases[0].wat, /een plooimeter aflezen/);
assert.match(p.fases.find((f) => f.id === 'uitleg').naam, /rondes/);
assert.match(p.fases.find((f) => f.id === 'check').wat, /Waar hou je je tweede hand\?/);
assert.ok(p.routes.instap.steun.includes('Eén opdracht per kaart, met pictogram'));
assert.ok(p.routes.instap.steun.some((s) => /werkplek/.test(s)));
assert.ok(!JSON.stringify(p).includes('fornuis'));
assert.ok(p.tips.some((t) => /Veiligheid eerst/.test(t)));
assert.ok(p.tips.some((t) => /Zorgnoden/.test(t)));

// Avond
p = D.maakPlan({ lesdoel: 'De cursist kan een budget opstellen in een rekenblad.', doelgroep: 'avond', lesduur: 180, checkvraag: 'x' });
assert.strictEqual(som(p), 180);
assert.ok(p.routes.uitdaging.steun.some((s) => /eigen werk/.test(s)));

// Tekstversie
const tekst = D.alsTekst(p);
assert.match(tekst, /^Lesdoel: De cursist kan/);
assert.match(tekst, /0-\d+ min · Terugblik en voorkennis/);
assert.match(tekst, /Differentiatie: /);
assert.match(tekst, new RegExp(`-180 min · Exitvraag`));
console.log('differentiatie: logica OK');
