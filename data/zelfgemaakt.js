// Tars' Toolbib: de tools die we zelf bouwen. Eén object per tool.
// Gecontroleerd door `node toolbib/check-zelf.mjs` (velden, bronnen, privacy, geen externe scripts).
// `etiket`, `beeld`, `kader` (DigCompEdu-competentie, eigen inschatting) en `volgorde` dienen voor de post-its op de startpagina.
// Gewone <script>, geen module: zo werkt index.html ook als je het bestand gewoon dubbelklikt.

window.TOOLBIB_ZELF = {
  NIVEAUS: ['Kleuter', 'Lager', 'Secundair 1e graad', 'Secundair 2e graad', 'Secundair 3e graad', 'BuSO', 'Volwassenenonderwijs (avond)', 'Hoger onderwijs', 'Leerkrachten'],
  TAKEN: ['Instructie', 'Oefenen', 'Klasgesprek', 'Klasactiviteit', 'Evaluatie en feedback', 'Lesvoorbereiding', 'Klasorganisatie'],

  // 13/12/2026: alle tools van de site gehaald (archief in de projectmap). Hier komen de nieuwe.
  tools: [
  ],
};
