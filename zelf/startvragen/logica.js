// "Startvragen": rekenwerk en regels los van de pagina, zodat het getest kan worden.
// De tool kent geen leerlingen: ze telt enkel hoeveel handen er bij een vraag omhoog gingen.
(function (root) {
  'use strict';

  const LABELS = [
    { id: 'nu', tekst: 'Deze les (thuisdeel)' },
    { id: 'vorige', tekst: 'Vorige les' },
    { id: 'drie', tekst: '3 weken geleden' },
    { id: 'maanden', tekst: 'Maanden geleden' },
  ];
  const MAX_VRAGEN = 12;
  const MAX_TEKST = 400;
  const MAX_BESTAND = 100000; // bytes
  const ACTIES = [
    'Eerst die vragen herhalen met uitleg (ongeveer 5 minuten), daarna verder met de les.',
    'Leerlingen leggen het aan elkaar uit en we tellen opnieuw.',
    'Verder met de les. De vraag komt volgende week terug.',
  ];
  // De 70 % is een aanname: een beginwaarde die de leraar zelf verandert, geen norm.
  const STANDAARD_REGEL = { drempel: 70, minNietGehaald: 1, actie: ACTIES[0] };

  // Verzonnen voorbeeld (geschiedenis), duidelijk als voorbeeld gemerkt in de pagina.
  const VOORBEELD = [
    { label: 'nu', vraag: 'Wat is de Industriële Revolutie?', antwoord: 'De overgang van handwerk naar fabrieken met machines.', uitleg: 'Het gaat om de manier van produceren, niet om één uitvinding.' },
    { label: 'nu', vraag: 'Waarom begon ze in Groot-Brittannië?', antwoord: 'Kolen, ijzer en kapitaal waren er dichtbij elkaar.', uitleg: 'Meerdere oorzaken samen, geen enkele alleen.' },
    { label: 'nu', vraag: 'Noem één gevolg voor gewone gezinnen.', antwoord: 'Bijvoorbeeld werk in de fabriek en wonen in de stad.', uitleg: 'Meerdere antwoorden zijn juist.' },
    { label: 'vorige', vraag: 'Wat is een bron in geschiedenis?', antwoord: 'Alles wat ons iets vertelt over het verleden.', uitleg: 'Ook een foto of een gebouw is een bron.' },
    { label: 'drie', vraag: 'Wat betekent "primaire bron"?', antwoord: 'Een bron uit de tijd zelf.', uitleg: 'Een handboek achteraf is een secundaire bron.' },
    { label: 'maanden', vraag: 'Wat is het verschil tussen oorzaak en aanleiding?', antwoord: 'Een oorzaak ligt dieper en duurt langer, een aanleiding is de vonk.', uitleg: 'Denk aan een lont en een vuurtje.' },
  ];

  function tekst(v, naam, verplicht) {
    if (typeof v !== 'string') throw new Error(`${naam} moet tekst zijn.`);
    const t = v.trim();
    if (verplicht && !t) throw new Error(`${naam} is leeg.`);
    if (t.length > MAX_TEKST) throw new Error(`${naam} is langer dan ${MAX_TEKST} tekens.`);
    return t;
  }

  function schoonVragen(lijst) {
    if (!Array.isArray(lijst) || !lijst.length) throw new Error('Er staat geen enkele vraag in.');
    if (lijst.length > MAX_VRAGEN) throw new Error(`Maximaal ${MAX_VRAGEN} vragen.`);
    const labelIds = LABELS.map((l) => l.id);
    return lijst.map((x, i) => {
      if (!x || typeof x !== 'object') throw new Error(`Vraag ${i + 1} is geen vraag.`);
      const label = labelIds.includes(x.label) ? x.label : 'nu';
      return {
        label,
        vraag: tekst(x.vraag, `De vraag bij nummer ${i + 1}`, true),
        antwoord: tekst(x.antwoord, `Het antwoord bij vraag ${i + 1}`, true),
        uitleg: tekst(x.uitleg === undefined ? '' : x.uitleg, `De uitleg bij vraag ${i + 1}`, false),
      };
    });
  }

  function schoonRegel(r) {
    const o = r && typeof r === 'object' ? r : {};
    const drempel = Number(o.drempel === undefined ? STANDAARD_REGEL.drempel : o.drempel);
    const min = Number(o.minNietGehaald === undefined ? STANDAARD_REGEL.minNietGehaald : o.minNietGehaald);
    if (!Number.isInteger(drempel) || drempel < 1 || drempel > 100) throw new Error('De drempel moet een geheel getal van 1 tot 100 zijn.');
    if (!Number.isInteger(min) || min < 1 || min > 3) throw new Error('Het aantal vragen waarbij je ingrijpt, ligt tussen 1 en 3.');
    const actie = tekst(o.actie === undefined ? '' : o.actie, 'Wat je dan doet', false) || STANDAARD_REGEL.actie;
    return { drempel, minNietGehaald: min, actie };
  }

  // Hoeveel vragen en welke: 'thuis' = de eerste drie van deze les;
  // 'gespreid' = één van deze les, één van vorige les en één oudere (3 weken of maanden).
  // `rnd` geeft een getal in [0, 1) en kan in de test vast staan.
  function kiesVragen(bank, modus, rnd) {
    const r = rnd || Math.random;
    const uit = (lijst) => (lijst.length ? [lijst[Math.floor(r() * lijst.length)]] : []);
    const van = (...ids) => bank.filter((v) => ids.includes(v.label));
    if (modus === 'gespreid') return [...uit(van('nu')), ...uit(van('vorige')), ...uit(van('drie', 'maanden'))];
    return van('nu').slice(0, 3);
  }

  function pct(juist, klas) { return Math.round((100 * juist) / klas); }

  function geldigeTelling(n, klas) { return Number.isInteger(n) && n >= 0 && n <= klas; }

  // tellingen: aantal leerlingen met het juiste antwoord per vraag.
  function uitslag(gekozen, tellingen, klas, regel) {
    const re = schoonRegel(regel);
    if (!Number.isInteger(klas) || klas < 1 || klas > 60) throw new Error('Het aantal leerlingen ligt tussen 1 en 60.');
    if (tellingen.length !== gekozen.length) throw new Error('Er ontbreekt een telling.');
    const rijen = gekozen.map((v, i) => {
      if (!geldigeTelling(tellingen[i], klas)) throw new Error(`Telling bij vraag ${i + 1} klopt niet.`);
      const juist = tellingen[i];
      return { vraag: v.vraag, label: v.label, juist, pct: pct(juist, klas), gehaald: juist * 100 >= re.drempel * klas };
    });
    const niet = rijen.filter((x) => !x.gehaald);
    const ingrijpen = niet.length >= Math.min(re.minNietGehaald, rijen.length) && niet.length > 0;
    const t = rijen.length;
    let zin;
    if (!niet.length) {
      zin = `Bij alle ${t} vragen had minstens ${re.drempel} % van de klas het juist. Jouw regel grijpt dan niet in: verder met de les.`;
    } else if (ingrijpen) {
      zin = `Bij ${niet.length} van de ${t} vragen had minder dan ${re.drempel} % van de klas het juist. Jouw regel: ${re.actie}`;
    } else {
      zin = `Bij ${niet.length} van de ${t} vragen had minder dan ${re.drempel} % van de klas het juist. Jij grijpt in vanaf ${re.minNietGehaald}, dus: verder met de les.`;
    }
    return { rijen, nietGehaald: niet.length, ingrijpen, zin, regel: re };
  }

  function exporteer(bank, regel) {
    return JSON.stringify({ tool: 'startvragen', versie: 1, regel: schoonRegel(regel), vragen: schoonVragen(bank) }, null, 2);
  }

  function importeer(inhoud) {
    if (typeof inhoud !== 'string' || inhoud.length > MAX_BESTAND) throw new Error('Dit bestand is te groot of geen tekstbestand.');
    let data;
    try { data = JSON.parse(inhoud); } catch { throw new Error('Dit is geen bestand van Startvragen.'); }
    if (!data || data.tool !== 'startvragen' || data.versie !== 1) throw new Error('Dit is geen bestand van Startvragen.');
    return { vragen: schoonVragen(data.vragen), regel: schoonRegel(data.regel) };
  }

  const api = { LABELS, MAX_VRAGEN, MAX_TEKST, ACTIES, STANDAARD_REGEL, VOORBEELD, schoonVragen, schoonRegel, kiesVragen, pct, uitslag, exporteer, importeer };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Startvragen = api;
})(typeof window !== 'undefined' ? window : globalThis);
