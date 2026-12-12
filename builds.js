// Complexere builds: toont de kaarten uit data/builds.js en de knop "Hulp op maat". Bouwt alles met textContent.
(function () {
  'use strict';
  const data = window.TOOLBIB_BUILDS;
  const contact = window.TOOLBIB_CONTACT || {};
  const lijst = document.getElementById('builds'); // niet aanwezig zolang er geen builds zijn

  function maak(tag, klasse, tekst) {
    const n = document.createElement(tag);
    if (klasse) n.className = klasse;
    if (tekst !== undefined) n.textContent = tekst;
    return n;
  }

  for (const b of (lijst ? data.builds : [])) {
    const li = maak('li', 'kaart');
    const art = maak('article');
    const h = maak('h2');
    const a = maak('a', '', b.titel);
    a.href = b.pagina;
    h.append(a);
    const labels = maak('p', 'labels');
    for (const w of b.voorWie) labels.append(maak('span', 'tag', w));
    const pr = maak('p', 'probleem');
    pr.append(maak('strong', '', 'Probleem: '), b.probleem);
    const wat = maak('p', '', b.watDoetHet);
    const tijd = b.tijd ? maak('p', 'tijd', `Tijd (mijn schatting): ${b.tijd}`) : null;
    const status = maak('p', 'build-status', b.status);
    const priv = maak('p', `privacy-${b.privacy.kleur}`, `Mag dit met leerlingen? ${b.privacy.kleur[0].toUpperCase() + b.privacy.kleur.slice(1)}: ${b.privacy.uitleg}`);
    const bron = maak('p', 'bron');
    bron.append('Bronnen: ');
    b.bronnen.forEach(([naam, url], i) => {
      const l = maak('a', '', naam);
      l.href = url;
      l.rel = 'noopener';
      bron.append(i ? ' · ' : '', l);
    });
    const knoppen = maak('p', 'kaart-knoppen');
    const demo = maak('a', 'knop', 'Open de demo');
    demo.href = b.pagina;
    const hl = maak('a', 'knop-zacht', 'Zo doe ik het');
    hl.href = b.handleiding;
    knoppen.append(demo, ' ', hl);
    if (contact.mail) {
      const fb = maak('a', 'knop-zacht', 'Wat vond je ervan?');
      fb.href = `mailto:${contact.mail}?subject=${encodeURIComponent('Feedback: ' + b.titel)}`;
      knoppen.append(' ', fb);
    }
    if (b.beeld) { const img = maak('img', 'kaart-beeld'); img.src = b.beeld; img.alt = ''; img.width = 88; img.height = 88; art.append(img); }
    if (b.kader) art.append(maak('p', 'kader-tag', b.kader));
    art.append(h, labels, pr, wat, ...(tijd ? [tijd] : []), status, priv, bron, knoppen);
    li.append(art);
    lijst.append(li);
  }

  const vak = document.getElementById('contact-knop');
  if (contact.mail) {
    const a = maak('a', 'knop', 'Mail me wat je zoekt');
    a.href = `mailto:${contact.mail}?subject=${encodeURIComponent('Hulp op maat via Tars\' Toolbib')}`;
    vak.append(a, ' ', maak('span', 'contact-adres', contact.mail));
  } else {
    vak.textContent = 'Contactadres volgt binnenkort.';
  }
})();
