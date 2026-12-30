/* danielarenee.github.io · site bootstrap (Phase 1, Base).
   - Loads data/*.json once and shares it as Site.data (a Promise).
   - Tracks prefers-reduced-motion live (§5) as Site.reduced.
   - Copy email (§6.1).
   - Renders §2 Beyond from data/beyond.json as plain groups (Phase 4 turns
     them into tabs) and fills small data-driven fields.
   The essential content (name, abstract, KPIs, project titles, postcard)
   is in index.html itself, for SEO and no-JS. */
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const Site = (window.Site = window.Site || {});

  /* --- Reduced motion, kept in sync with the OS setting --------------------- */
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const setMotion = (reduced) => {
    Site.reduced = reduced;
    root.classList.toggle('reduce-motion', reduced);
  };
  setMotion(motion.matches);
  const onMotionChange = (e) => {
    setMotion(e.matches);
    document.dispatchEvent(new CustomEvent('site:motion', { detail: { reduced: e.matches } }));
  };
  if (motion.addEventListener) motion.addEventListener('change', onMotionChange);
  else if (motion.addListener) motion.addListener(onMotionChange);

  /* --- Content --------------------------------------------------------------- */
  const FILES = ['profile', 'research', 'beyond', 'places'];
  Site.data = Promise.all(FILES.map((name) =>
    fetch(`data/${name}.json`).then((res) => {
      if (!res.ok) throw new Error(`data/${name}.json → HTTP ${res.status}`);
      return res.json();
    })
  )).then(([profile, research, beyond, places]) => ({ profile, research, beyond, places }));

  const isTodo = (v) => v == null || v === '' || v === 'TODO';

  const el = (tag, attrs = {}, ...children) => {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (v == null || v === false) return;
      if (k === 'class') node.className = v;
      else node.setAttribute(k, v === true ? '' : v);
    });
    children.flat().forEach((c) => {
      if (c == null || c === false) return;
      node.append(c instanceof Node ? c : document.createTextNode(String(c)));
    });
    return node;
  };
  const isExternal = (href) => /^https?:\/\//.test(href);
  const link = ({ label, href }) => el('a', isExternal(href)
    ? { href, target: '_blank', rel: 'noreferrer' }
    : { href }, label, isExternal(href) ? el('span', { 'aria-hidden': 'true' }, ' ↗') : null);
  const links = (list) => (list && list.length
    ? el('p', { class: 'bitem-links' }, list.filter((l) => l.href).map(link))
    : null);

  /* --- Copy email (§6.1) ------------------------------------------------------ */
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    const label = btn.textContent;
    let timer = 0;
    btn.setAttribute('aria-live', 'polite');
    btn.addEventListener('click', async () => {
      const source = document.querySelector(btn.dataset.copyEmail);
      if (!source) return;
      try {
        await navigator.clipboard.writeText(source.textContent.trim());
        btn.textContent = 'copied!';
        clearTimeout(timer);
        timer = setTimeout(() => { btn.textContent = label; }, 1800);
      } catch (e) {
        // Silent fallback: select the address so it can be copied by hand.
        const range = document.createRange();
        range.selectNodeContents(source);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
    });
  });

  /* --- Small data-driven fields --------------------------------------------- */
  const get = (obj, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
  const fillFields = (profile) => {
    document.querySelectorAll('[data-field]').forEach((node) => {
      const value = get(profile, node.dataset.field);
      if (isTodo(value)) return; // drafts stay hidden until Daniela writes them
      node.textContent = value;
      node.hidden = false;
    });
  };

  // Dev check: every research row in the HTML should have an entry in research.json.
  const checkRows = (research) => {
    const ids = new Set(research.map((r) => r.id));
    document.querySelectorAll('.row[data-project]').forEach((row) => {
      if (!ids.has(row.dataset.project)) console.warn(`[site] ${row.dataset.project} is in index.html but not in data/research.json`);
    });
  };

  /* --- §2 Beyond (plain groups for now) ------------------------------------- */
  const GROUP_IDS = { sideQuests: 'side-quests', writing: 'writing', honors: 'honors', leadership: 'leadership', lens: 'lens' };

  const renderers = {
    sideQuests: (item) => el('li', { class: 'bitem', 'data-project': item.id },
      el('p', { class: 'bitem-label' }, item.label),
      el('h4', { class: 'bitem-title' }, item.title),
      !isTodo(item.short) && el('p', {}, item.short),
      item.meta && el('p', { class: 'bitem-meta' }, item.meta),
      links(item.links)),

    writing: (item) => el('li', { class: 'bitem' },
      el('div', { class: 'bitem-top' },
        el('span', { class: 'chip' }, item.chip),
        el('span', { class: 'bitem-when' }, item.date)),
      el('h4', { class: 'bitem-title', lang: item.lang },
        item.href ? link({ label: item.title, href: item.href }) : item.title),
      item.gist && el('p', {}, item.gist),
      item.meta && el('p', { class: 'bitem-meta' }, item.meta)),

    honors: (item) => el('li', { class: 'bitem' },
      el('div', { class: 'bitem-top' },
        !isTodo(item.year) && el('span', { class: 'bitem-when bitem-when--year' }, item.year),
        el('h4', { class: 'bitem-title' }, item.title)),
      item.body && el('p', {}, item.body),
      item.meta && el('p', { class: 'bitem-meta' }, item.meta),
      links(item.links)),

    leadership: (item) => el('li', { class: 'bitem' },
      el('div', { class: 'bitem-top' },
        el('span', { class: 'bitem-when' }, item.when),
        el('h4', { class: 'bitem-title' }, item.title)),
      item.body && el('p', {}, item.body),
      links(item.links)),

    lens: (item) => el('li', {},
      el('figure', {},
        el('img', { src: item.src, alt: item.alt, width: item.width, height: item.height, loading: 'lazy', decoding: 'async' }),
        el('figcaption', {},
          el('span', { class: 'lens-where' }, `${item.n} · ${item.where}`),
          el('span', {}, item.caption))))
  };

  const renderBeyond = (beyond) => {
    const host = document.querySelector('[data-beyond]');
    if (!host) return;
    host.replaceChildren(...beyond.tabs.map(({ key, label }) => {
      const items = beyond[key] || [];
      const note = beyond.notes && beyond.notes[key];
      return el('section', { class: 'bgroup', id: GROUP_IDS[key], 'aria-labelledby': `${GROUP_IDS[key]}-title` },
        el('h3', { id: `${GROUP_IDS[key]}-title` }, label),
        note && el('p', { class: 'section-note' }, note),
        el('ul', { class: key === 'lens' ? 'lens-grid' : 'blist' }, items.map(renderers[key])));
    }));
  };

  Site.data
    .then((data) => {
      fillFields(data.profile);
      checkRows(data.research);
      renderBeyond(data.beyond);
      document.dispatchEvent(new CustomEvent('site:data', { detail: data }));
    })
    .catch((err) => console.error('[site] could not load content', err));
})();
