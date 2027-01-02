/* Figure sheet ("pantallita"), DESIGN.md §4.5 / §6.2.
   One modal, filled from data/research.json. Opens from any link to #fig-n,
   and directly from a shared URL with that hash. role="dialog", aria-modal,
   focus trapped, Esc closes, focus returns to the row. The page behind is
   inert. It opens on the description (meta, title, people, question, what I
   did, methods, links); an interactive demo, if any, sits below that under
   "Play with the model". Demos (§6.4) are loaded on first use, mounted on
   open and destroyed on close, so nothing keeps animating in the background. */
(() => {
  const Site = (window.Site = window.Site || {});
  const root = document.documentElement;

  const DEMOS = {
    sirc: { src: 'js/demos/sirc.js?v=6', label: Site.t('Play with the model', 'Juega con el modelo', 'Joue avec le modèle') },
    dijkstra: { src: 'js/demos/dijkstra.js?v=6', label: Site.t('Play with the network', 'Juega con la red', 'Joue avec le réseau') }
  };
  const scripts = {};
  const loadScript = (src) => scripts[src] || (scripts[src] = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => { delete scripts[src]; reject(new Error(`could not load ${src}`)); };
    document.head.appendChild(s);
  }));

  const isTodo = (v) => v == null || v === '' || v === 'TODO';
  const isExternal = (href) => /^https?:\/\//.test(href);
  const make = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  Site.data.then(({ research }) => {
    const byId = new Map(research.map((r) => [r.id, r]));

    /* --- One sheet, built once ------------------------------------------- */
    const layer = make('div', 'sheet-layer');
    layer.hidden = true;
    layer.innerHTML = `
      <button class="sheet-scrim" type="button" tabindex="-1" aria-label="${Site.t('Close figure', 'Cerrar figura', 'Fermer la figure')}"></button>
      <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabindex="-1">
        <div class="sheet-bar">
          <span class="sheet-file"></span>
          <button class="sheet-close" type="button" aria-label="${Site.t('Close figure', 'Cerrar figura', 'Fermer la figure')}"><span aria-hidden="true">×</span></button>
        </div>
        <div class="sheet-scroll">
          <div class="sheet-body">
            <p class="sheet-meta"></p>
            <h2 class="sheet-title" id="sheet-title"></h2>
            <div class="sheet-grid">
              <div class="sheet-main">
                <div class="sheet-question"><p class="label">${Site.t('Research question', 'Pregunta de investigación', 'Question de recherche')}</p><p class="sheet-question-text"></p></div>
                <div class="sheet-did"><h3 class="label">${Site.t('What I did', 'Lo que hice', 'Ce que j’ai fait')}</h3><p></p></div>
                <div class="sheet-links"></div>
              </div>
              <dl class="sheet-spec"></dl>
            </div>
            <div class="sheet-cite"></div>
          </div>
          <section class="sheet-visual" hidden aria-labelledby="sheet-demo-title"><h3 class="sheet-demo-title" id="sheet-demo-title"></h3></section>
        </div>
      </div>`;
    document.body.appendChild(layer);

    const q = (sel) => layer.querySelector(sel);
    const sheet = q('.sheet');
    const ui = {
      file: q('.sheet-file'), visual: q('.sheet-visual'), demoTitle: q('.sheet-demo-title'), meta: q('.sheet-meta'), title: q('.sheet-title'),
      spec: q('.sheet-spec'), question: q('.sheet-question'), questionText: q('.sheet-question-text'),
      did: q('.sheet-did p'), links: q('.sheet-links'), cite: q('.sheet-cite'), scroll: q('.sheet-scroll')
    };

    let current = null;      // id of the open figure
    let pushed = false;      // did we add the history entry?
    let returnTo = null;     // element to focus on close
    let mounted = [];        // demo instances to destroy
    let token = 0;           // guards async demo loads
    let hideTimer = 0;

    const background = () => [...document.body.children].filter((n) => n !== layer && n.tagName !== 'SCRIPT');

    const fill = (item) => {
      layer.style.setProperty('--c', item.color);
      layer.style.setProperty('--tint', item.tint);
      ui.file.textContent = item.file || `${item.id}.pdf`;
      ui.meta.textContent = `Fig. ${item.fig}`;
      ui.title.textContent = item.title;

      // The spec sheet beside the text: only fields the project has.
      const status = item.status ? [make('span', 'spec-dot'), item.status] : null;
      const rows = [
        [Site.t('Where', 'Dónde', 'Où'), item.where],
        [Site.t('When', 'Cuándo', 'Quand'), item.date],
        [Site.t('Status', 'Estado', 'Statut'), status],
        [Site.t('People', 'Personas', 'Personnes'), item.people],
        [Site.t('Venue', 'Dónde se presentó', 'Publication'), item.venue],
        [Site.t('Keywords', 'Palabras clave', 'Mots-clés'), (item.methods || []).join(', ')]
      ].filter(([, v]) => v && !isTodo(v) && (!Array.isArray(v) || v.length));
      ui.spec.replaceChildren(...rows.map(([k, v]) => {
        const row = make('div', 'spec-row');
        const dd = make('dd');
        dd.append(...(Array.isArray(v) ? v : [v]));
        row.append(make('dt', '', k), dd);
        return row;
      }));

      ui.question.hidden = isTodo(item.question);
      ui.questionText.textContent = isTodo(item.question) ? '' : item.question;
      ui.did.textContent = isTodo(item.did) ? '' : item.did;

      ui.links.replaceChildren(...(item.links || []).filter((l) => l.href).map((l) => {
        const a = make('a', 'pill', l.label);
        a.href = l.href;
        if (isExternal(l.href)) {
          a.target = '_blank';
          a.rel = 'noreferrer';
          a.append(make('span', '', ' ↗'));
          a.lastChild.setAttribute('aria-hidden', 'true');
        }
        return a;
      }));

      // The demo section below the description, only for figures that have one.
      ui.visual.replaceChildren(ui.demoTitle);
      ui.demoTitle.textContent = item.demo && DEMOS[item.demo] ? DEMOS[item.demo].label : '';
      ui.visual.hidden = !(item.demo && DEMOS[item.demo]);
    };

    const mountDemos = async (item) => {
      const needsCite = (item.links || []).some((l) => l.action === 'bibtex') && item.bibtex;
      const demo = item.demo && DEMOS[item.demo];
      if (!demo && !needsCite) return;
      const mine = ++token;
      try {
        if (demo) await loadScript(demo.src);
        if (needsCite) await loadScript(DEMOS.sirc.src);
      } catch (err) {
        console.error('[sheet]', err);
        return;
      }
      if (mine !== token || current !== item.id) return; // closed or switched meanwhile
      if (demo && window.Demos && window.Demos[item.demo]) {
        mounted.push(window.Demos[item.demo].mount(ui.visual, { reduced: !!Site.reduced }));
      }
      if (needsCite && window.Demos && window.Demos.cite) {
        mounted.push(window.Demos.cite.mount(ui.links, item.bibtex, ui.cite));
      }
    };

    const unmountDemos = () => {
      token++;
      mounted.forEach((m) => m && m.destroy && m.destroy());
      mounted = [];
    };

    const show = (id, opts = {}) => {
      const item = byId.get(id);
      if (!item) return;
      clearTimeout(hideTimer);
      if (current) unmountDemos();
      const wasOpen = !!current;
      current = id;
      returnTo = opts.returnTo || document.querySelector(`#row-${id} .row-link`) || returnTo;
      fill(item);
      ui.scroll.scrollTop = 0;
      layer.hidden = false;
      root.classList.add('sheet-open');
      background().forEach((n) => { n.inert = true; });
      if (!wasOpen) {
        if (Site.reduced) layer.classList.add('is-open');
        else requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add('is-open')));
      }
      q('.sheet-close').focus({ preventScroll: true });
      mountDemos(item);
    };

    const hide = () => {
      if (!current) return;
      unmountDemos();
      current = null;
      pushed = false;
      layer.classList.remove('is-open');
      background().forEach((n) => { n.inert = false; });
      root.classList.remove('sheet-open');
      const done = () => {
        if (current) return; // reopened meanwhile
        layer.hidden = true;
        ui.visual.replaceChildren(ui.demoTitle);
      };
      if (Site.reduced) done();
      else hideTimer = setTimeout(done, 460);
      if (returnTo && document.contains(returnTo)) returnTo.focus({ preventScroll: true });
    };

    const idFromHash = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      return byId.has(id) ? id : null;
    };
    const clearHash = () => history.replaceState(history.state, '', location.pathname + location.search);

    // Close from inside: undo our own history entry, or just drop the hash.
    const requestClose = () => {
      if (!current) return;
      if (Site.sound) Site.sound.play('close');
      if (pushed && history.state && history.state.sheet === current) {
        history.back(); // popstate → sync → hide
      } else {
        clearHash();
        hide();
      }
    };

    const sync = () => {
      const id = idFromHash();
      if (id && id !== current) {
        pushed = !!(history.state && history.state.sheet === id);
        show(id);
      }
      else if (!id && current) hide();
    };

    document.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#fig-"]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const id = a.getAttribute('href').slice(1);
      if (!byId.has(id)) return;
      e.preventDefault();
      if (current === id) return;
      if (!current && Site.sound) Site.sound.play('open'); // not when moving from one sheet to another
      history.pushState({ sheet: id }, '', `#${id}`);
      pushed = true;
      show(id, { returnTo: a });
    });
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);

    q('.sheet-close').addEventListener('click', requestClose);
    q('.sheet-scrim').addEventListener('click', requestClose);

    document.addEventListener('keydown', (e) => {
      if (!current) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        requestClose();
        return;
      }
      if (e.key !== 'Tab') return;
      const focusables = [...sheet.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')]
        .filter((n) => !n.closest('[hidden]') && n.getClientRects().length);
      if (!focusables.length) { e.preventDefault(); return; }
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && (document.activeElement === first || !sheet.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !sheet.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    });

    // Reduced motion toggled live: re-mount the demo so it starts in its final state.
    document.addEventListener('site:motion', () => {
      if (!current) return;
      const item = byId.get(current);
      unmountDemos();
      fill(item);
      mountDemos(item);
    });

    Site.sheet = { open: show, close: requestClose, get current() { return current; } };
    sync(); // open straight away when the page loads with #fig-n
  }).catch((err) => console.error('[sheet] could not start', err));
})();
