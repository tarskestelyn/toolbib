// Differentiatieplanner: de pagina. Het rekenwerk en de routes staan in logica.js.
(function () {
  'use strict';
  const D = window.Differentiatie;
  const $ = (id) => document.getElementById(id);

  function maak(tag, klasse, tekst) {
    const n = document.createElement(tag);
    if (klasse) n.className = klasse;
    if (tekst !== undefined) n.textContent = tekst;
    return n;
  }

  const sel = $('doelgroep');
  for (const [k, g] of Object.entries(D.DOELGROEPEN)) {
    const o = maak('option', '', g.naam);
    o.value = k;
    if (k === 'sec1') o.selected = true;
    sel.append(o);
  }

  function toon(p) {
    $('plan-doel').textContent = p.lesdoel;
    $('plan-meta').textContent = `${p.doelgroep}${p.vak ? ` · ${p.vak}` : ''} · ${p.tijd.totaal} minuten`;
    const balk = $('tijdbalk');
    balk.replaceChildren();
    for (const f of p.fases) {
      const s = maak('span', `t-${f.id}`, f.min >= 8 ? `${f.min}'` : '');
      s.style.flex = String(f.min);
      balk.append(s);
    }
    const fases = $('fases');
    fases.replaceChildren();
    for (const f of p.fases) {
      const li = maak('li');
      li.append(maak('span', 'min', `${f.min} min`), maak('h3', '', f.naam), maak('p', '', f.wat));
      fases.append(li);
    }
    $('letop').replaceChildren(...p.tips.map((t) => maak('li', '', t)));

    const kaarten = $('kaartenlijst');
    kaarten.replaceChildren();
    for (const r of Object.values(p.routes)) {
      const k = maak('article', `routekaart k-${r.kleur}`);
      k.append(maak('h3', '', r.naam), maak('p', 'voor', r.voor));
      const ta = maak('textarea');
      ta.value = r.opdracht;
      ta.setAttribute('aria-label', `Opdracht voor de route ${r.naam}`);
      const afdruk = maak('p', 'opdracht-print', r.opdracht);
      const pas = () => { ta.style.height = 'auto'; ta.style.height = `${ta.scrollHeight + 4}px`; afdruk.textContent = ta.value; };
      ta.addEventListener('input', pas);
      k.append(ta, afdruk);
      requestAnimationFrame(pas);
      if (r.steun.length) {
        k.append(maak('p', 'steun-titel', r.steunTitel));
        const ul = maak('ul');
        for (const s of r.steun) ul.append(maak('li', '', s));
        k.append(ul);
      }
      k.append(maak('p', 'klaar', r.klaar));
      kaarten.append(k);
    }
    $('plan').hidden = false;
    $('kaarten').hidden = false;
    $('plan').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function maakPlan() {
    const p = D.maakPlan({
      lesdoel: $('lesdoel').value,
      vak: $('vak').value,
      doelgroep: sel.value,
      lesduur: Number($('lesduur').value),
      praktijk: $('praktijk').checked,
      checkvraag: $('checkvraag').value,
    });
    if (!p.ok) {
      $('melding').textContent = p.fouten.join(' ');
      $('plan').hidden = true; // geen oud plan laten staan bij een fout
      $('kaarten').hidden = true;
      return;
    }
    $('melding').textContent = '';
    toon(p);
  }

  $('maak').addEventListener('click', maakPlan);
  $('voorbeeld').addEventListener('click', () => {
    $('lesdoel').value = 'De leerling kan de hoeveelheden van een recept halveren.';
    $('vak').value = 'Voeding';
    sel.value = 'buso';
    $('lesduur').value = '100';
    $('praktijk').checked = true;
    $('checkvraag').value = 'Het recept vraagt 300 g bloem voor 4 personen. Hoeveel voor 2 personen? A: 150 g, B: 600 g, C: 298 g.';
    maakPlan();
  });

  function druk(klasse) {
    document.body.classList.add(klasse);
    window.print();
    setTimeout(() => document.body.classList.remove(klasse), 500);
  }
  $('print-plan').addEventListener('click', () => druk('print-plan'));
  $('print-kaarten').addEventListener('click', () => druk('print-kaarten'));
})();
