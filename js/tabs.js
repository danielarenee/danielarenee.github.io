/* §2 Beyond research: tabs and their five panels (DESIGN.md §4.6).
   Rendered from data/beyond.json into [data-beyond]. role="tablist" with
   ←/→/Home/End, aria-selected and aria-controls; the panel fades up on change.
   Panel ids (side-quests, writing, honors, leadership, lens) work as links:
   #lens selects "Through my lens" and scrolls to it.
   Through my lens is a slow, endless strip of polaroids. It drifts on its own,
   and you can also move it: drag it (or swipe sideways), or use the ← → buttons
   and arrow keys. A fling keeps going and eases back into the drift. Hovering
   or focusing stops the drift; clicking a polaroid lifts that photo (click it
   again, click elsewhere or press Esc to let it go). Reduced motion: no drift,
   it only moves when you move it. */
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
  // Bioremediation side quest, drawn like the §1 figures (thin lines in the
  // project color, soft fills, one accent): a plate with streaked colonies, one
  // of them the strain that works, and culture tubes going from yellow
  // (p-nitrophenol) to clear (broken down). No labels.
  const BIO_DOTS = [[128, 182, 4], [146, 196, 3], [168, 186, 4.5], [124, 204, 3], [150, 214, 4], [176, 208, 3], [202, 198, 3.5], [138, 228, 3], [188, 228, 3.5]];
  const bioTube = (x, fill) => `
        <path d="M${x - 11} 146V218a11 11 0 0 0 22 0V146Z" fill="${fill}"/>
        <path d="M${x - 11} 72V218a11 11 0 0 0 22 0V72M${x - 14} 72H${x + 14}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
  const BIO_ART = `
    <svg class="art" viewBox="0 0 480 300" aria-hidden="true" focusable="false">
      <circle cx="165" cy="152" r="94" fill="currentColor" fill-opacity=".05" stroke="currentColor" stroke-width="2"/>
      <circle cx="165" cy="152" r="84" fill="currentColor" fill-opacity=".06" stroke="currentColor" stroke-width="1.2" stroke-opacity=".45"/>
      <path d="M104 116q16-10 32 0t32 0t32 0t20-4M98 138q16-10 32 0t32 0t32 0t30 0M106 160q16-10 32 0t32 0t32 0t20-2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity=".55"/>
      <g fill="currentColor">${BIO_DOTS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
      <circle cx="196" cy="174" r="11" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 3"/>
      <circle class="art-accent" cx="196" cy="174" r="5.5"/>
      <g>${bioTube(300, 'rgba(227, 181, 5, .55)')}${bioTube(336, 'rgba(227, 181, 5, .55)')}
        <path d="M359 182h26m-7-7 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        ${bioTube(408, 'rgba(77, 124, 15, .08)')}${bioTube(444, 'rgba(77, 124, 15, .08)')}
      </g>
    </svg>`;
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
    // *text* → italics (species names in the viewer's story).
    // **text** → bold keywords, *text* → italics (species names).
    const rich = (t) => String(t).split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).map((part) => (
      part.startsWith('**') ? el('strong', {}, part.slice(2, -2))
        : part.startsWith('*') && part.length > 2 ? el('em', {}, part.slice(1, -1))
          : part));
    const richParas = (body) => (Array.isArray(body) ? body : body ? [body] : []).map((t) => el('p', {}, rich(t)));

    /* Gallery viewer: a side quest with "gallery" opens its images (later also
       photos or a video) large in a modal <dialog>. Esc, the × or a click
       outside closes it, and focus goes back to what opened it. */
    let viewer = null;
    // A button that opens a gallery: its label + " →", or the given text.
    const galleryButton = (g, cls, text) => {
      const b = el('button', { class: cls, type: 'button', 'aria-haspopup': 'dialog' }, text || g.label, text ? null : el('span', { 'aria-hidden': 'true' }, ' →'));
      b.addEventListener('click', () => openGallery(g, b));
      return b;
    };
    let opener = null;

    /* Zoom: a photo or the poster opens on its own, filling the screen; a click
       toggles between the whole picture and its real size (scroll or drag to
       move around, centered on where you clicked). Esc closes only the zoom. */
    let zoomer = null;
    let zoomOpener = null;
    const openZoom = (it, from) => {
      if (!zoomer) {
        zoomer = el('dialog', { class: 'zoomer' });
        zoomer.addEventListener('click', (e) => { if (e.target === zoomer || e.target.classList.contains('zoomer-stage')) zoomer.close(); });
        zoomer.addEventListener('close', () => { if (zoomOpener && zoomOpener.isConnected) zoomOpener.focus(); });
        document.body.append(zoomer);
      }
      zoomOpener = from;
      const img = el('img', { src: it.src, alt: it.alt || '', width: it.width, height: it.height });
      const stage = el('div', { class: 'zoomer-stage' }, img);
      const hint = el('p', { class: 'zoomer-hint', 'aria-live': 'polite' }, Site.t('click to zoom in', 'haz clic para acercar', 'clique pour agrandir'));
      const close = el('button', { class: 'zoomer-close', type: 'button', 'aria-label': Site.t('Close', 'Cerrar', 'Fermer') }, el('span', { 'aria-hidden': 'true' }, '×'));
      close.addEventListener('click', () => zoomer.close());
      img.addEventListener('click', (e) => {
        const r = img.getBoundingClientRect();
        const fx = (e.clientX - r.left) / r.width;
        const fy = (e.clientY - r.top) / r.height;
        const big = zoomer.classList.toggle('is-actual');
        hint.textContent = big ? Site.t('click to zoom out', 'haz clic para alejar', 'clique pour réduire') : Site.t('click to zoom in', 'haz clic para acercar', 'clique pour agrandir');
        if (big) {
          stage.scrollLeft = img.offsetLeft + fx * img.offsetWidth - e.clientX;
          stage.scrollTop = img.offsetTop + fy * img.offsetHeight - e.clientY;
        }
      });
      zoomer.classList.remove('is-actual');
      zoomer.setAttribute('aria-label', it.caption || it.alt || Site.t('Zoomed image', 'Imagen ampliada', 'Image agrandie'));
      zoomer.replaceChildren(stage, close, hint);
      zoomer.showModal();
      close.focus();
    };
    // Wraps a picture (or a label) in a button that zooms into the item.
    const zoomable = (it, child, cls = 'viewer-zoom') => {
      const b = el('button', { class: cls, type: 'button', 'aria-haspopup': 'dialog', 'aria-label': `${Site.t('Zoom in', 'Ampliar', 'Agrandir')}: ${it.caption || it.alt || Site.t('image', 'imagen', 'image')}` }, child);
      b.addEventListener('click', () => openZoom(it, b));
      return b;
    };

    // A drawing that sits on a picture's bottom-right corner (the lab doodle on the video).
    const withSticker = (it, media) => (it.sticker
      ? el('div', { class: 'viewer-media' }, media,
        el('img', { class: 'viewer-sticker', src: it.sticker.src, alt: '', width: it.sticker.width, height: it.sticker.height, decoding: 'async' }))
      : media);
    const closeGallery = () => viewer && viewer.open && viewer.close();
    const openGallery = (g, from) => {
      if (!viewer) {
        viewer = el('dialog', { class: 'viewer' });
        viewer.addEventListener('click', (e) => { if (e.target === viewer) closeGallery(); });
        viewer.addEventListener('close', () => {
          if (Site.sound) Site.sound.play('close');
          viewer.querySelectorAll('video').forEach((v) => v.pause());
          document.documentElement.classList.remove('viewer-open');
          if (opener && opener.isConnected) opener.focus();
        });
        document.body.append(viewer);
      }
      opener = from;
      if (Site.sound) Site.sound.play('open');
      viewer.querySelectorAll('video').forEach((v) => v.pause());
      const close = el('button', { class: 'sheet-close viewer-close', type: 'button', 'aria-label': Site.t('Close', 'Cerrar', 'Fermer') }, el('span', { 'aria-hidden': 'true' }, '×'));
      close.addEventListener('click', closeGallery);
      viewer.setAttribute('aria-label', g.title || g.label);
      viewer.classList.toggle('viewer--story', g.grid === 6);
      viewer.replaceChildren(
        el('div', { class: 'viewer-bar' }, el('p', { class: 'viewer-title' }, g.title || g.label), close),
        // (replaceChildren is native: it would print a null, so no story → nothing at all)
        ...(g.story ? [el('div', { class: 'viewer-story' }, g.story.map((s) => el('section', {},
          el('h3', { class: 'viewer-h' }, s.heading), paras(s.text))))] : []),
        el('div', { class: g.grid === 6 ? 'viewer-items viewer-items--6' : g.columns === 3 ? 'viewer-items viewer-items--3' : 'viewer-items' }, g.items.map((it, i) => it.type === 'text'
          // A piece of the story between the photos (grid: 6 → spans of a 6-column row).
          ? el('div', { class: `viewer-text span-${it.span || 6}` }, it.sections.map((s) => el('section', {},
            el('h3', { class: 'viewer-h' }, s.heading), richParas(s.text),
            // A row of small round pictures under a section (the four strains).
            s.strip && el('div', { class: 'viewer-strip' }, s.strip.map((f) => el('figure', {},
              el('img', { src: f.src, alt: f.alt || '', width: 320, height: 320, loading: 'lazy', decoding: 'async' }),
              el('figcaption', {}, rich(f.caption))))))))
          : el('figure', { class: `${it.wide ? 'viewer-item viewer-item--wide' : it.span === 2 && g.grid !== 6 ? 'viewer-item viewer-item--span2' : 'viewer-item'}${g.grid === 6 ? ` span-${it.span || 2}` : ''}${it.sticker ? ' viewer-item--sticker' : ''}` },
          it.type === 'video'
            // Silent clip on a loop, no controls (like a moving photo); with reduced
            // motion it stays on its first frame.
            ? withSticker(it, el('video', { src: it.src, poster: it.poster, width: it.width, height: it.height, 'aria-label': it.alt, muted: true, loop: true, playsinline: true, preload: 'auto', autoplay: !Site.reduced, disablepictureinpicture: true, disableremoteplayback: true }))
            : zoomable(it, el('img', { src: it.src, alt: it.alt || '', width: it.width, height: it.height, decoding: 'async', loading: i ? 'lazy' : null })),
          (it.caption || it.full) && el('figcaption', {}, it.caption,
            it.full && zoomable(it, el('span', { class: 'viewer-full' }, Site.t('zoom in', 'ampliar', 'agrandir'), el('span', { 'aria-hidden': 'true' }, ' +')), 'viewer-full-btn'))))));
      viewer.querySelectorAll('video').forEach((v) => { v.muted = true; });
      document.documentElement.classList.add('viewer-open');
      viewer.showModal();
      close.focus();
    };

    const panels = {
      sideQuests: (items) => el('div', { class: 'quests' },
        intros.sideQuests && el('p', { class: 'panel-intro' }, intros.sideQuests),
        items.map((q) => {
          const g = q.gallery && q.gallery.items && q.gallery.items.length ? q.gallery : null;
          const art = g
            ? el('button', { class: 'quest-art quest-art--open', type: 'button', 'aria-haspopup': 'dialog', 'aria-label': `${Site.t('See the', 'Ver', 'Voir')} ${g.label}` })
            : el('div', { class: 'quest-art', 'aria-hidden': 'true' });
          if (q.viz === 'colorscore') art.innerHTML = COLORSCORE_ART;
          if (q.viz === 'bioremediation') art.innerHTML = BIO_ART;
          if (g) {
            art.append(el('span', { class: 'quest-art-hint', 'aria-hidden': 'true' }, `${Site.t(`see the ${g.label}`, `ver ${g.label}`, g.label)} →`));
            art.addEventListener('click', () => openGallery(g, art));
          }
          const links = linkRow(q.links) || (g && el('p', { class: 'item-links' }));
          let btn = null;
          if (g) {
            btn = el('button', { class: 'link-btn', type: 'button', 'aria-haspopup': 'dialog' }, g.label, el('span', { 'aria-hidden': 'true' }, ' →'));
            btn.addEventListener('click', () => openGallery(g, btn));
            links.prepend(btn);
          }
          const card = el('article', { class: g ? 'quest quest--open' : 'quest', id: q.id, 'data-project': q.id },
            art,
            el('div', { class: 'quest-text' },
              q.tag && el('p', { class: 'quest-label' }, q.tag),
              el('h3', { class: 'quest-title' }, q.title),
              !isTodo(q.short) && el('p', { class: 'quest-short' }, q.short),
              el('div', { class: 'quest-body' }, paras(q.body)),
              links));
          // Like the §1 cards, a click anywhere on the card opens it. Its links and
          // buttons still do their own thing, and selecting text doesn't open it.
          // (Keyboard: the picture and the button are the way in.)
          if (g) {
            card.addEventListener('click', (e) => {
              if (e.target.closest('a, button')) return;
              if (String(window.getSelection ? window.getSelection() : '')) return;
              openGallery(g, btn);
            });
          }
          return card;
        })),

      writing: (items) => el('ul', { class: 'writing-list' }, items.map((w) => (typeof w.gallery === 'string'
        ? { ...w, gallery: ((beyond.sideQuests || []).find((q) => q.id === w.gallery) || {}).gallery }
        : w)).map((w) => el('li', {},
        el('div', { class: 'writing-side' },
          el('span', { class: 'format' }, w.chip),
          el('span', { class: 'item-when' }, w.date)),
        el('div', { class: 'writing-main' },
          el('h3', { class: 'item-title', lang: w.lang }, w.gallery ? galleryButton(w.gallery, 'title-btn', w.title) : w.href ? link({ label: w.title, href: w.href }) : w.title),
          w.gist && el('p', {}, w.gist),
          w.meta && el('p', { class: 'item-where' }, w.meta),
          w.gallery && el('p', { class: 'item-links' }, galleryButton(w.gallery, 'link-btn')))))),

      honors: (items) => el('ol', { class: 'honors-list' }, items.map((h) => el('li', {},
        el('p', { class: 'honor-year' }, isTodo(h.year) ? '' : h.year),
        el('div', {},
          el('h3', { class: 'item-title' }, h.title),
          h.body && el('p', {}, h.body),
          linkRow(h.links))))),

      leadership: (items) => {
        const groups = [...new Set(items.map((l) => l.group || 'Leadership'))];
        const names = { Leadership: Site.t('Leadership', 'Liderazgo', 'Leadership'), Community: Site.t('Community involvement', 'Comunidad', 'Engagement') };
        return el('div', { class: 'lead-groups' }, groups.map((g) => el('section', { class: 'lead-group' },
          el('h3', { class: 'lead-group-title' }, names[g] || g),
          el('ol', { class: 'lead-timeline' }, items.filter((l) => (l.group || 'Leadership') === g).map((l) => el('li', {},
            el('p', { class: 'lead-when' }, l.when),
            el('h4', { class: 'item-title' }, l.title, l.org && el('span', { class: 'lead-org' }, ` · ${l.org}`)),
            l.body && el('p', {}, l.body),
            linkRow(l.links),
            l.gallery && el('p', { class: 'item-links' }, galleryButton(l.gallery, 'link-btn'))))))));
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
        return el('div', { class: 'lens' },
          el('div', { class: 'lens-viewport' },
            el('ul', { class: 'lens-track' },
              items.map((p) => card(p, false)), items.map((p) => card(p, true)))),
          el('div', { class: 'lens-controls' },
            el('button', { class: 'lens-step', type: 'button', 'data-step': '-1', 'aria-label': Site.t('Previous photos', 'Fotos anteriores', 'Photos précédentes') }, '←'),
            el('button', { class: 'lens-step', type: 'button', 'data-step': '1', 'aria-label': Site.t('Next photos', 'Siguientes fotos', 'Photos suivantes') }, '→')));
      }
    };

    const tablist = el('div', { class: 'tablist', role: 'tablist', 'aria-label': Site.t('Beyond research', 'Más allá de la investigación', 'Au-delà de la recherche') });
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
    // What each tab is, in one mono line beside the bar (under it on phones).
    const hints = beyond.tabs.map((t) => t.hint || '');
    const note = el('p', { class: 'tab-note', 'aria-live': 'polite' }, hints[0]);
    // The pill that travels: a copy of the bar in the selected colors, clipped to
    // the selected tab (see .tablist-lit in site.css). Only for the eyes.
    const lit = el('div', { class: 'tablist-lit', 'aria-hidden': 'true' },
      beyond.tabs.map(({ label }) => el('span', { class: 'tab' }, label)));
    tablist.append(lit);
    tablist.classList.add('has-lit');
    host.replaceChildren(el('div', { class: 'tabbar' }, el('div', { class: 'tablist-wrap' }, tablist), note), ...panes);
    const showNote = (i) => {
      note.textContent = hints[i];
      note.classList.remove('is-entering');
      if (!Site.reduced) { void note.offsetWidth; note.classList.add('is-entering'); }
    };
    note.addEventListener('animationend', () => note.classList.remove('is-entering'));

    let active = 0;
    // Clip the copy to the selected tab (positions are inside the bar, like the copy).
    const moveLit = (instant) => {
      const t = tabs[active];
      const right = tablist.clientWidth - t.offsetLeft - t.offsetWidth;
      const bottom = tablist.clientHeight - t.offsetTop - t.offsetHeight;
      if (instant) lit.style.transition = 'none';
      lit.style.clipPath = `inset(${t.offsetTop}px ${right}px ${bottom}px ${t.offsetLeft}px round 999px)`;
      if (instant) { void lit.offsetWidth; lit.style.transition = ''; }
    };
    moveLit(true);
    // The tabs change size when the fonts arrive or the screen changes: follow without sliding.
    if ('ResizeObserver' in window) new ResizeObserver(() => moveLit(true)).observe(tablist);
    else window.addEventListener('resize', () => moveLit(true));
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
      moveLit(false);
      showNote(i);
      // On narrow screens the track scrolls sideways: bring the tab into view without moving the page.
      const wrap = tablist.parentElement;
      if (wrap && wrap.scrollWidth > wrap.clientWidth) {
        const t = tabs[i];
        wrap.scrollTo({ left: Math.max(0, tablist.offsetLeft + t.offsetLeft - (wrap.clientWidth - t.offsetWidth) / 2), behavior: Site.reduced ? 'auto' : 'smooth' });
      }
      if (focus) tabs[i].focus();
    };

    // a soft tic when a click or a key really changes the tab
    const tic = (i) => { if (i !== active && Site.sound) Site.sound.play('tic'); };
    tabs.forEach((tab, i) => tab.addEventListener('click', () => { tic(i); select(i, false); }));
    tablist.addEventListener('keydown', (e) => {
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      const n = tabs.length;
      const next = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
      if (next == null) return;
      e.preventDefault();
      tic(next);
      select(next, true);
    });
    panes.forEach((p) => p.addEventListener('animationend', (e) => { if (e.target === p) p.classList.remove('is-entering'); }));

    /* --- Through my lens: a strip that drifts, and moves when you move it ----- */
    const viewport = host.querySelector('.lens-viewport');
    if (viewport) {
      const track = viewport.querySelector('.lens-track');
      const DRIFT = 25; // px per second, the old pace
      let x = 0;        // how far the strip has moved left, wrapped into [0, half)
      let half = 0;     // width of one set of photos (the track holds two)
      let vel = 0;      // px per second; eases toward DRIFT (or 0 when stopped)
      let nudge = 0;    // px still to travel from a ← → press
      let still = false; // hovered or focused
      let lifted = null;
      let drag = null;
      let dragged = false;
      let raf = 0;
      let last = 0;
      let visible = false;

      const measure = () => { half = track.scrollWidth / 2; };
      const render = () => {
        if (half > 0) x = ((x % half) + half) % half;
        track.style.transform = `translate3d(${-x}px, 0, 0)`;
      };
      const frame = (t) => {
        const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
        last = t;
        if (!drag) {
          const target = Site.reduced || still || lifted ? 0 : DRIFT;
          vel += (target - vel) * Math.min(1, dt * 2.5);
          x += vel * dt;
          if (nudge) {
            const take = Site.reduced ? nudge : nudge * Math.min(1, dt * 7);
            x += take;
            nudge = Math.abs(nudge - take) < 0.5 ? 0 : nudge - take;
          }
        }
        render();
        const moving = drag || nudge || Math.abs(vel) > 0.5 || !(Site.reduced || still || lifted);
        raf = visible && moving ? requestAnimationFrame(frame) : 0;
        if (!raf) last = 0;
      };
      const wake = () => { if (visible && !raf) raf = requestAnimationFrame(frame); };
      measure();
      render();
      if ('ResizeObserver' in window) new ResizeObserver(() => { measure(); render(); }).observe(track);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          if (visible) { measure(); wake(); }
        }).observe(viewport);
      } else { visible = true; wake(); }
      window.addEventListener('site:motion', wake);

      const drop = () => {
        if (!lifted) return;
        lifted.classList.remove('is-lifted');
        lifted.setAttribute('aria-pressed', 'false');
        lifted = null;
        viewport.classList.remove('is-paused');
        wake();
      };
      const step = (dir) => {
        const item = track.firstElementChild;
        nudge += dir * (item ? item.offsetWidth : 240);
        wake();
      };

      // Drag or swipe sideways; up and down still scrolls the page (touch-action: pan-y).
      viewport.addEventListener('pointerdown', (e) => {
        if (e.button > 0) return;
        dragged = false;
        drag = { id: e.pointerId, x0: e.clientX, start: x, moving: false, lx: e.clientX, lt: e.timeStamp, v: 0 };
      });
      viewport.addEventListener('pointermove', (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const dx = e.clientX - drag.x0;
        if (!drag.moving) {
          if (Math.abs(dx) < 5) return;
          drag.moving = true;
          viewport.setPointerCapture(e.pointerId);
          viewport.classList.add('is-dragging');
          drop();
          nudge = 0;
          wake();
        }
        const dt = Math.max(1, e.timeStamp - drag.lt);
        drag.v = (-(e.clientX - drag.lx) / dt) * 1000;
        drag.lx = e.clientX;
        drag.lt = e.timeStamp;
        x = drag.start - dx;
      });
      const end = (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        if (drag.moving) {
          dragged = true;
          vel = Math.max(-2400, Math.min(2400, drag.v));
          viewport.classList.remove('is-dragging');
        }
        drag = null;
        wake();
      };
      viewport.addEventListener('pointerup', end);
      viewport.addEventListener('pointercancel', end);

      viewport.addEventListener('click', (e) => {
        if (dragged) { dragged = false; e.preventDefault(); return; }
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

      // Hover or focus stops the drift; a focused photo is brought into view.
      viewport.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { still = true; wake(); } });
      viewport.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !viewport.contains(document.activeElement)) { still = false; wake(); } });
      viewport.addEventListener('focusin', (e) => {
        still = true;
        viewport.scrollLeft = 0;
        const item = e.target.closest('.lens-item');
        if (item) {
          const left = item.offsetLeft - x;
          if (left < 0 || left + item.offsetWidth > viewport.clientWidth) {
            nudge = 0;
            x = item.offsetLeft - (viewport.clientWidth - item.offsetWidth) / 2;
            render();
          }
        }
        wake();
      });
      viewport.addEventListener('focusout', () => { if (!viewport.matches(':hover')) { still = false; wake(); } });
      viewport.addEventListener('keydown', (e) => {
        const dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (!dir) return;
        e.preventDefault();
        step(dir);
      });
      host.querySelectorAll('.lens-step').forEach((b) => b.addEventListener('click', () => step(Number(b.dataset.step))));
    }

    // Links to a panel (#lens, shared URLs) or to something inside one
    // (#bioremediation from the hero footnote): open its tab, then scroll to it.
    const target = (hash) => {
      if (!/^#[\w-]+$/.test(hash || '')) return null;
      const i = panes.findIndex((p) => `#${p.id}` === hash || p.querySelector(hash));
      return i < 0 ? null : { i, item: `#${panes[i].id}` === hash ? null : panes[i].querySelector(hash) };
    };
    const openFromHash = (hash, scroll) => {
      const t = target(hash);
      if (!t) return false;
      select(t.i, false);
      if (!scroll) return true;
      const behavior = Site.reduced ? 'auto' : 'smooth';
      if (!t.item) { document.getElementById('beyond').scrollIntoView({ behavior, block: 'start' }); return true; }
      t.item.scrollIntoView({ behavior, block: 'center' });
      // A soft ring for a moment, so it's clear which card the link meant.
      t.item.classList.remove('is-target');
      void t.item.offsetWidth;
      t.item.classList.add('is-target');
      return true;
    };
    host.addEventListener('animationend', (e) => { if (e.animationName === 'target-ring') e.target.classList.remove('is-target'); });
    document.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented) return;
      const hash = a.getAttribute('href');
      if (!target(hash)) return;
      e.preventDefault();
      openFromHash(hash, true);
      history.replaceState(history.state, '', hash);
    });
    window.addEventListener('hashchange', () => openFromHash(location.hash, true));
    if (location.hash) openFromHash(location.hash, true);

    Site.tabs = { select, get active() { return active; } };
  }).catch((err) => console.error('[tabs] could not start', err));
})();
