// Startpagina: de eigen tools en builds als post-its. De hele post-it is één link (grote klikzone).
// Bouwt alles met textContent; er wordt niets opgeslagen of verstuurd.
(function () {
  'use strict';
  var lijst = document.getElementById('plak-lijst');
  if (!lijst) return;
  var zelf = (window.TOOLBIB_ZELF || {}).tools || [];
  var builds = (window.TOOLBIB_BUILDS || {}).builds || [];
  var alles = zelf.concat(builds).sort(function (a, b) { return (a.volgorde || 99) - (b.volgorde || 99); });
  function maak(tag, klasse, tekst) {
    var n = document.createElement(tag);
    if (klasse) n.className = klasse;
    if (tekst !== undefined) n.textContent = tekst;
    return n;
  }
  if (!alles.length) {
    var leeg = maak('li', 'leeg', 'Nieuwe tools zijn in de maak. Ondertussen vind je bij Methodes de werkvormen met een stappenplan.');
    lijst.append(leeg);
    return;
  }
  alles.forEach(function (t) {
    var li = maak('li');
    var a = maak('a', 'plak');
    a.href = t.pagina;
    if (t.beeld) {
      var img = maak('img');
      img.src = t.beeld; img.alt = ''; img.width = 88; img.height = 88;
      a.append(img);
    }
    a.append(maak('p', 'plak-soort', t.etiket || ''), maak('h3', '', t.titel), maak('p', '', t.probleem), maak('p', 'plak-ga', 'Probeer het'));
    li.append(a);
    lijst.append(li);
  });
})();
