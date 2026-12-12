// Onthaalfilmpje: stil, in een lus, met pauzeknop. Start enkel als de bezoeker geen "minder beweging" vraagt.
(function () {
  var v = document.getElementById('hero-video');
  var k = document.getElementById('hero-knop');
  if (!v || !k) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function toon() {
    var speelt = !v.paused;
    k.textContent = speelt ? 'Pauzeer filmpje' : 'Speel filmpje af';
    k.setAttribute('aria-pressed', speelt ? 'false' : 'true');
  }
  k.addEventListener('click', function () {
    if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else { v.pause(); }
    toon();
  });
  v.addEventListener('play', toon);
  v.addEventListener('pause', toon);
  if (reduce) { v.pause(); toon(); return; }
  var p = v.play();
  if (p && p.catch) p.catch(function () { toon(); });
  toon();
})();
