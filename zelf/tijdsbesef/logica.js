// "Hoe ver is lang geleden?": rekenwerk los van de pagina, zodat het getest kan worden.
// Jaren als gehele getallen: negatief = voor Christus. Er bestaat geen jaar 0:
// van 1 v.C. naar 1 n.C. is één jaar.
(function (root) {
  'use strict';

  // Elke datum met de bron die we zelf openden (12/12/2026).
  const GEBEURTENISSEN = [
    { id: 'piramide', beeld: 'beelden/piramide.svg', label: 'Cheops', kort: 'de piramide van Cheops', titel: 'De piramide van Cheops wordt gebouwd', jaar: -2560, ca: true,
      bron: 'https://www.worldhistory.org/Great_Pyramid_of_Giza/' },
    { id: 'mammoet', beeld: 'beelden/mammoet.svg', label: 'mammoets', kort: 'de laatste mammoets', titel: 'De laatste mammoets sterven uit (Wrangeleiland)', jaar: -2000, ca: true,
      bron: 'https://www.helsinki.fi/en/luomus/news/last-mammoths-died-remote-island',
      noot: 'Bron: "4000 jaar geleden". Afgerond naar ca. 2000 v.C.' },
    { id: 'cleopatra', beeld: 'beelden/cleopatra.svg', label: 'Cleopatra', kort: 'Cleopatra', titel: 'Cleopatra sterft', jaar: -30, ca: false,
      bron: 'https://www.worldhistory.org/Cleopatra_VII/' },
    { id: 'karel', beeld: 'beelden/kroon.svg', label: 'Karel', kort: 'Karel de Grote', titel: 'Karel de Grote wordt keizer', jaar: 800, ca: false,
      bron: 'https://www.worldhistory.org/Charlemagne/' },
    { id: 'drukpers', beeld: 'beelden/drukpers.svg', label: 'drukpers', kort: 'de drukpers', titel: 'De drukpers van Gutenberg draait', jaar: 1450, ca: true,
      bron: 'https://www.worldhistory.org/Johannes_Gutenberg/' },
    { id: 'belgie', beeld: 'beelden/belgie.svg', label: 'België', kort: 'het ontstaan van België', titel: 'België wordt onafhankelijk', jaar: 1830, ca: false,
      bron: 'https://www.dekamer.be/kvvcr/pdf_sections/pri/fiche/en_01_00.pdf' },
    { id: 'maan', beeld: 'beelden/maan.svg', label: 'maan', kort: 'de maanlanding', titel: 'De eerste mens op de maan', jaar: 1969, ca: false,
      bron: 'https://www.nasa.gov/history/apollo-11/' },
  ];

  // "Wist je dat"-vergelijkingen: welk middelste punt ligt dichter bij welk ander?
  const VERRASSINGEN = [
    ['piramide', 'cleopatra', 'maan'],
    ['piramide', 'mammoet', 'cleopatra'],
    ['cleopatra', 'karel', 'maan'],
  ];

  /** Jaar naar een doorlopende tijdas zonder jaar 0. */
  function as(jaar) {
    if (!Number.isInteger(jaar) || jaar === 0) throw new Error(`ongeldig jaar: ${jaar}`);
    return jaar < 0 ? jaar + 1 : jaar;
  }

  /** Aantal jaren tussen twee jaartallen, altijd positief. */
  function afstand(a, b) {
    return Math.abs(as(b) - as(a));
  }

  function jaarTekst(jaar, ca) {
    const t = jaar < 0 ? `${-jaar} v.C.` : `${jaar}`;
    return ca ? `ca. ${t}` : t;
  }

  /** Plaats van een jaar op een balk van `van` tot `tot`, als getal van 0 tot 1. */
  function positie(jaar, van, tot) {
    const p = (as(jaar) - as(van)) / (as(tot) - as(van));
    return Math.min(1, Math.max(0, p));
  }

  /** Feedback op een schatting, vriendelijk en eerlijk. */
  function beoordeelSchatting(gok, echt) {
    const fout = afstand(gok, echt);
    let oordeel;
    if (fout <= 100) oordeel = 'Raak!';
    else if (fout <= 400) oordeel = 'Goed in de buurt.';
    else if (fout <= 1000) oordeel = 'Nog een eind ernaast.';
    else oordeel = 'Ver ernaast, maar dat overkomt bijna iedereen.';
    const richting = as(gok) < as(echt) ? 'te vroeg' : as(gok) > as(echt) ? 'te laat' : 'precies';
    return { fout, oordeel, richting };
  }

  /** Zin die de verrassing uitlegt: ligt b dichter bij a of bij c? (a, b, c in tijdsvolgorde) */
  function verrassing(a, b, c) {
    const ab = afstand(a.jaar, b.jaar);
    const bc = afstand(b.jaar, c.jaar);
    const dichter = bc < ab ? c : a;
    const verder = bc < ab ? a : c;
    const kort = Math.min(ab, bc);
    const lang = Math.max(ab, bc);
    const hoofd = b.kort[0].toUpperCase() + b.kort.slice(1);
    const rel = (x) => (x === a ? 'na' : 'voor');
    return {
      tekst: `${hoofd}: ${kort} jaar ${rel(dichter)} ${dichter.kort}, maar ${lang} jaar ${rel(verder)} ${verder.kort}.`,
      kort,
      lang,
      dichterId: dichter.id,
      verderId: verder.id,
    };
  }

  /** Waar komt elke gebeurtenis op een touw van `lengteCm`? Oudste = 0 cm, `nu` = einde. */
  function touw(lijst, lengteCm, nu) {
    if (!(lengteCm > 0)) throw new Error('lengte moet groter dan 0 zijn');
    const gesorteerd = [...lijst].sort((x, y) => as(x.jaar) - as(y.jaar));
    const van = gesorteerd[0].jaar;
    return gesorteerd.map((g) => ({
      ...g,
      cm: Math.round(positie(g.jaar, van, nu) * lengteCm),
    }));
  }

  /** Twee gebeurtenissen vergelijken in begrijpbare maten. */
  function vergelijk(a, b) {
    const jaren = afstand(a.jaar, b.jaar);
    return {
      jaren,
      generaties: Math.round(jaren / 25),
      meterBijMmPerJaar: Math.round(jaren / 100) / 10, // 1 jaar = 1 mm
    };
  }

  const api = { GEBEURTENISSEN, VERRASSINGEN, as, afstand, jaarTekst, positie, beoordeelSchatting, verrassing, touw, vergelijk };
  root.Tijdsbesef = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
