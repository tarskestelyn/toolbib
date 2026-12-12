// "Correctielog": de pagina. Regels, controle en bestanden staan in logica.js.
// Alles blijft in het geheugen van deze pagina. Er wordt niets verstuurd en niets in de browser bewaard.
(function () {
  'use strict';
  const C = window.Correctielog;
  const $ = (id) => document.getElementById(id);
  const form = $('regel-form');

  let regels = C.VOORBEELD.map(C.regel);
  let isVoorbeeld = true;
  let bewerkt = -1; // index van de regel die we aanpassen, -1 = nieuwe regel
  let onbewaard = false;

  function maak(tag, klasse, tekst) {
    const n = document.createElement(tag);
    if (klasse) n.className = klasse;
    if (tekst !== undefined) n.textContent = tekst;
    return n;
  }

  function knopje(tekst, label, actie) {
    const b = maak('button', '', tekst);
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.addEventListener('click', actie);
    return b;
  }

  function vandaag() {
    return new Intl.DateTimeFormat('nl-BE', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  }

  function bestandsdatum() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  // ---- Tekenen -------------------------------------------------------------

  function teken() {
    const t = C.tel(regels);
    const tellers = $('tellers');
    tellers.replaceChildren(
      maak('li', '', `${t.correctie} ${t.correctie === 1 ? 'correctie' : 'correcties'}`),
      maak('li', '', `${t.nuance} ${t.nuance === 1 ? 'nuance' : 'nuances'}`),
      maak('li', '', `${t.nakijken} nog na te kijken`),
    );

    const rijen = $('log-rijen');
    rijen.replaceChildren();
    const nakijken = $('nakijken');
    nakijken.replaceChildren();

    regels.forEach((r, i) => {
      const nr = i + 1;
      if (r.soort === 'nakijken') {
        const li = maak('li');
        li.value = nr;
        li.append(maak('strong', '', r.waar), document.createTextNode(': ' + r.was));
        if (r.opm) li.append(maak('br'), maak('span', '', r.opm));
        const acties = maak('span', 'acties');
        acties.append(
          document.createTextNode(' '),
          knopje('Aanpassen', `Regel ${nr} aanpassen`, () => laadInForm(i)),
          knopje('Verwijderen', `Regel ${nr} verwijderen`, () => verwijder(i)),
        );
        li.append(acties);
        nakijken.append(li);
        return;
      }
      const tr = maak('tr');
      tr.append(maak('td', '', String(nr)));
      const waar = maak('td', '', r.waar);
      const soort = maak('span', `soort-label soort-${r.soort}`, C.SOORTEN[r.soort]);
      waar.prepend(soort);
      tr.append(waar);
      tr.append(maak('td', 'was', r.was));
      const wordt = maak('td', '', r.wordt);
      if (r.opm) { wordt.append(maak('br'), maak('em', '', r.opm)); }
      tr.append(wordt);
      const bron = maak('td', '', r.bron || '');
      bron.append(maak('span', 'bron-status', !r.bron ? 'Nog geen bron' : r.geopend ? 'Zelf geopend' : 'Nog niet zelf geopend'));
      tr.append(bron);
      const acties = maak('td', 'acties');
      acties.append(
        knopje('Aanpassen', `Regel ${nr} aanpassen`, () => laadInForm(i)),
        knopje('Verwijderen', `Regel ${nr} verwijderen`, () => verwijder(i)),
      );
      tr.append(acties);
      rijen.append(tr);
    });

    const leegLog = t.correctie + t.nuance === 0;
    $('log').hidden = leegLog;
    $('tabel-schuif').hidden = leegLog;
    $('log-leeg').hidden = !leegLog;
    $('nakijken-leeg').hidden = t.nakijken > 0;
    $('voorbeeld-uitleg').hidden = !isVoorbeeld;

    const controle = $('controle');
    const meldingen = C.controleer(regels);
    controle.replaceChildren(...(meldingen.length
      ? meldingen.map((m) => maak('li', '', m.tekst))
      : [maak('li', '', regels.length ? 'Alles in orde: elke correctie en nuance heeft een nieuwe tekst en een bron die je zelf opende.' : 'De log is leeg.')]));
  }

  // ---- Formulier -------------------------------------------------------------

  function soortGekozen() {
    const k = form.querySelector('input[name="soort"]:checked');
    return k ? k.value : 'correctie';
  }

  function zetSoort(s) {
    const k = form.querySelector(`input[name="soort"][value="${s}"]`);
    if (k) k.checked = true;
    wordtHint();
  }

  function wordtHint() {
    const s = soortGekozen();
    $('wordt-hint').textContent = s === 'nakijken'
      ? 'Mag leeg blijven tot je het hebt nagekeken.'
      : s === 'nuance'
        ? 'Geef de spreiding en zeg waarom historici verschillen.'
        : 'De nieuwe tekst voor je cursus.';
  }

  function leesForm() {
    return C.regel({
      waar: $('waar').value,
      was: $('was').value,
      wordt: $('wordt').value,
      soort: soortGekozen(),
      bron: $('bron').value,
      geopend: $('geopend').checked,
      opm: $('opm').value,
    });
  }

  function leegForm() {
    form.reset();
    zetSoort('correctie');
    bewerkt = -1;
    $('invoer-kop').textContent = 'Een regel toevoegen';
    $('bewaar-regel').textContent = 'Zet in de log';
    $('annuleer').hidden = true;
    $('melding').textContent = '';
  }

  function laadInForm(i) {
    const r = regels[i];
    $('waar').value = r.waar;
    $('was').value = r.was;
    $('wordt').value = r.wordt;
    zetSoort(r.soort);
    $('bron').value = r.bron;
    $('geopend').checked = r.geopend;
    $('opm').value = r.opm;
    bewerkt = i;
    $('invoer-kop').textContent = `Regel ${i + 1} aanpassen`;
    $('bewaar-regel').textContent = 'Bewaar de aanpassing';
    $('annuleer').hidden = false;
    $('melding').textContent = '';
    $('invoer').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('waar').focus({ preventScroll: true });
  }

  function verwijder(i) {
    const r = regels[i];
    regels.splice(i, 1);
    if (bewerkt === i) leegForm();
    else if (bewerkt > i) bewerkt -= 1;
    gewijzigd();
    teken();
    $('log-melding').textContent = `Regel ${i + 1} (${r.waar}) is verwijderd.`;
    $('log-titel').tabIndex = -1;
    $('log-titel').focus();
  }

  function gewijzigd() {
    onbewaard = true;
  }

  const VELDNAAM = { waar: 'Waar staat het?', was: 'Wat stond er?', wordt: 'Wat wordt het?' };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const r = leesForm();
    const mis = C.ontbreekt(r);
    if (mis) {
      $('melding').textContent = `Vul nog in: ${VELDNAAM[mis]}` + (mis === 'wordt' ? ' (of kies "Nog na te kijken").' : '');
      $(mis).focus();
      return;
    }
    if (isVoorbeeld) isVoorbeeld = false;
    let nr;
    if (bewerkt >= 0) { regels[bewerkt] = r; nr = bewerkt + 1; }
    else { regels.push(r); nr = regels.length; }
    const wasBewerkt = bewerkt >= 0;
    gewijzigd();
    leegForm();
    teken();
    $('log-melding').textContent = wasBewerkt ? `Regel ${nr} is aangepast.` : `Regel ${nr} staat in de log.`;
    $('waar').focus();
  });

  $('annuleer').addEventListener('click', () => { leegForm(); $('waar').focus(); });
  form.querySelectorAll('input[name="soort"]').forEach((k) => k.addEventListener('change', wordtHint));

  $('nuance-knop').addEventListener('click', () => {
    zetSoort('nuance');
    const w = $('wordt');
    if (!w.value.trim()) w.value = C.NUANCE_SJABLOON;
    $('melding').textContent = 'Soort staat op Nuance. Vul de puntjes in met de spreiding uit je bron.';
    w.focus();
  });

  $('wis-voorbeeld').addEventListener('click', () => {
    regels = [];
    isVoorbeeld = false;
    onbewaard = false;
    leegForm();
    teken();
    $('log-melding').textContent = 'De log is leeg. Begin met je eerste regel.';
    $('waar').focus();
  });

  // ---- Bewaren en inladen ----------------------------------------------------

  function download(inhoud, naam, type) {
    const blob = new Blob([inhoud], { type });
    const url = URL.createObjectURL(blob);
    const a = maak('a');
    a.href = url;
    a.download = naam;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  $('download-json').addEventListener('click', () => {
    download(C.naarJson(regels, bestandsdatum()), `correctielog-${bestandsdatum()}.json`, 'application/json');
    onbewaard = false;
    $('bewaar-melding').textContent = `Bewaard als correctielog-${bestandsdatum()}.json in je map Downloads (of waar je browser bestanden zet).`;
  });

  $('download-csv').addEventListener('click', () => {
    download(C.naarCsv(regels), `correctielog-${bestandsdatum()}.csv`, 'text/csv;charset=utf-8');
    $('bewaar-melding').textContent = 'Het Excel-bestand staat in je downloads. Om later verder te werken, laad je best het .json-bestand in.';
  });

  $('inladen').addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    try {
      if (f.size > C.MAX_BESTAND) throw new Error('Dit bestand is te groot voor een correctielog.');
      const nieuw = C.lees(await f.text());
      if (isVoorbeeld) { regels = []; isVoorbeeld = false; }
      regels = regels.concat(nieuw);
      gewijzigd();
      teken();
      $('bewaar-melding').textContent = `${nieuw.length} ${nieuw.length === 1 ? 'regel' : 'regels'} ingeladen uit ${f.name}.`;
    } catch (err) {
      $('bewaar-melding').textContent = '';
      $('log-melding').textContent = '';
      $('bewaar-melding').textContent = err.message;
    }
    e.target.value = '';
  });

  // Wissen vraagt een tweede klik op dezelfde knop (geen pop-up).
  let wisKlaar = false;
  let wisTimer = null;
  $('wis-alles').addEventListener('click', () => {
    const b = $('wis-alles');
    if (!wisKlaar) {
      wisKlaar = true;
      b.textContent = 'Zeker? Klik nog eens om alles te wissen';
      $('bewaar-melding').textContent = 'Klik nog eens om de hele log te wissen. Bewaar hem eerst als bestand als je hem nog nodig hebt.';
      clearTimeout(wisTimer);
      wisTimer = setTimeout(() => { wisKlaar = false; b.textContent = 'Wis de hele log'; }, 6000);
      return;
    }
    wisKlaar = false;
    clearTimeout(wisTimer);
    b.textContent = 'Wis de hele log';
    regels = [];
    isVoorbeeld = false;
    onbewaard = false;
    leegForm();
    teken();
    $('bewaar-melding').textContent = 'De log is gewist.';
  });

  // ---- Afdrukken ----------------------------------------------------------

  function druk(modus) {
    document.body.classList.toggle('print-stappen', modus === 'stappen');
    $('print-datum').textContent = vandaag();
    window.print();
  }
  window.addEventListener('beforeprint', () => { $('print-datum').textContent = vandaag(); });
  window.addEventListener('afterprint', () => document.body.classList.remove('print-stappen'));
  $('druk-log').addEventListener('click', () => druk('log'));
  $('druk-stappen').addEventListener('click', () => druk('stappen'));

  // ---- Prompt ---------------------------------------------------------------

  $('prompt').textContent = C.PROMPT;
  $('kopieer-prompt').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(C.PROMPT);
      $('prompt-melding').textContent = 'De prompt staat op je klembord.';
    } catch (e) {
      const sel = window.getSelection();
      const r = document.createRange();
      r.selectNodeContents($('prompt'));
      sel.removeAllRanges();
      sel.addRange(r);
      $('prompt-melding').textContent = 'Kopiëren lukte niet automatisch. De tekst is geselecteerd: druk Ctrl+C (of Cmd+C).';
    }
  });

  // Waarschuw bij sluiten als er wijzigingen zijn die nog niet als bestand bewaard zijn.
  window.addEventListener('beforeunload', (e) => {
    if (!onbewaard) return;
    e.preventDefault();
    e.returnValue = '';
  });

  wordtHint();
  teken();
})();
