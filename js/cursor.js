/* Cursor: a small dot that follows the mouse and a ring that trails it.
   Over anything clickable the ring grows and fills softly; over the globe and
   the photo strip it turns dashed (drag me); a click squeezes it and leaves a ripple. Over a
   research card or a side quest card a small "click me" wraps around the
   ring and slowly turns.
   Only for a real mouse (hover + fine pointer) and only without reduced
   motion; touch screens and reduced motion keep the normal cursor.
   The notes pages use it too (notes.js sets Site.reduced and Site.t first).
   An open <dialog> (the story viewer, the zoom) sits in the browser's top layer,
   above everything else. So the cursor lives in a popover, which is in the top
   layer too, and goes back on top each time a dialog opens. Browsers without
   popovers keep the normal cursor inside dialogs. */
(() => {
  const Site = (window.Site = window.Site || {});
  const root = document.documentElement;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const HOVER = 'a[href], button:not([disabled]), [role="tab"], label, select, summary, input[type="range"], .row:not(.row--soon), .quest--open, .mx-nodes circle';
  const DRAG = '.globe-canvas, .lens-viewport';
  const CARD = '.row:not(.row--soon), .quest--open, .note-card, .note-peek';
  // links inside a side quest card get the plain hover ring, not "click me"
  const INNER = '.quest--open a[href], .quest--open .link-btn';
  // one "click me" on a circle of r = 27 around the ring
  const LABEL = () => '<svg class="cursor-label" viewBox="0 0 80 80" aria-hidden="true" focusable="false">' +
    '<path id="cursor-label-path" d="M13 40a27 27 0 1 1 54 0a27 27 0 1 1-54 0" fill="none"/>' +
    `<text><textPath href="#cursor-label-path">${Site.t ? Site.t('click me', 'haz clic', 'clique ici') : 'click me'}</textPath></text></svg>`;

  const TOP = typeof HTMLElement.prototype.showPopover === 'function';
  let on = false;
  let layer, dot, ring, raf = 0, watch = null;
  // Put the cursor back above whatever was opened last.
  const raise = () => {
    if (!layer || !layer.isConnected) return;
    try {
      if (layer.matches(':popover-open')) layer.hidePopover();
      layer.showPopover();
    } catch (e) { /* not in the top layer: the CSS keeps the normal cursor */ }
  };
  let x = -100, y = -100, rx = -100, ry = -100;

  const loop = () => {
    rx += (x - rx) * 0.2;
    ry += (y - ry) * 0.2;
    ring.style.translate = `${rx}px ${ry}px`;
    raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.2 ? requestAnimationFrame(loop) : 0;
  };
  const onMove = (e) => {
    x = e.clientX;
    y = e.clientY;
    dot.style.translate = `${x}px ${y}px`;
    if (!root.classList.contains('cursor-visible')) {
      rx = x; ry = y;
      ring.style.translate = `${x}px ${y}px`;
      root.classList.add('cursor-visible');
    }
    if (!raf) raf = requestAnimationFrame(loop);
  };
  const onOver = (e) => {
    const t = e.target instanceof Element ? e.target : null;
    root.classList.toggle('cursor-drag', !!(t && t.closest(DRAG)));
    root.classList.toggle('cursor-hover', !!(t && !t.closest(DRAG) && t.closest(HOVER)));
    root.classList.toggle('cursor-card', !!(t && t.closest(CARD) && !t.closest(INNER)));
  };
  const onLeave = () => root.classList.remove('cursor-visible');
  const onDown = () => {
    root.classList.add('cursor-down');
    const ripple = document.createElement('span');
    ripple.className = 'cursor-ripple';
    ripple.setAttribute('aria-hidden', 'true');
    ripple.style.translate = `${x}px ${y}px`;
    ripple.addEventListener('animationend', () => ripple.remove());
    (layer || document.body).appendChild(ripple);
  };
  const onUp = () => root.classList.remove('cursor-down');

  const start = () => {
    if (on) return;
    on = true;
    dot = document.createElement('span');
    dot.className = 'cursor-dot';
    ring = document.createElement('span');
    ring.className = 'cursor-ring';
    ring.innerHTML = LABEL();
    [dot, ring].forEach((n) => n.setAttribute('aria-hidden', 'true'));
    if (TOP) {
      layer = document.createElement('div');
      layer.className = 'cursor-layer';
      layer.setAttribute('popover', 'manual');
      layer.setAttribute('aria-hidden', 'true');
      layer.append(dot, ring);
      document.body.appendChild(layer);
      raise();
      root.classList.add('cursor-top');
      // A dialog opening (its open attribute appears) → raise the cursor above it.
      watch = new MutationObserver((list) => {
        if (list.some((m) => m.target.tagName === 'DIALOG' && m.target.hasAttribute('open'))) raise();
      });
      watch.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
    } else {
      document.body.append(dot, ring);
    }
    root.classList.add('has-cursor');
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('blur', onLeave);
  };
  const stop = () => {
    if (!on) return;
    on = false;
    cancelAnimationFrame(raf);
    raf = 0;
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerover', onOver);
    document.documentElement.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('blur', onLeave);
    if (watch) { watch.disconnect(); watch = null; }
    dot.remove();
    ring.remove();
    if (layer) { layer.remove(); layer = null; }
    root.classList.remove('has-cursor', 'cursor-top', 'cursor-visible', 'cursor-hover', 'cursor-drag', 'cursor-down', 'cursor-card');
  };
  const update = () => (fine.matches && !Site.reduced ? start() : stop());

  if (fine.addEventListener) fine.addEventListener('change', update);
  document.addEventListener('site:motion', update);
  // The notes switch language without reloading: say "click me" in the new one.
  document.addEventListener('site:lang', () => { if (ring) ring.innerHTML = LABEL(); });
  update();
})();
