// Luikje "Verken zelf een tool en ontdek": toont de zelfgemaakte tools en de contactknop.
// Geen formulier: contact gaat via een mailto-link, er wordt niets opgeslagen.
(function () {
  'use strict';
  const data = window.TOOLBIB_ZELF;
  const contact = window.TOOLBIB_CONTACT || {};
  const ALLE = 'Alle niveaus';
  const luik = document.body.dataset.luik || '';
  const lijst = document.getElementById('zelf-lijst');
  const niveau = document.getElementById('verken-niveau');

  function maak(tag, klasse, tekst) {
    const n = document.createElement(tag);
    if (klasse) n.className = klasse;
    if (tekst !== undefined) n.textContent = tekst;
    return n;
  }


  // Vast kennisblok: waarom het werkt, wat de leerkracht blijft beoordelen, waar het niet werkt.
  function kennisBlok(k) {
    const dl = maak('dl', 'kennis');
    for (const [term, tekst] of [['Waarom dit werkt', k.waarom], ['Wat jij blijft beoordelen', k.jijBeoordeelt], ['Waar het niet werkt', k.nietVoor]]) {
      dl.append(maak('dt', '', term), maak('dd', '', tekst));
    }
    return dl;
  }

  // Pagina zonder toollijst (bv. ai.html sinds er geen AI-tool meer is): enkel de contactknop.
  // Geen tools: filter verbergen, één zin in de lijst.
  if (lijst && niveau && !data.tools.length) {
    niveau.closest('label').hidden = true;
    lijst.append(maak('li', 'leeg', 'Nieuwe tools zijn in de maak. Heb je een klasprobleem waar een tool voor moet bestaan? Mail het hieronder.'));
  } else if (lijst && niveau) {
  for (const w of [ALLE, ...data.NIVEAUS]) {
    const o = maak('option', '', w);
    o.value = w;
    niveau.append(o);
  }

  function toon() {
    lijst.replaceChildren();
    const nieuwste = [...data.tools].sort((a, b) => b.gemaakt.localeCompare(a.gemaakt));
    for (const t of nieuwste) {
      if (luik && t.luik !== luik) continue;
      if (niveau.value !== ALLE && !t.niveaus.includes(niveau.value)) continue;
      const li = maak('li', 'kaart');
      const art = maak('article');
      const h = maak('h3');
      const a = maak('a', '', t.titel);
      a.href = t.pagina;
      h.append(a);
      const labels = maak('p', 'labels');
      for (const n of t.niveaus) labels.append(maak('span', 'tag', n));
      for (const v of t.vakken) labels.append(maak('span', 'tag', v));
      if (t.soort === 'beter') labels.append(maak('span', 'tag tag-ai', 'Betere versie'));
      const probleem = maak('p', 'probleem');
      probleem.append(maak('strong', '', 'Probleem: '), t.probleem);
      const wat = maak('p', '', t.watDoetHet);
      const tijd = t.tijd ? maak('p', 'tijd', `Tijd (mijn schatting): ${t.tijd}`) : null;
      const privacy = maak('p', `privacy-${t.privacy.kleur}`, `Mag dit met leerlingen? ${t.privacy.kleur[0].toUpperCase() + t.privacy.kleur.slice(1)}: ${t.privacy.uitleg}`);
      const probeer = maak('a', 'knop', 'Probeer het');
      probeer.href = t.pagina;
      if (t.beeld) {
        const img = maak('img', 'kaart-beeld');
        img.src = t.beeld;
        img.alt = '';
        img.width = 88; img.height = 88;
        art.append(img);
      }
      if (t.kader) {
        const k = maak('p', 'kader-tag', t.kader);
        k.title = 'Waar dit past in het Europese kader DigCompEdu (mijn inschatting)';
        art.append(k);
      }
      const knoppen = maak('p', 'kaart-knoppen');
      knoppen.append(probeer);
      if (contact.mail) {
        const fb = maak('a', 'knop-zacht', 'Wat vond je ervan?');
        fb.href = `mailto:${contact.mail}?subject=${encodeURIComponent('Feedback: ' + t.titel)}`;
        knoppen.append(' ', fb);
      }
      if (t.leerlingvenster) {
        const leerling = maak('a', 'knop-zacht', 'Leerlingvenster ↗');
        leerling.href = `${t.pagina}?leerling`;
        leerling.target = '_blank';
        leerling.rel = 'noopener noreferrer';
        leerling.title = 'Opent de tool in een nieuw tabblad, zonder uitleg voor de leerkracht';
        knoppen.append(' ', leerling);
      }
      const delen = [h, labels, probleem, wat, ...(tijd ? [tijd] : []), kennisBlok(t.kennis)];
      if (t.aiEvaluatie) {
        const ai = maak('p', 'ai-evaluatie');
        ai.append(maak('strong', '', 'AI en evaluatie: '), t.aiEvaluatie);
        delen.push(ai);
      }
      art.append(...delen, privacy, knoppen);
      li.append(art);
      lijst.append(li);
    }
    if (!lijst.children.length) lijst.append(maak('li', 'leeg', 'Nog geen tool voor dit niveau. Binnenkort, of mail een idee.'));
  }

  niveau.addEventListener('change', toon);
  toon();
  }

  const knopVak = document.getElementById('contact-knop');
  if (!knopVak) return;
  if (contact.mail) {
    const a = maak('a', 'knop', 'Mail me je idee of probleem');
    a.href = `mailto:${contact.mail}?subject=${encodeURIComponent(contact.onderwerp || '')}`;
    knopVak.append(a, ' ', maak('span', 'contact-adres', contact.mail));
  } else {
    knopVak.textContent = 'Contactadres volgt binnenkort.';
  }
  if (contact.instagram) {
    const ig = maak('p', 'contact-ig');
    const l = maak('a', 'knop-zacht', `Volg @${contact.instagram} op Instagram`);
    l.href = `https://www.instagram.com/${encodeURIComponent(contact.instagram)}/`;
    l.rel = 'noopener noreferrer';
    ig.append(l);
    knopVak.after(ig);
  }
})();
