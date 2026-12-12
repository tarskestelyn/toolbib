// "Feedbackstroken": de pagina. Rubriek, voorbeelden, taal-check en link staan in logica.js.
// Niets wordt bewaard in de browser of verstuurd. Alle tekst komt via textContent op de pagina.
(function () {
  'use strict';
  const F = window.Feedbackstroken;
  const $ = (id) => document.getElementById(id);
  const leerling = document.documentElement.classList.contains('leerling');

  function maak(tag, klasse, tekst) {
    const el = document.createElement(tag);
    if (klasse) el.className = klasse;
    if (tekst !== undefined) el.textContent = tekst;
    return el;
  }

  const uitLink = F.decodeer(location.hash);
  let r = uitLink || F.voorbeeld('geschiedenis');

  // ---------- Links ----------
  function basisUrl() {
    const u = new URL(location.href);
    u.search = '';
    u.hash = '';
    return u.href;
  }
  const leerlingLink = () => basisUrl() + '?leerling#' + F.codeer(r);
  const bewerkLink = () => basisUrl() + '#' + F.codeer(r);

  function werkLinksBij() {
    if (leerling) return;
    const l = leerlingLink();
    $('link-leerling').value = l;
    try { history.replaceState(null, '', '#' + F.codeer(r)); } catch { /* bv. bestand geopend vanaf schijf */ }
    // De klasbalk bovenaan (venster.js) krijgt ook de link met de rubriek erin.
    const open = document.querySelector('.klasbalk a.knop');
    if (open) open.href = l;
    const veld = document.querySelector('.klasbalk .klasbalk-link');
    if (veld) veld.value = l;
  }

  async function kopieer(tekst, melding) {
    try {
      await navigator.clipboard.writeText(tekst);
      melding.textContent = 'Gekopieerd.';
    } catch {
      $('link-leerling').value = tekst;
      $('link-leerling').select();
      melding.textContent = 'Kopiëren lukte niet automatisch: de link staat geselecteerd, druk Ctrl+C.';
    }
  }

  // ---------- Stroken (scherm en papier) ----------
  function kop(tekst) {
    const p = maak('p', 's-kop');
    p.append(maak('span', '', tekst), maak('span', 's-knip', '✂'));
    p.lastChild.setAttribute('aria-hidden', 'true');
    return p;
  }
  function vraag(label, inhoud) {
    const p = maak('p');
    p.append(maak('span', 'vr', label));
    if (inhoud) p.append(inhoud);
    return p;
  }
  const vak = () => { const s = maak('span', 'vak'); s.setAttribute('aria-hidden', 'true'); return s; };
  const lijn = (kort) => maak('span', kort ? 's-lijn kort' : 's-lijn');
  const taakTitel = () => 'Feedbackstrook' + (r.taak.trim() ? ' · ' + r.taak.trim() : '');

  function slotregel() {
    const p = maak('p');
    p.append(maak('b', '', 'Mijn stap in mijn eigen woorden: '), lijn(), document.createTextNode('  '), maak('b', '', 'Gedaan op: '), lijn(true));
    return p;
  }

  function cel(niv) {
    const td = maak('td');
    td.append(vak(), document.createTextNode(niv.zie || ' '));
    if (niv.stap) td.append(maak('span', 's-stap', '→ ' + niv.stap));
    return td;
  }

  function strookRubriek() {
    const d = maak('div', 'strook');
    d.append(kop(taakTitel()));
    d.append(vraag('Waar moet je heen?', document.createTextNode(r.doel)));
    const t = maak('table');
    const th = maak('thead');
    const tr = maak('tr');
    tr.append(maak('th', '', 'Criterium'));
    const kopCel = maak('th', '', 'Waar sta je? Ik kruis aan. · Wat is je volgende stap? Ik omcirkel er één.');
    kopCel.colSpan = F.NIVEAUS;
    tr.append(kopCel);
    th.append(tr);
    const tb = maak('tbody');
    for (const c of r.criteria) {
      const rij = maak('tr');
      const naam = maak('th', '', c.naam);
      naam.scope = 'row';
      rij.append(naam, ...c.niveaus.map(cel));
      tb.append(rij);
    }
    t.append(th, tb);
    d.append(t, slotregel());
    return d;
  }

  function strookMini(c) {
    const d = maak('div', 'strook mini');
    d.append(kop(taakTitel() + ' · ' + (c.naam || 'criterium')));
    d.append(vraag('Waar moet je heen?', document.createTextNode(r.doel)));
    const t = maak('table');
    const tb = maak('tbody');
    c.niveaus.forEach((niv) => {
      const rij = maak('tr');
      rij.append(cel(niv));
      tb.append(rij);
    });
    t.append(tb);
    d.append(vraag('Waar sta je? Wat is je volgende stap?', document.createTextNode('Ik kruis aan en omcirkel één stap.')), t, slotregel());
    return d;
  }

  function strookLeeg() {
    const d = maak('div', 'strook');
    d.append(kop(taakTitel()));
    for (const v of ['Waar moet je heen?', 'Waar sta je?', 'Wat is je volgende stap?']) {
      d.append(vraag(v), maak('div', 's-lege'));
    }
    d.append(slotregel());
    return d;
  }

  function affiche() {
    const a = maak('div', 'affiche');
    a.append(maak('h2', '', 'Feedback die vooruit wijst'));
    const ol = maak('ol');
    for (const [v, u] of [
      ['1. Waar moet je heen?', 'Het doel van deze taak. Wat moet je straks kunnen?'],
      ['2. Waar sta je?', 'Wat zie je nu al in je werk? Vergelijk met het doel.'],
      ['3. Wat is je volgende stap?', 'Eén ding dat je nu doet. Schrijf het op en zet de stap in de les.'],
    ]) {
      const li = maak('li');
      li.append(maak('b', '', v), maak('span', '', u));
      ol.append(li);
    }
    a.append(ol, maak('p', 'a-slot', 'Klaar met je stap? Noteer de datum op je strook en laat zien wat er veranderde.'));
    a.append(maak('p', 'a-bron', "Naar Hattie & Timperley (2007), The power of feedback. Tars' Toolbib."));
    return a;
  }

  function toonVoorbeeld() {
    if (leerling) return;
    $('voorbeeld-strook').replaceChildren(strookRubriek());
  }

  function aantal() {
    const v = Number($('druk-aantal').value);
    return Number.isInteger(v) && v >= 1 && v <= 60 ? v : null;
  }

  function drukInfo() {
    const soort = $('druk-soort').value;
    $('druk-aantal').disabled = soort === 'affiche';
    const a = aantal();
    if (soort === 'affiche') { $('druk-info').textContent = 'Eén A4 om in de klas op te hangen.'; return; }
    if (!a) { $('druk-info').textContent = ''; return; }
    const stroken = soort === 'mini' ? a * r.criteria.length : a;
    const per = F.perPagina(soort, r.criteria.length);
    $('druk-info').textContent = `${stroken} stroken, ongeveer ${per} per A4: zo'n ${Math.ceil(stroken / per)} blad(en). Lange teksten nemen meer plaats.`
      + (soort === 'mini' ? ` Dat is ${a} per criterium.` : '');
  }

  function vulDruk() {
    const soort = $('druk-soort').value;
    const doos = $('druk');
    const a = aantal() || 1;
    const stukken = [];
    if (soort === 'affiche') stukken.push(affiche());
    else if (soort === 'leeg') for (let i = 0; i < a; i++) stukken.push(strookLeeg());
    else if (soort === 'mini') for (const c of r.criteria) for (let i = 0; i < a; i++) stukken.push(strookMini(c));
    else for (let i = 0; i < a; i++) stukken.push(strookRubriek());
    doos.replaceChildren(...stukken);
  }

  // ---------- Editor (leerkracht) ----------
  function veldTekst(id, verborgen, label, waarde, bijwerken) {
    const lab = maak('label');
    lab.append(maak('span', 'vh', verborgen + ': '), document.createTextNode(label));
    lab.htmlFor = id;
    const ta = maak('textarea');
    ta.id = id;
    ta.maxLength = 300;
    ta.rows = 4;
    ta.value = waarde;
    ta.addEventListener('input', () => { bijwerken(ta.value); gewijzigd(); });
    return [lab, ta];
  }

  function tekenEditor() {
    $('taak').value = r.taak;
    $('doel').value = r.doel;
    const doos = $('criteria');
    doos.replaceChildren();
    r.criteria.forEach((c, ci) => {
      const fs = maak('fieldset', 'criterium');
      fs.append(maak('legend', '', `Criterium ${ci + 1}`));
      const nl = maak('label', 'veld', 'Naam van het criterium');
      nl.htmlFor = `c${ci}-naam`;
      const ni = maak('input');
      ni.type = 'text';
      ni.id = `c${ci}-naam`;
      ni.maxLength = 120;
      ni.autocomplete = 'off';
      ni.value = c.naam;
      ni.addEventListener('input', () => { c.naam = ni.value; gewijzigd(); });
      nl.append(ni);
      fs.append(nl);
      const grid = maak('div', 'niveaus');
      c.niveaus.forEach((niv, ni2) => {
        const kaart = maak('div', 'niveau');
        const h = maak('h3');
        h.append(maak('span', '', String(ni2 + 1)), document.createTextNode(['Begin', 'Onderweg', 'Bij het doel'][ni2] || `Niveau ${ni2 + 1}`));
        kaart.append(h);
        const wie = `Criterium ${ci + 1}, niveau ${ni2 + 1}`;
        kaart.append(...veldTekst(`c${ci}-n${ni2}-zie`, wie, 'Wat zie je in het werk?', niv.zie, (v) => { niv.zie = v; }));
        kaart.append(...veldTekst(`c${ci}-n${ni2}-stap`, wie, 'Volgende stap', niv.stap, (v) => { niv.stap = v; }));
        grid.append(kaart);
      });
      fs.append(grid);
      const kn = maak('div', 'crit-knoppen');
      if (r.criteria.length > 1) {
        const weg = maak('button', 'knop-zacht', `Criterium ${ci + 1} weghalen`);
        weg.type = 'button';
        weg.addEventListener('click', () => {
          r.criteria.splice(ci, 1);
          tekenEditor();
          gewijzigd();
          $('crit-melding').textContent = `Criterium ${ci + 1} weggehaald.`;
          $('crit-erbij').focus();
        });
        kn.append(weg);
      }
      fs.append(kn);
      doos.append(fs);
    });
    $('crit-erbij').disabled = r.criteria.length >= F.MAX_CRITERIA;
  }

  function tekenTips() {
    const tips = F.check(r);
    const doos = $('tips');
    $('tips-titel').textContent = tips.length ? `Taal-check: ${tips.length} ${tips.length === 1 ? 'tip' : 'tips'}` : 'Taal-check';
    if (!tips.length) { doos.replaceChildren(maak('p', 'tips-ok', 'Geen tips: elke stap is concreet, zonder scores of oordeelwoorden uit de lijst.')); return; }
    const ul = maak('ul', 'tips-lijst');
    for (const t of tips) {
      const li = maak('li');
      const b = maak('button', '', t.tekst);
      b.type = 'button';
      b.addEventListener('click', () => { const v = $(t.plek); if (v) v.focus(); });
      li.append(b);
      ul.append(li);
    }
    doos.replaceChildren(ul);
  }

  let wacht = null;
  function gewijzigd() {
    clearTimeout(wacht);
    wacht = setTimeout(() => { tekenTips(); toonVoorbeeld(); drukInfo(); werkLinksBij(); }, 250);
  }
  function allesNu() { clearTimeout(wacht); tekenTips(); toonVoorbeeld(); drukInfo(); werkLinksBij(); }

  function startLeerkracht() {
    const keuze = $('voorbeeld-keuze');
    for (const v of F.VOORBEELDEN) { const o = maak('option', '', v.label); o.value = v.id; keuze.append(o); }
    $('laad-voorbeeld').addEventListener('click', () => {
      r = F.voorbeeld(keuze.value);
      tekenEditor(); allesNu();
      $('start-melding').textContent = 'Voorbeeld geladen. Pas het gerust aan.';
    });
    $('leeg-beginnen').addEventListener('click', () => {
      r = F.leeg();
      tekenEditor(); allesNu();
      $('start-melding').textContent = 'Lege rubriek met één criterium. Begin bij de taak en het doel.';
      $('taak').focus();
    });
    if (uitLink) $('start-melding').textContent = 'Rubriek uit de link geladen.';
    $('taak').addEventListener('input', () => { r.taak = $('taak').value; gewijzigd(); });
    $('doel').addEventListener('input', () => { r.doel = $('doel').value; gewijzigd(); });
    $('crit-erbij').addEventListener('click', () => {
      if (r.criteria.length >= F.MAX_CRITERIA) return;
      r.criteria.push(F.leegCriterium());
      tekenEditor(); allesNu();
      $('crit-melding').textContent = `Criterium ${r.criteria.length} toegevoegd.`;
      $(`c${r.criteria.length - 1}-naam`).focus();
    });

    $('druk-soort').addEventListener('change', drukInfo);
    $('druk-aantal').addEventListener('input', drukInfo);
    $('druk-knop').addEventListener('click', () => {
      if ($('druk-soort').value !== 'affiche' && !aantal()) {
        $('druk-melding').textContent = 'Kies een aantal tussen 1 en 60.';
        $('druk-aantal').focus();
        return;
      }
      $('druk-melding').textContent = '';
      vulDruk();
      window.print();
    });
    // Ook met Ctrl+P komt de juiste keuze op papier.
    window.addEventListener('beforeprint', vulDruk);

    $('kopieer-leerling').addEventListener('click', () => kopieer(leerlingLink(), $('link-melding')));
    $('kopieer-bewerk').addEventListener('click', () => kopieer(bewerkLink(), $('link-melding')));

    $('bewaar').addEventListener('click', () => {
      const data = JSON.stringify({ tool: 'feedbackstroken', versie: 1, ...F.normaliseer(r) }, null, 2);
      const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
      const a = maak('a');
      a.href = url;
      a.download = F.bestandsnaam(r);
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      $('bestand-melding').className = 'melding ok';
      $('bestand-melding').textContent = `Bewaard als ${a.download} (in je map Downloads).`;
    });
    const open = $('open-bestand');
    open.addEventListener('change', () => {
      const f = open.files && open.files[0];
      const m = $('bestand-melding');
      open.value = '';
      if (!f) return;
      m.className = 'melding';
      if (f.size > 100000) { m.textContent = 'Dit bestand is te groot voor een rubriek.'; return; }
      const lezer = new FileReader();
      lezer.onload = () => {
        let nieuw = null;
        try { nieuw = F.normaliseer(JSON.parse(String(lezer.result))); } catch { nieuw = null; }
        if (!nieuw) { m.textContent = 'Dit bestand is geen rubriek van Feedbackstroken.'; return; }
        r = nieuw;
        tekenEditor(); allesNu();
        m.className = 'melding ok';
        m.textContent = `Rubriek "${r.taak || 'zonder titel'}" geopend.`;
      };
      lezer.onerror = () => { m.textContent = 'Het bestand kon niet gelezen worden.'; };
      lezer.readAsText(f);
    });
    // Het label van de bestandsknop werkt ook met Enter en spatie.
    const openLabel = document.querySelector('label[for="open-bestand"]');
    openLabel.tabIndex = 0;
    openLabel.setAttribute('role', 'button');
    openLabel.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open.click(); } });

    tekenEditor();
    allesNu();
    // venster.js tekent de klasbalk bij DOMContentLoaded; daarna zetten we de link met de rubriek erin.
    document.addEventListener('DOMContentLoaded', werkLinksBij);
  }

  // ---------- Leerlingvenster: zelf situeren ----------
  function startLeerling() {
    $('zelf-doel').textContent = r.doel || 'Je leerkracht vulde nog geen doel in.';
    $('zelf-taak').textContent = r.taak ? `Taak: ${r.taak}` : '';
    if (!uitLink) $('zelf-melding').textContent = 'Dit is een voorbeeld. Je leerkracht deelde (nog) geen eigen rubriek.';
    const form = $('zelf-form');
    r.criteria.forEach((c, ci) => {
      const fs = maak('fieldset', 'zelf-crit');
      fs.append(maak('legend', '', c.naam || `Onderdeel ${ci + 1}`));
      const lijst = maak('div', 'keuzes');
      const uit = maak('p', 'jouw-stap');
      uit.setAttribute('aria-live', 'polite');
      c.niveaus.forEach((niv, ni) => {
        if (!niv.zie.trim()) return;
        const lab = maak('label', 'keuze');
        const rad = maak('input');
        rad.type = 'radio';
        rad.name = `c${ci}`;
        rad.value = String(ni);
        rad.addEventListener('change', () => {
          uit.replaceChildren(maak('strong', '', 'Jouw volgende stap:'), document.createTextNode(niv.stap || 'Vraag je leerkracht wat je volgende stap is.'));
        });
        lab.append(rad, maak('span', '', niv.zie));
        lijst.append(lab);
      });
      fs.append(lijst, uit);
      form.append(fs);
    });
  }

  if (leerling) startLeerling();
  else startLeerkracht();
})();
