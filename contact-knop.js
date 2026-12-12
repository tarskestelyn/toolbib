// Vult de mailknop op pagina's zonder eigen script (Over mij, Digitale methodes). Adres uit data/contact.js.
(function () {
  var vak = document.getElementById('contact-knop');
  var c = window.TOOLBIB_CONTACT || {};
  if (!vak) return;
  if (!c.mail) { vak.textContent = 'Contactadres volgt binnenkort.'; return; }
  var a = document.createElement('a');
  a.className = 'knop';
  a.textContent = 'Mail me';
  a.href = 'mailto:' + c.mail + '?subject=' + encodeURIComponent(c.onderwerp || "Tars' Toolbib");
  vak.append(a, ' ');
  var s = document.createElement('span'); s.className = 'contact-adres'; s.textContent = c.mail; vak.append(s);
})();
