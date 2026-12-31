/* danielarenee.github.io · site bootstrap.
   - Loads data/*.json once and shares it as Site.data (a Promise).
   - Tracks prefers-reduced-motion live (§5) as Site.reduced, and fires
     "site:motion" when it changes.
   - Header line: marks the section you're reading (aria-current) and fills
     the line up to its dot.
   - Email buttons also copy the address (mailto does nothing without a mail app).
   - Copy email (§6.1).
   - Scroll reveal fallback (§5): CSS scroll-driven animations where supported,
     IntersectionObserver otherwise. Nothing is hidden without JS.
   - Small DOM helpers (Site.dom) used by tabs.js.
   The essential content (name, abstract, project titles, postcard)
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
    if (e.matches) document.querySelectorAll('.reveal').forEach((n) => n.classList.add('is-in'));
    document.dispatchEvent(new CustomEvent('site:motion', { detail: { reduced: e.matches } }));
  };
  if (motion.addEventListener) motion.addEventListener('change', onMotionChange);
  else if (motion.addListener) motion.addListener(onMotionChange);

  /* --- Content --------------------------------------------------------------- */
  const FILES = ['profile', 'research', 'beyond', 'places'];
  // no-cache: the browser asks the server whether the file changed (a cheap
  // 304 when it didn't), so text edits show right away instead of after the
  // 10-minute cache GitHub Pages sets.
  Site.data = Promise.all(FILES.map((name) =>
    fetch(`data/${name}.json`, { cache: 'no-cache' }).then((res) => {
      if (!res.ok) throw new Error(`data/${name}.json → HTTP ${res.status}`);
      return res.json();
    })
  )).then(([profile, research, beyond, places]) => ({ profile, research, beyond, places }));

  /* --- DOM helpers ------------------------------------------------------------ */
  const isTodo = (v) => v == null || v === '' || v === 'TODO';
  const el = (tag, attrs = {}, ...children) => {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (v == null || v === false) return;
      if (k === 'class') node.className = v;
      else if (k === 'style') Object.entries(v).forEach(([p, val]) => node.style.setProperty(p, val));
      else node.setAttribute(k, v === true ? '' : v);
    });
    children.flat().forEach((c) => {
      if (c == null || c === false) return;
      node.append(c instanceof Node ? c : document.createTextNode(String(c)));
    });
    return node;
  };
  const isExternal = (href) => /^https?:\/\//.test(href);
  const link = ({ label, href }, cls) => el('a', isExternal(href)
    ? { href, target: '_blank', rel: 'noreferrer', class: cls }
    : { href, class: cls }, label, isExternal(href) ? el('span', { 'aria-hidden': 'true' }, ' ↗') : null);
  Site.dom = { el, link, isTodo, isExternal };

  /* --- Header face tilts left, then right, on each mouse visit -------------- */
  const face = document.querySelector('.face');
  if (face) {
    let right = false;
    face.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      face.classList.toggle('tilt-right', right);
      right = !right;
    });
  }

  /* --- The doodles (header, postcard) say the next line of their list -------
     data-says names the list in profile.json; data-says-out is where it shows. */
  const speakers = [];
  document.querySelectorAll('[data-says]').forEach((talker) => {
    const out = talker.querySelector('[data-says-out]');
    if (!out) return;
    let lines = [];
    let next = 0;
    let timer = 0;
    let pointer = '';
    Site.data.then((d) => {
      const list = d.profile[talker.dataset.says];
      lines = Array.isArray(list) ? list : [];
    }).catch(() => {});
    let wake = 0;
    const hide = () => { clearTimeout(timer); clearTimeout(wake); talker.classList.remove('is-saying', 'is-happy', 'is-awake', 'is-blush'); };
    // A line is a string, or { text, lang, hearts } when it isn't plain English.
    // Happy (the email was copied): a hop, eyes closed for a moment only, and
    // hearts on the postcard doodle when the line asks for them (never with
    // reduced motion). The header one talks to its right when there's room.
    const show = (line, autoHide, happy = false) => {
      out.textContent = typeof line === 'string' ? line : line.text;
      if (line && line.lang) out.lang = line.lang; else out.removeAttribute('lang');
      talker.classList.add('is-saying');
      talker.classList.toggle('is-happy', happy);
      talker.classList.remove('is-awake');
      clearTimeout(wake);
      if (happy) wake = setTimeout(() => talker.classList.add('is-awake'), 900);
      const room = window.innerWidth - talker.getBoundingClientRect().right;
      talker.classList.toggle('says-right', talker.classList.contains('face') && room >= out.offsetWidth + 12);
      // A little hop with each new line (restarted every time; CSS decides who hops).
      talker.classList.remove('is-hop');
      void talker.offsetWidth;
      talker.classList.add('is-hop');
      // "my email is blushing": the blushing face (her drawing) the whole time, plus hearts.
      const blush = !!(happy && line && line.hearts && talker.querySelector('.doodle-blush'));
      talker.classList.toggle('is-blush', blush);
      if (blush && !Site.reduced) {
        const hearts = el('span', { class: 'hearts', 'aria-hidden': 'true' }, el('span', {}, '♥'), el('span', {}, '♥'), el('span', {}, '♥'));
        talker.append(hearts);
        setTimeout(() => hearts.remove(), 1400);
      }
      clearTimeout(timer);
      if (autoHide) timer = setTimeout(hide, 2600);
    };
    const say = (autoHide) => {
      if (!lines.length) return;
      show(lines[next % lines.length], autoHide);
      next += 1;
    };
    speakers.push({ talker, show });
    // Mouse: a new line each time the pointer arrives, gone when it leaves.
    talker.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') say(false); });
    talker.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hide(); });
    talker.addEventListener('pointerdown', (e) => { pointer = e.pointerType; });
    // Click: next line too; on touch or keyboard it fades on its own.
    talker.addEventListener('click', (e) => {
      say(e.detail === 0 || pointer !== 'mouse');
      pointer = '';
    });
    talker.addEventListener('blur', hide);
  });

  /* --- Header line: the dot of the section you're reading fills in ---------- */
  const nav = document.querySelector('.site-nav');
  if (nav) {
    const stops = [...nav.querySelectorAll('a[href^="#"]')];
    const sections = stops.map((a) => document.getElementById(a.hash.slice(1)));
    const fill = nav.querySelector('.nav-fill');
    let here = -1;
    let frame = 0;
    const place = () => {
      const a = stops[here];
      if (a && fill) fill.style.width = `${a.offsetLeft + a.offsetWidth / 2}px`;
    };
    const update = () => {
      frame = 0;
      // The section whose top has passed a line a third of the way down the screen;
      // at the very bottom, the last one (the postcard can't scroll that far up).
      const line = window.scrollY + window.innerHeight * 0.35;
      let i = 0;
      sections.forEach((s, k) => { if (s && s.getBoundingClientRect().top + window.scrollY <= line) i = k; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) i = stops.length - 1;
      if (i === here) return;
      here = i;
      stops.forEach((a, k) => {
        a.classList.toggle('is-past', k < i);
        if (k === i) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
      place();
    };
    window.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', update);
    // The nav's width moves when the fonts land or the window resizes.
    if ('ResizeObserver' in window) new ResizeObserver(place).observe(nav);
    else window.addEventListener('resize', place);
    update();
  }

  /* --- Footer year ------------------------------------------------------------ */
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });

  /* --- Copying the email makes a doodle happy ------------------------------ */
  // The postcard doodle if it's on screen, otherwise the one in the header. The
  // header one always says the first line of profile.json → copySays. The
  // postcard one counts only its own copies: copySays in order, then
  // copySaysAgain on a loop (someone copying it over and over).
  const EMAIL = 'hola@danielarenee.me';
  let cardCopies = 0;
  const onScreen = (node) => {
    const r = node.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
  };
  const emailCopied = () => {
    const card = speakers.find((s) => s.talker.classList.contains('postcard-doodle') && onScreen(s.talker));
    const n = card ? (cardCopies += 1) : 0;
    Site.data.then((d) => {
      const first = d.profile.copySays || [];
      const again = d.profile.copySaysAgain || [];
      const who = card || speakers.find((s) => s.talker.classList.contains('face'));
      const line = !card ? first[0]
        : n <= first.length ? first[n - 1] : again.length ? again[(n - first.length - 1) % again.length] : first[first.length - 1];
      if (line && who) who.show(line, true, true);
    }).catch(() => {});
  };
  // Copied by hand (select + copy) counts too.
  document.addEventListener('copy', () => {
    if (String(window.getSelection()).includes(EMAIL)) emailCopied();
  });

  /* --- Email buttons: open the mail app, and copy the address too ----------- */
  // A mailto link does nothing at all when no mail app is set up, so the buttons
  // also copy the address and show it under the button for a moment.
  const mailNote = document.createElement('span');
  mailNote.className = 'sr-only';
  mailNote.setAttribute('role', 'status');
  document.body.append(mailNote);
  document.querySelectorAll('a.pill[href^="mailto:"]').forEach((a) => {
    const addr = a.getAttribute('href').slice(7).split('?')[0];
    const tip = document.createElement('span');
    tip.className = 'mail-tip';
    tip.setAttribute('aria-hidden', 'true');
    a.append(tip);
    let timer = 0;
    const show = (copied) => {
      const es = (a.closest('[lang]') || root).lang === 'es';
      const text = copied ? `${es ? 'copiado' : 'copied'}: ${addr}` : addr;
      tip.textContent = text;
      mailNote.textContent = text;
      a.classList.add('is-tipping');
      clearTimeout(timer);
      timer = setTimeout(() => a.classList.remove('is-tipping'), 3200);
    };
    a.addEventListener('click', () => {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(addr).then(() => { show(true); emailCopied(); }, () => show(false));
      else show(false);
    });
  });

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
        emailCopied();
        btn.textContent = 'copied!';
        btn.classList.add('is-done');
        clearTimeout(timer);
        timer = setTimeout(() => { btn.textContent = label; btn.classList.remove('is-done'); }, 1800);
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

  /* --- Scroll reveal fallback ------------------------------------------------- */
  // Browsers with scroll-driven animations do it all in CSS. Elsewhere, items
  // already on screen are marked first (no flash), then the rest fade in.
  const cssReveal = window.CSS && CSS.supports && CSS.supports('animation-timeline: view()');
  if (!cssReveal) {
    const items = [...document.querySelectorAll('.reveal')];
    if (Site.reduced || !('IntersectionObserver' in window)) {
      items.forEach((n) => n.classList.add('is-in'));
    } else {
      items.forEach((n) => { if (n.getBoundingClientRect().top < window.innerHeight) n.classList.add('is-in'); });
      root.classList.add('reveal-ready');
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -8% 0px' });
      items.filter((n) => !n.classList.contains('is-in')).forEach((n) => io.observe(n));
    }
  }

  /* --- Talavera tile blooms when it comes into view (from the previous site) -- */
  const tile = document.querySelector('.tile');
  if (tile && !Site.reduced && 'IntersectionObserver' in window) {
    tile.classList.add('pre-bloom');
    const bloom = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      tile.classList.remove('pre-bloom');
      bloom.disconnect();
    }, { threshold: 0.6 });
    bloom.observe(tile);
  }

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

  Site.data
    .then((data) => {
      fillFields(data.profile);
      checkRows(data.research);
      document.dispatchEvent(new CustomEvent('site:data', { detail: data }));
    })
    .catch((err) => console.error('[site] could not load content', err));
})();
