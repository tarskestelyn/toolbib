// Differentiatieplanner: van één lesdoel naar een les met drie routes. Geen DOM, testbaar met node.
// Model: convergente differentiatie (zelfde doel voor iedereen, korte instructie, check, tijdelijke groepjes),
// zoals in de NRO-leidraad "Differentiatie als sleutel voor gelijke kansen" (2021) en de GO!-fiche
// "Doelgerichte differentiatie". Leerlinggegevens komen er niet aan te pas.
(function (root) {
  'use strict';

  const DOELGROEPEN = {
    lager: {
      naam: 'Lager onderwijs',
      instap: ['Stappenkaart met prent per stap', 'Eerst samen een voorbeeld, dan één alleen', 'Materiaal om vast te nemen waar het kan'],
      kern: ['Verbetersleutel op een vaste plek in de klas'],
      uitdaging: ['Maak zelf een vraag voor een klasgenoot'],
      tip: 'Hou de instructie kort en toon het voor op het bord.',
    },
    sec1: {
      naam: 'Secundair 1e graad',
      instap: ['Stappenkaart', 'Uitgewerkt voorbeeld naast de oefening', 'Woordenlijstje met de moeilijke begrippen'],
      kern: ['Verbetersleutel om zelf na te kijken'],
      uitdaging: ['Pas toe in een nieuwe situatie', 'Leg het uit aan iemand die afwezig was (schriftelijk)'],
      tip: 'Laat leerlingen hun route niet zelf kiezen op gevoel: de checkvraag beslist, jij stuurt bij.',
    },
    sec23: {
      naam: 'Secundair 2e en 3e graad',
      instap: ['Uitgewerkt voorbeeld met de denkstappen erbij', 'Korte herhaling van de voorkennis'],
      kern: ['Verbetersleutel of oplossingen achteraan'],
      uitdaging: ['Vergelijk twee oplossingen of bronnen', 'Bedenk een tegenvoorbeeld', 'Maak een examenvraag met sleutel'],
      tip: 'Uitdaging is dieper op hetzelfde doel, niet meer van hetzelfde.',
    },
    buso: {
      naam: 'Buitengewoon secundair (BuSO)',
      instap: ['Eén opdracht per kaart, met pictogram', 'Stappenkaart in eenvoudige taal', 'Voordoen, samen doen, alleen doen', 'Timer zichtbaar op het bord'],
      kern: ['Afvinklijstje per stap', 'Vaste plek en vast materiaal'],
      uitdaging: ['Help een klasgenoot met de stappenkaart', 'Doe de taak in een nieuwe situatie (andere ruimte, ander materiaal)'],
      tip: 'Korte blokjes instructie (max. 10 minuten), korte zinnen, één opdracht tegelijk. Zorgnoden van leerlingen horen niet in dit plan.',
    },
    avond: {
      naam: 'Volwassenenonderwijs (avond)',
      instap: ['Uitgewerkt voorbeeld uit het dagelijkse leven of het werk', 'Korte herhaling: wat weet je al uit je ervaring?'],
      kern: ['Oplossingen om zelf te checken', 'Opdracht die je thuis kan afwerken als de tijd op is'],
      uitdaging: ['Pas toe op je eigen werk of situatie', 'Leg uit hoe je het op je werk zou doen'],
      tip: 'Spreek volwassenen aan als volwassenen en vertrek van hun ervaring. Plan een pauze in lange lessen.',
    },
    hoger: {
      naam: 'Hoger onderwijs',
      instap: ['Uitgewerkt voorbeeld met de redenering', 'Kernbegrippen op een rij'],
      kern: ['Oefenset met feedback'],
      uitdaging: ['Kritisch lezen van een bron of oplossing', 'Transfer naar een casus uit het werkveld'],
      tip: 'Maak de keuze van de route zichtbaar en tijdelijk: na de volgende check kan iedereen wisselen.',
    },
  };

  const PRAKTIJK = {
    instap: ['Voordoen aan de werkbank of het fornuis, stap voor stap', 'Foto of tekening van het eindresultaat erbij'],
    kern: ['Controlelijst om je werkstuk zelf te checken'],
    uitdaging: ['Werk een variant uit (ander materiaal of andere maat)', 'Leg de veiligheidsregels uit aan een klasgenoot'],
    tip: 'Veiligheid eerst: wie de checkvraag over veiligheid fout heeft, start in de instapgroep.',
  };

  function minuten(lesduur, opties) {
    const L = Math.round(Number(lesduur));
    const pauze = L >= 100 ? 10 : 0;
    const netto = L - pauze;
    const instructie = Math.max(5, Math.round(netto * 0.2));
    const check = Math.max(3, Math.round(netto * 0.07));
    const afronden = Math.max(5, Math.round(netto * 0.12));
    const routes = netto - instructie - check - afronden;
    const blokjes = opties && opties.buso && instructie > 10 ? Math.ceil(instructie / 10) : 1;
    return { instructie, check, routes, afronden, pauze, blokjes, totaal: L };
  }

  function schoon(s) {
    return String(s || '').replace(/\s+/g, ' ').trim();
  }

  // invoer: { lesdoel, vak, doelgroep (sleutel), lesduur, praktijk (bool), checkvraag (optioneel) }
  function maakPlan(invoer) {
    const fouten = [];
    const doel = schoon(invoer.lesdoel);
    const groep = DOELGROEPEN[invoer.doelgroep];
    const duur = Number(invoer.lesduur);
    if (doel.length < 8) fouten.push('Schrijf je lesdoel in een zin: "De leerling kan ...".');
    if (!groep) fouten.push('Kies een doelgroep.');
    if (!Number.isFinite(duur) || duur < 25 || duur > 240) fouten.push('Kies een lesduur tussen 25 en 240 minuten.');
    if (fouten.length) return { ok: false, fouten };

    const t = minuten(duur, { buso: invoer.doelgroep === 'buso' });
    const p = invoer.praktijk ? PRAKTIJK : { instap: [], kern: [], uitdaging: [] };
    const vak = schoon(invoer.vak);
    const check = schoon(invoer.checkvraag);

    const fases = [
      { id: 'instructie', naam: 'Instructie voor iedereen', min: t.instructie,
        wat: t.blokjes > 1
          ? `Doe voor en denk hardop, in ${t.blokjes} blokjes van hoogstens 10 minuten, telkens met een korte vraag ertussen.`
          : 'Doe voor en denk hardop. Werk één voorbeeld samen uit.' },
      { id: 'check', naam: 'Checkvraag: wie kan verder?', min: t.check,
        wat: check
          ? `Iedereen antwoordt tegelijk (wisbordje, kaartjes of vingers): "${check}"`
          : 'Eén vraag waarbij elk fout antwoord een typische fout toont. Iedereen antwoordt tegelijk (wisbordje, kaartjes of vingers).' },
      { id: 'routes', naam: 'Drie routes, zelfde doel', min: t.routes,
        wat: 'Fout op de checkvraag: instap, bij jou aan de instructietafel. Juist: kern, zelfstandig. Kern af en juist: uitdaging. Check halverwege de routetijd de instapgroep opnieuw: wie het snapt, schuift door.' },
    ];
    if (t.pauze) fases.push({ id: 'pauze', naam: 'Pauze', min: t.pauze, wat: 'Leg ze halverwege de routes.' });
    fases.push({ id: 'afronden', naam: 'Samen afronden', min: t.afronden,
      wat: 'Iedereen dezelfde exitvraag over het lesdoel. Wie fout heeft, start volgende les in de instap.' });

    const routes = {
      instap: {
        naam: 'Instap', kleur: 'groen',
        voor: 'Wie de checkvraag fout had',
        steunTitel: 'Hulp die je krijgt:',
        opdracht: `Aan de instructietafel: ik doe het nog eens voor, we doen samen één voorbeeld, dan doe jij er één met de stappenkaart. Doel: ${doel}`,
        steun: [...groep.instap, ...p.instap],
        klaar: 'Snap je het? Schuif door naar de kern.',
      },
      kern: {
        naam: 'Kern', kleur: 'geel',
        voor: 'Wie de checkvraag juist had',
        steunTitel: 'Hulp als je vastzit:',
        opdracht: `Werk zelfstandig aan de oefeningen${vak ? ` (${vak})` : ''}. Doel: ${doel}`,
        steun: [...groep.kern, ...p.kern],
        klaar: 'Alles juist? Neem een uitdagingskaart.',
      },
      uitdaging: {
        naam: 'Uitdaging', kleur: 'rood',
        voor: 'Wie de kern af en juist heeft',
        steunTitel: 'Kies een uitdaging:',
        opdracht: `Zelfde doel, dieper: kies hieronder een uitdaging. Doel: ${doel}`,
        steun: [...groep.uitdaging, ...p.uitdaging],
        klaar: 'Klaar? Help iemand in de kern, zonder het voor te zeggen.',
      },
    };

    const tips = [groep.tip];
    if (invoer.praktijk) tips.push(PRAKTIJK.tip);
    tips.push('De groepjes zijn tijdelijk: ze gelden voor deze les en dit doel. Schrijf geen namen op het plan.');

    return { ok: true, doelgroep: groep.naam, lesdoel: doel, vak, tijd: t, fases, routes, tips };
  }

  const api = { DOELGROEPEN, PRAKTIJK, minuten, maakPlan };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Differentiatie = api;
})(typeof window !== 'undefined' ? window : globalThis);
