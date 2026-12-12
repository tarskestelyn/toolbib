// "Open schema maken": rekenwerk en controles los van de pagina, zodat ze getest kunnen worden.
// Er wordt niets opgeslagen of verstuurd. De checklist is een eenvoudige tekstcontrole, geen AI.
(function (root) {
  'use strict';

  const GRENZEN = { rijenMin: 1, rijenMax: 6, doelenMax: 4, lijnenMin: 2, lijnenMax: 8, tekstMax: 300, cursusMax: 20000, bestandMax: 100000 };

  // Ingevuld voorbeeld. Rij 4 is bewust een invulrij, zodat de checklist meteen iets toont.
  const VOORBEELD = {
    onderwerp: 'De industriële revolutie in Groot-Brittannië',
    lesvraag: 'Waarom begon de industriële revolutie in Groot-Brittannië?',
    doelen: [
      'Ik kan drie redenen geven waarom de industrialisering in Groot-Brittannië begon.',
      'Ik kan uitleggen hoe het werk veranderde van thuis naar de fabriek.',
      'Ik kan een oorzaak en een gevolg aan elkaar koppelen.',
    ],
    rijen: [
      { hint: 'Welke grondstoffen had Groot-Brittannië in de eigen bodem? Waarom had een fabriek die nodig?', lijnen: 4,
        woorden: 'steenkool, ijzererts, stoommachine', tip: 'Schrijf per grondstof: wat is het, en waarvoor diende het.' },
      { hint: 'Hoe veranderde het werk van een wever toen de machines kwamen? Vergelijk voor en na.', lijnen: 4,
        woorden: 'thuis, fabriek, werkuren, loon', tip: 'Maak twee kolommen: vroeger en nu.' },
      { hint: 'Hoe hingen kolonies en handel samen met de katoenfabrieken? Teken het als een kringetje met pijlen.', lijnen: 4,
        woorden: 'katoen, kolonies, afzetmarkt', tip: 'Begin bij de katoen en volg de weg tot de verkoop.' },
      { hint: 'De stoommachine werd verbeterd door ...', lijnen: 2, woorden: '', tip: '' },
    ],
  };

  const JA_NEE = /^(is|zijn|was|waren|heeft|hebben|had|hadden|kan|kon|konden|kunnen|wordt|worden|werd|werden|moet|moest|mag|mocht|zou|zouden|ben|bestaat|bestond|klopt|vind|vond)\b/;
  const FEIT = /^(wie|wanneer|hoeveel|waar|in welk jaar|welk jaar|hoe heet|hoe heette)\b/;
  const DEFINITIE = /^wat (is|was|zijn|waren|betekent|betekende|bedoelt men met)\b/;
  const VERWERKING = /\b(waarom|hoe|verband|vergelijk\w*|verschil\w*|gevolg\w*|oorza\w*|eigen woorden|teken\w*|orden\w*|rangschik\w*|leg\w* uit|verklaar\w*|voorbeeld\w*|wat zou|wat als|stel dat|kies|beargumenteer\w*|samenhang|hingen? .* samen)\b/;
  const HALVE_ZIN = /(\.\.\.|…|_{2,})/;

  /** Tekst naar een lijst kleine woorden zonder leestekens. */
  function woorden(tekst) {
    return String(tekst || '').toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}\s'-]+/gu, ' ').split(/\s+/).filter(Boolean);
  }

  /** Langste reeks opeenvolgende woorden die in beide teksten staat. Geeft { lengte, stuk }. */
  function overlap(a, b) {
    const x = woorden(a), y = woorden(b).slice(0, 5000);
    if (!x.length || !y.length) return { lengte: 0, stuk: '' };
    let best = 0, eind = 0;
    let vorige = new Array(y.length + 1).fill(0);
    for (let i = 1; i <= x.length; i++) {
      const rij = new Array(y.length + 1).fill(0);
      for (let j = 1; j <= y.length; j++) {
        if (x[i - 1] === y[j - 1]) {
          rij[j] = vorige[j - 1] + 1;
          if (rij[j] > best) { best = rij[j]; eind = i; }
        }
      }
      vorige = rij;
    }
    return { lengte: best, stuk: x.slice(eind - best, eind).join(' ') };
  }

  /**
   * Signalen voor één rij. Elk signaal: { soort: 'let-op' | 'goed', tekst }.
   * De leraar beslist; de tool wijst enkel aan.
   */
  function checkRij(rij, cursus) {
    const hint = String((rij && rij.hint) || '').trim();
    const uit = [];
    if (!hint) return [{ soort: 'let-op', tekst: 'Lege rij: vul een hintvraag in of haal de rij weg.' }];
    const klein = hint.toLowerCase();
    const n = woorden(hint).length;
    if (HALVE_ZIN.test(hint)) {
      uit.push({ soort: 'let-op', tekst: 'Halve zin met puntjes: leerlingen zoeken het ontbrekende woord en vullen het in. Maak er een vraag van, bv. met "waarom" of "hoe".' });
    } else if (JA_NEE.test(klein) && /\?\s*$/.test(hint)) {
      uit.push({ soort: 'let-op', tekst: 'Ja/nee-vraag: één woord volstaat. Vraag erbij: waarom, of hoe weet je dat?' });
    }
    if (DEFINITIE.test(klein) && !VERWERKING.test(klein.replace(DEFINITIE, ''))) {
      uit.push({ soort: 'let-op', tekst: 'Definitievraag: die staat meestal letterlijk in de cursus. Vraag er een eigen voorbeeld bij.' });
    } else if (FEIT.test(klein) && !VERWERKING.test(klein.replace(FEIT, ''))) {
      uit.push({ soort: 'let-op', tekst: 'Vraagt een los feit (wie, wanneer, hoeveel). Prima als opstap, maar zet er een waarom- of hoe-vraag naast.' });
    }
    if (n > 30) uit.push({ soort: 'let-op', tekst: `Lange hintvraag (${n} woorden). Voor zwakke lezers: korter, of zet de uitleg in de tip van de houvast-versie.` });
    const o = overlap(hint, cursus);
    if (o.lengte >= 6) uit.push({ soort: 'let-op', tekst: `${o.lengte} woorden op een rij staan ook zo in je cursustekst: "${o.stuk}". Leerlingen zoeken die zin en schrijven verder over.` });
    const woordenbank = String((rij && rij.woorden) || '').trim();
    if (woordenbank && cursus) {
      const ow = overlap(woordenbank, cursus);
      if (ow.lengte >= 6) uit.push({ soort: 'let-op', tekst: `De kernwoorden bevatten een stuk cursustekst ("${ow.stuk}"). Houd het bij losse woorden.` });
    }
    if (!uit.length && VERWERKING.test(klein)) uit.push({ soort: 'goed', tekst: 'Vraagt verwerking: leerlingen moeten zelf verbinden, vergelijken of verwoorden.' });
    else if (!uit.length) uit.push({ soort: 'goed', tekst: 'Geen signaal gevonden. Kijk zelf of de hint het antwoord niet al weggeeft.' });
    return uit;
  }

  /** Signalen over de les als geheel. */
  function checkLes(les) {
    const uit = [];
    const lv = String(les.lesvraag || '').trim();
    if (!lv) uit.push({ soort: 'let-op', tekst: 'Er staat nog geen lesvraag. Die geeft de rijen een richting en komt onderaan terug.' });
    else if (JA_NEE.test(lv.toLowerCase())) uit.push({ soort: 'let-op', tekst: 'De lesvraag is een ja/nee-vraag. Onderaan moeten leerlingen ze in eigen woorden beantwoorden: een waarom- of hoe-vraag werkt beter.' });
    if (!(les.doelen || []).some((d) => String(d).trim())) uit.push({ soort: 'let-op', tekst: 'Er staan geen doelen. Zonder doelen is er geen zelfcheck onderaan.' });
    return uit;
  }

  /** Aantal schrijflijnen op het blad. In versie B neemt de houvast de plaats van één lijn in (minstens 2). */
  function lijnenVoor(rij, houvast) {
    const heeftHouvast = String(rij.woorden || '').trim() || String(rij.tip || '').trim();
    return houvast && heeftHouvast ? Math.max(GRENZEN.lijnenMin, rij.lijnen - 1) : rij.lijnen;
  }

  function tekst(v, max) {
    if (v === undefined || v === null) return '';
    if (typeof v !== 'string' && typeof v !== 'number') throw new Error('Een veld in het bestand is geen tekst.');
    return String(v).replace(/[\u0000-\u001F\u007F]+/g, ' ').trim().slice(0, max || GRENZEN.tekstMax);
  }

  /** Controleert en schoont een ingeladen bestand op. Gooit een fout met een leesbare melding. */
  function valideer(ruw) {
    if (typeof ruw === 'string') {
      if (ruw.length > GRENZEN.bestandMax) throw new Error('Het bestand is te groot voor een schema.');
      try { ruw = JSON.parse(ruw); } catch { throw new Error('Dit is geen geldig schema-bestand (geen JSON).'); }
    }
    if (!ruw || typeof ruw !== 'object' || ruw.soort !== 'open-schema') throw new Error('Dit bestand komt niet uit "Open schema maken".');
    if (ruw.versie !== 1) throw new Error('Onbekende versie van het bestand.');
    if (!Array.isArray(ruw.rijen) || ruw.rijen.length < GRENZEN.rijenMin) throw new Error('Het bestand bevat geen rijen.');
    const doelen = (Array.isArray(ruw.doelen) ? ruw.doelen : []).slice(0, GRENZEN.doelenMax).map((d) => tekst(d));
    const rijen = ruw.rijen.slice(0, GRENZEN.rijenMax).map((r) => {
      if (!r || typeof r !== 'object') throw new Error('Een rij in het bestand is ongeldig.');
      const l = Math.round(Number(r.lijnen));
      return {
        hint: tekst(r.hint),
        lijnen: Number.isFinite(l) ? Math.min(GRENZEN.lijnenMax, Math.max(GRENZEN.lijnenMin, l)) : 4,
        woorden: tekst(r.woorden, 120),
        tip: tekst(r.tip, 160),
      };
    });
    return { onderwerp: tekst(ruw.onderwerp, 120), lesvraag: tekst(ruw.lesvraag, 200), doelen, rijen };
  }

  /** Het bestand om te bewaren. De cursustekst gaat bewust niet mee. */
  function naarBestand(les) {
    const schoon = valideer({ ...les, soort: 'open-schema', versie: 1 });
    return JSON.stringify({ soort: 'open-schema', versie: 1, ...schoon }, null, 2);
  }

  function bestandsnaam(les) {
    const s = String(les.onderwerp || 'schema').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '') || 'schema';
    return `open-schema-${s}.json`;
  }

  /** Prompt voor de Materiaalchecker, ingevuld met de les. Bedoeld voor eigen lesmateriaal, nooit voor leerlingwerk. */
  function prompt(les, niveau) {
    const doelen = (les.doelen || []).filter((d) => String(d).trim());
    const rijen = (les.rijen || []).filter((r) => String(r.hint).trim());
    return [
      `Je bent een kritische collega. Hieronder staan de hintvragen van een notitieblad voor leerlingen${niveau ? ` (${niveau})` : ''}.`,
      'Bekijk elke hintvraag apart. Kan een leerling het antwoord letterlijk uit de cursus overschrijven, of moet die zelf ordenen, verbinden of verwoorden?',
      'Geef per vraag: 1) overschrijven of verwerken, 2) waarom, in één zin, 3) een betere versie die hetzelfde doel dekt en het antwoord niet weggeeft.',
      'Verzin geen leerstof. Ken je de cursus niet, zeg dat dan.',
      '',
      `Onderwerp: ${les.onderwerp || '[onderwerp]'}`,
      `Lesvraag: ${les.lesvraag || '[lesvraag]'}`,
      'Doelen:',
      ...(doelen.length ? doelen.map((d) => `- ${d}`) : ['- [doel]']),
      'Hintvragen:',
      ...(rijen.length ? rijen.map((r, i) => `${i + 1}. ${r.hint}`) : ['1. [hintvraag]']),
    ].join('\n');
  }

  const api = { GRENZEN, VOORBEELD, woorden, overlap, checkRij, checkLes, lijnenVoor, valideer, naarBestand, bestandsnaam, prompt };
  root.OpenSchema = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
