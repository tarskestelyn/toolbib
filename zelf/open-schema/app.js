// "Open schema maken": de pagina. Bouwt alles met textContent; er wordt niets opgeslagen of verstuurd.
(function () {
  'use strict';
  const S = window.OpenSchema;
  const G = S.GRENZEN;
  const $ = (id) => document.getElementById(id);
  const kopie = (o) => JSON.parse(JSON.stringify(o));

  let les = kopie(S.VOORBEELD);

  function maak(tag, klasse, tekst) {
    const n = document.createElement(tag);
    if (klasse) n.className = klasse;
    if (tekst !== undefined) n.textContent = tekst;
    return n;
  }

  function melding(id, tekst, ok) {
    const m = $(id);
    m.textContent = tekst;
    m.classList.toggle('ok', !!ok);
  }

  // ---------- 1. Formulier ----------
  function tekenFormulier() {
    $('onderwerp').value = les.onderwerp;
    $('lesvraag').value = les.lesvraag;

    const doelen = $('doelen');
    doelen.replaceChildren();
    les.doelen.forEach((d, i) => {
      const rij = maak('div', 'doel');
      const id = `doel-${i + 1}`;
      const lab = maak('label', 'doel-label', `Doel ${i + 1}`);
      lab.htmlFor = id;
      lab.style.minWidth = '4.2rem';
      const inp = maak('input');
      inp.type = 'text'; inp.id = id; inp.maxLength = G.tekstMax; inp.autocomplete = 'off'; inp.value = d;
      inp.placeholder = 'Ik kan ...';
      inp.addEventListener('input', () => { les.doelen[i] = inp.value; tekenRest(); });
      const weg = maak('button', 'knop-zacht weg', 'Weg');
      weg.type = 'button';
      weg.setAttribute('aria-label', `Doel ${i + 1} weghalen`);
      weg.addEventListener('click', () => {
        les.doelen.splice(i, 1);
        tekenFormulier(); tekenRest();
        melding('vul-melding', `Doel ${i + 1} weggehaald.`, true);
        ($(`doel-${Math.min(i + 1, les.doelen.length)}`) || $('doel-erbij')).focus();
      });
      rij.append(lab, inp, weg);
      doelen.append(rij);
    });
    $('doel-erbij').disabled = les.doelen.length >= G.doelenMax;

    const rijen = $('rijen');
    rijen.replaceChildren();
    les.rijen.forEach((r, i) => {
      const nr = i + 1;
      const kaart = maak('div', 'rijkaart');
      kaart.setAttribute('role', 'group');
      kaart.setAttribute('aria-labelledby', `rij-${nr}-kop`);
      const kop = maak('h3');
      const titel = maak('span', '', `Rij ${nr}`);
      titel.id = `rij-${nr}-kop`;
      kop.append(titel);
      if (les.rijen.length > G.rijenMin) {
        const weg = maak('button', 'knop-zacht weg', 'Weg');
        weg.type = 'button';
        weg.setAttribute('aria-label', `Rij ${nr} weghalen`);
        weg.addEventListener('click', () => {
          les.rijen.splice(i, 1);
          tekenFormulier(); tekenRest();
          melding('vul-melding', `Rij ${nr} weggehaald.`, true);
          ($(`rij-${Math.min(nr, les.rijen.length)}-hint`) || $('rij-erbij')).focus();
        });
        kop.append(weg);
      }
      kaart.append(kop);

      const veld = (id, label, el, uitleg) => {
        const v = maak('div', 'veld');
        const l = maak('label', '', label);
        l.htmlFor = id;
        if (uitleg) l.append(' ', maak('span', 'uitleg', uitleg));
        el.id = id;
        v.append(l, el);
        return v;
      };

      const hint = maak('textarea');
      hint.rows = 2; hint.maxLength = G.tekstMax; hint.value = r.hint;
      hint.addEventListener('input', () => { les.rijen[i].hint = hint.value; tekenRest(); });
      kaart.append(veld(`rij-${nr}-hint`, 'Hintvraag', hint, '(een vraag of opdracht, geen halve zin)'));

      const lijnen = maak('input');
      lijnen.type = 'number'; lijnen.min = G.lijnenMin; lijnen.max = G.lijnenMax; lijnen.step = 1; lijnen.value = r.lijnen;
      lijnen.inputMode = 'numeric';
      lijnen.addEventListener('input', () => {
        const n = Math.round(Number(lijnen.value));
        if (Number.isFinite(n) && n >= G.lijnenMin && n <= G.lijnenMax) { les.rijen[i].lijnen = n; tekenRest(); melding('vul-melding', ''); }
        else melding('vul-melding', `Rij ${nr}: kies tussen ${G.lijnenMin} en ${G.lijnenMax} schrijflijnen.`);
      });
      const klein = maak('div', 'klein-rij');
      klein.append(veld(`rij-${nr}-lijnen`, 'Schrijflijnen', lijnen));
      kaart.append(klein);

      const det = maak('details');
      det.append(maak('summary', '', 'Houvast voor versie B: kernwoorden en tip'));
      const w = maak('input');
      w.type = 'text'; w.maxLength = 120; w.autocomplete = 'off'; w.value = r.woorden;
      w.addEventListener('input', () => { les.rijen[i].woorden = w.value; tekenRest(); });
      det.append(veld(`rij-${nr}-woorden`, 'Kernwoorden', w, '(losse woorden, met komma)'));
      const t = maak('input');
      t.type = 'text'; t.maxLength = 160; t.autocomplete = 'off'; t.value = r.tip;
      t.addEventListener('input', () => { les.rijen[i].tip = t.value; tekenRest(); });
      det.append(veld(`rij-${nr}-tip`, 'Tip', t, '(hoe pak je het aan, zonder het antwoord)'));
      kaart.append(det);
      rijen.append(kaart);
    });
    $('rij-erbij').disabled = les.rijen.length >= G.rijenMax;
  }

  // ---------- 2. Checklist ----------
  function tekenChecklist() {
    const lijst = $('checks');
    lijst.replaceChildren();
    const cursus = $('cursus').value;
    let letOp = 0;
    const blok = (titel, signalen) => {
      const li = maak('li');
      const heeft = signalen.some((s) => s.soort === 'let-op');
      if (heeft) { li.classList.add('heeft-let-op'); letOp++; }
      li.append(maak('h3', '', titel));
      const ul = maak('ul');
      for (const s of signalen) {
        const p = maak('li');
        p.append(maak('span', 'soort', s.soort === 'let-op' ? 'Let op: ' : 'Oké: '), s.tekst);
        ul.append(p);
      }
      li.append(ul);
      lijst.append(li);
    };
    const les0 = S.checkLes(les).concat(teHoog());
    $('a4-melding').textContent = les0.filter((x) => /A4/.test(x.tekst)).map((x) => x.tekst).join(' ');
    if (les0.length) blok('De les', les0);
    les.rijen.forEach((r, i) => {
      const kort = r.hint.trim() ? `Rij ${i + 1}: ${r.hint.trim().slice(0, 70)}${r.hint.trim().length > 70 ? '…' : ''}` : `Rij ${i + 1}`;
      blok(kort, S.checkRij(r, cursus));
    });
    return letOp;
  }

  // ---------- 3. Bladen ----------
  function lijnen(n) {
    const d = maak('div', 'schrijf');
    for (let i = 0; i < n; i++) d.append(maak('div', 'lijn'));
    return d;
  }

  function blad(houvast) {
    const a = maak('article', `blad ${houvast ? 'blad-b' : 'blad-a'}`);
    a.setAttribute('aria-label', houvast ? 'Voorbeeld van versie B, met houvast' : 'Voorbeeld van versie A, open');
    const kop = maak('div', 'blad-kop');
    kop.append(maak('span', '', 'Naam:'), maak('span', '', 'Klas:'), maak('span', '', 'Datum:'));
    a.append(kop, maak('h3', '', les.onderwerp || 'Onderwerp van de les'));
    const lv = maak('p', 'lesvraag');
    lv.append(maak('small', '', 'Lesvraag'), les.lesvraag || '…');
    a.append(lv);

    const tabel = maak('div', 'cornell');
    les.rijen.forEach((r, i) => {
      const rij = maak('div', 'cornell-rij');
      const h = maak('div', 'hint');
      h.append(maak('span', 'nr', `${i + 1}.`), r.hint || '');
      const schrijf = lijnen(S.lijnenVoor(r, houvast));
      // Versie B: de houvast staat breed boven de schrijflijnen, zodat het blad op één A4 blijft.
      if (houvast && (r.woorden.trim() || r.tip.trim())) {
        const hv = maak('div', 'houvast');
        if (r.woorden.trim()) hv.append(maak('p', '', `Woorden die je kan gebruiken: ${r.woorden.trim()}`));
        if (r.tip.trim()) hv.append(maak('p', '', `Tip: ${r.tip.trim()}`));
        schrijf.prepend(hv);
      }
      rij.append(h, schrijf);
      tabel.append(rij);
    });
    a.append(tabel);

    const sv = maak('div', 'samenvatting');
    sv.append(maak('h4', '', 'Mijn antwoord op de lesvraag, in eigen woorden'));
    for (let i = 0; i < 4; i++) sv.append(maak('div', 'lijn'));
    a.append(sv);

    const doelen = les.doelen.map((d) => d.trim()).filter(Boolean);
    if (doelen.length) {
      const t = maak('table', 'zelfcheck');
      t.append(maak('caption', '', 'Zelfcheck: kruis per doel aan hoe ver je staat'));
      const thead = maak('thead');
      const tr = maak('tr');
      const th0 = maak('th', '', 'Doel'); th0.scope = 'col';
      tr.append(th0);
      [['k-rood', 'Rood: nog niet'], ['k-oranje', 'Oranje: ik twijfel'], ['k-groen', 'Groen: kan ik uitleggen']].forEach(([k, txt]) => {
        const th = maak('th', `kleur ${k}`, txt); th.scope = 'col'; tr.append(th);
      });
      thead.append(tr);
      const tbody = maak('tbody');
      for (const d of doelen) {
        const r = maak('tr');
        const th = maak('th', '', d); th.scope = 'row'; th.style.fontWeight = '500';
        r.append(th);
        for (let k = 0; k < 3; k++) { const td = maak('td', 'vak', '☐'); td.setAttribute('aria-label', 'leeg vakje'); r.append(td); }
        tbody.append(r);
      }
      t.append(thead, tbody);
      a.append(t);
    }

    const voet = maak('div', 'blad-voet');
    voet.append(maak('span', '', houvast ? 'Versie B' : 'Versie A'), maak('span', '', 'Open schema · Tars\' Toolbib · tarstoolbib.github.io'));
    a.append(voet);
    return a;
  }

  function keuze() {
    return (document.querySelector('input[name="druk"]:checked') || {}).value || 'open';
  }

  // Meet elk blad zoals het op papier komt (alles staat in mm) en waarschuwt als het niet op één A4 past.
  const PX_PER_MM = 96 / 25.4;
  function teHoog() {
    const uit = [];
    for (const [klasse, naam] of [['blad-a', 'Versie A'], ['blad-b', 'Versie B']]) {
      const el = document.querySelector(`#bladen .${klasse}`) || meetBlad(klasse === 'blad-b');
      const laatste = el.lastElementChild;
      const mm = (laatste.getBoundingClientRect().bottom - el.getBoundingClientRect().top) / PX_PER_MM + 10;
      if (el.dataset.meet) el.remove();
      if (mm > 297) uit.push({ soort: 'let-op', tekst: `${naam} past niet op één A4 (ongeveer ${Math.round(mm)} van 297 mm). Kies minder schrijflijnen, minder rijen of een kortere tip.` });
    }
    return uit;
  }
  // Een blad dat niet getoond wordt, toch even onzichtbaar opbouwen om het te meten.
  function meetBlad(houvast) {
    const el = blad(houvast);
    el.dataset.meet = '1';
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden';
    document.body.append(el);
    return el;
  }

  function tekenBladen() {
    const k = keuze();
    const b = $('bladen');
    b.replaceChildren();
    if (k !== 'houvast') b.append(blad(false));
    if (k !== 'open') b.append(blad(true));
  }

  // ---------- 5. Prompt ----------
  function tekenPrompt() {
    $('prompt').value = S.prompt(les, $('niveau').value.trim());
  }

  let vorigeSamenvatting = '';
  let wacht = 0;
  function tekenRest() {
    tekenBladen();
    const letOp = tekenChecklist();
    tekenPrompt();
    // Samenvatting voor voorleessoftware: even wachten tot er niet meer getypt wordt.
    clearTimeout(wacht);
    wacht = setTimeout(() => {
      const s = letOp ? `${letOp} ${letOp === 1 ? 'punt' : 'punten'} met een let-op.` : 'Geen let-op gevonden.';
      if (s !== vorigeSamenvatting) { $('check-samenvatting').textContent = s; vorigeSamenvatting = s; }
    }, 700);
  }

  // ---------- Knoppen ----------
  $('onderwerp').addEventListener('input', (e) => { les.onderwerp = e.target.value; tekenRest(); });
  $('lesvraag').addEventListener('input', (e) => { les.lesvraag = e.target.value; tekenRest(); });
  $('cursus').addEventListener('input', tekenRest);
  $('niveau').addEventListener('input', tekenPrompt);
  document.querySelectorAll('input[name="druk"]').forEach((r) => r.addEventListener('change', tekenRest));

  $('doel-erbij').addEventListener('click', () => {
    if (les.doelen.length >= G.doelenMax) return;
    les.doelen.push('');
    tekenFormulier(); tekenRest();
    $(`doel-${les.doelen.length}`).focus();
  });
  $('rij-erbij').addEventListener('click', () => {
    if (les.rijen.length >= G.rijenMax) return;
    les.rijen.push({ hint: '', lijnen: 4, woorden: '', tip: '' });
    tekenFormulier(); tekenRest();
    $(`rij-${les.rijen.length}-hint`).focus();
  });
  $('leeg').addEventListener('click', () => {
    les = { onderwerp: '', lesvraag: '', doelen: [''], rijen: [{ hint: '', lijnen: 4, woorden: '', tip: '' }, { hint: '', lijnen: 4, woorden: '', tip: '' }, { hint: '', lijnen: 4, woorden: '', tip: '' }] };
    tekenFormulier(); tekenRest();
    melding('vul-melding', 'Leeg blad klaar. Begin bij het onderwerp.', true);
    $('onderwerp').focus();
  });
  $('voorbeeld').addEventListener('click', () => {
    les = kopie(S.VOORBEELD);
    tekenFormulier(); tekenRest();
    melding('vul-melding', 'Het voorbeeld staat er terug.', true);
  });

  $('print').addEventListener('click', () => {
    document.body.classList.remove('druk-open', 'druk-houvast', 'druk-allebei');
    document.body.classList.add(`druk-${keuze()}`);
    window.print();
  });

  $('exporteer').addEventListener('click', () => {
    try {
      const blob = new Blob([S.naarBestand(les)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = maak('a');
      a.href = url; a.download = S.bestandsnaam(les);
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      melding('bewaar-melding', `Bewaard als ${a.download} (in je map Downloads).`, true);
    } catch (e) {
      melding('bewaar-melding', e.message);
    }
  });
  $('laad').addEventListener('click', () => $('importeer').click());
  $('importeer').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    if (f.size > G.bestandMax) return melding('bewaar-melding', 'Het bestand is te groot voor een schema.');
    const r = new FileReader();
    r.onload = () => {
      try {
        const nieuw = S.valideer(String(r.result));
        les = { ...nieuw, doelen: nieuw.doelen.length ? nieuw.doelen : [''] };
        tekenFormulier(); tekenRest();
        melding('bewaar-melding', `Ingeladen: ${les.onderwerp || 'schema zonder onderwerp'}.`, true);
      } catch (err) {
        melding('bewaar-melding', err.message);
      }
    };
    r.onerror = () => melding('bewaar-melding', 'Het bestand kon niet gelezen worden.');
    r.readAsText(f);
  });

  $('kopieer').addEventListener('click', () => {
    const tekst = $('prompt').value;
    const gelukt = () => melding('kopieer-melding', 'Gekopieerd. Plak de prompt in je chat.', true);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(tekst).then(gelukt, () => { $('prompt').select(); melding('kopieer-melding', 'Kopiëren lukte niet automatisch. De tekst is geselecteerd: druk Ctrl+C (of Cmd+C).', true); });
    } else {
      $('prompt').select();
      melding('kopieer-melding', 'De tekst is geselecteerd: druk Ctrl+C (of Cmd+C).', true);
    }
  });

  tekenFormulier();
  tekenRest();
  // Lettertypes veranderen de hoogte: na het laden opnieuw meten.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(tekenRest);
})();
