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
   - Language (EN / ES): see the block below.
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

  /* --- Little sounds, only in answer to a click (or a key) ------------------- */
  // Made here with Web Audio, no files. Used for: changing the language or the
  // tab (tic), a doodle's next line (pop), a place on the globe (its own note),
  // copying the email (three notes), opening and closing a story or a research
  // sheet (a soft bubble with a wood note). Nothing plays on hover, scroll or load.
  // Site.sound.play(name, i) returns true if it played; wake() starts the audio
  // inside the click when the sound comes a moment later (after a copy).
  Site.sound = (() => {
    const AC = window.AudioContext || window.webkitAudioContext;
    let ctx = null, out = null, grain = null;
    const wake = () => {
      if (!AC) return false;
      try {
        if (!ctx) {
          ctx = new AC();
          out = ctx.createGain();
          out.gain.value = 0.36;
          out.connect(ctx.destination);
          grain = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.25), ctx.sampleRate);
          const d = grain.getChannelData(0);
          for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        }
        if (ctx.state === 'suspended') ctx.resume();
        return true;
      } catch (e) { return false; }
    };
    const vary = (f, amt) => f * (1 + (Math.random() * 2 - 1) * amt);
    const env = (g, t, peak, attack, dur) => {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + attack + dur);
    };
    const tone = (f, { to, glide, peak, attack = 0.002, dur, at = 0 }) => {
      const t = ctx.currentTime + at;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(f, t);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + (glide || attack + dur));
      env(g, t, peak, attack, dur);
      o.connect(g).connect(out);
      o.start(t); o.stop(t + attack + dur + 0.05);
    };
    const hiss = (f, { q, peak, dur, at = 0 }) => {
      const t = ctx.currentTime + at;
      const s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = grain;
      bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q;
      env(g, t, peak, 0.002, dur);
      s.connect(bp).connect(g).connect(out);
      s.start(t, Math.random() * 0.15); s.stop(t + dur + 0.05);
    };
    const mallet = (f, peak, at = 0) => {
      tone(f, { peak, dur: 0.28, at });
      tone(f * 4, { peak: peak * 0.22, attack: 0.001, dur: 0.05, at });
      hiss(f * 3, { q: 2, peak: peak * 0.5, dur: 0.012, at });
    };
    const NOTES = [523, 659, 784, 880, 1047]; // C E G A C, so any two places sound nice together
    const SOUNDS = {
      tic() { tone(vary(1500, 0.02), { peak: 0.17, dur: 0.03 }); hiss(2000, { q: 3, peak: 0.1, dur: 0.01 }); },
      pop() { tone(vary(420, 0.04), { to: 1100, glide: 0.056, peak: 0.3, attack: 0.003, dur: 0.08 }); },
      place(i) { mallet(NOTES[i % NOTES.length], 0.3); },
      copy() { mallet(1047, 0.24); mallet(1319, 0.22, 0.07); mallet(1568, 0.24, 0.14); },
      // the bubble ends an octave above the wood note; quieter than the rest, it's heard a lot
      open() { tone(vary(340, 0.03), { to: 784, glide: 0.08, peak: 0.09, attack: 0.004, dur: 0.11 }); mallet(392, 0.067); },
      close() { tone(660, { to: 330, glide: 0.07, peak: 0.067, attack: 0.004, dur: 0.09 }); mallet(330, 0.049); }
    };
    const play = (name, i = 0) => {
      if (!SOUNDS[name] || !wake()) return false;
      try { SOUNDS[name](i); return true; } catch (e) { return false; }
    };
    return { play, wake };
  })();

  /* --- Language (EN / ES / FR) ------------------------------------------------ */
  // The small script in <head> already chose it (?lang=es or fr, then the saved
  // choice, otherwise English) and set <html lang> and data-show, so the right text
  // is on screen from the first paint. Where each language lives:
  //   - index.html: text in sets, <span data-lang="en">…</span><span data-lang="es">…</span>
  //     <span data-lang="fr">…</span> (CSS hides the others); attributes as
  //     data-es-aria-label, data-fr-title…
  //   - data/*.json: any string can be {"en": "…", "es": "…", "fr": "…"}; Site.data
  //     gives the scripts plain strings in the current language (English if one is missing).
  //   - scripts: Site.t('English', 'Español', 'Français').
  // Switching reloads the page (like going to another language version), and
  // brings you back to the same spot and tab.
  const LANG = ['es', 'fr'].includes(root.dataset.show) ? root.dataset.show : 'en';
  Site.lang = LANG;
  Site.t = (en, es, fr) => {
    const v = { en, es, fr }[LANG];
    return v != null ? v : en;
  };
  const isPair = (v) => 'en' in v && Object.keys(v).every((k) => k === 'en' || k === 'es' || k === 'fr');
  const localize = (v) => {
    if (Array.isArray(v)) return v.map(localize);
    if (!v || typeof v !== 'object') return v;
    if (isPair(v)) return v[LANG] != null ? v[LANG] : v.en;
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, localize(x)]));
  };
  if (LANG !== 'en') {
    ['aria-label', 'title', 'alt', 'href', 'content'].forEach((attr) => {
      const key = `${LANG}${attr.replace(/(^|-)(\w)/g, (m, d, c) => c.toUpperCase())}`;
      document.querySelectorAll(`[data-${LANG}-${attr}]`).forEach((n) => n.setAttribute(attr, n.dataset[key]));
    });
  }
  const RETURN = 'lang-return';
  const headerBottom = () => (document.querySelector('.site-header') || { offsetHeight: 0 }).offsetHeight + 1;
  // The most specific element with an id that's at the top of the screen now,
  // and how far into it you've scrolled (as a share of its height, since the
  // other language is longer or shorter).
  const spot = () => {
    const line = headerBottom();
    let best = null;
    document.querySelectorAll('main [id], footer[id]').forEach((n) => {
      if (n.closest('[hidden]') || n.offsetParent === null) return;
      const r = n.getBoundingClientRect();
      if (r.height > 0 && r.top <= line && r.bottom > line && (!best || r.top >= best.r.top)) best = { n, r };
    });
    return best ? { id: best.n.id, f: (line - best.r.top) / best.r.height } : { y: window.scrollY };
  };
  document.querySelectorAll('.langs [data-set]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.set === LANG));
    b.addEventListener('click', () => {
      const next = b.dataset.set;
      if (next === LANG) return;
      try {
        localStorage.setItem('lang', next);
        sessionStorage.setItem(RETURN, JSON.stringify({ ...spot(), tab: Site.tabs ? Site.tabs.active : 0 }));
      } catch (e) { /* private mode: the ?lang below still works */ }
      const url = new URL(window.location.href);
      url.hash = '';
      if (next === 'en') url.searchParams.delete('lang');
      else url.searchParams.set('lang', next);
      // the tic needs a moment to be heard before the page reloads
      const go = () => window.location.replace(url.href);
      if (Site.sound.play('tic')) setTimeout(go, 100);
      else go();
    });
  });
  let back = null;
  try { back = JSON.parse(sessionStorage.getItem(RETURN) || 'null'); sessionStorage.removeItem(RETURN); } catch (e) { back = null; }
  if (back && 'scrollRestoration' in history) history.scrollRestoration = 'manual';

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
  )).then((all) => localize(all)).then(([profile, research, beyond, places]) => ({ profile, research, beyond, places }));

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
      if (lines.length) Site.sound.play('pop');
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
      const text = copied ? `${Site.t('copied', 'copiado', 'copié')}: ${addr}` : addr;
      tip.textContent = text;
      mailNote.textContent = text;
      a.classList.add('is-tipping');
      clearTimeout(timer);
      timer = setTimeout(() => a.classList.remove('is-tipping'), 3200);
    };
    a.addEventListener('click', () => {
      Site.sound.wake();
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(addr).then(() => { show(true); Site.sound.play('copy'); emailCopied(); }, () => show(false));
      else show(false);
    });
  });

  /* --- Copy email (§6.1) ------------------------------------------------------ */
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    const label = Site.t('copy', 'copiar', 'copier');
    btn.textContent = label;
    let timer = 0;
    btn.setAttribute('aria-live', 'polite');
    btn.addEventListener('click', async () => {
      const source = document.querySelector(btn.dataset.copyEmail);
      if (!source) return;
      Site.sound.wake();
      try {
        await navigator.clipboard.writeText(source.textContent.trim());
        Site.sound.play('copy');
        emailCopied();
        btn.textContent = Site.t('copied!', '¡copiado!', 'copié !');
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
      // After a language switch: the same tab, and the same place on the page.
      // (Waits a frame so the tabs, which also wait for the data, are built.)
      if (back) requestAnimationFrame(() => setTimeout(() => {
        if (Site.tabs && back.tab) Site.tabs.select(back.tab, false);
        const n = back.id && document.getElementById(back.id);
        const y = n ? n.getBoundingClientRect().top + window.scrollY + back.f * n.offsetHeight - headerBottom() : back.y;
        if (y != null) window.scrollTo({ top: Math.max(0, y), behavior: 'instant' });
      }, 0));
    })
    .catch((err) => console.error('[site] could not load content', err));
})();
