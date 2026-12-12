// "Stemronde": de pagina. Rekenwerk staat in logica.js. Niets wordt opgeslagen of verstuurd.
(function () {
  'use strict';
  const S = window.Stemronde;
  const $ = (id) => document.getElementById(id);

  function el(tag, eigenschappen, ...kinderen) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(eigenschappen || {})) {
      if (k === 'class') e.className = v;
      else if (k === 'tekst') e.textContent = v;
      else if (v === true) e.setAttribute(k, '');
      else if (v !== false && v != null) e.setAttribute(k, v);
    }
    for (const k of kinderen) if (k != null) e.append(k);
    return e;
  }

  // ---- Toestand (enkel in het geheugen van deze pagina) ----
  let vragen = [S.voorbeeld()];
  let huidig = 0;
  let grenzen = { ...S.START_GRENZEN };
  const stemmen = new WeakMap(); // vraag -> { s1: [4], s2: [4] }
  let fase = 1; // 1 stemming 1, 2 verdeling, 3 stemming 2, 4 antwoord
  let rondeIndex = 0;

  function stemmenVan(v) {
    if (!stemmen.has(v)) stemmen.set(v, { s1: [0, 0, 0, 0], s2: [0, 0, 0, 0] });
    return stemmen.get(v);
  }

  const kort = (t, n = 40) => (t.length > n ? `${t.slice(0, n - 1)}…` : t) || '(nog leeg)';
  const vormTekst = (i) => `${S.LETTERS[i]} ${S.VORMEN[i].teken}`;
  const vormLabel = (i) => `${S.LETTERS[i]}, ${S.VORMEN[i].naam}`;

  // ---- 1. Vragen maken ----
  function tekenKeuze() {
    const lijst = $('vraagkeuze');
    lijst.replaceChildren();
    vragen.forEach((v, i) => {
      const b = el('button', { type: 'button', 'aria-pressed': String(i === huidig), tekst: `Vraag ${i + 1}` });
      b.title = kort(v.tekst, 60);
      b.addEventListener('click', () => { huidig = i; tekenKeuze(); tekenFormulier(); });
      lijst.append(el('li', null, b));
    });
    $('nieuwe-vraag').disabled = vragen.length >= S.MAX_VRAGEN;
    $('verwijder-vraag').disabled = vragen.length <= 1;
    vulRondeKeuze();
  }

  function tekenFormulier() {
    const v = vragen[huidig];
    $('v-tekst').value = v.tekst;
    const doos = $('opties');
    doos.replaceChildren();
    v.opties.forEach((o, i) => {
      const juist = v.juist === i;
      const set = el('fieldset');
      set.append(el('legend', { tekst: `Optie ${vormTekst(i)}` }));
      const tekstVeld = el('div', { class: 'veld' },
        el('label', { for: `o${i}-tekst`, tekst: 'Wat staat er op het bord?' }),
        el('textarea', { id: `o${i}-tekst`, rows: '2', maxlength: String(S.MAX_TEKST) }));
      tekstVeld.querySelector('textarea').value = o.tekst;
      const radio = el('input', { type: 'radio', name: 'juist', id: `o${i}-juist`, value: String(i) });
      radio.checked = juist;
      const radioVeld = el('div', { class: 'veld' }, radio, ' ', el('label', { for: `o${i}-juist`, tekst: 'Dit is het juiste antwoord', style: 'display:inline' }));
      const mis = el('div', { class: 'veld' },
        el('label', { for: `o${i}-mis`, tekst: juist ? 'Fout bij dit antwoord: niet nodig, dit is het juiste antwoord' : 'Welke fout zit hierachter? Wie dit kiest, denkt…' }),
        el('textarea', { id: `o${i}-mis`, rows: '2', maxlength: String(S.MAX_TEKST), disabled: juist }));
      mis.querySelector('textarea').value = juist ? '' : o.misvatting;
      const uit = el('div', { class: 'veld' },
        el('label', { for: `o${i}-uit`, tekst: juist ? 'Waarom is dit juist? Eén of twee zinnen.' : 'Uitleg in één zin' }),
        el('textarea', { id: `o${i}-uit`, rows: '2', maxlength: String(S.MAX_TEKST) }));
      uit.querySelector('textarea').value = o.uitleg;
      set.append(tekstVeld, radioVeld, mis, uit);
      doos.append(set);
    });
    meldVraag();
  }

  function meldVraag() {
    const c = S.controleer(vragen[huidig]);
    const m = $('vraag-melding');
    m.replaceChildren();
    m.className = c.fouten.length ? 'melding fout' : 'melding';
    const lijst = [...c.fouten, ...c.waarschuwingen];
    if (!lijst.length) { m.textContent = 'Deze vraag is klaar voor de ronde.'; return; }
    const ul = el('ul', { class: 'lijstje' });
    for (const t of lijst) ul.append(el('li', { tekst: t }));
    m.append(c.fouten.length ? 'Nog niet klaar:' : 'Klaar voor de ronde, met een opmerking:', ul);
  }

  $('v-tekst').addEventListener('input', (e) => { vragen[huidig].tekst = e.target.value; meldVraag(); vulRondeKeuze(true); });
  $('opties').addEventListener('input', (e) => {
    const m = /^o(\d)-(tekst|mis|uit)$/.exec(e.target.id || '');
    if (!m) return;
    const o = vragen[huidig].opties[Number(m[1])];
    if (m[2] === 'tekst') o.tekst = e.target.value;
    else if (m[2] === 'mis') o.misvatting = e.target.value;
    else o.uitleg = e.target.value;
    meldVraag();
  });
  $('opties').addEventListener('change', (e) => {
    if (e.target.name !== 'juist') return;
    vragen[huidig].juist = Number(e.target.value);
    tekenFormulier();
    $(`o${e.target.value}-juist`).focus();
  });
  $('vraagformulier').addEventListener('submit', (e) => e.preventDefault());

  $('nieuwe-vraag').addEventListener('click', () => {
    if (vragen.length >= S.MAX_VRAGEN) return;
    vragen.push(S.leegVraag());
    huidig = vragen.length - 1;
    tekenKeuze();
    tekenFormulier();
    $('v-tekst').focus();
  });
  $('verwijder-vraag').addEventListener('click', () => {
    if (vragen.length <= 1) return;
    vragen.splice(huidig, 1);
    huidig = Math.min(huidig, vragen.length - 1);
    tekenKeuze();
    tekenFormulier();
    $(`vraagkeuze`).querySelector('button[aria-pressed="true"]').focus();
  });

  // Grenzen
  function leesGrenzen() {
    const onder = Number($('grens-onder').value);
    const boven = Number($('grens-boven').value);
    const m = $('grens-melding');
    if (S.grenzenGeldig(onder, boven)) {
      grenzen = { onder, boven };
      m.textContent = '';
      m.className = 'melding';
    } else {
      m.textContent = 'De onderste grens moet lager zijn dan de bovenste, tussen 0 en 100. Zolang dat niet klopt, geeft de tool geen advies.';
      m.className = 'melding fout';
      grenzen = { onder: NaN, boven: NaN };
    }
    if (fase === 2) tekenRonde();
  }
  $('grens-onder').addEventListener('input', leesGrenzen);
  $('grens-boven').addEventListener('input', leesGrenzen);

  // Bestand
  $('bewaar').addEventListener('click', () => {
    const uit = vragen.map((v) => ({ tekst: v.tekst, juist: v.juist, opties: v.opties.map((o) => ({ tekst: o.tekst, misvatting: o.misvatting, uitleg: o.uitleg })) }));
    const g = S.grenzenGeldig(grenzen.onder, grenzen.boven) ? grenzen : S.START_GRENZEN;
    const blob = new Blob([S.exporteer(uit, g)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = el('a', { href: url, download: 'stemronde-vragen.json' });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    $('bestand-melding').className = 'melding';
    $('bestand-melding').textContent = 'Bestand klaar in je downloads: stemronde-vragen.json.';
  });
  $('open-bestand').addEventListener('change', (e) => {
    const f = e.target.files[0];
    const m = $('bestand-melding');
    if (!f) return;
    if (f.size > 200000) { m.className = 'melding fout'; m.textContent = 'Dit bestand is te groot voor een Stemronde.'; return; }
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = S.importeer(String(r.result));
        vragen = data.vragen;
        grenzen = data.grenzen;
        $('grens-onder').value = grenzen.onder;
        $('grens-boven').value = grenzen.boven;
        huidig = 0;
        rondeIndex = 0;
        fase = 1;
        tekenKeuze();
        tekenFormulier();
        tekenRonde();
        m.className = 'melding';
        m.textContent = `${vragen.length} ${vragen.length === 1 ? 'vraag' : 'vragen'} geopend.`;
      } catch (err) {
        m.className = 'melding fout';
        m.textContent = err.message;
      }
      e.target.value = '';
    };
    r.onerror = () => { m.className = 'melding fout'; m.textContent = 'Het bestand kon niet gelezen worden.'; };
    r.readAsText(f);
  });

  // ---- 2. Ronde ----
  function vulRondeKeuze(behoudFocus) {
    const sel = $('ronde-vraag');
    sel.replaceChildren();
    vragen.forEach((v, i) => sel.append(el('option', { value: String(i), tekst: `Vraag ${i + 1}: ${kort(v.tekst)}` })));
    if (rondeIndex >= vragen.length) rondeIndex = 0;
    sel.value = String(rondeIndex);
    if (!behoudFocus) tekenRonde();
    else if (fase === 1 || fase === 3) { /* het bord blijft zoals het is tot de volgende stap */ }
  }
  $('ronde-vraag').addEventListener('change', (e) => { rondeIndex = Number(e.target.value); fase = 1; tekenRonde(true); });

  function bord(v, metJuist) {
    const lijst = el('ul', { class: 'opties' });
    for (const i of S.actief(v)) {
      const li = el('li', null, el('span', { class: 'letter', tekst: vormTekst(i), 'aria-label': vormLabel(i) }), el('span', { tekst: v.opties[i].tekst }));
      if (metJuist && i === v.juist) li.append(el('strong', { tekst: ' ✓ juist' }));
      lijst.append(li);
    }
    return el('div', { class: 'bord' }, el('p', { class: 'vraag-groot', tekst: v.tekst }), lijst);
  }

  function telVelden(v, sleutel) {
    const wrap = el('div', { class: 'tellen' });
    const totaal = el('p', { class: 'totaal', 'aria-live': 'polite' });
    const data = stemmenVan(v)[sleutel];
    const bijwerken = () => { totaal.textContent = `Samen geteld: ${S.verdeling(data, v).totaal}`; };
    for (const i of S.actief(v)) {
      const id = `tel-${sleutel}-${i}`;
      const inv = el('input', { type: 'number', id, min: '0', max: '999', step: '1', inputmode: 'numeric' });
      inv.value = String(data[i]);
      const stel = (n) => { data[i] = S.schoon([n, n, n, n])[0]; inv.value = String(data[i]); bijwerken(); };
      inv.addEventListener('input', () => { data[i] = S.schoon([inv.value, inv.value, inv.value, inv.value])[0]; bijwerken(); });
      const min = el('button', { type: 'button', 'aria-label': `Eén minder bij ${vormLabel(i)}`, tekst: '−' });
      const plus = el('button', { type: 'button', 'aria-label': `Eén meer bij ${vormLabel(i)}`, tekst: '+' });
      min.addEventListener('click', () => stel(data[i] - 1));
      plus.addEventListener('click', () => stel(data[i] + 1));
      wrap.append(el('div', { class: 'tel-rij' }, el('label', { for: id, tekst: `Kaartjes met ${vormTekst(i)}` }), min, inv, plus));
    }
    bijwerken();
    return el('div', null, wrap, totaal);
  }

  function verdelingBlok(vd, v, metJuist) {
    const balken = el('div', { class: 'balken', 'aria-hidden': 'true' });
    for (const d of vd.delen) {
      const vul = el('div', { class: 'balk-vul' });
      vul.style.width = `${d.procent}%`;
      balken.append(el('div', { class: 'balk-rij' }, el('span', { tekst: vormTekst(d.index) }), el('div', { class: 'balk-spoor' }, vul)));
    }
    const tabel = el('table');
    tabel.append(el('caption', { tekst: `Verdeling van ${vd.totaal} kaartjes` }));
    tabel.append(el('thead', null, el('tr', null, el('th', { scope: 'col', tekst: 'Optie' }), el('th', { scope: 'col', class: 'getal', tekst: 'Aantal' }), el('th', { scope: 'col', class: 'getal', tekst: 'Procent' }))));
    const tb = el('tbody');
    for (const d of vd.delen) {
      const tr = el('tr', { class: metJuist && d.index === v.juist ? 'juist-rij' : null });
      tr.append(el('th', { scope: 'row', tekst: `${vormTekst(d.index)}${metJuist && d.index === v.juist ? ' ✓ juist' : ''}` }), el('td', { class: 'getal', tekst: String(d.aantal) }), el('td', { class: 'getal', tekst: `${d.procent} %` }));
      tb.append(tr);
    }
    tabel.append(tb);
    return el('div', null, balken, tabel);
  }

  function adviesBlok(vd) {
    const a = S.advies(vd.procentJuist, vd.totaal, grenzen.onder, grenzen.boven);
    const tekst = {
      geen: 'Geen advies: tik eerst aantallen in, en controleer de adviesgrenzen bij je vragen.',
      uitleggen: `Je grens: onder ${grenzen.onder} % juist. ${vd.procentJuist} % koos het juiste antwoord. Leg eerst zelf kort uit en laat daarna opnieuw stemmen.`,
      buurgesprek: `Je grenzen: ${grenzen.onder} en ${grenzen.boven} %. ${vd.procentJuist} % koos het juiste antwoord. Laat buren overleggen en laat daarna opnieuw stemmen.`,
      doorgaan: `Je grens: vanaf ${grenzen.boven} % juist. ${vd.procentJuist} % koos het juiste antwoord. Je kan het buurgesprek overslaan en kort uitleggen.`,
    }[a];
    const d = el('details', { class: 'advies' }, el('summary', { tekst: 'Advies voor jou (laat dit niet op het bord staan)' }), el('p', { tekst }), el('p', { class: 'hulp', tekst: 'De startgrenzen komen uit onderzoek in natuurkunde aan de universiteit. Je kan ze hierboven aanpassen.' }));
    return d;
  }

  function uitlegBlok(v, s1) {
    const wrap = el('div');
    wrap.append(el('h4', { tekst: 'Uitleg, te beginnen bij de vaakste fout' }));
    const vol = S.uitlegVolgorde(s1, v);
    const aantal = S.schoon(s1);
    const vd1 = S.verdeling(s1, v);
    if (!vd1.totaal) wrap.append(el('p', { tekst: 'Zonder aantallen kan de tool de volgorde niet bepalen. De uitleg staat hieronder in de volgorde van de opties.' }));
    const volgorde = vd1.totaal ? vol.fout : S.actief(v).filter((i) => i !== v.juist);
    if (vd1.totaal && !vol.fout.length) wrap.append(el('p', { tekst: 'In stemming 1 koos niemand een fout antwoord.' }));
    const vf = S.vaakstFout(s1, v);
    volgorde.forEach((i, n) => {
      const o = v.opties[i];
      const kaart = el('div', { class: n === 0 && vd1.totaal ? 'uitleg-kaart eerste' : 'uitleg-kaart' });
      kaart.append(el('h4', { tekst: `${vormTekst(i)}: ${o.tekst}` }));
      if (vd1.totaal) kaart.append(el('p', { class: 'hulp', tekst: `${aantal[i]} ${aantal[i] === 1 ? 'kaartje' : 'kaartjes'} in stemming 1${n === 0 && vf && vf.gelijk.length > 1 ? ', gelijk met een andere optie' : ''}` }));
      if (o.misvatting.trim()) kaart.append(el('p', { tekst: o.misvatting }));
      if (o.uitleg.trim()) kaart.append(el('p', { tekst: o.uitleg }));
      wrap.append(kaart);
    });
    if (vd1.totaal) {
      const nul = S.actief(v).filter((i) => i !== v.juist && !aantal[i]);
      if (nul.length) wrap.append(el('p', { class: 'hulp', tekst: `Niemand koos ${nul.map((i) => vormTekst(i)).join(' of ')} in stemming 1.` }));
    }
    const j = v.opties[v.juist];
    const kj = el('div', { class: 'uitleg-kaart is-juist' }, el('h4', { tekst: `Juist: ${vormTekst(v.juist)}: ${j.tekst}` }));
    if (j.uitleg.trim()) kj.append(el('p', { tekst: j.uitleg }));
    wrap.append(kj);
    return wrap;
  }

  function tekenRonde(focus) {
    const doos = $('ronde-inhoud');
    doos.replaceChildren();
    const v = vragen[rondeIndex];
    const c = S.controleer(v);
    if (c.fouten.length) {
      doos.append(el('p', { class: 'melding fout', tekst: `Deze vraag is nog niet klaar: ${c.fouten.join(' ')} Werk ze eerst af bij stap 1.` }));
      return;
    }
    const st = stemmenVan(v);
    const titels = { 1: 'Stemming 1: iedereen kiest alleen', 2: 'De verdeling', 3: 'Stemming 2: na het buurgesprek', 4: 'Het antwoord' };
    const kop = el('h3', { class: 'stap-titel', tabindex: '-1', tekst: titels[fase] });
    doos.append(el('p', { class: 'fase-kop', tekst: `Stap ${fase} van 4` }), kop);

    if (fase === 1) {
      doos.append(bord(v, false));
      doos.append(el('p', { tekst: 'Zeg erbij dat dit niet meetelt. Iedereen kiest alleen en houdt het kaartje omhoog. Tel en tik de aantallen in.' }));
      doos.append(telVelden(v, 's1'));
      const k = el('div', { class: 'knoppen' });
      const b = el('button', { type: 'button', class: 'knop', tekst: 'Toon de verdeling' });
      b.addEventListener('click', () => {
        if (!S.verdeling(st.s1, v).totaal) { melding('Tik eerst in hoeveel kaartjes je telde.'); return; }
        fase = 2; tekenRonde(true);
      });
      k.append(b);
      doos.append(k, el('p', { class: 'melding fout', id: 'ronde-melding', 'aria-live': 'polite' }));
    } else if (fase === 2) {
      const vd = S.verdeling(st.s1, v);
      doos.append(el('p', { class: 'vraag-groot', tekst: v.tekst }));
      doos.append(verdelingBlok(vd, v, false));
      doos.append(adviesBlok(vd));
      doos.append(el('p', { tekst: 'Het juiste antwoord staat hier nog niet. Vraag aan de klas: "Overtuig je buur. Waarom koos je dit?"' }));
      const k = el('div', { class: 'knoppen' });
      const b = el('button', { type: 'button', class: 'knop', tekst: 'Buurgesprek klaar: tweede stemming' });
      b.addEventListener('click', () => { fase = 3; tekenRonde(true); });
      const o = el('button', { type: 'button', class: 'knop-zacht', tekst: 'Buurgesprek overslaan: toon het antwoord' });
      o.addEventListener('click', () => { fase = 4; tekenRonde(true); });
      const t = el('button', { type: 'button', class: 'knop-zacht', tekst: 'Terug: aantallen aanpassen' });
      t.addEventListener('click', () => { fase = 1; tekenRonde(true); });
      k.append(b, o, t);
      doos.append(k);
    } else if (fase === 3) {
      doos.append(bord(v, false));
      doos.append(telVelden(v, 's2'));
      const k = el('div', { class: 'knoppen' });
      const b = el('button', { type: 'button', class: 'knop', tekst: 'Toon het antwoord' });
      b.addEventListener('click', () => {
        if (!S.verdeling(st.s2, v).totaal) { melding('Tik eerst in hoeveel kaartjes je telde, of ga terug en sla het buurgesprek over.'); return; }
        fase = 4; tekenRonde(true);
      });
      const t = el('button', { type: 'button', class: 'knop-zacht', tekst: 'Terug naar de verdeling' });
      t.addEventListener('click', () => { fase = 2; tekenRonde(true); });
      k.append(b, t);
      doos.append(k, el('p', { class: 'melding fout', id: 'ronde-melding', 'aria-live': 'polite' }));
    } else {
      const v1 = S.verdeling(st.s1, v);
      const v2 = S.verdeling(st.s2, v);
      doos.append(bord(v, true));
      // Tabel met beide stemmingen naast elkaar.
      const tabel = el('table');
      tabel.append(el('caption', { tekst: v2.totaal ? 'Stemming 1 en stemming 2 naast elkaar' : 'Enkel stemming 1: er was geen tweede stemming.' }));
      const hoofd = el('tr', null, el('th', { scope: 'col', tekst: 'Optie' }), el('th', { scope: 'col', class: 'getal', tekst: 'Stemming 1' }));
      if (v2.totaal) hoofd.append(el('th', { scope: 'col', class: 'getal', tekst: 'Stemming 2' }));
      tabel.append(el('thead', null, hoofd));
      const tb = el('tbody');
      for (const i of S.actief(v)) {
        const d1 = v1.delen.find((d) => d.index === i);
        const d2 = v2.delen.find((d) => d.index === i);
        const tr = el('tr', { class: i === v.juist ? 'juist-rij' : null });
        tr.append(el('th', { scope: 'row', tekst: `${vormTekst(i)}${i === v.juist ? ' ✓ juist' : ''}` }), el('td', { class: 'getal', tekst: `${d1.aantal} (${d1.procent} %)` }));
        if (v2.totaal) tr.append(el('td', { class: 'getal', tekst: `${d2.aantal} (${d2.procent} %)` }));
        tb.append(tr);
      }
      tabel.append(tb);
      doos.append(tabel);
      const vg = S.vergelijk(v1, v2);
      if (vg) {
        const zin = vg.richting === 'meer' ? `${vg.verschil} procentpunten meer juist` : vg.richting === 'minder' ? `${-vg.verschil} procentpunten minder juist` : 'evenveel juist';
        doos.append(el('p', { tekst: `Van ${v1.procentJuist} % naar ${v2.procentJuist} % juist: ${zin} na het buurgesprek. Dat zegt iets over deze klas bij deze vraag.${vg.anderTotaal ? ` Er stemden ${v1.totaal} in stemming 1 en ${v2.totaal} in stemming 2, vergelijk dus de procenten.` : ''}` }));
      }
      doos.append(uitlegBlok(v, st.s1));
      const k = el('div', { class: 'knoppen' });
      if (rondeIndex < vragen.length - 1) {
        const n = el('button', { type: 'button', class: 'knop', tekst: 'Volgende vraag' });
        n.addEventListener('click', () => { rondeIndex += 1; $('ronde-vraag').value = String(rondeIndex); fase = 1; tekenRonde(true); });
        k.append(n);
      }
      const o = el('button', { type: 'button', class: 'knop-zacht', tekst: 'Deze vraag opnieuw (aantallen wissen)' });
      o.addEventListener('click', () => { stemmen.delete(v); fase = 1; tekenRonde(true); });
      k.append(o);
      doos.append(k);
    }
    if (focus) { kop.focus(); }
  }

  function melding(t) { const m = $('ronde-melding'); if (m) m.textContent = t; }

  // ---- 3. Afdrukken ----
  function kaartje(klein) {
    const k = el('div', { class: 'kaartje' });
    for (let z = 0; z < 4; z++) {
      const zijde = el('div', { class: `zijde z${z}` }, S.LETTERS[z], el('small', { tekst: S.VORMEN[z].teken }));
      k.append(zijde);
    }
    return k;
  }
  $('kaartje-voorbeeld').append(...kaartje().children);

  const kaartBlad = $('print-kaartjes-blad');
  for (let n = 0; n < 6; n++) kaartBlad.append(kaartje());

  const sjabloon = $('print-sjabloon-blad');
  sjabloon.append(el('h2', { tekst: 'Vragensjabloon Stemronde' }), el('p', { class: 'lijn-label', tekst: 'De vraag:' }), el('div', { class: 'lijn' }), el('div', { class: 'lijn' }));
  S.LETTERS.forEach((l, i) => {
    sjabloon.append(el('div', { class: 'optie' },
      el('h3', null, el('span', { class: 'vak' }), `Optie ${l} ${S.VORMEN[i].teken}   (kruis aan: juist antwoord)`),
      el('p', { class: 'lijn-label', tekst: 'Wat staat er op het bord?' }), el('div', { class: 'lijn' }),
      el('p', { class: 'lijn-label', tekst: 'Welke fout zit hierachter? Wie dit kiest, denkt…' }), el('div', { class: 'lijn' }),
      el('p', { class: 'lijn-label', tekst: 'Uitleg in één zin' }), el('div', { class: 'lijn' })));
  });

  function druk(soort) {
    document.body.dataset.print = soort;
    const klaar = () => { delete document.body.dataset.print; window.removeEventListener('afterprint', klaar); };
    window.addEventListener('afterprint', klaar);
    window.print();
  }
  $('print-kaartjes').addEventListener('click', () => druk('kaartjes'));
  $('print-sjabloon').addEventListener('click', () => druk('sjabloon'));

  // ---- Start ----
  $('grens-onder').value = grenzen.onder;
  $('grens-boven').value = grenzen.boven;
  tekenKeuze();
  tekenFormulier();
})();
