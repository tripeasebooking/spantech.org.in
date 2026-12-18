// The original site's scroll-reveal script was not saved, so elements that fade/slide in stayed
// hidden (opacity 0) unless they happened to be captured as "active". This restores that behaviour.
(function () {
  var els = document.querySelectorAll('.transition .layout-element, .layout-element.transition, [data-animation-role]');
  if (!els.length) return;
  function show(el) { el.setAttribute('data-animation-state', 'active'); }
  if (!('IntersectionObserver' in window)) { els.forEach(show); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -5% 0px', threshold: 0.05 });
  els.forEach(function (el) {
    if (el.getAttribute('data-animation-state') === 'active') return;
    io.observe(el);
  });
})();
