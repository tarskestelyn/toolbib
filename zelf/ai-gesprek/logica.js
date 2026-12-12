// "Check je AI-gesprek": de rubriek en de beoordeling. Geen DOM, testbaar met node.
// Idee en rubriek: eigen praktijk van Tars (geschiedenisklas). Achtergrond: TEQSA (Lodge e.a., 2023),
// propositie 3: maak het leerproces zichtbaar, dat kan AI minder goed nabootsen.
(function (root) {
  'use strict';

  // Elke lijn: een vraag aan de leerling, drie antwoorden (sterk, op weg, nog niet) met een tip.
  const RUBRIEK = [
    {
      id: 'vragen',
      lijn: 'Eigen vragen',
      vraag: 'Wie bedacht de vragen die je aan de chatbot stelde?',
      opties: [
        { niveau: 'sterk', tekst: 'Ik, voor ik de chat opende.', tip: 'Top. Laat in je verslag zien welke vraag je zelf het sterkst vond en waarom.' },
        { niveau: 'opweg', tekst: 'Ik vroeg de chatbot om ideeën en koos er zelf uit.', tip: 'Schrap de vragen die je niet zelf kan uitleggen, en schrijf er minstens twee bij die van jou komen.' },
        { niveau: 'nognie', tekst: 'De chatbot bedacht ze.', tip: 'Begin opnieuw: schrijf eerst op papier drie vragen waar jij echt het antwoord op wil weten.' },
      ],
    },
    {
      id: 'bijvragen',
      lijn: 'Bijvragen',
      vraag: 'Reageren je volgende vragen op wat de chatbot antwoordde?',
      opties: [
        { niveau: 'sterk', tekst: 'Ja, ik vroeg door op wat me opviel of niet klopte.', tip: 'Goed bezig. Duid in je chat één bijvraag aan waar je iets nieuws door leerde.' },
        { niveau: 'opweg', tekst: 'Soms.', tip: 'Zoek in je chat één antwoord dat je verraste of twijfelachtig vond, en stel daar een bijvraag over: "Hoe weet je dat?" of "Klopt dat voor ...?"' },
        { niveau: 'nognie', tekst: 'Nee, ik stelde mijn lijstje vragen na elkaar.', tip: 'Een interview is een gesprek. Lees elk antwoord en stel minstens twee bijvragen die er echt op ingaan.' },
      ],
    },
    {
      id: 'prompt',
      lijn: 'Eigen opdracht (prompt)',
      vraag: 'Hoe schreef je je eerste opdracht aan de chatbot?',
      opties: [
        { niveau: 'sterk', tekst: 'Zelf, met wie hij moest zijn, wat ik wou en hoe.', tip: 'Sterk. Zet je prompt ook in je verslag, zodat je leerkracht ziet hoe je het aanpakte.' },
        { niveau: 'opweg', tekst: 'Gekopieerd van iemand anders, en wat aangepast.', tip: 'Herschrijf hem in je eigen woorden en voeg toe wat jij wil weten. Wat veranderde er aan de antwoorden?' },
        { niveau: 'nognie', tekst: 'Gekopieerd zonder te veranderen.', tip: 'Schrijf je prompt opnieuw: wie moet de chatbot zijn, wat wil jij te weten komen, en in welke vorm?' },
      ],
    },
    {
      id: 'beeld',
      lijn: 'Beeld',
      vraag: 'Maakte je met de chatbot ook een afbeelding?',
      opties: [
        { niveau: 'sterk', tekst: 'Ja, en ik controleerde of ze klopt met wat ik leerde.', tip: 'Goed. Schrijf er één zin bij: wat klopt er wel en wat niet aan het beeld?' },
        { niveau: 'opweg', tekst: 'Ja, maar ik heb ze niet gecontroleerd.', tip: 'Kijk het beeld na: kleren, gebouwen, voorwerpen. Past alles bij de tijd en plaats? Noteer één fout of twijfel.' },
        { niveau: 'nvt', tekst: 'Nee, dat hoorde niet bij de opdracht.', tip: '' },
      ],
    },
  ];

  // Een extra vraag die niet over punten gaat maar over privacy.
  const PRIVACY = {
    vraag: 'Staat er in je chat iets waaraan iemand jou herkent: je naam, je klas, je school of een foto van jezelf?',
    opties: [
      { id: 'nee', tekst: 'Nee.' },
      { id: 'ja', tekst: 'Ja.' },
      { id: 'weetniet', tekst: 'Ik weet het niet zeker.' },
    ],
  };

  const LABEL = { sterk: 'Sterk', opweg: 'Op weg', nognie: 'Nog niet', nvt: 'Niet van toepassing' };

  // antwoorden: { vragen: 0..2, bijvragen: 0..2, prompt: 0..2, beeld: 0..2, privacy: 'nee'|'ja'|'weetniet' }
  function beoordeel(antwoorden) {
    const lijnen = [];
    for (const r of RUBRIEK) {
      const i = antwoorden[r.id];
      if (i === undefined || i === null || !r.opties[i]) return { compleet: false, ontbreekt: r.id };
      const o = r.opties[i];
      lijnen.push({ id: r.id, lijn: r.lijn, niveau: o.niveau, label: LABEL[o.niveau], tip: o.tip });
    }
    if (!['nee', 'ja', 'weetniet'].includes(antwoorden.privacy)) return { compleet: false, ontbreekt: 'privacy' };
    const telt = lijnen.filter((l) => l.niveau !== 'nvt');
    const nogNiet = telt.filter((l) => l.niveau === 'nognie').length;
    const sterk = telt.filter((l) => l.niveau === 'sterk').length;
    const privacyOk = antwoorden.privacy === 'nee';
    // Geen punten: enkel of je chat klaar is om te delen, en wat je eerst nog doet.
    const klaar = nogNiet === 0 && privacyOk;
    const eerst = [];
    if (!privacyOk) eerst.push('Haal eerst alles weg waaraan iemand jou herkent, of begin een nieuwe chat zonder die gegevens. Deel de link pas daarna. Twijfel je? Vraag het aan je leerkracht of een volwassene.');
    for (const l of telt) if (l.niveau === 'nognie') eerst.push(l.tip);
    let kop;
    if (!privacyOk) kop = 'Nog niet delen: eerst je privacy.';
    else if (klaar && sterk === telt.length) kop = 'Klaar om te delen. Sterk gesprek!';
    else if (klaar) kop = 'Klaar om te delen. Met een paar tips om het sterker te maken.';
    else kop = 'Nog niet klaar. Doe eerst dit:';
    return { compleet: true, klaar, kop, lijnen, eerst, sterk, totaal: telt.length };
  }

  const api = { RUBRIEK, PRIVACY, LABEL, beoordeel };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AiGesprek = api;
})(typeof window !== 'undefined' ? window : globalThis);
