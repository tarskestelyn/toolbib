// Tars' Toolbib: Ideeën & infographics. Bevindingen uit Tars' eigen praktijk (geschiedenisklas, digitale didactiek),
// omgezet in een idee, een voorbeeld of een infographic. Eén object per idee, nieuwste bovenaan.
// Gecontroleerd door `node toolbib/check-zelf.mjs`.
// Regels: nooit namen, werk, punten of citaten van leerlingen of studenten; geen interne documenten van een school of organisatie.
// Een infographic is een eigen beeld in ideeen/beelden/ (bron en licentie in ideeen/beelden/BRONNEN.md).

window.TOOLBIB_IDEEEN = {
  SOORTEN: ['Infographic', 'Idee', 'Voorbeeld'],
  CONTEXTEN: ['Geschiedenisklas', 'Digitale didactiek', 'Algemeen'],

  ideeen: [
    {
      id: 'thuisdeel-komt-terug',
      titel: 'Thuis voorbereid? Begin de les met twee vragen',
      soort: 'Idee',
      context: 'Algemeen',
      bevinding: 'Een voorbereiding thuis (lezen, een clip) wordt vaak niet gedaan als de les er niet op voortbouwt. In mijn eigen lessen werkte een korte check bij de start beter dan een herinnering.',
      idee: 'Start elke les met een korte check op het thuisdeel (twee à drie vragen, leerlingen schrijven eerst en bespreken daarna) en bouw de les erop voort. Schrap geen contacttijd: het thuisdeel vervangt geen lestijd.',
      waarom: 'Met gerichte leesopdrachten plus een online quiz las ongeveer 80 % geregeld vooraf (Heiner e.a., 2014, universiteit). Flipped werkte beter met een quiz bij de start van de les (Hew & Lo, 2018), en had minder effect als contacttijd geschrapt werd (van Alten e.a., 2019).',
      jijBeoordeelt: 'Wat echt zelfstandig kan en wat in de klas moet, en of de check meetelt. Dat punten helpen om het te laten maken, is mijn eigen ervaring en steunt niet op onderzoek.',
      nietVoor: 'Te lange thuisopdrachten, drukke toetsweken, en leerlingen zonder internet of rustige plek thuis.',
      bronnen: [
        ['Heiner, Banet & Wieman (2014)', 'https://doi.org/10.1119/1.4895008'],
        ['Hew & Lo (2018)', 'https://doi.org/10.1186/s12909-018-1144-z'],
        ['van Alten e.a. (2019)', 'https://doi.org/10.1016/j.edurev.2019.05.003'],
      ],
      stappen: ['Thuis: korte clip of tekst', 'Start van de les: twee vragen, eerst schrijven', 'De les bouwt voort op de antwoorden'],
      meer: ['De hele methode: flipped classroom', 'methodes.html#flipped'],
      gecheckt: '2026-12-12',
    },
    {
      id: 'volgnummer-is-niet-anoniem',
      titel: 'Een nummer in plaats van een naam is nog niet anoniem',
      soort: 'Idee',
      context: 'Geschiedenisklas',
      bevinding: 'Wie resultaten van een klas wil bekijken, vervangt namen vaak door een nummer en denkt dat het dan "anoniem" is. Volgens de AVG klopt dat niet. Ik plak zelf geen resultaten in een chatbot om er een oordeel uit te halen.',
      idee: 'Exporteer antwoorden zonder naam of mail. Bekijk ze per vraag, niet per leerling: welke vraag ging in de hele klas fout? Analyseer liefst lokaal, in je spreadsheet. En vraag eerst aan je directie of DPO wat mag.',
      waarom: 'Gepseudonimiseerde gegevens die met extra informatie aan iemand te koppelen zijn, blijven persoonsgegevens (AVG, overweging 26). Je beperkt dus wat je deelt, maar het blijft een verwerking. Anoniem verbeteren beperkt bovendien het halo-effect bij het beoordelen (Malouff e.a., 2013).',
      jijBeoordeelt: 'Elke score en elk grensgeval. Een analyse van de klas zegt iets over je les, niet over één leerling.',
      nietVoor: 'Handgeschreven toetsen, platformen die toch namen tonen, en antwoorden met persoonlijke verhalen: dan is een volgnummer niet genoeg.',
      bronnen: [
        ['AVG, overweging 26 (EUR-Lex)', 'https://eur-lex.europa.eu/legal-content/NL/TXT/HTML/?uri=CELEX:32016R0679'],
        ['Malouff, Emmerton & Schutte (2013)', 'https://doi.org/10.1177/0098628313487425'],
      ],
      stappen: ['Naam en mail weg', 'Nummer in de plaats: nog altijd een persoonsgegeven', 'Dus: afspraken met je school of DPO', 'Kijk per vraag, niet per leerling'],
      meer: ['Hoe ik met leerlingendata omga', 'ai.html#afspraken'],
      gecheckt: '2026-12-12',
    },
    {
      id: 'ai-beeld-zonder-tekst',
      titel: 'AI-beelden: de tekst zet ik er zelf bij',
      soort: 'Idee',
      context: 'Algemeen',
      bevinding: 'AI-beeldtools maken mooie illustraties, maar tekst in het beeld loopt vaak fout. Dat verschilt per tool en per versie.',
      idee: 'Genereer het beeld zonder tekst. Zet de woorden of symbolen er zelf exact bij, en de uitleg als echte tekst onder het beeld, met een alt-tekst.',
      waarom: 'Echte tekst in plaats van tekst in een beeld laat lezers grootte, kleur en lettertype aanpassen, en een schermlezer kan hem voorlezen (WCAG 2.2, succescriterium 1.4.5, niveau AA). Dat beeldtools slecht zijn in tekst, is mijn eigen ervaring.',
      jijBeoordeelt: 'Of het beeld iets uitlegt of alleen decor is, en of het klopt met de leerstof.',
      nietVoor: 'Beelden met mensen die iets vastnemen (handen blijven vaak vreemd), en beelden van herkenbare personen.',
      bronnen: [['WCAG 2.2, 1.4.5 Images of Text (W3C)', 'https://www.w3.org/WAI/WCAG22/Understanding/images-of-text.html']],
      stappen: ['Vraag een beeld zonder tekst', 'Zet woorden en symbolen er zelf bij', 'Uitleg als echte tekst onder het beeld', 'Schrijf een alt-tekst'],
      gecheckt: '2026-12-12',
    },
    {
      id: 'open-schema',
      titel: 'Invulschema\'s werden overgeschreven',
      soort: 'Voorbeeld',
      context: 'Geschiedenisklas',
      bevinding: 'Invulschema\'s met halve zinnen worden perfect ingevuld, maar leerlingen schrijven vooral over. Of open schema\'s dat bij mij echt verminderden, heb ik niet gemeten.',
      idee: 'Vervang het invulskelet door een open rij met een hintvraag, een historische vraag per les en een zelfcheck rood-oranje-groen. De leerling ordent en formuleert zelf.',
      waarom: 'Zelf ordenen en formuleren leidt tot meer leren dan passief overnemen (Fiorella & Mayer, 2016; het ICAP-kader van Chi & Wylie, 2014).',
      jijBeoordeelt: 'Of de opdracht past bij het niveau, en of de hint het antwoord niet weggeeft.',
      nietVoor: 'Zwakke lezers hebben soms juist meer structuur nodig. Bouw dan af: eerst meer houvast, later opener.',
      bronnen: [
        ['Fiorella & Mayer (2016)', 'https://doi.org/10.1007/s10648-015-9348-9'],
        ['Chi & Wylie (2014)', 'https://doi.org/10.1080/00461520.2014.965823'],
      ],
      stappen: ['Invulskelet weg', 'Open rij met een hintvraag', 'Leerling ordent en formuleert', 'Zelfcheck: rood, oranje, groen'],
      meer: ['De hele methode: schema\'s met een open rij', 'methodes.html#open-schema'],
      gecheckt: '2026-12-12',
    },
    // Voorbeeld van een object (inhoud volgt met Tars' ideeënlijsten):
    // {
    //   id: 'kort-id',
    //   titel: 'Titel als hook',
    //   soort: 'Idee',
    //   context: 'Geschiedenisklas',
    //   bevinding: 'Wat Tars zag of leerde, in één of twee zinnen, zonder herkenbare personen.',
    //   idee: 'Wat je ermee doet in je eigen klas.',
    //   beeld: 'ideeen/beelden/kort-id.svg', // optioneel, voor een infographic
    //   waarom: 'Didactische reden, met bron.',
    //   jijBeoordeelt: 'Wat de leerkracht zelf blijft beoordelen.',
    //   nietVoor: 'Waar het niet werkt.',
    //   bronnen: [['Naam van de bron', 'https://...']],
    //   gecheckt: 'JJJJ-MM-DD',
    // },
  ],
};
