// Tars' Toolbib: complexere builds. Per build een demo, de pedagogische verantwoording en een handleiding "zo doe ik het".
// Gecontroleerd door `node toolbib/check-zelf.mjs` (zelfde regels als de tools: CSP, privacy, kennisblok, bronnen).
// Regel: builds die met resultaten werken, verwerken alles lokaal in de browser (niets opgeslagen of verstuurd), met geanonimiseerde data.
// Demo's gebruiken verzonnen data. Een volgnummer alleen is pseudonimisering (blijft persoonsgegeven): dan afspraken met school of DPO.

window.TOOLBIB_BUILDS = {
  builds: [
    {
      id: 'differentiatie',
      etiket: 'Planner · differentiatie',
      beeld: 'decor/trap.svg',
      kader: 'DigCompEdu 5.2 · Differentiatie en personalisatie',
      volgorde: 2,
      titel: 'Differentiatieplanner',
      pagina: 'builds/differentiatie/index.html',
      probleem: 'Differentiëren klinkt goed, maar wie maakt elke les drie versies?',
      watDoetHet: 'Van één lesdoel naar een les volgens expliciete directe instructie (EDI): terugblik, doel, uitleg en samen oefenen, checkvraag, zelfstandig werken met een instructietafel, exitvraag. Per fase staat erbij hoe je differentieert. Met tijdsverdeling, kaarten voor op tafel en een handleiding "zo doe ik het".',
      voorWie: ['Lager', 'Secundair', 'BuSO', 'Volwassenenonderwijs (avond)', 'Hoger onderwijs', 'Praktijkvakken'],
      tijd: 'Eerste keer ongeveer 30 minuten om te leren en te testen; daarna ongeveer 15 minuten per les.',
      handleiding: 'builds/differentiatie/index.html#handleiding',
      bronnen: [
        ['NRO-leidraad Differentiatie (2021)', 'https://www.onderwijskennis.nl/sites/onderwijskennis/files/media-files/DIFFERENTIATIE%20Digitaal%20240921.pdf'],
        ['Rosenshine, Principles of Instruction (2012)', 'https://www.aft.org/sites/default/files/media/2014/ae_spring2012.pdf'],
        ['Deunk e.a., meta-analyse differentiatie (2018)', 'https://doi.org/10.1016/j.edurev.2018.02.002'],
      ],
      privacy: { kleur: 'groen', uitleg: 'Geen namen, niets opgeslagen of verstuurd. Wie aan de instructietafel komt, beslist de checkvraag in de klas, zonder namenlijst.' },
      status: 'Eerste versie, nog niet in de klas getest. Feedback welkom, zeker uit BuSO, avondonderwijs en de werkplaats.',
      gemaakt: '2026-12-12',
    },
  ],
};
