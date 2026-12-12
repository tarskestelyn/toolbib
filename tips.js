// Tips & tricks met AI: toont de kaartjes uit data/tips.js. Bouwt alles met textContent.
(function () {
  'use strict';
  const data = window.TOOLBIB_TIPS;
  const contact = window.TOOLBIB_CONTACT || {};
  const ALLE = 'Alle soorten';
  const lijst = document.getElementById('tips');
  const soort = document.getElementById('tip-soort');

  function maak(tag, klasse, tekst) {
    const n = document.createElement(tag);
    if (klasse) n.className = klasse;
    if (tekst !== undefined) n.textContent = tekst;
    return n;
  }
  function datum(iso) {
    const [j, m, d] = iso.split('-');
    return `${Number(d)}/${Number(m)}/${j}`;
  }


  // Vast kennisblok: waarom het werkt, wat de leerkracht blijft beoordelen, waar het niet werkt.
  function kennisBlok(k) {
    const dl = maak('dl', 'kennis');
    for (const [term, tekst] of [['Waarom dit werkt', k.waarom], ['Wat jij blijft beoordelen', k.jijBeoordeelt], ['Waar het niet werkt', k.nietVoor]]) {
      dl.append(maak('dt', '', term), maak('dd', '', tekst));
    }
    return dl;
  }

  for (const w of [ALLE, ...data.SOORTEN]) {
    const o = maak('option', '', w);
    o.value = w;
    soort.append(o);
  }

  function kaart(t, n) {
    const li = maak('li', `tip tip-${n % 3}`);
    li.id = t.id;
    li.append(maak('p', 'tip-soort', t.soort));
    li.append(maak('h2', '', t.titel));
    const p = maak('p', 'probleem');
    p.append(maak('strong', '', 'Probleem: '), t.probleem);
    li.append(p);
    li.append(maak('h3', 'tip-kop', 'Zo doe je het'));
    const ol = maak('ol');
    for (const s of t.doe) ol.append(maak('li', '', s));
    li.append(ol);
    const v = maak('p', 'tip-valkuil');
    v.append(maak('strong', '', 'Valkuil: '), t.valkuil);
    li.append(v);
    li.append(kennisBlok(t));
    const pr = maak('p', 'privacy-groen');
    pr.append(maak('strong', '', 'Privacycheck: '), t.privacy);
    li.append(pr);
    const b = maak('p', 'bron');
    b.append('Bronnen (bekeken op ', datum(t.gecheckt), '): ');
    t.bronnen.forEach(([naam, url], i) => {
      const a = maak('a', '', naam);
      a.href = url;
      a.rel = 'noopener';
      b.append(i ? ' · ' : '', a);
    });
    li.append(b);
    return li;
  }

  function toon() {
    lijst.replaceChildren();
    data.tips.filter((t) => soort.value === ALLE || t.soort === soort.value).forEach((t, n) => lijst.append(kaart(t, n)));
  }
  soort.addEventListener('change', toon);
  toon();

  if (contact.instagram) {
    const insta = document.getElementById('insta');
    const a = maak('a', 'knop', `Volg @${contact.instagram} op Instagram`);
    a.href = `https://www.instagram.com/${encodeURIComponent(contact.instagram)}/`;
    a.rel = 'noopener';
    insta.append('Elke tip is ook een Reel. ', a);
  }
})();
