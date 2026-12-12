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
      watDoetHet: 'Van één lesdoel naar een les met een checkvraag en drie routes (instap, kern, uitdaging), met tijdsverdeling, routekaarten om af te drukken en een handleiding "zo doe ik het".',
      voorWie: ['Lager', 'Secundair', 'Buitengewoon secundair (BuSO)', 'Volwassenenonderwijs (avond)', 'Hoger onderwijs', 'Praktijkvakken'],
      tijd: 'Eerste keer ongeveer 30 minuten om te leren en te testen; daarna ongeveer 15 minuten per les.',
      handleiding: 'builds/differentiatie/index.html#handleiding',
      bronnen: [
        ['NRO-leidraad Differentiatie (2021)', 'https://www.onderwijskennis.nl/sites/onderwijskennis/files/media-files/DIFFERENTIATIE%20Digitaal%20240921.pdf'],
        ['GO!-fiche Doelgerichte differentiatie', 'https://pro.g-o.be/download/GOPRO-1830562155-378/Fiche%202%20Doelgerichte%20differentiatie'],
      ],
      privacy: { kleur: 'groen', uitleg: 'Geen namen, niets opgeslagen of verstuurd. Je verdeelt de routes met de checkvraag in de klas, zonder namenlijst.' },
      status: 'Eerste versie, nog niet in de klas getest. Feedback welkom, zeker uit BuSO, avondonderwijs en de werkplaats.',
      gemaakt: '2026-12-12',
    },
  ],
};
