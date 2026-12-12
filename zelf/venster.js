// Tars' Toolbib: gedeeld venster- en leerlingpatroon voor elke zelfgemaakte tool.
//
// - Leerkrachtweergave (gewone link): bovenaan een klasbalk met
//   "Open leerlingvenster", "Kopieer leerlinglink" en "Volledig scherm".
// - Leerlingweergave (dezelfde pagina met ?leerling): alles met de klasse
//   .alleen-leerkracht verdwijnt (navigatie, privacykaart, kennisblok, ...),
//   alles met .alleen-leerling verschijnt. Grotere letters, geen uitgaande links.
//
// Laden in <head> (gewone <script src>, geen defer), zodat de klasse al op
// <html> staat voor de pagina tekent. Niets wordt opgeslagen of verstuurd.
(function () {
  'use strict';
  const params = new URLSearchParams(location.search);
  const leerling = params.has('leerling');
  if (leerling) document.documentElement.classList.add('leerling');

  function leerlingUrl() {
    const u = new URL(location.href);
    u.hash = '';
    u.search = '?leerling';
    return u.href;
  }

  function knop(tekst, klasse) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = klasse;
    b.textContent = tekst;
    return b;
  }

  function volledigScherm() {
    const el = document.documentElement;
    if (document.fullscreenElement) return document.exitFullscreen();
    if (el.requestFullscreen) return el.requestFullscreen().catch(() => {});
  }

  function klasbalk(plek) {
    const titel = document.createElement('p');
    titel.className = 'klasbalk-titel';
    titel.textContent = 'Met je klas';
    const uitleg = document.createElement('p');
    uitleg.className = 'klasbalk-uitleg';
    uitleg.textContent = 'Het leerlingvenster toont enkel de tool: geen uitleg voor jou, geen menu, geen links naar buiten. Deel de link via je leerplatform of zet hem op het bord. Geen login nodig.';

    const open = document.createElement('a');
    open.className = 'knop';
    open.href = leerlingUrl();
    open.target = '_blank';
    open.rel = 'noopener noreferrer';
    open.textContent = 'Open leerlingvenster ↗';

    const kopie = knop('Kopieer leerlinglink', 'knop-zacht');
    const veld = document.createElement('input');
    veld.type = 'url';
    veld.readOnly = true;
    veld.value = leerlingUrl();
    veld.className = 'klasbalk-link';
    veld.setAttribute('aria-label', 'Leerlinglink');
    const melding = document.createElement('span');
    melding.className = 'klasbalk-melding';
    melding.setAttribute('aria-live', 'polite');
    kopie.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(veld.value);
        melding.textContent = 'Gekopieerd.';
      } catch {
        veld.select();
        melding.textContent = 'Selecteer en kopieer de link hiernaast.';
      }
    });

    const scherm = knop('Volledig scherm', 'knop-zacht');
    scherm.addEventListener('click', volledigScherm);

    const rij = document.createElement('div');
    rij.className = 'klasbalk-knoppen';
    rij.append(open, kopie, scherm, melding);
    plek.replaceChildren(titel, uitleg, rij, veld);
  }

  function leerlingbalk() {
    const balk = document.createElement('div');
    balk.className = 'leerlingbalk';
    const naam = document.createElement('span');
    naam.className = 'leerlingbalk-naam';
    naam.textContent = "Tars' Toolbib";
    const scherm = knop('Volledig scherm', 'knop-zacht');
    scherm.addEventListener('click', volledigScherm);
    balk.append(naam, scherm);
    document.body.prepend(balk);
    // In de voet (bronnen voor de leerkracht) worden links gewone tekst.
    for (const a of document.querySelectorAll('.voet a[href]')) a.replaceWith(document.createTextNode(a.textContent));
    // Links naar de rest van de site blijven in het leerlingvenster dicht.
    for (const a of document.querySelectorAll('a[href]')) {
      if (a.closest('.alleen-leerkracht')) continue; // blijft verborgen; als tekst zou hij toch verschijnen
      const doel = new URL(a.href, location.href);
      if (doel.origin === location.origin && !doel.pathname.startsWith(location.pathname)) {
        a.replaceWith(document.createTextNode(a.textContent));
      } else if (doel.origin !== location.origin) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (leerling) {
      leerlingbalk();
      document.title = document.title.replace(/\s*[·|–-]\s*Tars' Toolbib\s*$/, '');
    } else {
      const plek = document.getElementById('klasbalk');
      if (plek) klasbalk(plek);
    }
  });
})();
