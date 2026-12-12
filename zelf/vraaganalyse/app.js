// "Vraaganalyse": de pagina. Inlezen, anonimiseren en rekenen staan in logica.js.
// Het ruwe bestand blijft enkel bestaan binnen leesBestand(); daarna werkt alles met de anonieme set.
// Alles wordt opgebouwd met textContent. Er wordt niets bewaard of verstuurd.
(function () {
  'use strict';
  const V = window.Vraaganalyse;
  const $ = (id) => document.getElementById(id);

  // Enkel anonieme gegevens: per versie de vragen, de geschudde antwoorden, sleutel en delen.
  let versies = [];

  function maak(tag, klasse, tekst) {
    const n = document.createElement(tag);
    if (klasse) n.className = klasse;
    if (tekst !== undefined) n.textContent = tekst;
    return n;
  }

  function meld(id, tekst, ok) {
    const m = $(id);
    m.textContent = tekst;
    m.classList.toggle('ok', !!ok);
  }

  function kort(tekst, max) {
    return tekst.length > max ? `${tekst.slice(0, max - 1)}…` : tekst;
  }

  function rol(tabel, label) {
    const d = maak('div', 'rol');
    d.tabIndex = 0;
    d.setAttribute('role', 'region');
    d.setAttribute('aria-label', label);
    d.append(tabel);
    return d;
  }

  function tabel(caption, koppen, getalKolommen) {
    const t = maak('table', 'va');
    if (caption) t.append(maak('caption', '', caption));
    const thead = maak('thead');
    const tr = maak('tr');
    koppen.forEach((k, j) => {
      const th = maak('th', (getalKolommen || []).includes(j) ? 'getal' : '', k);
      th.scope = 'col';
      tr.append(th);
    });
    thead.append(tr);
    t.append(thead, maak('tbody'));
    return t;
  }

  // ---------- Inlezen ----------
  async function leesBestand(bestand) {
    const naam = bestand.name.toLowerCase();
    let ruw;
    if (naam.endsWith('.xlsx')) {
      if (!window.DecompressionStream) throw new Error('Je browser kan geen Excel-bestanden uitpakken. Bewaar het bestand in Excel als CSV en probeer opnieuw.');
      ruw = await V.leesXlsx(await bestand.arrayBuffer());
    } else if (naam.endsWith('.xls')) {
      throw new Error('Oud Excel-formaat (.xls). Bewaar het als .xlsx of .csv.');
    } else {
      ruw = V.leesCsv(await bestand.text());
    }
    if (!ruw.koppen.length || !ruw.rijen.length) throw new Error(`In ${bestand.name} vond ik geen antwoorden.`);
    // Meteen anonimiseren. De ruwe tabel verlaat deze functie niet.
    return V.anonimiseer(ruw);
  }

  function voegToe(set, naam) {
    for (const deel of V.splitsVersies(set)) {
      const label = set.heeftVersieKolom ? deel.naam : naam;
      const voorstel = V.stelSleutelVoor(deel.set);
      versies.push({ naam: label, set: deel.set, weg: set.weg, sleutel: voorstel.sleutel, herkomst: voorstel.herkomst, delen: deel.set.vragen.map((v) => v.deel) });
    }
  }

  async function leesIn() {
    const a = $('bestand-a').files[0];
    const b = $('bestand-b').files[0];
    if (!a && !b) {
      meld('melding', 'Kies eerst een bestand, of probeer de demo.');
      $('bestand-a').focus();
      return;
    }
    wisResultaat();
    try {
      if (a) voegToe(await leesBestand(a), b ? 'A' : 'Jouw toets');
      if (b) voegToe(await leesBestand(b), 'B');
    } catch (e) {
      versies = [];
      meld('melding', e.message || 'Dit bestand kon ik niet lezen.');
      return;
    }
    // De bestandskeuze leegmaken: zo blijft er geen verwijzing naar het bestand op de pagina.
    $('bestand-a').value = '';
    $('bestand-b').value = '';
    if (!versies.some((v) => v.set.vragen.length)) {
      meld('melding', 'Ik vond geen gesloten vragen in dit bestand. Open vragen gooit de tool altijd weg.');
      toonWeg();
      return;
    }
    meld('melding', `Ingelezen en geanonimiseerd: ${versies.map((v) => `${v.naam} (${v.set.rijen.length} antwoorden)`).join(', ')}.`, true);
    toonWeg();
    toonSleutels();
    if (versies.every((v) => v.sleutel.every(Boolean))) analyseer(false);
    $('anoniem-titel').focus();
  }

  function demo() {
    wisResultaat();
    $('bestand-a').value = '';
    $('bestand-b').value = '';
    const csvA = V.demoCsv('A', 24, 5);
    const csvB = V.demoCsv('B', 23, 1017);
    toonVoorbeeld(csvA);
    for (const [csv, naam] of [[csvA, 'A'], [csvB, 'B']]) {
      const set = V.anonimiseer(V.leesCsv(csv));
      versies.push({ naam, set, weg: set.weg, sleutel: V.demoSleutel(naam), herkomst: 'demo', delen: set.vragen.map((v) => v.deel) });
    }
    meld('melding', 'Demo geladen: twee versies van een verzonnen toets, 24 en 23 verzonnen testleerlingen.', true);
    toonWeg();
    toonSleutels();
    analyseer(false);
    $('anoniem-titel').focus();
  }

  // Enkel in de demo: zo zag de export eruit. Bij een echt bestand toont de tool dit nooit.
  function toonVoorbeeld(csv) {
    const t = V.leesCsv(csv);
    const set = V.anonimiseer(t);
    const weg = new Set([...set.weg.identiteit, ...set.weg.open, ...set.weg.score, ...set.weg.feedback]);
    const vak = $('voorbeeld');
    vak.replaceChildren();
    vak.append(maak('p', 'voorbeeld-label', 'Zo zag de demo-export eruit (verzonnen, enkel in de demo te zien)'));
    const toon = [0, 1, 2, 3, 4, 5, 6, t.koppen.length - 1];
    const tb = tabel('', toon.map((j) => kort(t.koppen[j], 28)));
    toon.forEach((j, k) => { if (weg.has(t.koppen[j])) tb.querySelectorAll('th')[k].classList.add('doorstreept'); });
    for (const r of t.rijen.slice(0, 3)) {
      const tr = maak('tr');
      for (const j of toon) tr.append(maak('td', weg.has(t.koppen[j]) ? 'doorstreept' : '', kort(r[j], 28)));
      tb.tBodies[0].append(tr);
    }
    vak.append(rol(tb, 'Voorbeeld van de ruwe demo-export'), maak('p', '', 'Doorstreept = weggegooid voor de analyse. Er zijn nog meer vraagkolommen.'));
  }

  function toonWeg() {
    const vak = $('weg');
    vak.replaceChildren();
    // Bestanden met precies dezelfde weggegooide kolommen samen tonen.
    const sleutelVan = (w) => JSON.stringify(w);
    const gezien = new Set();
    for (const v of versies) {
      if (gezien.has(sleutelVan(v.weg))) continue;
      gezien.add(sleutelVan(v.weg));
      const namen = versies.filter((x) => sleutelVan(x.weg) === sleutelVan(v.weg)).map((x) => x.naam);
      const titel = namen.length > 1 ? `Bestanden ${namen.join(' en ')}` : `Bestand ${namen[0]}`;
      vak.append(maak('h3', '', versies.length > 1 ? titel : 'Je bestand'));
      const ul = maak('ul', 'weg-lijst');
      const lijn = (label, lijst) => {
        if (!lijst.length) return;
        const li = maak('li');
        li.append(maak('strong', '', `${label}: `), lijst.map((k) => `"${kort(k, 50)}"`).join(', '));
        ul.append(li);
      };
      lijn('Weg: naam, e-mail, ID, klas of tijdstip', v.weg.identiteit);
      lijn('Weg: open vragen', v.weg.open);
      lijn('Weg: feedback', v.weg.feedback);
      lijn('Weg: totaalscore per leerling', v.weg.score);
      ul.append(maak('li', '', 'De rijen staan in een willekeurige volgorde. De volgorde van indienen is weg.'));
      ul.append(maak('li', '', 'Op het scherm en op papier komt geen rij per leerling, enkel totalen per vraag.'));
      vak.append(ul);
    }
    $('anoniem-blok').hidden = false;
  }

  // ---------- Sleutel en delen ----------
  function toonSleutels() {
    const vak = $('sleutels');
    vak.replaceChildren();
    const alleDelen = new Set();
    versies.forEach((v, vi) => {
      const uitleg = {
        demo: 'De sleutel zoals hij in het demo-formulier stond. Bij Kaart 2 van versie A staat bewust een fout.',
        punten: 'De sleutel komt uit de punten per vraag in je bestand.',
        'volle-score': 'De sleutel komt uit een inzending met alle punten. Kijk hem toch even na.',
        geen: 'In je bestand staat geen sleutel. Kies per vraag het juiste antwoord.',
      }[v.herkomst];
      const tb = tabel(`Versie ${v.naam}`, ['Nr.', 'Vraag', 'Deel', 'Juist antwoord']);
      v.set.vragen.forEach((q, i) => {
        const tr = maak('tr');
        tr.append(maak('td', '', String(i + 1)));
        const tdV = maak('td', 'kopvraag', kort(q.kop, 140));
        tdV.id = `vraag-${vi}-${i}`;
        tr.append(tdV);
        const deel = maak('input');
        deel.type = 'text';
        deel.value = v.delen[i] || '';
        deel.setAttribute('list', 'delen-lijst');
        deel.setAttribute('aria-label', `Deel voor vraag ${i + 1} van versie ${v.naam}`);
        deel.setAttribute('autocomplete', 'off');
        deel.addEventListener('change', () => { v.delen[i] = deel.value.trim(); vulDelenLijst(); });
        if (deel.value) alleDelen.add(deel.value);
        const tdD = maak('td');
        tdD.append(deel);
        tr.append(tdD);
        const tdS = maak('td');
        const s = v.sleutel[i];
        if (s && s.soort === 'punten') {
          tdS.textContent = s.antwoord ? `Uit de punten: "${kort(s.antwoord, 30)}"` : 'Uit de punten';
        } else {
          const kies = maak('select');
          kies.setAttribute('aria-label', `Juist antwoord voor vraag ${i + 1} van versie ${v.naam}`);
          kies.append(new Option('Niet meetellen', ''));
          for (const o of V.opties(v.set, i)) kies.append(new Option(kort(o, 40), o));
          if (s && s.antwoord !== undefined) kies.value = s.antwoord;
          kies.addEventListener('change', () => { v.sleutel[i] = kies.value === '' ? null : { soort: 'antwoord', antwoord: kies.value }; });
          tdS.append(kies);
        }
        tr.append(tdS);
        tb.tBodies[0].append(tr);
      });
      vak.append(maak('p', '', uitleg), rol(tb, `Sleutel en delen voor versie ${v.naam}`));
    });
    vulDelenLijst();
    $('sleutel-blok').hidden = false;
  }

  function vulDelenLijst() {
    const lijst = $('delen-lijst');
    lijst.replaceChildren();
    const delen = new Set();
    for (const v of versies) for (const d of v.delen) if (d) delen.add(d);
    for (const d of delen) lijst.append(new Option(d));
  }

  // ---------- Resultaat ----------
  function herkomstLabel(soort) {
    const tekst = { onderzoek: 'onderzoek', richting: 'richting', aanname: 'eigen keuze' }[soort];
    return maak('span', `herkomst herkomst-${soort}`, tekst);
  }

  function balk(p) {
    const b = maak('span', 'balk');
    b.setAttribute('aria-hidden', 'true');
    const s = maak('span');
    s.style.width = `${Math.round((Number.isNaN(p) ? 0 : p) * 100)}%`;
    b.append(s);
    return b;
  }

  function analyseer(focus) {
    const tellen = versies.filter((v) => v.sleutel.some(Boolean));
    if (!tellen.length) {
      meld('melding-sleutel', 'Kies voor minstens één vraag het juiste antwoord.');
      return;
    }
    meld('melding-sleutel', '');
    const analyses = versies.map((v) => ({ naam: v.naam, resultaat: V.analyseer(v.set, v.sleutel, v.delen) }));
    const vak = $('uitslag');
    vak.replaceChildren();
    for (const a of analyses) {
      const r = a.resultaat;
      if (!r.aantalVragen) continue;
      const titel = analyses.length > 1 ? `Versie ${a.naam}` : 'Je toets';
      vak.append(maak('h3', '', titel));
      vak.append(maak('p', 'samenvatting', `${r.n} antwoorden, ${r.aantalVragen} vragen meegeteld. Gemiddeld ${V.procent(r.gemiddelde)} juist.`));
      if (r.klein) vak.append(maak('p', 'melding', `Kleine groep: onder ${V.DREMPELS.kleineGroep.waarde} leerlingen zijn de cijfers wankel. Lees alles als een vermoeden.`));
      const tb = tabel('', ['Nr.', 'Vraag', '% juist', 'Sterke / zwakke groep', 'Samenhang', 'Wat valt op'], [2, 3, 4]);
      for (const q of r.vragen) {
        if (!q.telt) continue;
        const tr = maak('tr');
        const sleutelFout = q.signalen.some((s) => s.soort === 'sleutel');
        if (sleutelFout) tr.className = 'let-op';
        tr.append(maak('td', '', String(q.i + 1)));
        const tdV = maak('td', 'kopvraag', kort(q.kop, 110));
        tdV.append(maak('span', 'deel-tag', q.deel));
        if (q.verdeling.length) {
          const det = maak('details', 'opties');
          det.append(maak('summary', '', 'Antwoorden per optie'));
          const ot = tabel('', ['Optie', 'Gekozen door', 'Sterke groep', 'Zwakke groep'], [1, 2, 3]);
          for (const o of q.verdeling) {
            const otr = maak('tr');
            otr.append(maak('td', '', `${kort(o.optie, 40)}${o.juist ? ' (sleutel)' : ''}`), maak('td', 'getal', V.toonAantal(o.aantal)), maak('td', 'getal', V.procent(o.sterk)), maak('td', 'getal', V.procent(o.zwak)));
            ot.tBodies[0].append(otr);
          }
          det.append(ot);
          tdV.append(det);
        }
        tr.append(tdV);
        const tdP = maak('td', 'getal', V.procent(q.p));
        tdP.append(balk(q.p));
        tr.append(tdP, maak('td', 'getal', `${V.procent(q.sterk)} / ${V.procent(q.zwak)}`), maak('td', 'getal', Number.isNaN(q.r) ? '–' : q.r.toFixed(2).replace('.', ',')));
        const tdS = maak('td', 'signalen');
        for (const s of q.signalen) tdS.append(maak('span', `signaal signaal-${s.soort}`, s.tekst));
        tr.append(tdS);
        tb.tBodies[0].append(tr);
      }
      vak.append(rol(tb, `Analyse per vraag, ${titel}`));
    }

    // Versies per deel.
    const vg = $('vergelijk');
    vg.replaceChildren();
    const met = analyses.filter((a) => a.resultaat.aantalVragen);
    if (met.length > 1) {
      vg.append(maak('h3', '', 'Versies per deel naast elkaar'));
      const delen = V.vergelijkDelen(met);
      const tb = tabel('', ['Deel', ...met.map((a) => `Versie ${a.naam}: % juist`), 'Verschil', 'Wat valt op'], met.map((_, k) => k + 1).concat([met.length + 1]));
      for (const d of delen) {
        const tr = maak('tr');
        if (d.opvallend) tr.className = 'let-op';
        tr.append(maak('td', '', d.deel));
        for (const x of d.perVersie) tr.append(maak('td', 'getal', x.aantal ? `${V.procent(x.p)} (${x.aantal} vr.)` : '–'));
        tr.append(maak('td', 'getal', Number.isNaN(d.verschil) ? '–' : `${Math.round(d.verschil * 100)} procentpunt`));
        tr.append(maak('td', '', d.opvallend ? 'Groot verschil: bekijk de vragen van dit deel naast elkaar.' : 'Geen groot verschil.'));
        tb.tBodies[0].append(tr);
      }
      vg.append(rol(tb, 'Versies per deel'));
      vg.append(maak('p', '', 'Waar het verschil vandaan komt, zie je pas in de vragen zelf. Leg de vragen naast elkaar: vraagt de ene versie meer (bijvoorbeeld een verbetering bij een niet-ware stelling)?'));
    }

    // Drempels met herkomst.
    const dl = $('drempels');
    dl.replaceChildren();
    const D = V.DREMPELS;
    const lijnen = [
      [D.makkelijk, `% juist vanaf ${V.procent(D.makkelijk.waarde)}: bijna iedereen had het juist.`],
      [D.moeilijk, `% juist tot ${V.procent(D.moeilijk.waarde)}: de helft of minder had het juist.`],
      [D.groepDeel, `Sterke en zwakke groep: de ${V.procent(D.groepDeel.waarde)} leerlingen met de hoogste en de laagste score op de rest van de toets.`],
      [D.samenhangGoed, `Samenhang: hoe goed deze vraag meegaat met de rest van de toets (van -1 tot 1). Boven ${String(D.samenhangGoed.waarde).replace('.', ',')} is goed, onder ${String(D.samenhangZwak.waarde).replace('.', ',')} maakt de vraag weinig verschil. Onder 0 deed de zwakke groep het beter: kijk je sleutel na.`],
      [D.kleineGroep, `Onder ${D.kleineGroep.waarde} leerlingen per versie zijn de cijfers wankel.`],
      [D.versieVerschil, `Verschil tussen versies per deel vanaf 10 procentpunt: bekijken.`],
      [D.afschermen, `Aantallen onder ${D.afschermen.waarde} staan er als "<${D.afschermen.waarde}".`],
      [{ herkomst: 'aanname' }, 'Sleutel nakijken staat er ook als een fout antwoord de sterke groep meer trekt dan het juiste antwoord.'],
    ];
    for (const [d, tekst] of lijnen) {
      const li = maak('li');
      li.append(herkomstLabel(d.herkomst), tekst);
      dl.append(li);
    }

    $('uitslag-blok').hidden = false;
    if (focus !== false) $('uitslag-titel').focus();
  }

  function wisResultaat() {
    versies = [];
    for (const id of ['voorbeeld', 'weg', 'sleutels', 'uitslag', 'vergelijk', 'drempels']) $(id).replaceChildren();
    for (const id of ['anoniem-blok', 'sleutel-blok', 'uitslag-blok']) $(id).hidden = true;
    meld('melding', '');
    meld('melding-sleutel', '');
  }

  $('demo').addEventListener('click', demo);
  $('lees').addEventListener('click', leesIn);
  $('analyseer').addEventListener('click', () => analyseer());
  $('druk').addEventListener('click', () => window.print());
  $('wis').addEventListener('click', () => {
    wisResultaat();
    $('bestand-a').value = '';
    $('bestand-b').value = '';
    meld('melding', 'Alles gewist. Er stond niets opgeslagen, dus er blijft ook niets achter.', true);
    $('kies-titel').scrollIntoView();
    $('demo').focus();
  });
})();
