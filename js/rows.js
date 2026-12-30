/* §1 rows.
   1. Every illustration draws itself once when it scrolls into view: this
      script adds .is-drawn, the CSS does the rest (§5, simple on purpose).
   2. The Fig. 3 illustration is the Mexico road network itself
      (js/demos/dijkstra.js in preview mode, no input, no city names). The
      shortest-path tree draws from Mexico City the first time the row is
      seen, and from another city each time the pointer enters the row.
   Reduced motion: everything is shown finished, no redraws. */
(() => {
  const Site = (window.Site = window.Site || {});

  /* --- 1 · Draw-in ------------------------------------------------------------ */
  const arts = [...document.querySelectorAll('.row-art')];
  const drawAll = () => arts.forEach((a) => a.classList.add('is-drawn'));
  if (Site.reduced || !('IntersectionObserver' in window)) {
    drawAll();
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-drawn');
        io.unobserve(e.target);
      });
    }, { threshold: 0.35 });
    arts.forEach((a) => io.observe(a));
  }
  document.addEventListener('site:motion', (e) => { if (e.detail && e.detail.reduced) drawAll(); });

  /* --- 2 · Fig. 3 network ------------------------------------------------------ */
  const slot = document.querySelector('[data-row-map]');
  if (!slot || !window.Demos || !window.Demos.dijkstra) return;
  const row = slot.closest('.row');
  const TOUR = ['Mérida', 'Tijuana', 'Guadalajara', 'Monterrey', 'Cancún', 'Mexico City'];

  let demo = null;
  let seen = false;
  let stop = 0;
  let mapIo = null;

  const mount = () => {
    if (demo) demo.destroy();
    slot.replaceChildren();
    demo = window.Demos.dijkstra.mount(slot, { reduced: !!Site.reduced, interactive: false, autoplay: false });
    if (Site.reduced) return;
    if (seen) { demo.play(); return; }
    if (!('IntersectionObserver' in window)) { seen = true; demo.play(); return; }
    mapIo = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      seen = true;
      mapIo.disconnect();
      demo.play();
    }, { threshold: 0.45 });
    mapIo.observe(slot);
  };

  const onEnter = () => {
    if (Site.reduced || !seen || !demo) return;
    demo.play(TOUR[stop % TOUR.length]);
    stop++;
  };
  if (row && window.matchMedia('(hover: hover)').matches) row.addEventListener('pointerenter', onEnter);

  document.addEventListener('site:motion', () => {
    if (mapIo) mapIo.disconnect();
    mount();
  });
  mount();
})();
