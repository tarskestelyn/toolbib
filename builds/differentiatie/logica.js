// Differentiatieplanner: van één lesdoel naar een EDI-les met instructietafel. Geen DOM, testbaar met node.
// Opbouw: de fasen van expliciete directe instructie (EDI) zoals de NRO-leidraad "Differentiatie als sleutel
// voor gelijke kansen" (Bosker e.a., 2021, p. 25-26) ze samenvat, aangevuld met Rosenshine (2012),
// "Principles of Instruction". Differentiatie is convergent: zelfde doel, extra instructie aan een
// instructietafel, verdieping op hetzelfde doel. Leerlinggegevens komen er niet aan te pas.
(function (root) {
  'use strict';

  const DOELGROEPEN = {
    lager: {
      naam: 'Lager onderwijs',
      uitleg: ['Toon elke stap ook met een prent of met materiaal', 'Moeilijke woorden op het bord, met een tekening'],
      instap: ['Stappenkaart met prent per stap', 'Materiaal om vast te nemen waar het kan'],
      kern: ['Verbetersleutel op een vaste plek in de klas'],
      uitdaging: ['Maak zelf een vraag voor een klasgenoot, met de oplossing erbij'],
      tip: 'Hou elke uitlegstap kort en laat meteen iets doen op het wisbordje.',
    },
    sec1: {
      naam: 'Secundair 1e graad',
      uitleg: ['Moeilijke begrippen op het bord laten staan', 'Uitgewerkt voorbeeld zichtbaar laten tijdens het oefenen'],
      instap: ['Stappenkaart', 'Uitgewerkt voorbeeld naast de oefening', 'Woordenlijstje met de moeilijke begrippen'],
      kern: ['Verbetersleutel om zelf na te kijken'],
      uitdaging: ['Pas toe in een nieuwe situatie', 'Leg het schriftelijk uit aan iemand die afwezig was'],
      tip: 'Laat leerlingen hun plek niet op gevoel kiezen. De checkvraag beslist, jij stuurt bij.',
    },
    sec23: {
      naam: 'Secundair 2e en 3e graad',
      uitleg: ['Schrijf de denkstappen naast het voorbeeld', 'Benoem de typische fout die je verwacht'],
      instap: ['Uitgewerkt voorbeeld met de denkstappen erbij', 'Korte herhaling van de voorkennis'],
      kern: ['Verbetersleutel of oplossingen achteraan'],
      uitdaging: ['Vergelijk twee oplossingen of bronnen', 'Bedenk een tegenvoorbeeld', 'Maak een examenvraag met sleutel'],
      tip: 'Verdieping is een moeilijkere vraag over hetzelfde doel. Meer oefeningen van hetzelfde soort is geen verdieping.',
    },
    buso: {
      naam: 'Buitengewoon secundair onderwijs (BuSO)',
      uitleg: ['Eén stap tegelijk, met pictogram', 'Zeg het, toon het en laat het meteen doen', 'Timer zichtbaar op het bord'],
      instap: ['Eén opdracht per kaart, met pictogram', 'Stappenkaart in eenvoudige taal', 'Voordoen, samen doen, alleen doen'],
      kern: ['Afvinklijstje per stap', 'Vaste plek en vast materiaal'],
      uitdaging: ['Help een klasgenoot met de stappenkaart', 'Doe de taak in een nieuwe situatie (andere ruimte, ander materiaal)'],
      tip: 'Korte zinnen en één opdracht tegelijk. Zorgnoden van leerlingen horen niet in dit plan.',
    },
    avond: {
      naam: 'Volwassenenonderwijs (avond)',
      uitleg: ['Voorbeeld uit het werk of het dagelijkse leven', 'Vraag eerst wat ze er al van weten uit ervaring'],
      instap: ['Uitgewerkt voorbeeld uit het dagelijkse leven of het werk', 'Korte herhaling van wat nodig is'],
      kern: ['Oplossingen om zelf te checken', 'Opdracht die je thuis kan afwerken als de tijd op is'],
      uitdaging: ['Pas toe op je eigen werk of situatie', 'Leg uit hoe je het op je werk zou doen'],
      tip: 'Spreek volwassenen aan als volwassenen en vertrek van hun ervaring.',
    },
    hoger: {
      naam: 'Hoger onderwijs',
      uitleg: ['Maak de redenering expliciet, ook waarom een andere aanpak niet werkt', 'Kernbegrippen op een rij'],
      instap: ['Uitgewerkt voorbeeld met de redenering', 'Kernbegrippen op een rij'],
      kern: ['Oefenset met feedback'],
      uitdaging: ['Lees een bron of oplossing kritisch', 'Transfer naar een casus uit het werkveld'],
      tip: 'Maak zichtbaar dat de plek tijdelijk is: bij de volgende check kan iedereen wisselen.',
    },
  };

  const PRAKTIJK = {
    uitleg: ['Voordoen op de werkplek (werkbank, keuken, labo), zo dat iedereen het ziet'],
    instap: ['Voordoen op de werkplek, stap voor stap', 'Foto of tekening van het eindresultaat erbij'],
    kern: ['Controlelijst om je werkstuk zelf te checken'],
    uitdaging: ['Werk een variant uit (ander materiaal of andere maat)', 'Leg de veiligheidsregels uit aan een klasgenoot'],
    tip: 'Veiligheid eerst: wie de checkvraag over veiligheid fout heeft, begint aan de instructietafel.',
  };

  // Woorden die je moeilijk kan checken. Enkel een waarschuwing: de planner maakt het plan toch.
  const VAAG = /\b(kennismaken|kennis maken|begrijpen|begrijpt|snappen|snapt|weten|weet|inzien|beseffen|leren kennen|bewust)\b/i;

  // Hoe lang een uitlegstap hoogstens duurt voor er weer samen geoefend wordt (eigen keuze, geen norm).
  const MAX_STAP = 12;
  const MAX_STAP_BUSO = 8;

  function minuten(lesduur, opties) {
    const L = Math.round(Number(lesduur));
    const pauze = L >= 200 ? 15 : L >= 100 ? 10 : 0;
    const netto = L - pauze;
    const voorkennis = Math.max(3, Math.round(netto * 0.08));
    const doel = Math.max(1, Math.round(netto * 0.03));
    const uitleg = Math.max(5, Math.round(netto * 0.18));
    const samen = Math.max(5, Math.round(netto * 0.15));
    const check = Math.max(2, Math.round(netto * 0.05));
    const exit = Math.max(4, Math.round(netto * 0.08));
    const zelfstandig = netto - voorkennis - doel - uitleg - samen - check - exit;
    const max = opties && opties.buso ? MAX_STAP_BUSO : MAX_STAP;
    const rondes = Math.max(1, Math.ceil(uitleg / max));
    return { voorkennis, doel, uitleg, samen, check, zelfstandig, exit, pauze, rondes, totaal: L };
  }

  function schoon(s) {
    return String(s || '').replace(/\s+/g, ' ').trim();
  }

  // "De leerling kan X" wordt "Ik kan X" op de kaarten die de leerling leest.
  function ikKan(doel) {
    const d = schoon(doel).replace(/[.!]+$/, '');
    if (/^ik kan\b/i.test(d)) return `Ik kan ${d.replace(/^ik kan\s*/i, '')}`;
    const m = d.match(/^(?:de|een|elke)\s+(?:leerling|leerlingen|cursist|cursisten|student|studenten|kleuter|kleuters)\s+(?:kan|kunnen)\s+(.+)$/i);
    if (m) return `Ik kan ${m[1]}`;
    return `Doel: ${d}`;
  }

  // Plaats een eventuele pauze op de grens die het dichtst bij het midden van de les ligt,
  // maar nooit tussen de checkvraag en het zelfstandig werk (dan klopt de verdeling niet meer).
  function legPauze(fases, pauze) {
    if (!pauze) return fases;
    const netto = fases.reduce((s, f) => s + f.min, 0);
    const midden = netto / 2;
    let beste = null;
    let tijd = 0;
    fases.forEach((f, i) => {
      if (f.id === 'zelfstandig') {
        const helft = Math.floor(f.min / 2);
        const kand = { i, splits: helft, t: tijd + helft };
        if (helft >= 10 && (!beste || Math.abs(kand.t - midden) < Math.abs(beste.t - midden))) beste = kand;
      }
      tijd += f.min;
      if (i < fases.length - 1 && f.id !== 'check') {
        const kand = { i, splits: 0, t: tijd };
        if (!beste || Math.abs(kand.t - midden) < Math.abs(beste.t - midden)) beste = kand;
      }
    });
    const naCheck = fases.findIndex((f) => f.id === 'check') <= beste.i;
    const p = { id: 'pauze', naam: 'Pauze', min: pauze, differentiatie: '',
      wat: naCheck
        ? 'Echte pauze, weg van het werk. Wie aan de instructietafel zat, begint daarna eerst weer bij jou.'
        : 'Echte pauze, weg van het werk. Na de pauze komt meteen de checkvraag: zo zie je wat echt is blijven hangen.' };
    const uit = fases.slice();
    if (beste.splits) {
      const f = uit[beste.i];
      const a = { ...f, min: beste.splits, naam: `${f.naam} (deel 1)` };
      const b = { ...f, id: 'zelfstandig', min: f.min - beste.splits, naam: `${f.naam} (deel 2)`,
        wat: 'Begin met een korte tussencheck: één vraag aan iedereen. Wie het nu kan, verlaat de instructietafel; wie vastzit, schuift aan.' };
      uit.splice(beste.i, 1, a, p, b);
    } else {
      uit.splice(beste.i + 1, 0, p);
    }
    return uit;
  }

  // invoer: { lesdoel, vak, doelgroep (sleutel), lesduur, praktijk (bool), checkvraag, voorkennis (optioneel) }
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
    const p = invoer.praktijk ? PRAKTIJK : { uitleg: [], instap: [], kern: [], uitdaging: [] };
    const vak = schoon(invoer.vak);
    const check = schoon(invoer.checkvraag);
    const vk = schoon(invoer.voorkennis);
    const leerlingDoel = ikKan(doel);
    const waarschuwingen = [];
    const vaag = doel.match(VAAG);
    if (vaag) waarschuwingen.push(`Je doel bevat "${vaag[0]}". Dat zie je niet aan een antwoord op een wisbordje. Herschrijf het tot iets wat je kan zien: benoemen, uitleggen, berekenen, dateren, zagen.`);
    if (!check) waarschuwingen.push('Je hebt nog geen checkvraag. Maak ze vóór je de uitleg voorbereidt: de rest van de les hangt ervan af.');

    const steunUitleg = [...groep.uitleg, ...p.uitleg].join('; ');
    const rondeUitleg = Math.round(t.uitleg / t.rondes);
    const rondeSamen = Math.round(t.samen / t.rondes);
    const tussencheck = Math.max(5, Math.round(t.zelfstandig / 2));

    let fases = [
      { id: 'voorkennis', naam: 'Terugblik en voorkennis', min: t.voorkennis,
        wat: vk
          ? `Twee of drie korte vragen over wat ze al moeten kunnen: ${vk}. Iedereen schrijft het antwoord op.`
          : 'Twee of drie korte vragen over de vorige les of over wat ze nodig hebben voor vandaag. Iedereen schrijft het antwoord op.',
        differentiatie: 'Wie hier al vastloopt, zie je nu al. Zet die leerlingen tijdens de uitleg dichter bij je en geef hun de stappenkaart of woordenlijst meteen.' },
      { id: 'doel', naam: 'Lesdoel', min: t.doel,
        wat: `Zeg en toon het doel in de taal van de leerling: "${leerlingDoel}". Zeg kort waarom het nuttig is.`,
        differentiatie: 'Eén doel voor iedereen. Laat het de hele les zichtbaar hangen.' },
    ];
    if (t.rondes > 1) {
      fases.push({ id: 'uitleg', naam: `Uitleg en samen oefenen, in ${t.rondes} rondes`, min: t.uitleg + t.samen,
        wat: `Telkens één stap: ongeveer ${rondeUitleg} minuten uitleg en hardop voordoen, dan ongeveer ${rondeSamen} minuten samen oefenen op die stap. Iedereen antwoordt tegelijk (wisbordje, kaartjes). Ga pas naar de volgende stap als zowat acht op tien antwoorden juist zijn.`,
        differentiatie: `Steun voor iedereen tijdens de uitleg: ${steunUitleg}. Stel wie twijfelt een extra vraag. Wie foutloos meedoet, krijgt op het wisbordje een moeilijker variant.` });
    } else {
      fases.push(
        { id: 'uitleg', naam: 'Uitleg en voordoen', min: t.uitleg,
          wat: 'Leg in kleine stappen uit en doe hardop denkend voor. Na elke stap een korte vraag aan iedereen.',
          differentiatie: `Steun voor iedereen: ${steunUitleg}.` },
        { id: 'samen', naam: 'Samen oefenen (begeleide inoefening)', min: t.samen,
          wat: 'Eerst doe jij, dan doen jullie samen, dan doet iedereen er één. Iedereen antwoordt tegelijk (wisbordje, kaartjes). Ga pas verder als zowat acht op tien antwoorden juist zijn.',
          differentiatie: 'Stel wie twijfelt een extra vraag. Wie foutloos meedoet, krijgt op het wisbordje een moeilijker variant.' });
    }
    fases.push(
      { id: 'check', naam: 'Checkvraag: wie kan alleen verder?', min: t.check,
        wat: check
          ? `Iedereen antwoordt tegelijk: "${check}"`
          : 'Eén vraag waarbij elk fout antwoord een typische fout toont. Iedereen antwoordt tegelijk. "Snapt iedereen het?" is geen checkvraag.',
        differentiatie: 'Juist: zelfstandig werken. Fout: naar de instructietafel. Heeft een groot deel van de klas het fout, doe dan eerst nog een ronde samen oefenen met iedereen. Een overvolle instructietafel helpt niemand.' },
      { id: 'zelfstandig', naam: 'Zelfstandig werken en instructietafel', min: t.zelfstandig,
        wat: `Zelfstandig: oefeningen op hetzelfde doel${vak ? ` (${vak})` : ''}. Loop de eerste minuten rond met korte checks, hoogstens een halve minuut per leerling, zodat iedereen goed vertrekt. Na ongeveer ${tussencheck} minuten kijk je opnieuw: wie aan de tafel kan doorschuiven, en wie bij de oefeningen toch vastzit.`,
        differentiatie: 'Instructietafel: twee tot zes leerlingen. Opnieuw uitleggen met een ander voorbeeld, samen één opgave, dan één alleen. Wie het kan, gaat terug naar de oefeningen. Wie de oefeningen af en juist heeft, neemt een verdiepingskaart.' },
      { id: 'exit', naam: 'Exitvraag en terugblik', min: t.exit,
        wat: `Iedereen dezelfde vraag over het doel, op papier of wisbordje. Kijk samen terug naar "${leerlingDoel}".`,
        differentiatie: 'De antwoorden bepalen wie volgende les meteen aan de instructietafel begint. Zet de vraag over een week terug in de terugblik van een les: herhalen helpt onthouden.' });

    fases = legPauze(fases, t.pauze);

    const routes = {
      instap: {
        naam: 'Instructietafel', kleur: 'groen',
        voor: 'Had je de checkvraag nog fout? Kom naar de instructietafel.',
        steunTitel: 'Hulp die je krijgt:',
        opdracht: `Je krijgt de uitleg nog eens, met een ander voorbeeld. Daarna maak je er één samen met de leerkracht en één alleen.\n${leerlingDoel}`,
        steun: [...groep.instap, ...p.instap],
        klaar: 'Lukt het alleen? Ga verder met de oefeningen op je plaats.',
      },
      kern: {
        naam: 'Zelfstandig', kleur: 'geel',
        voor: 'Had je de checkvraag juist? Werk zelfstandig.',
        steunTitel: 'Hulp als je vastzit:',
        opdracht: `Maak de oefeningen${vak ? ` (${vak})` : ''}. Kijk zelf na.\n${leerlingDoel}`,
        steun: [...groep.kern, ...p.kern],
        klaar: 'Alles juist? Neem een verdiepingskaart.',
      },
      uitdaging: {
        naam: 'Verdieping', kleur: 'rood',
        voor: 'Heb je de oefeningen af en juist?',
        steunTitel: 'Kies een opdracht:',
        opdracht: `Hetzelfde doel, maar moeilijker. Kies hieronder een opdracht.\n${leerlingDoel}`,
        steun: [...groep.uitdaging, ...p.uitdaging],
        klaar: 'Klaar? Help iemand bij de oefeningen. Stel een vraag, maar zeg het antwoord niet voor.',
      },
    };

    const tips = [...waarschuwingen, groep.tip];
    if (invoer.praktijk) tips.push(PRAKTIJK.tip);
    tips.push('Wie de terugblik en het samen oefenen foutloos deed, mag na het voordoen al zelfstandig beginnen. Hou die leerlingen wel bij de checkvraag.');
    tips.push('De plek aan de instructietafel geldt voor deze les en dit doel. Schrijf geen namen op het plan.');

    return { ok: true, doelgroep: groep.naam, lesdoel: doel, leerlingDoel, vak, tijd: t, fases, routes, tips, waarschuwingen };
  }

  // Het plan als platte tekst, om te kopiëren naar je eigen lesvoorbereiding.
  function alsTekst(plan) {
    const r = [`Lesdoel: ${plan.lesdoel}`, `${plan.doelgroep}${plan.vak ? ` · ${plan.vak}` : ''} · ${plan.tijd.totaal} minuten`, ''];
    let tijd = 0;
    for (const f of plan.fases) {
      r.push(`${tijd}-${tijd + f.min} min · ${f.naam}`);
      r.push(`  ${f.wat}`);
      if (f.differentiatie) r.push(`  Differentiatie: ${f.differentiatie}`);
      tijd += f.min;
    }
    r.push('', 'Let op:');
    for (const t of plan.tips) r.push(`- ${t}`);
    return r.join('\n');
  }

  const api = { DOELGROEPEN, PRAKTIJK, minuten, maakPlan, ikKan, alsTekst };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Differentiatie = api;
})(typeof window !== 'undefined' ? window : globalThis);
