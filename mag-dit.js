// "Mag dit met leerlingen?": de pagina. Beslislogica staat in mag-dit-logica.js.
    (function () {
      'use strict';
      const form = document.getElementById('vragen');
      const uit = document.getElementById('resultaat');
      const leeftijdVraag = document.getElementById('vraag-leeftijd');
      const dpoVraag = document.getElementById('vraag-dpo');
      document.getElementById('bron').href = MagDit.BRON;

      // Vraag 2 enkel bij accounts, vraag 5 enkel bij persoonsgegevens.
      function toonRelevant() {
        const d = new FormData(form);
        leeftijdVraag.hidden = d.get('account') !== 'ja';
        dpoVraag.hidden = d.get('persoonsgegevens') !== 'ja';
      }
      form.addEventListener('change', toonRelevant);
      toonRelevant();

      function lijst(items) {
        const ul = document.createElement('ul');
        for (const t of items) {
          const li = document.createElement('li');
          li.textContent = t;
          ul.append(li);
        }
        return ul;
      }

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const d = new FormData(form);
        if (d.get('account') === 'ja' && !d.get('minLeeftijd')) {
          leeftijdVraag.querySelector('input').focus();
          return;
        }
        if (d.get('persoonsgegevens') === 'ja' && !d.get('dpoAkkoord')) {
          dpoVraag.querySelector('input').focus();
          return;
        }
        const min = d.get('minLeeftijd');
        const r = MagDit.beoordeel({
          account: d.get('account'),
          minLeeftijd: !min || min === 'geen' ? null : Number(min),
          jongsteLeerling: Number(d.get('jongsteLeerling')),
          persoonsgegevens: d.get('persoonsgegevens'),
          dpoAkkoord: d.get('dpoAkkoord') || 'nee',
        });
        uit.className = `resultaat resultaat-${r.kleur}`;
        const h2 = document.createElement('h2');
        h2.textContent = r.titel;
        const waarom = document.createElement('h3');
        waarom.textContent = 'Waarom';
        const doen = document.createElement('h3');
        doen.textContent = 'Wat je kan doen';
        uit.replaceChildren(h2, waarom, lijst(r.redenen), doen, lijst(r.tips));
        uit.hidden = false;
        uit.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    })();
