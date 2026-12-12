// "Correctielog": regels, controle en bestanden. Geen DOM, testbaar met node.
// Idee: ideeënkaart van Tars ("Factcheck je cursus, hou een correctielog bij").
// Alles blijft in het geheugen van de pagina. Bewaren gebeurt met een bestand dat de leraar zelf downloadt.
(function (root) {
  'use strict';

  const SOORTEN = {
    correctie: 'Correctie',
    nuance: 'Nuance',
    nakijken: 'Nog na te kijken',
  };

  const VELDEN = ['waar', 'was', 'wordt', 'soort', 'bron', 'geopend', 'opm'];
  const MAX_REGELS = 1000;
  const MAX_TEKST = 4000;
  const MAX_BESTAND = 2 * 1024 * 1024;

  const NUANCE_SJABLOON = 'Historici schatten dit tussen … en … . Ze verschillen omdat … . In de les zeg ik: …';

  const PROMPT = [
    'Hieronder staat een stuk uit mijn eigen cursus [vak, graad].',
    'Maak een lijst van elke feitelijke bewering (namen, jaartallen, cijfers, oorzaken).',
    'Zet bij elke bewering:',
    '- of ze vaak verkeerd of te kort door de bocht wordt voorgesteld, en waarom;',
    '- welk soort bron ik zelf moet raadplegen om het na te gaan (vakliteratuur, archief, een officiële databank).',
    'Geef geen verbeterde tekst als vaststaand feit.',
    'Noem geen boeken, artikels of links die je niet zeker kent. Weet je het niet, schrijf dan "weet ik niet".',
    'Waar historici het oneens zijn, zeg dat en geef de spreiding, geen enkel getal.',
    '',
    '[plak hier je eigen tekst]',
  ].join('\n');

  const VOORBEELD = [
    {
      waar: 'H3 Industriële revolutie, p. 41',
      was: 'James Watt vond in 1769 de stoommachine uit.',
      wordt: 'De stoommachine van Thomas Newcomen pompte al in 1712 water uit mijnen. Watt patenteerde in 1769 een machine met een aparte condensor, die veel minder brandstof verbruikte.',
      soort: 'correctie',
      bron: 'World History Encyclopedia, "Watt Steam Engine" (worldhistory.org/Watt_Steam_Engine)',
      geopend: true,
      opm: 'Voorbeeld uit mijn eigen cursus.',
    },
    {
      waar: 'H1 Late middeleeuwen, p. 12',
      was: 'Een derde van de Europeanen stierf aan de Zwarte Dood.',
      wordt: 'Historici schatten dat 30 tot 50 % van de bevolking in de getroffen gebieden stierf. Exacte cijfers bestaan niet: kroniekschrijvers overdreven soms.',
      soort: 'nuance',
      bron: 'World History Encyclopedia, "Black Death" (worldhistory.org/Black_Death)',
      geopend: true,
      opm: '',
    },
    {
      waar: 'H1 Late middeleeuwen, p. 18',
      was: 'Aantal gesneuvelde Franse ridders bij de Guldensporenslag (1302).',
      wordt: '',
      soort: 'nakijken',
      bron: '',
      geopend: false,
      opm: 'De cijfers die ik vind, lopen uiteen. Vakliteratuur zoeken.',
    },
  ];

  function tekst(v) {
    if (v === undefined || v === null) return '';
    return String(v).replace(/\r\n?/g, '\n').trim().slice(0, MAX_TEKST);
  }

  // Maakt van om het even wat een geldige regel (enkel bekende velden, enkel tekst).
  function regel(r) {
    r = r || {};
    const soort = Object.prototype.hasOwnProperty.call(SOORTEN, r.soort) ? r.soort : 'correctie';
    return {
      waar: tekst(r.waar),
      was: tekst(r.was),
      wordt: tekst(r.wordt),
      soort,
      bron: tekst(r.bron),
      geopend: r.geopend === true || r.geopend === 'ja',
      opm: tekst(r.opm),
    };
  }

  // Wat moet er minstens in een regel staan?
  function ontbreekt(r) {
    if (!r.waar) return 'waar';
    if (!r.was) return 'was';
    if (r.soort !== 'nakijken' && !r.wordt) return 'wordt';
    return null;
  }

  function tel(regels) {
    const t = { correctie: 0, nuance: 0, nakijken: 0, totaal: regels.length };
    for (const r of regels) t[r.soort] += 1;
    return t;
  }

  const AI_VERWIJZING = /\[\d{1,3}\]|【\d+[^】]*】|\(bron:\s*\?\)|\bbron nodig\b/i;

  // Vaste regels, zonder AI. Geeft een lijst met meldingen: { nr (1-gebaseerd), soort, tekst }.
  function controleer(regels) {
    const uit = [];
    regels.forEach((r, i) => {
      const nr = i + 1;
      if (r.soort === 'nakijken') return; // die lijst is net bedoeld voor wat nog niet rond is
      if (!r.wordt) uit.push({ nr, soort: 'leeg', tekst: `Regel ${nr}: er staat nog geen nieuwe tekst bij "wordt".` });
      if (!r.bron) uit.push({ nr, soort: 'bron', tekst: `Regel ${nr}: geen bron. Zet hem op "nog na te kijken" tot je er een hebt.` });
      else if (!r.geopend) uit.push({ nr, soort: 'geopend', tekst: `Regel ${nr}: je hebt de bron nog niet zelf geopend. Een bron van een chatbot kan verzonnen zijn.` });
      if (AI_VERWIJZING.test(r.wordt)) uit.push({ nr, soort: 'ai', tekst: `Regel ${nr}: in de nieuwe tekst staat een losse verwijzing zoals [1] of "bron nodig". Haal die eruit of vervang ze door de echte bron.` });
    });
    return uit;
  }

  // ---- Bestanden -------------------------------------------------------------

  function naarJson(regels, datum) {
    return JSON.stringify({ soort: 'correctielog', versie: 1, bewaard: datum || '', regels: regels.map(regel) }, null, 2);
  }

  function vanJson(s) {
    let d;
    try { d = JSON.parse(s); } catch (e) { throw new Error('Dit bestand is geen correctielog (geen geldige JSON).'); }
    const lijst = Array.isArray(d) ? d : d && Array.isArray(d.regels) ? d.regels : null;
    if (!lijst) throw new Error('Dit bestand is geen correctielog: er staat geen lijst met regels in.');
    if (lijst.length > MAX_REGELS) throw new Error(`Te veel regels (meer dan ${MAX_REGELS}).`);
    return lijst.filter((r) => r && typeof r === 'object').map(regel);
  }

  const CSV_KOP = ['Waar', 'Was', 'Wordt', 'Soort', 'Bron', 'Bron zelf geopend', 'Opmerking'];

  function csvVeld(v) {
    let s = String(v);
    // Excel voert een cel die met = + - @ begint uit als formule: zet er een apostrof voor.
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return /[";\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  // Puntkomma als scheidingsteken: zo opent Excel met Belgische instellingen het meteen in kolommen.
  function naarCsv(regels) {
    const rijen = [CSV_KOP].concat(regels.map((r) => [r.waar, r.was, r.wordt, SOORTEN[r.soort], r.bron, r.geopend ? 'ja' : 'nee', r.opm]));
    return '﻿' + rijen.map((rij) => rij.map(csvVeld).join(';')).join('\r\n') + '\r\n';
  }

  function leesCsv(s) {
    s = s.replace(/^﻿/, '');
    const sep = (s.split(/\r?\n/)[0].match(/;/g) || []).length >= (s.split(/\r?\n/)[0].match(/,/g) || []).length ? ';' : ',';
    const rijen = [];
    let rij = [], veld = '', inQuote = false;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (inQuote) {
        if (c === '"' && s[i + 1] === '"') { veld += '"'; i++; }
        else if (c === '"') inQuote = false;
        else veld += c;
      } else if (c === '"') inQuote = true;
      else if (c === sep) { rij.push(veld); veld = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && s[i + 1] === '\n') i++;
        rij.push(veld); rijen.push(rij); rij = []; veld = '';
      } else veld += c;
    }
    if (veld !== '' || rij.length) { rij.push(veld); rijen.push(rij); }
    return rijen.filter((r) => r.some((v) => v.trim() !== ''));
  }

  function vanCsv(s) {
    const rijen = leesCsv(s);
    if (!rijen.length) throw new Error('Het bestand is leeg.');
    const kop = rijen[0].map((k) => k.trim().toLowerCase());
    if (kop[0] !== 'waar' || kop[1] !== 'was' || kop[2] !== 'wordt') throw new Error('Dit is geen correctielog: de eerste kolommen moeten Waar, Was en Wordt heten.');
    if (rijen.length - 1 > MAX_REGELS) throw new Error(`Te veel regels (meer dan ${MAX_REGELS}).`);
    const terug = { 'correctie': 'correctie', 'nuance': 'nuance', 'nog na te kijken': 'nakijken' };
    const ontdoe = (v) => (v || '').replace(/^'(?=[=+\-@])/, '');
    return rijen.slice(1).map((r) => regel({
      waar: ontdoe(r[0]), was: ontdoe(r[1]), wordt: ontdoe(r[2]),
      soort: terug[(r[3] || '').trim().toLowerCase()] || 'correctie',
      bron: ontdoe(r[4]), geopend: (r[5] || '').trim().toLowerCase() === 'ja', opm: ontdoe(r[6]),
    }));
  }

  // Herkent het soort bestand aan de inhoud, niet aan de naam.
  function lees(s) {
    if (typeof s !== 'string') throw new Error('Kon het bestand niet lezen.');
    if (s.length > MAX_BESTAND) throw new Error('Dit bestand is te groot voor een correctielog.');
    const t = s.replace(/^﻿/, '').trimStart();
    return t.startsWith('{') || t.startsWith('[') ? vanJson(t) : vanCsv(s);
  }

  const api = { SOORTEN, VELDEN, NUANCE_SJABLOON, PROMPT, VOORBEELD, MAX_BESTAND, regel, ontbreekt, tel, controleer, naarJson, vanJson, naarCsv, vanCsv, lees };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Correctielog = api;
})(typeof window !== 'undefined' ? window : globalThis);
