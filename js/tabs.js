/* §2 Beyond research: tabs and their five panels (DESIGN.md §4.6).
   Rendered from data/beyond.json into [data-beyond]. role="tablist" with
   ←/→/Home/End, aria-selected and aria-controls; the panel fades up on change.
   Panel ids (side-quests, writing, honors, leadership, lens) work as links:
   #lens selects "Through my lens" and scrolls to it. */
(() => {
  const Site = (window.Site = window.Site || {});
  const host = document.querySelector('[data-beyond]');
  if (!host) return;

  const IDS = { sideQuests: 'side-quests', writing: 'writing', honors: 'honors', leadership: 'leadership', lens: 'lens' };

  const COLORSCORE_ART = `
    <svg class="art" viewBox="0 0 480 300" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" stroke-width="4">
        <rect x="80" y="50" width="320" height="200" rx="8"/>
        <path d="M240 50V250"/>
        <circle cx="240" cy="150" r="34"/>
      </g>
      <circle cx="170" cy="124" r="17" fill="var(--blue)"/>
      <path d="M161 124H179M170 115V133" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="306" cy="168" r="17" fill="#F2B52E"/>
      <path d="M297 168H315" stroke="var(--ink)" stroke-width="3.4" stroke-linecap="round"/>
    </svg>`;

  Site.data.then(({ beyond }) => {
    const { el, link, isTodo } = Site.dom;
    const linkRow = (links, cls = 'item-links') => (links && links.length
      ? el('p', { class: cls }, links.filter((l) => l.href).map((l) => link(l)))
      : null);

    const panels = {
      sideQuests: (items) => el('div', { class: 'quests' }, items.map((q) => {
        const art = el('div', { class: 'quest-art', 'aria-hidden': 'true' });
        if (q.viz === 'colorscore') art.innerHTML = COLORSCORE_ART;
        return el('article', { class: 'quest', 'data-project': q.id },
          art,
          el('div', { class: 'quest-text' },
            el('p', { class: 'quest-label' }, q.label),
            el('h3', { class: 'quest-title' }, q.title),
            !isTodo(q.short) && el('p', { class: 'quest-short' }, q.short),
            q.body && el('p', { class: 'quest-body' }, q.body),
            q.meta && el('p', { class: 'item-meta' }, q.meta),
            linkRow(q.links),
            beyond.notes && beyond.notes.sideQuests && el('p', { class: 'quest-note' }, beyond.notes.sideQuests)));
      })),

      writing: (items) => el('ul', { class: 'writing-list' }, items.map((w) => el('li', {},
        el('div', { class: 'writing-side' },
          el('span', { class: 'chip' }, w.chip),
          el('span', { class: 'item-when' }, w.date)),
        el('div', { class: 'writing-main' },
          el('h3', { class: 'item-title', lang: w.lang }, w.href ? link({ label: w.title, href: w.href }) : w.title),
          w.gist && el('p', {}, w.gist),
          w.meta && el('p', { class: 'item-meta' }, w.meta))))),

      honors: (items) => el('ol', { class: 'honors-list' }, items.map((h) => el('li', {},
        el('p', { class: 'honor-year' }, isTodo(h.year) ? '' : h.year),
        el('div', {},
          el('h3', { class: 'item-title' }, h.title),
          h.body && el('p', {}, h.body),
          h.meta && el('p', { class: 'item-meta' }, h.meta),
          linkRow(h.links))))),

      leadership: (items) => el('ul', { class: 'lead-grid' }, items.map((l) => el('li', { class: 'lead-card' },
        el('p', { class: 'item-when' }, l.when),
        el('h3', { class: 'item-title' }, l.title),
        l.body && el('p', {}, l.body),
        linkRow(l.links)))),

      lens: (items) => el('ul', { class: 'polaroids' }, items.map((p) => el('li', {},
        el('figure', { class: 'polaroid' },
          el('div', { class: 'polaroid-photo' },
            el('img', { src: p.thumb || p.src, alt: p.alt, width: p.thumbWidth || p.width, height: p.thumbHeight || p.height, loading: 'lazy', decoding: 'async' })),
          el('figcaption', {},
            el('span', { class: 'polaroid-where' }, `${p.n} · ${p.where}`),
            el('span', { class: 'polaroid-caption' }, p.caption))))))
    };

    const tablist = el('div', { class: 'tablist', role: 'tablist', 'aria-label': 'Beyond research' });
    const tabs = [];
    const panes = [];
    beyond.tabs.forEach(({ key, label }, i) => {
      const id = IDS[key];
      const tab = el('button', { class: 'tab', type: 'button', role: 'tab', id: `tab-${id}`, 'aria-controls': id, 'aria-selected': i === 0 ? 'true' : 'false', tabindex: i === 0 ? '0' : '-1' }, label);
      const pane = el('section', { class: 'tabpanel', role: 'tabpanel', id, 'aria-labelledby': `tab-${id}`, tabindex: '0' },
        panels[key](beyond[key] || []));
      pane.hidden = i !== 0;
      tabs.push(tab);
      panes.push(pane);
      tablist.append(tab);
    });
    host.replaceChildren(tablist, ...panes);

    let active = 0;
    const select = (i, focus) => {
      if (i === active) { if (focus) tabs[i].focus(); return; }
      tabs.forEach((t, j) => {
        t.setAttribute('aria-selected', String(j === i));
        t.tabIndex = j === i ? 0 : -1;
      });
      panes[active].hidden = true;
      const pane = panes[i];
      pane.hidden = false;
      pane.classList.remove('is-entering');
      if (!Site.reduced) {
        void pane.offsetWidth;
        pane.classList.add('is-entering');
      }
      active = i;
      if (focus) tabs[i].focus();
    };

    tabs.forEach((tab, i) => tab.addEventListener('click', () => select(i, false)));
    tablist.addEventListener('keydown', (e) => {
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      const n = tabs.length;
      const next = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
      if (next == null) return;
      e.preventDefault();
      select(next, true);
    });
    panes.forEach((p) => p.addEventListener('animationend', () => p.classList.remove('is-entering')));

    // Links to a panel (#lens from the hero footnote, shared URLs).
    const openFromHash = (hash, scroll) => {
      const i = panes.findIndex((p) => `#${p.id}` === hash);
      if (i < 0) return false;
      select(i, false);
      if (scroll) document.getElementById('beyond').scrollIntoView({ behavior: Site.reduced ? 'auto' : 'smooth', block: 'start' });
      return true;
    };
    document.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented) return;
      const hash = a.getAttribute('href');
      if (!panes.some((p) => `#${p.id}` === hash)) return;
      e.preventDefault();
      openFromHash(hash, true);
      history.replaceState(history.state, '', hash);
    });
    window.addEventListener('hashchange', () => openFromHash(location.hash, true));
    if (location.hash) openFromHash(location.hash, true);

    Site.tabs = { select, get active() { return active; } };
  }).catch((err) => console.error('[tabs] could not start', err));
})();
