// Toolbib: filtert en toont de tools uit data/tools.js.
// Geen framework, geen build: open index.html en het werkt.
(function () {
  'use strict';

  const data = window.TOOLBIB;
  const ALLE = 'Alle';
  const modus = document.body.dataset.lijst || ''; // 'ai' of 'digitaal': welke tools deze pagina toont
  const contact = window.TOOLBIB_CONTACT || {};

  const el = {
    form: document.getElementById('filters'),
    vak: document.getElementById('filter-vak'),
    type: document.getElementById('filter-type'),
    belgie: document.getElementById('filter-belgie'),
    q: document.getElementById('filter-q'),
    ai: document.getElementById('filter-ai'), // enkel op Andere tools
    lijst: document.getElementById('lijst'),
    teller: document.getElementById('teller'),
  };

  function vulKeuzes(select, waarden) {
    for (const w of [ALLE, ...waarden]) {
      const opt = document.createElement('option');
      opt.value = w;
      opt.textContent = w;
      select.append(opt);
    }
  }

  // 2026-12-11 -> 11/12/2026
  function datum(iso) {
    const [j, m, d] = iso.split('-');
    return `${Number(d)}/${Number(m)}/${j}`;
  }

  function past(tool, f) {
    if (modus === 'ai' && !tool.ai) return false;
    if (modus === 'digitaal' && tool.ai) return false;
    if (f.ai === 'met' && !tool.ai) return false;
    if (f.ai === 'zonder' && tool.ai) return false;
    if (f.vak !== ALLE && !tool.vakken.includes(f.vak) && !tool.vakken.includes('Alle vakken')) return false;
    if (f.type !== ALLE && tool.type !== f.type) return false;
    if (f.belgie && !tool.beschikbaarInBelgie) return false;
    if (f.q) {
      const hooi = [tool.naam, tool.maker, tool.watIsHet, tool.inDeKlas, tool.type, ...tool.vakken]
        .join(' ')
        .toLowerCase();
      if (!f.q.split(/\s+/).every((woord) => hooi.includes(woord))) return false;
    }
    return true;
  }

  // Bouwt elementen met textContent: data wordt nooit als HTML geïnterpreteerd.
  function maak(tag, klasse, tekst) {
    const n = document.createElement(tag);
    if (klasse) n.className = klasse;
    if (tekst !== undefined) n.textContent = tekst;
    return n;
  }

  function link(href, tekst) {
    const a = maak('a', null, tekst);
    a.href = href;
    a.rel = 'noopener';
    return a;
  }

  function kaart(tool) {
    const li = maak('li', 'kaart');
    const art = maak('article');
    art.setAttribute('aria-labelledby', `t-${tool.id}`);

    const kop = maak('div', 'kaart-kop');
    const h2 = maak('h2');
    h2.id = `t-${tool.id}`;
    h2.append(link(tool.url, tool.naam));
    kop.append(h2, maak('p', 'maker', tool.maker));
    art.append(kop);

    const labels = maak('p', 'labels');
    labels.append(maak('span', 'tag', tool.type));
    if (tool.ai) labels.append(maak('span', 'tag tag-ai', 'AI'));
    if (!tool.beschikbaarInBelgie) labels.append(maak('span', 'tag tag-niet', 'Niet in België'));
    art.append(labels);

    const dl = maak('dl');
    for (const [term, waarde] of [
      ['Wat is het', tool.watIsHet],
      ['In de klas', tool.inDeKlas],
      ['Prijs', tool.prijs],
      ['Opgelet', tool.opgelet],
    ]) {
      dl.append(maak('dt', null, term), maak('dd', null, waarde));
    }
    art.append(dl);

    const voet = maak('p', 'bron');
    voet.append('Gecheckt op ', datum(tool.gecheckt), ' · ', link(tool.bron, 'bron'));
    if (tool.bronExtra) voet.append(' · ', link(tool.bronExtra, 'tweede bron'));
    if (contact.mail) {
      const m = maak('a', null, 'klopt dit niet meer?');
      m.href = `mailto:${contact.mail}?subject=${encodeURIComponent('Klopt dit nog? ' + tool.naam)}`;
      voet.append(' · ', m);
    }
    art.append(voet);

    li.append(art);
    return li;
  }

  function toon() {
    const f = {
      vak: el.vak.value,
      type: el.type.value,
      belgie: el.belgie.checked,
      ai: el.ai ? el.ai.value : '',
      q: el.q.value.trim().toLowerCase(),
    };
    // Tools die specifiek voor het gekozen vak zijn, komen vóór de algemene tools.
    const specifiek = (t) => (f.vak !== ALLE && t.vakken.includes(f.vak) ? 0 : 1);
    const gevonden = data.tools
      .filter((t) => past(t, f))
      .sort((a, b) => specifiek(a) - specifiek(b));
    el.lijst.replaceChildren(...gevonden.map(kaart));
    el.teller.textContent =
      gevonden.length === 1 ? '1 tool' : `${gevonden.length} tools`;
    if (gevonden.length === 0) {
      el.lijst.append(maak('li', 'leeg', 'Geen tools voor deze keuze. Probeer een ander vak of zet het vinkje uit.'));
    }

    // Filter in de URL, zodat je een link naar "alle tools voor geschiedenis" kan delen.
    const params = new URLSearchParams();
    if (f.vak !== ALLE) params.set('vak', f.vak);
    if (f.type !== ALLE) params.set('soort', f.type);
    if (!f.belgie) params.set('overal', '1');
    if (f.ai) params.set('ai', f.ai);
    if (f.q) params.set('q', f.q);
    const qs = params.toString();
    history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
  }

  function leesUrl() {
    const p = new URLSearchParams(location.search);
    if (data.VAKKEN.includes(p.get('vak'))) el.vak.value = p.get('vak');
    if (data.TYPES.includes(p.get('soort'))) el.type.value = p.get('soort');
    if (p.get('overal') === '1') el.belgie.checked = false;
    if (el.ai && ['met', 'zonder'].includes(p.get('ai'))) el.ai.value = p.get('ai');
    if (p.get('q')) el.q.value = p.get('q');
  }

  vulKeuzes(el.vak, data.VAKKEN.filter((v) => v !== 'Alle vakken'));
  vulKeuzes(el.type, data.TYPES);
  leesUrl();
  el.form.addEventListener('input', toon);
  el.form.addEventListener('submit', (e) => e.preventDefault());
  toon();
})();
