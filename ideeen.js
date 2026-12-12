// Ideeën & infographics: toont de kaartjes uit data/ideeen.js. Bouwt alles met textContent.
(function () {
  'use strict';
  const data = window.TOOLBIB_IDEEEN;
  const lijst = document.getElementById('ideeen');
  const soort = document.getElementById('idee-soort');
  const context = document.getElementById('idee-context');
  const ALLE = 'Alle';

  function maak(tag, klasse, tekst) {
    const n = document.createElement(tag);
    if (klasse) n.className = klasse;
    if (tekst !== undefined) n.textContent = tekst;
    return n;
  }
  function vul(sel, waarden) {
    for (const w of [ALLE, ...waarden]) {
      const o = maak('option', '', w);
      o.value = w;
      sel.append(o);
    }
  }
  function kennisBlok(k) {
    const dl = maak('dl', 'kennis');
    for (const [term, tekst] of [['Waarom het werkt', k.waarom], ['Wat jij blijft beoordelen', k.jijBeoordeelt], ['Waar het niet werkt', k.nietVoor]]) {
      dl.append(maak('dt', '', term), maak('dd', '', tekst));
    }
    return dl;
  }

  function kaart(t, n) {
    const li = maak('li', `tip tip-${n % 3}`);
    li.id = t.id;
    li.append(maak('p', 'tip-soort', `${t.soort} · ${t.context}`));
    li.append(maak('h2', '', t.titel));
    if (t.beeld) {
      const img = maak('img', 'idee-beeld');
      img.src = t.beeld;
      img.alt = t.beeldAlt || '';
      li.append(img);
    }
    const b = maak('p', 'probleem');
    b.append(maak('strong', '', 'Wat ik zag: '), t.bevinding);
    li.append(b);
    const i = maak('p');
    i.append(maak('strong', '', 'Probeer dit: '), t.idee);
    li.append(i);
    if (t.stappen) {
      const ol = maak('ol', 'stroom');
      for (const st of t.stappen) ol.append(maak('li', '', st));
      li.append(ol);
    }
    li.append(kennisBlok(t));
    if (t.meer) {
      const m = maak('p');
      const l = maak('a', 'knop-zacht', t.meer[0]);
      l.href = t.meer[1];
      m.append(l);
      li.append(m);
    }
    const br = maak('p', 'bron');
    br.append('Bron: ');
    t.bronnen.forEach(([naam, url], k) => {
      const a = maak('a', '', naam);
      a.href = url;
      a.rel = 'noopener';
      br.append(k ? ' · ' : '', a);
    });
    li.append(br);
    return li;
  }

  function toon() {
    lijst.replaceChildren();
    const gevonden = data.ideeen.filter((t) => (soort.value === ALLE || t.soort === soort.value) && (context.value === ALLE || t.context === context.value));
    gevonden.forEach((t, n) => lijst.append(kaart(t, n)));
    if (!gevonden.length) {
      const li = maak('li', 'leeg-kaart');
      const bol = document.createElement('img');
      bol.className = 'deco-zij'; bol.src = 'decor/wereldbol.svg'; bol.alt = ''; bol.width = 96; bol.height = 96;
      bol.setAttribute('aria-hidden', 'true');
      li.append(bol, maak('p', 'kicker', 'Binnenkort'), maak('p', '', 'Hier komen ideeën, voorbeelden en infographics uit mijn geschiedenisklas. Kijk intussen bij de tools en de tips.'));
      lijst.append(li);
    }
  }
  vul(soort, data.SOORTEN);
  vul(context, data.CONTEXTEN);
  soort.addEventListener('change', toon);
  context.addEventListener('change', toon);
  toon();
})();
