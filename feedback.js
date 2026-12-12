// Feedback zonder dataverzameling: enkel een mailto-link naar het Toolbib-adres (data/contact.js).
// Er is geen formulier, niets wordt opgeslagen of verstuurd door de site: de mail loopt via de mailapp van de bezoeker.
(function () {
  'use strict';
  var c = window.TOOLBIB_CONTACT || {};
  if (!c.mail) return;
  function knop(tekst, onderwerp) {
    var a = document.createElement('a');
    a.className = 'knop';
    a.textContent = tekst;
    a.href = 'mailto:' + c.mail + '?subject=' + encodeURIComponent(onderwerp);
    return a;
  }
  function ig() {
    if (!c.instagram) return null;
    var l = document.createElement('a');
    l.className = 'knop-zacht';
    l.textContent = 'of via @' + c.instagram + ' op Instagram';
    l.href = 'https://www.instagram.com/' + encodeURIComponent(c.instagram) + '/';
    l.rel = 'noopener';
    return l;
  }
  // 1. Algemene feedbacksectie (startpagina)
  var vak = document.getElementById('feedback-knop');
  if (vak) {
    vak.append(knop('Mail me wat je ervan vindt', "Feedback op Tars' Toolbib"), ' ');
    var l = ig(); if (l) vak.append(l);
  }
  // 2. Onderaan elke tool: "Wat vond je ervan?"
  if (document.body.dataset.tool) {
    var voet = document.querySelector('footer.voet');
    if (voet) {
      var s = document.createElement('section');
      s.className = 'feedback feedback-tool alleen-leerkracht';
      var h = document.createElement('h2'); h.textContent = 'Wat vond je ervan?'; s.append(h);
      var p = document.createElement('p');
      p.textContent = 'Dit is een klasexperiment. Werkte het, niet, of ontbreekt er iets? Mail me gerust. Zet geen namen of gegevens van leerlingen in je mail.';
      var k = document.createElement('p');
      k.append(knop('Mail je feedback', 'Feedback: ' + document.title.split(' · ')[0]));
      s.append(p, k);
      voet.parentNode.insertBefore(s, voet);
    }
  }
})();
