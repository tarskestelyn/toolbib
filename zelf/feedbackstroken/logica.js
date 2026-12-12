// "Feedbackstroken": rubriek, voorbeelden, taal-check en link. Geen DOM, testbaar met node.
// Model: drie vragen van Hattie & Timperley (2007): waar moet je heen, waar sta je, wat is je volgende stap.
// De taal-check is een vaste woordenlijst, geen AI. Er komt nooit een leerlingnaam of score in.
(function (root) {
  'use strict';

  const MAX_CRITERIA = 4;
  const NIVEAUS = 3;
  const MAX_TEKST = 300; // tekens per veld
  const MAX_KORT = 120;

  const n = (zie, stap) => ({ zie, stap });

  const VOORBEELDEN = [
    {
      id: 'geschiedenis',
      label: 'Geschiedenis, 2e graad: een bron analyseren',
      rubriek: {
        taak: 'Bronanalyse',
        doel: 'Ik kan uit een historische bron afleiden wat de maker wou zeggen, en dat onderbouwen.',
        criteria: [
          { naam: 'De bron situeren', niveaus: [
            n('Je noemt niet wie de bron maakte of wanneer.', 'Zoek in het bijschrift wie, wanneer en waar. Schrijf die drie dingen boven je antwoord.'),
            n('Je noemt wie en wanneer, maar niet waarom de bron gemaakt is.', 'Schrijf één zin: voor wie maakte de maker dit, en wat wou hij bereiken?'),
            n('Je situeert de bron en legt uit wat de maker wou bereiken.', 'Leg uit hoe dat doel kleurt wat er in de bron staat. Wat laat de maker weg?'),
          ] },
          { naam: 'Onderbouwen met de bron', niveaus: [
            n('Je beweringen staan er zonder verwijzing naar de bron.', 'Zet bij elke bewering een citaat of detail uit de bron, met het regelnummer.'),
            n('Je citeert, maar zegt niet wat het citaat bewijst.', 'Schrijf na elk citaat een zin die begint met "Dit toont dat ...".'),
            n('Elke bewering heeft een citaat en een uitleg.', 'Zoek één detail in de bron dat je bewering nuanceert, en verwerk het in je antwoord.'),
          ] },
          { naam: 'Kennis uit de les', niveaus: [
            n('Je gebruikt geen begrippen uit de les.', 'Noteer twee begrippen uit de les die bij deze periode horen, en gebruik ze in je antwoord.'),
            n('Je noemt de periode, maar verbindt ze niet met de bron.', 'Schrijf één zin die uitlegt waarom deze bron in die periode past.'),
            n('Je verbindt de bron met wat er in die periode gebeurde.', 'Leg je bron naast een andere bron uit dezelfde periode. Zegt die hetzelfde?'),
          ] },
        ],
      },
    },
    {
      id: 'nederlands',
      label: 'Nederlands, 1e graad: een formele mail',
      rubriek: {
        taak: 'Mail aan een organisatie',
        doel: 'Ik kan een korte, beleefde mail schrijven met een duidelijke vraag.',
        criteria: [
          { naam: 'Aanspreking en slot', niveaus: [
            n('Je mail begint zonder aanspreking of eindigt zonder groet en naam.', 'Zet "Geachte" of "Beste" bovenaan, en eindig met "Met vriendelijke groeten" en je voornaam.'),
            n('Aanspreking en slot staan er, maar de toon is die van een berichtje aan een vriend.', 'Onderstreep twee woorden die je in een sms zou gebruiken, en vervang ze door een beleefder woord.'),
            n('Aanspreking, toon en slot passen bij een mail aan een organisatie.', 'Lees je mail hardop. Schrap één zin die niets toevoegt.'),
          ] },
          { naam: 'Duidelijke vraag', niveaus: [
            n('De lezer weet na je mail niet wat je wil.', 'Schrijf je vraag in één zin die eindigt op een vraagteken, en zet ze in de eerste alinea.'),
            n('Je vraag staat er, maar verstopt tussen andere zinnen.', 'Zet je vraag in een aparte alinea, direct na de begroeting.'),
            n('Je vraag is meteen duidelijk.', 'Voeg toe tegen wanneer je een antwoord nodig hebt, en waarom.'),
          ] },
          { naam: 'Werkwoorden juist gespeld', niveaus: [
            n('In je mail staan drie of meer fouten tegen werkwoordspelling.', 'Duid alle werkwoorden aan met een markeerstift en controleer ze met het stappenplan uit de les.'),
            n('Er staan één of twee fouten tegen werkwoordspelling in.', 'Zoek de werkwoorden in de tegenwoordige tijd. Controleer bij elk: ik-vorm + t?'),
            n('Je werkwoorden zijn juist gespeld.', 'Controleer ook de voltooide deelwoorden met het ezelsbruggetje uit de les.'),
          ] },
        ],
      },
    },
    {
      id: 'wetenschappen',
      label: 'Wetenschappen: een proefverslag',
      rubriek: {
        taak: 'Proefverslag',
        doel: 'Ik kan een proef zo beschrijven dat iemand anders ze kan herhalen en mijn besluit kan controleren.',
        criteria: [
          { naam: 'Hypothese', niveaus: [
            n('Er staat geen verwachting voor de proef.', 'Schrijf één zin met "Ik verwacht dat ..., omdat ...".'),
            n('Je verwachting staat er, maar zonder reden.', 'Vul je zin aan met "omdat ..." en gebruik een begrip uit de les.'),
            n('Je verwachting is duidelijk en je geeft een reden.', 'Schrijf erbij welk meetresultaat je hypothese zou weerleggen.'),
          ] },
          { naam: 'Meetresultaten', niveaus: [
            n('Je metingen staan los in de tekst.', 'Zet je metingen in een tabel met een kolom per grootheid.'),
            n('Je tabel staat er, maar zonder eenheden.', 'Zet de eenheid in de kop van elke kolom, tussen haakjes.'),
            n('Je tabel is volledig, met eenheden.', 'Teken een grafiek bij je tabel en kies zelf welke grootheid op welke as komt.'),
          ] },
          { naam: 'Besluit', niveaus: [
            n('Je besluit herhaalt wat je deed, niet wat je vond.', 'Begin je besluit met "Uit de metingen blijkt dat ...".'),
            n('Je besluit zegt wat je vond, maar niet of je hypothese klopte.', 'Schrijf één zin: klopte mijn verwachting, ja of nee, en welke meting toont dat?'),
            n('Je besluit verwijst naar je metingen en je hypothese.', 'Noem één ding dat je meting onnauwkeurig kan maken, en hoe je dat de volgende keer aanpakt.'),
          ] },
        ],
      },
    },
  ];

  function kopie(o) { return JSON.parse(JSON.stringify(o)); }

  function leegCriterium() {
    return { naam: '', niveaus: Array.from({ length: NIVEAUS }, () => n('', '')) };
  }

  function leeg() {
    return { taak: '', doel: '', criteria: [leegCriterium()] };
  }

  function voorbeeld(id) {
    const v = VOORBEELDEN.find((x) => x.id === id) || VOORBEELDEN[0];
    return kopie(v.rubriek);
  }

  // Maakt van om het even wat (bestand, link) een geldige rubriek, of null.
  // Enkel tekst, ingekort; nooit iets wat als code kan uitgevoerd worden (de pagina gebruikt textContent).
  function tekst(x, max) {
    return typeof x === 'string' ? x.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').slice(0, max) : '';
  }
  function normaliseer(o) {
    if (!o || typeof o !== 'object' || !Array.isArray(o.criteria)) return null;
    const crit = o.criteria.slice(0, MAX_CRITERIA).map((c) => {
      const niv = Array.isArray(c && c.niveaus) ? c.niveaus : [];
      return {
        naam: tekst(c && c.naam, MAX_KORT),
        niveaus: Array.from({ length: NIVEAUS }, (_, i) => n(tekst(niv[i] && niv[i].zie, MAX_TEKST), tekst(niv[i] && niv[i].stap, MAX_TEKST))),
      };
    });
    if (!crit.length) return null;
    return { taak: tekst(o.taak, MAX_KORT), doel: tekst(o.doel, MAX_TEKST), criteria: crit };
  }

  // Link: de rubriek staat achter het #-teken (base64url van JSON). Dat deel stuurt een browser niet naar de server.
  function naarB64(s) {
    const bytes = new TextEncoder().encode(s);
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function vanB64(s) {
    const b = s.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b + '==='.slice((b.length + 3) % 4));
    return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  }
  function codeer(r) {
    return 'r=' + naarB64(JSON.stringify({ v: 1, ...normaliseer(r) }));
  }
  function decodeer(hash) {
    const m = /(?:^#?|&)r=([A-Za-z0-9_-]+)/.exec(hash || '');
    if (!m || m[1].length > 20000) return null;
    try { return normaliseer(JSON.parse(vanB64(m[1]))); } catch { return null; }
  }

  // Taal-check: een woordenlijst die op typische valkuilen wijst. Geen AI, en hij kan zich vergissen.
  const VAAG = /\b(beter|meer|harder|netter|nauwkeuriger|zorgvuldiger|grondiger|duidelijker|uitgebreider)\b/i;
  const LOF = /\b(goed zo|super|knap|proficiat|mooi zo|top|prima|bravo|chapeau)\b/i;
  const OORDEEL = /\b(goed|slecht|zwak|sterk|onvoldoende|voldoende|uitstekend|fout)\b/i;
  const SCORE = /(\d+\s*\/\s*\d+|\bpunten?\b|\d+\s*%|\bscore\b|\bcijfer\b)/i;
  const ALGEMEEN = /^(let (beter )?op|oefen( nog)?( wat)?( meer)?|studeer|herlees( je werk)?|doe je best|werk verder)\.?$/i;

  function woorden(s) { return (s.trim().match(/\S+/g) || []).length; }

  function check(r) {
    const tips = [];
    const zeg = (plek, tekst) => tips.push({ plek, tekst });
    if (!r.doel.trim()) zeg('doel', 'Vul het doel in: waar moet de leerling heen? Bijvoorbeeld "Ik kan ...".');
    else if (!/^ik\b/i.test(r.doel.trim())) zeg('doel', 'Schrijf het doel vanuit de leerling: "Ik kan ...". Dan leest het als een richting.');
    r.criteria.forEach((c, ci) => {
      const wie = c.naam.trim() || `Criterium ${ci + 1}`;
      if (!c.naam.trim()) zeg(`c${ci}-naam`, `${wie}: geef het criterium een korte naam.`);
      const stappen = new Set();
      c.niveaus.forEach((niv, ni) => {
        const waar = `${wie}, niveau ${ni + 1}`;
        if (!niv.zie.trim()) zeg(`c${ci}-n${ni}-zie`, `${waar}: beschrijf wat je in het werk ziet.`);
        else {
          if (SCORE.test(niv.zie)) zeg(`c${ci}-n${ni}-zie`, `${waar}: hier staat een score of cijfer. Beschrijf wat je in het werk ziet.`);
          else if (OORDEEL.test(niv.zie)) zeg(`c${ci}-n${ni}-zie`, `${waar}: "${niv.zie.match(OORDEEL)[0]}" is een oordeel. Beschrijf liever wat je concreet ziet.`);
        }
        const s = niv.stap.trim();
        if (!s) zeg(`c${ci}-n${ni}-stap`, ni === NIVEAUS - 1
          ? `${waar}: ook wie er al staat, krijgt een volgende stap (verdiepen of uitbreiden).`
          : `${waar}: de volgende stap ontbreekt.`);
        else {
          if (LOF.test(s)) zeg(`c${ci}-n${ni}-stap`, `${waar}: lof is geen stap. Zeg wat de leerling nu doet.`);
          else if (SCORE.test(s)) zeg(`c${ci}-n${ni}-stap`, `${waar}: laat scores weg uit de stap.`);
          else if (ALGEMEEN.test(s) || woorden(s) < 4) zeg(`c${ci}-n${ni}-stap`, `${waar}: "${s}" is te algemeen. Wat doet de leerling precies, en waar in het werk?`);
          else if (VAAG.test(s) && woorden(s) < 9) zeg(`c${ci}-n${ni}-stap`, `${waar}: "${s.match(VAAG)[0]}" is vaag. Beschrijf één handeling die de leerling kan zetten.`);
          if (stappen.has(s.toLowerCase())) zeg(`c${ci}-n${ni}-stap`, `${waar}: dezelfde stap als op een ander niveau. Elk niveau vraagt een eigen stap.`);
          stappen.add(s.toLowerCase());
        }
      });
    });
    return tips;
  }

  // Hoeveel stroken passen er op een A4 (staand)? Schatting op basis van het aantal criteria.
  function perPagina(soort, aantalCriteria) {
    if (soort === 'mini') return 3;
    if (soort === 'leeg') return 4;
    return aantalCriteria <= 2 ? 3 : 2;
  }

  function bestandsnaam(r) {
    const basis = (r.taak || 'rubriek').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'rubriek';
    return `feedbackstroken-${basis}.json`;
  }

  const api = { MAX_CRITERIA, NIVEAUS, VOORBEELDEN, leeg, leegCriterium, voorbeeld, normaliseer, codeer, decodeer, check, perPagina, bestandsnaam };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Feedbackstroken = api;
})(typeof window !== 'undefined' ? window : globalThis);
