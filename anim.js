// Toolbib: zachte animaties. Alles blijft zichtbaar zonder dit script of bij "minder beweging".
(function () {
  // Bij afdrukken alle uitgewerkte luikjes openen.
  window.addEventListener('beforeprint', function () {
    document.querySelectorAll('details').forEach(function (d) { d.open = true; });
  });
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('anim');
  var io = new IntersectionObserver(function (items) {
    items.forEach(function (it) {
      if (it.isIntersecting) { it.target.classList.add('is-zichtbaar'); io.unobserve(it.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  document.querySelectorAll('main > section, main > h2, .toon').forEach(function (el) { io.observe(el); });
})();
