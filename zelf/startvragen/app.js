// "Startvragen": de pagina. De regels en het rekenwerk staan in logica.js.
(function () {
  'use strict';
  const S = window.Startvragen;
  const $ = (id) => document.getElementById(id);

  function maak(tag, klasse, tekst) {
    const n = document.createElement(tag);
    if (klasse) n.className = klasse;
    if (tekst !== undefined) n.textContent = tekst;
    return n;
  }

  let sessie = null; // { vragen, tellingen, nu, klas, regel }

  // ---------- Klaarzetten ----------
  function rij(v, i) {
    const fs = maak('fieldset', 'vraagkaart');
    fs.append(maak('legend', '', `Vraag ${i + 1}`));

    const lab = maak('div', 'veld');
    const l1 = maak('label', '', 'Wanneer behandelde je dit?');
    l1.htmlFor = `v${i}-label`;
    const sel = maak('select');
    sel.id = `v${i}-label`;
    for (const o of S.LABELS) {
      const op = maak('option', '', o.tekst);
      op.value = o.id;
      if (o.id === v.label) op.selected = true;
      sel.append(op);
    }
    lab.append(l1, sel);

    const veld = (soort, tekst, waarde, el) => {
      const d = maak('div', 'veld');
      const l = maak('label', '', tekst);
      l.htmlFor = `v${i}-${soort}`;
      el.id = `v${i}-${soort}`;
      el.value = waarde;
      el.maxLength = S.MAX_TEKST;
      d.append(l, el);
      return d;
    };
    const vraag = veld('vraag', 'De vraag', v.vraag, maak('textarea'));
    vraag.querySelector('textarea').rows = 2;
    const antw = veld('antwoord', 'Het juiste antwoord', v.antwoord, maak('input'));
    antw.querySelector('input').type = 'text';
    const uitleg = veld('uitleg', 'Eén zin uitleg (mag leeg)', v.uitleg, maak('input'));
    uitleg.querySelector('input').type = 'text';

    const weg = maak('button', 'knop-zacht', 'Verwijder deze vraag');
    weg.type = 'button';
    weg.addEventListener('click', () => {
      const bank = lees(false);
      bank.splice(i, 1);
      toonBank(bank);
      const eerste = $('bank').querySelector('textarea');
      (eerste || $('voeg-toe')).focus();
    });
    fs.append(lab, vraag, antw, uitleg, weg);
    return fs;
  }

  function toonBank(bank) {
    $('bank').replaceChildren(...bank.map(rij));
    $('voeg-toe').disabled = bank.length >= S.MAX_VRAGEN;
  }

  // Leest het formulier. Met `controle` true volgt de volledige controle van de logica.
  function lees(controle) {
    const lijst = [...$('bank').querySelectorAll('fieldset')].map((fs, i) => ({
      label: $(`v${i}-label`).value,
      vraag: $(`v${i}-vraag`).value,
      antwoord: $(`v${i}-antwoord`).value,
      uitleg: $(`v${i}-uitleg`).value,
    }));
    return controle ? S.schoonVragen(lijst) : lijst;
  }

  function leesRegel() {
    return S.schoonRegel({ drempel: $('drempel').value, minNietGehaald: $('minimum').value, actie: $('actie').value });
  }

  function zetRegel(r) {
    $('drempel').value = r.drempel;
    $('minimum').value = r.minNietGehaald;
    $('actie').value = r.actie;
  }

  function melding(tekst) { $('melding').textContent = tekst; }

  function modus() { return document.querySelector('input[name="modus"]:checked').value; }

  // ---------- Vragen ----------
  function toonVraag() {
    const v = sessie.vragen[sessie.nu];
    const label = S.LABELS.find((l) => l.id === v.label);
    $('teller').textContent = `Vraag ${sessie.nu + 1} van ${sessie.vragen.length}`;
    $('vraag-label').textContent = label ? label.tekst : '';
    $('bordvraag').textContent = v.vraag;
    $('antwoord').hidden = true;
    $('tel').hidden = true;
    $('toon').hidden = false;
    $('tel-melding').textContent = '';
    $('telling').value = '';
    $('telling').max = sessie.klas;
    $('volgende').textContent = sessie.nu === sessie.vragen.length - 1 ? 'Naar de uitslag' : 'Volgende';
    $('bordvraag').focus();
  }

  function start() {
    melding('');
    let bank, regel, klas;
    try {
      bank = lees(true);
      regel = leesRegel();
      klas = Number($('klas').value);
      if (!Number.isInteger(klas) || klas < 1 || klas > 60) throw new Error('Het aantal leerlingen ligt tussen 1 en 60.');
    } catch (e) {
      melding(e.message);
      return;
    }
    const gekozen = S.kiesVragen(bank, modus());
    if (!gekozen.length) {
      melding(modus() === 'thuis' ? 'Geen enkele vraag heeft het label "Deze les (thuisdeel)".' : 'Er is geen vraag gevonden om te tonen. Geef minstens één vraag het label "Deze les".');
      return;
    }
    sessie = { vragen: gekozen, tellingen: [], nu: 0, klas, regel };
    $('uitslag-blok').hidden = true;
    $('les').hidden = false;
    toonVraag();
    $('les').scrollIntoView({ block: 'start' });
  }

  function toonAntwoord() {
    const v = sessie.vragen[sessie.nu];
    $('antwoord-tekst').textContent = v.antwoord;
    $('antwoord-uitleg').textContent = v.uitleg;
    $('antwoord').hidden = false;
    $('tel').hidden = false;
    $('toon').hidden = true;
    $('telling').focus();
  }

  function volgende() {
    const n = Number($('telling').value);
    if ($('telling').value === '' || !Number.isInteger(n) || n < 0 || n > sessie.klas) {
      $('tel-melding').textContent = `Tik een geheel getal in van 0 tot ${sessie.klas}.`;
      $('telling').focus();
      return;
    }
    sessie.tellingen[sessie.nu] = n;
    if (sessie.nu < sessie.vragen.length - 1) {
      sessie.nu += 1;
      toonVraag();
    } else {
      toonUitslag();
    }
  }

  // ---------- Uitslag ----------
  function toonUitslag() {
    const u = S.uitslag(sessie.vragen, sessie.tellingen, sessie.klas, sessie.regel);
    $('uitslag-zin').textContent = u.zin;
    $('uitslag-lijst').replaceChildren(...u.rijen.map((r) => {
      const tr = maak('tr');
      tr.append(maak('td', '', r.vraag), maak('td', 'getal', `${r.juist} van ${sessie.klas}`), maak('td', 'getal', `${r.pct} %`), maak('td', '', r.gehaald ? 'Ja' : 'Nee'));
      return tr;
    }));
    $('les').hidden = true;
    $('uitslag-blok').hidden = false;
    $('uitslag-titel').focus();
  }

  // ---------- Bestand ----------
  function exporteer() {
    melding('');
    try {
      const tekst = S.exporteer(lees(true), leesRegel());
      const a = maak('a');
      a.href = URL.createObjectURL(new Blob([tekst], { type: 'application/json' }));
      a.download = 'startvragen.json';
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      melding('Bestand bewaard. Het bevat enkel je vragen en je regel.');
    } catch (e) {
      melding(e.message);
    }
  }

  function importeer(bestand) {
    if (!bestand) return;
    if (bestand.size > 100000) { melding('Dit bestand is te groot.'); return; }
    const lezer = new FileReader();
    lezer.addEventListener('load', () => {
      try {
        const d = S.importeer(String(lezer.result));
        toonBank(d.vragen);
        zetRegel(d.regel);
        $('voorbeeld-melding').hidden = true;
        melding(`${d.vragen.length} vragen geladen.`);
      } catch (e) {
        melding(e.message);
      }
    });
    lezer.addEventListener('error', () => melding('Het bestand kon niet gelezen worden.'));
    lezer.readAsText(bestand);
  }

  // ---------- Afdrukken ----------
  function print(soort) {
    if (soort === 'blad') {
      try {
        const bank = lees(true);
        const r = leesRegel();
        $('blad-regel').textContent = `Regel: een vraag is gehaald bij minstens ${r.drempel} % juist. Je grijpt in bij ${r.minNietGehaald} of meer vragen die niet gehaald zijn. Dan: ${r.actie}`;
        $('blad-lijst').replaceChildren(...bank.map((v) => {
          const tr = maak('tr');
          const lab = S.LABELS.find((l) => l.id === v.label);
          tr.append(maak('td', '', lab ? lab.tekst : ''), maak('td', '', v.vraag), maak('td', '', v.antwoord), maak('td', '', v.uitleg));
          return tr;
        }));
      } catch (e) {
        melding(e.message);
        return;
      }
    }
    document.body.dataset.print = soort;
    window.print();
  }
  window.addEventListener('afterprint', () => { delete document.body.dataset.print; });

  // ---------- Opstarten ----------
  const actieKnoppen = $('actie-voorstellen');
  S.ACTIES.forEach((a) => {
    const k = maak('button', 'knop-zacht', a);
    k.type = 'button';
    k.addEventListener('click', () => { $('actie').value = a; $('actie').focus(); });
    actieKnoppen.append(k);
  });

  toonBank(S.VOORBEELD);
  zetRegel(S.STANDAARD_REGEL);

  $('voeg-toe').addEventListener('click', () => {
    const bank = lees(false);
    bank.push({ label: 'nu', vraag: '', antwoord: '', uitleg: '' });
    toonBank(bank);
    $('v' + (bank.length - 1) + '-vraag').focus();
  });
  $('leeg').addEventListener('click', () => {
    toonBank([{ label: 'nu', vraag: '', antwoord: '', uitleg: '' }]);
    $('voorbeeld-melding').hidden = true;
    $('v0-vraag').focus();
  });
  $('start').addEventListener('click', start);
  $('toon').addEventListener('click', toonAntwoord);
  $('volgende').addEventListener('click', volgende);
  $('telling').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); volgende(); } });
  $('exporteer').addEventListener('click', exporteer);
  $('importeer').addEventListener('change', (e) => { importeer(e.target.files[0]); e.target.value = ''; });
  $('print-blad').addEventListener('click', () => print('blad'));
  $('print-uitslag').addEventListener('click', () => print('uitslag'));
  $('print-plan').addEventListener('click', () => print('plan'));
  $('opnieuw').addEventListener('click', () => {
    $('uitslag-blok').hidden = true;
    sessie = null;
    $('klaar').scrollIntoView({ block: 'start' });
    $('start').focus();
  });
})();
