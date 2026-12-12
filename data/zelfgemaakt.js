// Tars' Toolbib: de tools die we zelf bouwen. Eén object per tool.
// Gecontroleerd door `node toolbib/check-zelf.mjs` (velden, bronnen, privacy, geen externe scripts).
// Gewone <script>, geen module: zo werkt index.html ook als je het bestand gewoon dubbelklikt.

window.TOOLBIB_ZELF = {
  NIVEAUS: ['Kleuter', 'Lager', 'Secundair 1e graad', 'Secundair 2e graad', 'Secundair 3e graad', 'Hoger onderwijs', 'Leerkrachten'],
  TAKEN: ['Instructie', 'Oefenen', 'Klasgesprek', 'Klasactiviteit', 'Evaluatie en feedback', 'Lesvoorbereiding', 'Klasorganisatie'],

  tools: [
    {
      id: 'tijdsbesef',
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
        jijBeoordeelt: 'Welke gebeurtenissen je kiest, en het nagesprek: waarom we "vroeger" samenpersen en hoe historici periodes afbakenen. De tool rekent, jij duidt.',
        nietVoor: 'Kleuters en de eerste jaren van het lager: jaartallen voor Christus zijn dan te abstract. Ook niet om exact te dateren: de mammoet-datum is afgerond.',
      },
      privacy: { kleur: 'groen', uitleg: 'Geen account, niets opgeslagen of verstuurd; alles blijft in de browser.' },
      leerlingvenster: true,
      reel: 'zelf/tijdsbesef/REEL.md',
      gemaakt: '2026-12-12',
    },
    {
      id: 'mag-dit',
      titel: 'Mag dit met leerlingen?',
      pagina: 'mag-dit.html',
      probleem: 'Je wil een AI-tool gebruiken in de klas, maar weet niet of dat mag met de leeftijd van je leerlingen en hun gegevens.',
      watDoetHet: 'Vijf vragen, en je krijgt groen, oranje of rood, met de reden en wat je kan doen.',
      soort: 'nieuw',
      niveaus: ['Leerkrachten'],
      vakken: ['Alle vakken'],
      taken: ['Lesvoorbereiding'],
      didactischeBron: 'https://www.vlaanderen.be/kenniscentrum-digisprong/themas/innovatie/artificiele-intelligentie/vanaf-welke-leeftijd-kunnen-of-mogen-je-leerlingen-generatieve-ai-gebruiken',
      kennis: {
        waarom: 'Kenniscentrum Digisprong zet de twee vragen die ertoe doen op een rij: de minimumleeftijd in de voorwaarden van de tool, en of er gegevens van leerlingen in komen. Deze tool stelt precies die vragen.',
        jijBeoordeelt: 'Of de tool pedagogisch iets toevoegt. Deze tool zegt alleen of het mag, niet of het goed is voor je les.',
        nietVoor: 'Juridisch advies: bij twijfel beslist de DPO van je school. Tools zonder duidelijke voorwaarden blijven oranje.',
      },
      privacy: { kleur: 'groen', uitleg: 'Geen account, niets opgeslagen of verstuurd.' },
      gemaakt: '2026-12-11',
    },
  ],
};
