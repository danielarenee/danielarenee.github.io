/* §2 Beyond research: tabs and their five panels (DESIGN.md §4.6).
   Rendered from data/beyond.json into [data-beyond]. role="tablist" with
   ←/→/Home/End, aria-selected and aria-controls; the panel fades up on change.
   Panel ids (side-quests, writing, honors, leadership, lens) work as links:
   #lens selects "Through my lens" and scrolls to it.
   Through my lens is a slow, endless strip of polaroids: hovering or focusing
   pauses it; clicking a polaroid stops the strip and lifts that photo (click
   it again, click elsewhere or press Esc to let it go). Reduced motion: a
   still strip you can scroll sideways. */
(() => {
  const Site = (window.Site = window.Site || {});
  const host = document.querySelector('[data-beyond]');
  if (!host) return;

  const IDS = { sideQuests: 'side-quests', writing: 'writing', honors: 'honors', leadership: 'leadership', lens: 'lens' };

  // Colorscore, drawn like the app on an iPad: one team as blue circles, the
  // other as yellow triangles, a frosted scoreboard and the "Shapes" switch.
  const tri = (x, y) => `M${x} ${y - 11}L${x + 10} ${y + 7}H${x - 10}Z`;
  const BLUE = [[132, 112], [150, 194], [196, 142], [212, 210], [176, 88]];
  const YELLOW = [[270, 122], [302, 180], [328, 102], [352, 206], [284, 226]];
  const COLORSCORE_ART = `
    <svg class="art art--device" viewBox="0 0 480 300" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="cs-screen"><rect x="60" y="34" width="360" height="222" rx="16"/></clipPath>
        <filter id="cs-lift" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="8" stdDeviation="9" flood-color="#111318" flood-opacity=".18"/></filter>
      </defs>
      <rect x="50" y="24" width="380" height="242" rx="26" fill="#1C1C1E"/>
      <g clip-path="url(#cs-screen)">
        <rect x="60" y="34" width="360" height="222" fill="#2E9E5B"/>
        <g fill="#35A863"><rect x="60" y="34" width="45" height="222"/><rect x="150" y="34" width="45" height="222"/><rect x="240" y="34" width="45" height="222"/><rect x="330" y="34" width="45" height="222"/></g>
        <g fill="none" stroke="#fff" stroke-width="2" opacity=".88">
          <rect x="76" y="50" width="328" height="190" rx="2"/>
          <path d="M240 50V240"/>
          <circle cx="240" cy="145" r="30"/>
          <path d="M76 101H114V189H76M404 101H366V189H404"/>
        </g>
        <circle cx="240" cy="145" r="2.6" fill="#fff"/>
        <g fill="#2448C9" stroke="#fff" stroke-width="2.4">${BLUE.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join('')}</g>
        <g fill="#F7C531" stroke="#fff" stroke-width="2.4" stroke-linejoin="round">${YELLOW.map(([x, y]) => `<path d="${tri(x, y)}"/>`).join('')}</g>
        <circle cx="248" cy="164" r="4.2" fill="#fff" stroke="#1C1C1E" stroke-width="1.2"/>
        <rect x="158" y="44" width="164" height="26" rx="13" fill="#fff" opacity=".94"/>
        <circle cx="173" cy="57" r="5" fill="#2448C9"/>
        <path d="${tri(307, 58)}" transform="translate(307 58) scale(.55) translate(-307 -58)" fill="#F7C531" stroke="#1C1C1E" stroke-width="1.6" stroke-linejoin="round"/>
        <g font-family="var(--sans)" font-size="11" font-weight="600" fill="#1C1C1E">
          <text x="182" y="61">Team 1</text>
          <text x="240" y="61" text-anchor="middle" font-variant-numeric="tabular-nums">0 – 0</text>
          <text x="298" y="61" text-anchor="end">Team 2</text>
        </g>
      </g>
      <g class="cs-card" filter="url(#cs-lift)">
        <rect x="318" y="226" width="126" height="46" rx="14" fill="#fff"/>
        <text x="334" y="253" font-family="var(--sans)" font-size="13" font-weight="600" fill="#1C1C1E">Shapes</text>
        <rect x="392" y="238" width="38" height="22" rx="11" fill="#34C759"/>
        <circle cx="419" cy="249" r="9" fill="#fff"/>
      </g>
    </svg>`;

  Site.data.then(({ beyond }) => {
    const { el, link, isTodo } = Site.dom;
    const intros = beyond.intros || {};
    const linkRow = (links, cls = 'item-links') => (links && links.length
      ? el('p', { class: cls }, links.filter((l) => l.href).map((l) => link(l)))
      : null);
    const paras = (body) => (Array.isArray(body) ? body : body ? [body] : []).map((t) => el('p', {}, t));

    const panels = {
      sideQuests: (items) => el('div', { class: 'quests' },
        intros.sideQuests && el('p', { class: 'panel-intro' }, intros.sideQuests),
        items.map((q) => {
          const art = el('div', { class: 'quest-art', 'aria-hidden': 'true' });
          if (q.viz === 'colorscore') art.innerHTML = COLORSCORE_ART;
          return el('article', { class: 'quest', 'data-project': q.id },
            art,
            el('div', { class: 'quest-text' },
              q.tag && el('p', { class: 'quest-label' }, q.tag),
              el('h3', { class: 'quest-title' }, q.title),
              !isTodo(q.short) && el('p', { class: 'quest-short' }, q.short),
              el('div', { class: 'quest-body' }, paras(q.body)),
              linkRow(q.links)));
        })),

      writing: (items) => el('ul', { class: 'writing-list' }, items.map((w) => el('li', {},
        el('div', { class: 'writing-side' },
          el('span', { class: 'format' }, w.chip),
          el('span', { class: 'item-when' }, w.date)),
        el('div', { class: 'writing-main' },
          el('h3', { class: 'item-title', lang: w.lang }, w.href ? link({ label: w.title, href: w.href }) : w.title),
          w.gist && el('p', {}, w.gist),
          w.meta && el('p', { class: 'item-where' }, w.meta))))),

      honors: (items) => el('ol', { class: 'honors-list' }, items.map((h) => el('li', {},
        el('p', { class: 'honor-year' }, isTodo(h.year) ? '' : h.year),
        el('div', {},
          el('h3', { class: 'item-title' }, h.title),
          h.body && el('p', {}, h.body),
          linkRow(h.links))))),

      leadership: (items) => {
        const groups = [...new Set(items.map((l) => l.group || 'Leadership'))];
        const names = { Leadership: 'Leadership', Community: 'Community involvement' };
        return el('div', { class: 'lead-groups' }, groups.map((g) => el('section', { class: 'lead-group' },
          el('h3', { class: 'lead-group-title' }, names[g] || g),
          el('ol', { class: 'lead-timeline' }, items.filter((l) => (l.group || 'Leadership') === g).map((l) => el('li', {},
            el('p', { class: 'lead-when' }, l.when),
            el('h4', { class: 'item-title' }, l.title, l.org && el('span', { class: 'lead-org' }, ` · ${l.org}`)),
            l.body && el('p', {}, l.body),
            linkRow(l.links)))))));
      },

      lens: (items) => {
        const card = (p, clone) => el('li', { class: 'lens-item', 'aria-hidden': clone ? 'true' : null },
          el('button', { class: 'polaroid', type: 'button', 'aria-pressed': clone ? null : 'false', tabindex: clone ? '-1' : null },
            el('span', { class: 'polaroid-photo' },
              el('img', {
                src: p.thumb || p.src, alt: clone ? '' : p.alt,
                width: p.thumbWidth || p.width, height: p.thumbHeight || p.height,
                loading: 'lazy', decoding: 'async', style: p.focus ? { 'object-position': p.focus } : null
              })),
            el('span', { class: 'polaroid-caption' }, p.caption)));
        return el('div', { class: 'lens-viewport' },
          el('ul', { class: 'lens-track', style: { '--lens-n': String(items.length) } },
            items.map((p) => card(p, false)), items.map((p) => card(p, true))));
      }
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
    host.replaceChildren(el('div', { class: 'tablist-wrap' }, tablist), ...panes);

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
      // On narrow screens the track scrolls sideways: bring the tab into view without moving the page.
      const wrap = tablist.parentElement;
      if (wrap && wrap.scrollWidth > wrap.clientWidth) {
        const t = tabs[i];
        wrap.scrollTo({ left: Math.max(0, t.offsetLeft - (wrap.clientWidth - t.offsetWidth) / 2), behavior: Site.reduced ? 'auto' : 'smooth' });
      }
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
    panes.forEach((p) => p.addEventListener('animationend', (e) => { if (e.target === p) p.classList.remove('is-entering'); }));

    /* --- Through my lens: click to stop the strip and lift a polaroid --------- */
    const viewport = host.querySelector('.lens-viewport');
    if (viewport) {
      let lifted = null;
      const drop = () => {
        if (!lifted) return;
        lifted.classList.remove('is-lifted');
        lifted.setAttribute('aria-pressed', 'false');
        lifted = null;
        viewport.classList.remove('is-paused');
      };
      viewport.addEventListener('click', (e) => {
        const btn = e.target.closest('.polaroid');
        if (!btn) return;
        const real = btn.closest('.lens-item[aria-hidden]') ? null : btn;
        if (lifted === btn) { drop(); return; }
        drop();
        lifted = btn;
        btn.classList.add('is-lifted');
        if (real) btn.setAttribute('aria-pressed', 'true');
        viewport.classList.add('is-paused');
      });
      document.addEventListener('click', (e) => { if (lifted && !viewport.contains(e.target)) drop(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && lifted) drop(); });
    }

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
