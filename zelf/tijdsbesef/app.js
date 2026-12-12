// "Hoe ver is lang geleden?": de pagina. Rekenwerk staat in logica.js.
(function () {
  'use strict';
  const T = window.Tijdsbesef;
  const NU = new Date().getFullYear();
  const VAN = -3000;
  const lijst = T.GEBEURTENISSEN;
  const per = Object.fromEntries(lijst.map((g) => [g.id, g]));
  const $ = (id) => document.getElementById(id);

  // ---- 1. Schatten ----
  // Willekeurige volgorde, zodat het niet chronologisch voorgezegd wordt.
  let volgorde = [];
  let i = 0;
  const schuif = $('schuif');
  schuif.max = String(NU);

  function schud() {
    volgorde = lijst.map((g) => g.id).sort(() => Math.random() - 0.5);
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

  // Eigen gebeurtenissen hebben geen tekening: dan blijft het beeld verborgen.
  function toonBeeld(img, g) {
    img.hidden = !g.beeld;
    if (g.beeld) { img.src = g.beeld; img.style.animation = 'none'; void img.offsetWidth; img.style.animation = ''; }
  }

  function pin(soort, jaar, label, beeld) {
    const p = document.createElement('div');
    p.className = `pin pin-${soort}`;
    p.style.left = `${T.positie(jaar, VAN, NU) * 100}%`;
    const s = document.createElement('span');
    if (beeld) {
      const im = document.createElement('img');
      im.src = beeld;
      im.alt = '';
      s.append(im);
    }
    s.append(label);
    const streep = document.createElement('i');
    p.append(s, streep);
    $('balk').append(p);
    return p;
  }

  function waarde() {
    const v = Number(schuif.value);
    return v === 0 ? 1 : v; // geen jaar 0
  }

  function toonGok() {
    const sp = document.createElement('span');
    sp.textContent = waarde() === 1 ? 'jaar 1' : T.jaarTekst(waarde(), false);
    $('gok').replaceChildren(sp);
    schuif.setAttribute('aria-valuetext', sp.textContent);
  }

  function vraag() {
    const g = per[volgorde[i]];
    $('schat-teller').textContent = `Vraag ${i + 1} van ${volgorde.length}`;
    $('schat-vraag').textContent = g.titel;
    toonBeeld($('schat-beeld'), g);
    schuif.value = '0';
    schuif.disabled = false;
    $('invoer').hidden = false;
    $('balk').style.height = '';
    toonGok();
    tikken();
    $('uitkomst').textContent = '';
    $('check').hidden = false;
    $('volgende').hidden = true;
    $('slot').hidden = true;
  }

  $('check').addEventListener('click', () => {
    const g = per[volgorde[i]];
    const gok = waarde();
    const r = T.beoordeelSchatting(gok, g.jaar);
    schuif.disabled = true;
    pin('gok', gok, 'jij');
    pin('echt', g.jaar, T.jaarTekst(g.jaar, g.ca));
    const uit = $('uitkomst');
    uit.replaceChildren();
    const b = document.createElement('strong');
    b.textContent = r.oordeel;
    uit.append(b, ` Het was ${T.jaarTekst(g.jaar, g.ca).replace(/\.$/, "")}. `,
      r.richting === 'precies' ? 'Precies juist.' : `Je zat ${r.fout} jaar ${r.richting}.`);
    $('check').hidden = true;
    $('volgende').hidden = false;
    $('volgende').textContent = i + 1 < volgorde.length ? 'Volgende' : 'Wist je dat?';
    $('volgende').focus();
  });

  $('volgende').addEventListener('click', () => {
    i += 1;
    if (i < volgorde.length) { vraag(); schuif.focus(); return; }
    $('check').hidden = true;
    $('volgende').hidden = true;
    // Alle gebeurtenissen samen op de balk.
    tikken();
    $('invoer').hidden = true;
    // Elk label op de laagste hoogte waar het niets overlapt (werkt ook op een smalle gsm).
    const pins = [...lijst].sort((x, y) => T.as(x.jaar) - T.as(y.jaar))
      .map((g) => pin('echt pin-alles', g.jaar, g.label, g.beeld));
    const rechts = [];
    let stap = 0;
    for (const p of pins) stap = Math.max(stap, p.querySelector('span').offsetHeight + 6);
    for (const p of pins) {
      const s = p.querySelector('span');
      const r = s.getBoundingClientRect();
      let laag = 0;
      while (rechts[laag] !== undefined && r.left < rechts[laag] + 4) laag += 1;
      rechts[laag] = r.right;
      p.querySelector('i').style.height = `${30 + laag * stap}px`;
      p.style.zIndex = String(10 - laag); // lagere labels boven de lijnen van hogere
    }
    $('balk').style.height = `${30 + rechts.length * stap + 10}px`;
    const vak = $('verrassingen');
    vak.replaceChildren();
    for (const [a, b, c] of T.VERRASSINGEN) {
      const p = document.createElement('p');
      p.className = 'wist';
      p.textContent = T.verrassing(per[a], per[b], per[c]).tekst;
      vak.append(p);
    }
    $('uitkomst').textContent = '';
    $('schat-vraag').textContent = 'Alles op één lijn';
    $('schat-beeld').hidden = true;
    $('schat-teller').textContent = '';
    $('slot').hidden = false;
    const sk = document.querySelector('.slot-kop');
    sk.tabIndex = -1;
    sk.focus();
  });

  $('opnieuw').addEventListener('click', () => { schud(); vraag(); schuif.focus(); });
  schuif.addEventListener('input', toonGok);

  // ---- 2. Vergelijken ----
  const eigen = []; // enkel in het geheugen van deze pagina
  function alles() { return [...lijst, ...eigen]; }

  function vulSelect(sel, standaard) {
    const oud = sel.value;
    sel.replaceChildren();
    for (const g of alles()) {
      const o = document.createElement('option');
      o.value = g.id;
      o.textContent = `${g.titel} (${T.jaarTekst(g.jaar, g.ca)})`;
      sel.append(o);
    }
    sel.value = oud && alles().some((g) => g.id === oud) ? oud : standaard;
  }

  function toonVergelijk() {
    const a = alles().find((g) => g.id === $('van').value);
    const b = alles().find((g) => g.id === $('tot').value);
    const r = T.vergelijk(a, b);
    toonBeeld($('v-beeld-a'), a);
    toonBeeld($('v-beeld-b'), b);
    const sp = document.createElement('span');
    sp.textContent = r.jaren.toLocaleString('nl-BE');
    $('v-jaren').replaceChildren(sp, ' jaar');
    $('v-uitleg').textContent = r.jaren === 0
      ? 'Dat is hetzelfde moment.'
      : `Dat zijn ongeveer ${r.generaties} generaties (als je 25 jaar per generatie rekent). Als één jaar één millimeter is, dan is dat een lijn van ${r.meterBijMmPerJaar.toLocaleString('nl-BE')} meter.`;
  }

  // ---- 3. Touw ----
  function toonTouw() {
    const meter = Number($('lengte').value);
    const tb = $('touw-lijst');
    tb.replaceChildren();
    $('print-touw').textContent = '';
    if (!(meter >= 1 && meter <= 100)) {
      $('lengte-melding').textContent = 'Kies een lengte tussen 1 en 100 meter.';
      return;
    }
    $('lengte-melding').textContent = meter < 5 ? 'Tip: onder 5 meter hangen de knijpers dicht bij elkaar. Een langer touw is makkelijker.' : '';
    $('print-touw').textContent = `Touw van ${meter.toLocaleString('nl-BE')} meter. Meet vanaf het begin van het touw; het einde is vandaag (${NU}).`;
    for (const g of T.touw(alles(), meter * 100, NU)) {
      const tr = document.createElement('tr');
      const cel = (t, k) => { const td = document.createElement('td'); td.textContent = t; if (k) td.className = k; tr.append(td); };
      const td0 = document.createElement('td');
      if (g.beeld) { const im = document.createElement('img'); im.src = g.beeld; im.alt = ''; td0.append(im); }
      td0.append(g.titel);
      tr.append(td0);
      cel(T.jaarTekst(g.jaar, g.ca), 'jaar');
      cel(g.cm >= 100 ? `${(g.cm / 100).toLocaleString('nl-BE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m` : `${g.cm} cm`, 'getal');
      tb.append(tr);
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
    eigen.push({ id: `eigen-${eigen.length + 1}`, titel, jaar, ca: false });
    $('eigen-titel').value = '';
    $('eigen-jaar').value = '';
    $('eigen-vc').checked = false;
    ververs();
  });

  function ververs() {
    vulSelect($('van'), 'cleopatra');
    vulSelect($('tot'), 'maan');
    toonVergelijk();
    toonTouw();
  }

  $('van').addEventListener('change', toonVergelijk);
  $('tot').addEventListener('change', toonVergelijk);
  $('lengte').addEventListener('input', toonTouw);
  $('print').addEventListener('click', () => window.print());

  // ---- Bronnen ----
  for (const g of lijst) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = g.bron;
    a.textContent = g.titel;
    li.append(a, `: ${T.jaarTekst(g.jaar, g.ca)}`);
    if (g.noot) li.append(` (${g.noot})`);
    $('bronnen').append(li);
  }

  schud();
  vraag();
  ververs();
})();
