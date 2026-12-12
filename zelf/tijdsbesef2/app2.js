// "Hoe ver is lang geleden? 2": de pagina. Rekenwerk staat in ../tijdsbesef/logica.js en logica2.js.
(function () {
  'use strict';
  const T = window.Tijdsbesef;
  const V = window.Tijdsbesef2;
  const NU = new Date().getFullYear();
  const VAN = -3000;
  const MAP = '../tijdsbesef/'; // de tekeningen staan bij versie 1
  const basis = T.GEBEURTENISSEN.map((g) => ({ ...g, beeld: g.beeld ? MAP + g.beeld : undefined }));
  const eigen = []; // enkel in het geheugen van deze pagina
  const gekozen = new Set(basis.map((g) => g.id));
  const $ = (id) => document.getElementById(id);
  const nl = (n) => n.toLocaleString('nl-BE');
  const alles = () => [...basis, ...eigen];
  const lesLijst = () => alles().filter((g) => gekozen.has(g.id));
  const MIN = 3;

  // ---- Toestand van de schatronde ----
  let ronde = 1;
  let volgorde = [];
  let i = 0;
  let gok1 = {};
  let gok2 = {};
  const schuif = $('schuif');
  schuif.max = String(NU);

  function huidig() { return alles().find((g) => g.id === volgorde[i]); }
  function waarde() { const v = Number(schuif.value); return v === 0 ? 1 : v; } // geen jaar 0

  function schud() {
    volgorde = lesLijst().map((g) => g.id).sort(() => Math.random() - 0.5);
    i = 0;
  }

  function tikken() {
    const balk = $('balk');
    balk.replaceChildren();
    for (const j of [-3000, -2000, -1000, 1, 1000, NU]) {
      const t = document.createElement('span');
      t.className = j === -2000 || j === 1000 ? 'tik tik-klein' : 'tik';
      t.style.left = `${T.positie(j, VAN, NU) * 100}%`;
      t.textContent = j === 1 ? 'jaar 1' : j === NU ? 'nu' : T.jaarTekst(j, false);
      balk.append(t);
    }
  }

  function toonBeeld(img, g) {
    img.hidden = !g.beeld;
    if (g.beeld) { img.src = g.beeld; img.style.animation = 'none'; void img.offsetWidth; img.style.animation = ''; }
  }

  function pin(soort, jaar, label, beeld) {
    const p = document.createElement('div');
    p.className = `pin pin-${soort}`;
    p.style.left = `${T.positie(jaar, VAN, NU) * 100}%`;
    const s = document.createElement('span');
    if (beeld) { const im = document.createElement('img'); im.src = beeld; im.alt = ''; s.append(im); }
    s.append(label);
    const streep = document.createElement('i');
    p.append(s, streep);
    $('balk').append(p);
    return p;
  }

  function toonGok() {
    const sp = document.createElement('span');
    sp.textContent = waarde() === 1 ? 'jaar 1' : T.jaarTekst(waarde(), false);
    $('gok').replaceChildren(sp);
    schuif.setAttribute('aria-valuetext', sp.textContent);
  }

  function zetRondeLabel() { $('ronde-label').textContent = `Ronde ${ronde} van 2`; }

  function vraag() {
    const g = huidig();
    zetRondeLabel();
    $('schat-teller').textContent = `Vraag ${i + 1} van ${volgorde.length}`;
    $('schat-vraag').textContent = g.titel;
    toonBeeld($('schat-beeld'), g);
    schuif.value = '0';
    schuif.disabled = false;
    $('invoer').hidden = false;
    $('balk').style.height = '';
    toonGok();
    tikken();
    // In ronde 2 blijft je eerste schatting zichtbaar op de lijn.
    if (ronde === 2) pin('eerst', gok1[g.id], 'eerste keer');
    $('uitkomst').textContent = '';
    $('uitleg').hidden = true;
    $('uitleg').replaceChildren();
    $('check').hidden = false;
    $('volgende').hidden = true;
    $('slot').hidden = true;
    $('resultaat').hidden = true;
  }

  function schrijfUitleg(zinnen) {
    const box = $('uitleg');
    box.replaceChildren();
    for (const z of zinnen) { const p = document.createElement('p'); p.textContent = z; box.append(p); }
    box.hidden = false;
  }

  $('check').addEventListener('click', () => {
    const g = huidig();
    const gok = waarde();
    schuif.disabled = true;
    $('uitkomst').replaceChildren();
    if (ronde === 1) {
      gok1[g.id] = gok;
      pin('gok', gok, 'jij');
      pin('echt', g.jaar, T.jaarTekst(g.jaar, g.ca));
      const u = V.uitleg(gok, g, NU, lesLijst());
      const b = document.createElement('strong');
      b.textContent = u.oordeel;
      $('uitkomst').append(b);
      schrijfUitleg(u.zinnen);
    } else {
      gok2[g.id] = gok;
      pin('gok', gok, 'nu');
      pin('echt', g.jaar, T.jaarTekst(g.jaar, g.ca));
      const h = V.herhaalUitleg(gok1[g.id], gok, g);
      const b = document.createElement('strong');
      b.textContent = h.verschil > 0 ? 'Dichterbij.' : h.verschil < 0 ? 'Verder weg.' : 'Even ver.';
      $('uitkomst').append(b);
      schrijfUitleg([`Het was ${T.jaarTekst(g.jaar, g.ca).replace(/\.$/, '')}.`, h.tekst]);
    }
    $('check').hidden = true;
    $('volgende').hidden = false;
    $('volgende').textContent = i + 1 < volgorde.length ? 'Volgende' : (ronde === 1 ? 'Alles op één lijn' : 'Toon het overzicht');
    $('volgende').focus();
  });

  $('volgende').addEventListener('click', () => {
    i += 1;
    if (i < volgorde.length) { vraag(); schuif.focus(); return; }
    $('check').hidden = true;
    $('volgende').hidden = true;
    $('uitleg').hidden = true;
    $('invoer').hidden = true;
    $('uitkomst').textContent = '';
    $('schat-teller').textContent = '';
    $('schat-beeld').hidden = true;
    if (ronde === 1) alleOpEenLijn(); else overzicht();
  });

  function alleOpEenLijn() {
    tikken();
    const pins = [...lesLijst()].sort((x, y) => T.as(x.jaar) - T.as(y.jaar)).map((g) => pin('echt pin-alles', g.jaar, g.label || g.titel, g.beeld));
    const rechts = [];
    let stap = 0;
    for (const p of pins) stap = Math.max(stap, p.querySelector('span').offsetHeight + 6);
    for (const p of pins) {
      const r = p.querySelector('span').getBoundingClientRect();
      let laag = 0;
      while (rechts[laag] !== undefined && r.left < rechts[laag] + 4) laag += 1;
      rechts[laag] = r.right;
      p.querySelector('i').style.height = `${30 + laag * stap}px`;
      p.style.zIndex = String(10 - laag);
    }
    $('balk').style.height = `${30 + rechts.length * stap + 10}px`;
    const vak = $('verrassingen');
    vak.replaceChildren();
    const per = Object.fromEntries(lesLijst().map((g) => [g.id, g]));
    for (const [a, b, c] of T.VERRASSINGEN) {
      if (!per[a] || !per[b] || !per[c]) continue;
      const p = document.createElement('p');
      p.className = 'wist';
      p.textContent = T.verrassing(per[a], per[b], per[c]).tekst;
      vak.append(p);
    }
    $('schat-vraag').textContent = 'Alles op één lijn';
    const heeftKlassieker = per.piramide && per.cleopatra;
    $('slot-vraag').textContent = heeftKlassieker
      ? 'Bespreek in de klas: waarom voelt de piramide "even oud" als Cleopatra? Wat zegt dat over hoe we het verleden inbeelden?'
      : 'Bespreek in de klas: welke afstand verraste je het meest? Waarom voelt "vroeger" als één grote hoop?';
    $('slot').hidden = false;
    $('slot-kop').textContent = vak.children.length ? 'Wist je dat?' : 'Alles op één lijn';
    const sk = $('slot-kop');
    sk.tabIndex = -1;
    sk.focus();
  }

  function overzicht() {
    $('balk').replaceChildren();
    $('balk').style.height = '';
    $('schat-vraag').textContent = 'Eerste en tweede keer';
    const rondes = lesLijst().map((g) => ({ id: g.id, titel: g.titel, jaar: g.jaar, ca: g.ca, gok1: gok1[g.id], gok2: gok2[g.id], echt: g.jaar }));
    const r = V.vergelijkRondes(rondes);
    $('resultaat-tekst').textContent = r.tekst;
    const tb = $('resultaat-lijst');
    tb.replaceChildren();
    for (const x of r.rijen) {
      const tr = document.createElement('tr');
      const cel = (t, k) => { const td = document.createElement('td'); td.textContent = t; if (k) td.className = k; tr.append(td); };
      cel(x.titel);
      cel(T.jaarTekst(x.jaar, x.ca), 'getal');
      cel(nl(x.f1), 'getal');
      cel(nl(x.f2), 'getal');
      tb.append(tr);
    }
    $('resultaat').hidden = false;
    $('resultaat-kop').focus();
  }

  function start() {
    ronde = 1; gok1 = {}; gok2 = {};
    schud();
    vraag();
  }

  $('herhaal').addEventListener('click', () => {
    ronde = 2;
    schud();
    vraag();
    schuif.focus();
  });
  $('opnieuw').addEventListener('click', () => { start(); schuif.focus(); });
  schuif.addEventListener('input', toonGok);

  // ---- Kies je gebeurtenissen ----
  function toonKies() {
    const ul = $('kies-lijst');
    ul.replaceChildren();
    for (const g of alles()) {
      const li = document.createElement('li');
      const lab = document.createElement('label');
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = gekozen.has(g.id);
      cb.dataset.id = g.id;
      lab.append(cb, `${g.titel} (${T.jaarTekst(g.jaar, g.ca)})`);
      li.append(lab);
      ul.append(li);
    }
    $('kies-aantal').textContent = `${lesLijst().length} van ${alles().length}`;
  }

  $('kies-lijst').addEventListener('change', (e) => {
    const cb = e.target;
    if (!cb.dataset || !cb.dataset.id) return;
    if (cb.checked) gekozen.add(cb.dataset.id);
    else if (gekozen.size <= MIN) { cb.checked = true; $('kies-melding').textContent = `Hou minstens ${MIN} gebeurtenissen over.`; return; }
    else gekozen.delete(cb.dataset.id);
    $('kies-melding').textContent = 'De ronde begint opnieuw met je nieuwe keuze.';
    toonKies();
    ververs(true);
  });

  // ---- Touw ----
  function toonTouw() {
    const meter = Number($('lengte').value);
    const tb = $('touw-lijst');
    const mk = $('mark-lijst');
    const kaartVak = $('kaarten');
    tb.replaceChildren(); mk.replaceChildren(); kaartVak.replaceChildren();
    $('print-touw').textContent = '';
    if (!(meter >= 1 && meter <= 100)) {
      $('lengte-melding').textContent = 'Kies een lengte tussen 1 en 100 meter.';
      return;
    }
    $('lengte-melding').textContent = meter < 3 ? 'Tip: onder 3 meter hangen de knijpers dicht bij elkaar. Een langer touw is makkelijker.' : '';
    $('print-touw').textContent = `Touw van ${nl(meter)} meter. Meet vanaf het begin van het touw; het einde is vandaag (${NU}).`;
    const lijst = lesLijst();
    const cm = meter * 100;
    const cmTekst = (x) => (x >= 100 ? `${nl(Math.round(x) / 100)} m` : `${x} cm`);
    for (const g of T.touw(lijst, cm, NU)) {
      const tr = document.createElement('tr');
      const cel = (t, k) => { const td = document.createElement('td'); td.textContent = t; if (k) td.className = k; tr.append(td); };
      const td0 = document.createElement('td');
      if (g.beeld) { const im = document.createElement('img'); im.src = g.beeld; im.alt = ''; td0.append(im); }
      td0.append(g.titel);
      tr.append(td0);
      cel(T.jaarTekst(g.jaar, g.ca), 'jaar');
      cel(cmTekst(g.cm), 'getal');
      tb.append(tr);
    }
    for (const m of V.markeringen(lijst, cm, NU)) {
      const tr = document.createElement('tr');
      const a = document.createElement('td'); a.textContent = m.tekst; a.className = 'jaar';
      const b = document.createElement('td'); b.textContent = cmTekst(m.cm); b.className = 'getal';
      tr.append(a, b);
      mk.append(tr);
    }
    for (const k of V.kaarten(lijst, cm, NU)) {
      const kaart = document.createElement('div');
      kaart.className = 'kaart';
      if (k.beeld) { const im = document.createElement('img'); im.src = k.beeld; im.alt = ''; kaart.append(im); }
      const tekst = document.createElement('div');
      const t = document.createElement('p'); t.className = 'k-titel'; t.textContent = k.titel;
      const j = document.createElement('p'); j.className = 'k-jaar'; j.textContent = k.jaarTekst;
      const h = document.createElement('p'); h.className = 'k-hang'; h.textContent = `Hang op: ${k.hang}`;
      tekst.append(t, j, h);
      kaart.append(tekst);
      kaartVak.append(kaart);
    }
  }

  $('eigen').addEventListener('submit', (e) => {
    e.preventDefault();
    const titel = $('eigen-titel').value.trim();
    const n = Number($('eigen-jaar').value);
    const fout = (tekst, veld) => { $('eigen-melding').textContent = tekst; $(veld).focus(); };
    if (!titel) return fout('Geef je gebeurtenis een naam.', 'eigen-titel');
    if (!Number.isInteger(n) || n < 1) return fout('Typ een heel jaartal vanaf 1. Een jaar 0 bestaat niet.', 'eigen-jaar');
    if (n > 3000) return fout('De tijdlijn gaat tot 3000 jaar terug. Kies een jaar tot 3000.', 'eigen-jaar');
    const jaar = $('eigen-vc').checked ? -n : n;
    if (!$('eigen-vc').checked && n > NU) return fout(`Dat jaar ligt in de toekomst. Het is nu ${NU}. Bedoel je misschien "voor Christus"? Vink dat dan aan.`, 'eigen-jaar');
    $('eigen-melding').textContent = '';
    const id = `eigen-${eigen.length + 1}`;
    eigen.push({ id, titel, kort: titel, jaar, ca: false });
    gekozen.add(id);
    $('eigen-titel').value = ''; $('eigen-jaar').value = ''; $('eigen-vc').checked = false;
    $('kies-melding').textContent = 'Je eigen gebeurtenis staat nu ook in de schatronde. De ronde begint opnieuw.';
    toonKies();
    ververs(true);
  });

  function ververs(herstart) {
    toonTouw();
    if (herstart) start();
  }

  $('lengte').addEventListener('input', toonTouw);
  function afdrukken(modus) {
    document.body.classList.remove('print-kaarten', 'print-tabel');
    document.body.classList.add(modus);
    window.print();
  }
  $('print-tabel').addEventListener('click', () => afdrukken('print-tabel'));
  $('print-kaarten').addEventListener('click', () => afdrukken('print-kaarten'));
  window.addEventListener('afterprint', () => document.body.classList.remove('print-kaarten', 'print-tabel'));

  // ---- Bronnen ----
  for (const g of basis) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = g.bron;
    a.textContent = g.titel;
    li.append(a, `: ${T.jaarTekst(g.jaar, g.ca)}`);
    if (g.noot) li.append(` (${g.noot})`);
    $('bronnen').append(li);
  }

  toonKies();
  toonTouw();
  start();
})();
