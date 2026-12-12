// "Check je AI-gesprek": de pagina. De rubriek en de beoordeling staan in logica.js.
(function () {
  'use strict';
  const G = window.AiGesprek;
  const $ = (id) => document.getElementById(id);
  const form = $('vragen');

  function maak(tag, klasse, tekst) {
    const n = document.createElement(tag);
    if (klasse) n.className = klasse;
    if (tekst !== undefined) n.textContent = tekst;
    return n;
  }

  function vraagkaart(naam, lijn, vraag, opties) {
    const fs = maak('fieldset', 'vraagkaart');
    const lg = maak('legend');
    if (lijn) lg.append(maak('span', 'lijn', lijn));
    lg.append(vraag);
    const lijst = maak('div', 'keuzes');
    opties.forEach((o, i) => {
      const lab = maak('label', 'keuze');
      const r = maak('input');
      r.type = 'radio';
      r.name = naam;
      r.value = o.id || String(i);
      lab.append(r, maak('span', '', o.tekst));
      lijst.append(lab);
    });
    fs.append(lg, lijst);
    return fs;
  }

  for (const r of G.RUBRIEK) form.append(vraagkaart(r.id, r.lijn, r.vraag, r.opties));
  form.append(vraagkaart('privacy', 'Privacy', G.PRIVACY.vraag, G.PRIVACY.opties));

  function antwoorden() {
    const a = {};
    for (const r of G.RUBRIEK) {
      const k = form.querySelector(`input[name="${r.id}"]:checked`);
      if (k) a[r.id] = Number(k.value);
    }
    const p = form.querySelector('input[name="privacy"]:checked');
    if (p) a.privacy = p.value;
    return a;
  }

  $('bekijk').addEventListener('click', () => {
    const u = G.beoordeel(antwoorden());
    if (!u.compleet) {
      const gemist = G.RUBRIEK.find((r) => r.id === u.ontbreekt);
      $('melding').textContent = `Je sloeg een vraag over: ${gemist ? gemist.lijn : 'Privacy'}. Vul ze alle vijf in.`;
      const eerste = form.querySelector(`input[name="${u.ontbreekt}"]`);
      if (eerste) eerste.focus();
      return;
    }
    $('melding').textContent = '';
    const kop = $('uitslag-kop');
    kop.replaceChildren(maak('span', '', u.kop));
    const eerst = $('eerst');
    eerst.replaceChildren(...u.eerst.map((t) => maak('li', '', t)));
    eerst.hidden = !u.eerst.length;
    const lijnen = $('lijnen');
    lijnen.replaceChildren();
    for (const l of u.lijnen) {
      const li = maak('li');
      li.append(maak('span', `niv niv-${l.niveau}`, l.label), maak('h3', '', l.lijn));
      if (l.tip && l.niveau !== 'nognie') li.append(maak('p', '', l.tip));
      if (l.niveau === 'nognie') li.append(maak('p', '', 'Zie hierboven: doe dit eerst.'));
      lijnen.append(li);
    }
    $('uitslag').hidden = false;
    $('opnieuw').hidden = false;
    const uk = $('uitslag-titel');
    uk.tabIndex = -1;
    uk.focus({ preventScroll: true });
    $('uitslag').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  $('opnieuw').addEventListener('click', () => {
    form.reset();
    $('uitslag').hidden = true;
    $('opnieuw').hidden = true;
    form.querySelector('input').focus();
  });

  // Rubriek om af te drukken (leerkracht).
  const tabel = $('rubriek');
  tabel.tabIndex = 0; // scrollbaar op een smal scherm: bereikbaar met het toetsenbord
  tabel.setAttribute('aria-label', 'Rubriek met vier lijnen en drie niveaus');
  const kopRij = maak('tr');
  for (const t of ['Lijn', 'Sterk', 'Op weg', 'Nog niet']) kopRij.append(maak('th', '', t));
  const thead = maak('thead');
  thead.append(kopRij);
  const tbody = maak('tbody');
  for (const r of G.RUBRIEK) {
    const tr = maak('tr');
    tr.append(maak('td', '', r.lijn));
    for (const niv of ['sterk', 'opweg', 'nognie']) {
      const o = r.opties.find((x) => x.niveau === niv);
      tr.append(maak('td', '', o ? o.tekst : 'Geen beeld (hoorde niet bij de opdracht)'));
    }
    tbody.append(tr);
  }
  tabel.append(thead, tbody);
})();
