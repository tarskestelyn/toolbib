// Tars' Toolbib: de tools die we zelf bouwen. Eén object per tool.
// Gecontroleerd door `node toolbib/check-zelf.mjs` (velden, bronnen, privacy, geen externe scripts).
// `etiket`, `beeld`, `kader` (DigCompEdu-competentie, eigen inschatting) en `volgorde` dienen voor de post-its op de startpagina.
// Gewone <script>, geen module: zo werkt index.html ook als je het bestand gewoon dubbelklikt.

window.TOOLBIB_ZELF = {
  NIVEAUS: ['Kleuter', 'Lager', 'Secundair 1e graad', 'Secundair 2e graad', 'Secundair 3e graad', 'Buitengewoon secundair (BuSO)', 'Volwassenenonderwijs (avond)', 'Hoger onderwijs', 'Leerkrachten'],
  TAKEN: ['Instructie', 'Oefenen', 'Klasgesprek', 'Klasactiviteit', 'Evaluatie en feedback', 'Lesvoorbereiding', 'Klasorganisatie'],

  tools: [
    {
      id: 'ai-gesprek',
      luik: 'ai',
      etiket: 'AI-opdracht · alle vakken',
      beeld: 'decor/ballon.svg',
      kader: 'DigCompEdu 4.1 · Evaluatiestrategieën',
      volgorde: 3,
      tijd: 'Eerste keer ongeveer 10 minuten: de tool lezen en testen met een eigen gesprek.',
      titel: 'Check je AI-gesprek',
      pagina: 'zelf/ai-gesprek/index.html',
      probleem: 'Leerlingen leveren een mooi AI-interview in, maar wie stelde de vragen? Het eindproduct toont het denkwerk niet.',
      watDoetHet: 'Leerlingen checken hun chat zelf aan vier lijnen (eigen vragen, bijvragen, eigen prompt, beeld) plus privacy, en krijgen tips voor ze de link delen. Met een rubriek om af te drukken.',
      soort: 'nieuw',
      niveaus: ['Secundair 2e graad', 'Secundair 3e graad', 'Hoger onderwijs'],
      vakken: ['Alle vakken'],
      taken: ['Evaluatie en feedback', 'Oefenen'],
      didactischeBron: 'https://www.teqsa.gov.au/sites/default/files/2023-09/assessment-reform-age-artificial-intelligence-discussion-paper.pdf',
      kennis: {
        waarom: 'TEQSA raadt aan om het leerproces zichtbaar te maken (denkwerk, keuzes, reflectie): dat kan AI minder goed nabootsen dan een eindproduct (Lodge e.a., 2023). Dat gaat over hoger onderwijs; de rubriek komt uit mijn eigen klas.',
        jijBeoordeelt: 'De chat zelf en het cijfer. De tool geeft bewust geen punten. Of iets fraude is, beslis jij volgens het schoolreglement.',
        nietVoor: 'Chatbots zonder deelfunctie, leerlingen die in meerdere chats werken, en leerlingen onder de minimumleeftijd van de chatbot.',
      },
      privacy: { kleur: 'groen', uitleg: 'Geen naam, niets opgeslagen of verstuurd. De chatbot zelf check je apart.' },
      aiEvaluatie: 'Hier beoordeelt geen AI: leerlingen checken zichzelf, en jij beoordeelt de chat. Wil je een AI laten meekijken: enkel geanonimiseerde chats, en jij beslist. AI die leerresultaten evalueert, staat in de AI-verordening als hoog risico (bijlage III, punt 3b).',
      leerlingvenster: true,
      reel: 'zelf/ai-gesprek/REEL.md',
      gemaakt: '2026-12-12',
    },
    {
      id: 'tijdsbesef',
      luik: 'digitaal',
      etiket: 'Tijdlijn · geschiedenis',
      kader: 'DigCompEdu 3.1 · Lesgeven',
      volgorde: 1,
      tijd: 'Eerste keer ongeveer 15 minuten om te testen; in de klas ongeveer 10 minuten.',
      titel: 'Hoe ver is lang geleden?',
      pagina: 'zelf/tijdsbesef/index.html',
      beeld: 'zelf/tijdsbesef/beelden/mammoet.svg',
      probleem: 'Voor veel leerlingen is "vroeger" één grote hoop: piramides, Romeinen en ridders liggen in hun hoofd even ver weg.',
      watDoetHet: 'Leerlingen schatten op een tijdlijn op ware schaal en zien meteen hoe ver ze ernaast zaten. Daarna: twee momenten vergelijken, en een touw-tijdlijn voor in de klas.',
      soort: 'beter',
      beterDan: 'De wasknijper-tijdlijn aan een touw: hier berekent de tool waar elke knijper op ware schaal moet hangen, ook voor je eigen gebeurtenissen.',
      niveaus: ['Lager', 'Secundair 1e graad', 'Secundair 2e graad'],
      vakken: ['Geschiedenis'],
      taken: ['Klasgesprek', 'Klasactiviteit'],
      didactischeBron: 'https://pro.g-o.be/download/GOPRO-1830562155-29316/Visietekst%20geschiedenis',
      kennis: {
        waarom: 'Tijdsbesef groeit van dagelijkse tijd naar historische tijd. De GO!-visietekst geschiedenis stelt zelf een tijdlijn met gebeurtenissen uit verschillende periodes voor als oefening. Door eerst te schatten en dan de echte afstand te zien, wordt het verschil tussen gevoel en werkelijkheid zichtbaar voor de hele klas.',
        jijBeoordeelt: 'Welke gebeurtenissen je kiest, en het nagesprek: waarom we "vroeger" samenpersen en hoe historici periodes afbakenen. De tool rekent de afstanden uit. De uitleg erbij geef jij.',
        nietVoor: 'Kleuters en de eerste jaren van het lager: jaartallen voor Christus zijn dan te abstract. Ook niet om exact te dateren: de mammoet-datum is afgerond.',
      },
      privacy: { kleur: 'groen', uitleg: 'Geen account, niets opgeslagen of verstuurd; alles blijft in de browser.' },
      leerlingvenster: true,
      reel: 'zelf/tijdsbesef/REEL.md',
      gemaakt: '2026-12-12',
    },
  ],
};
