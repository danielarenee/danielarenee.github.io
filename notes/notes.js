/* Notes and agenda: English / Español switch, shared with the main page
   (same saved choice). The agenda's Google booking page follows it too. First visit: English; ?lang=es or ?lang=en wins. */
(() => {
  const root = document.documentElement;
  // What the main page's cursor (js/cursor.js, loaded after this) needs.
  const Site = (window.Site = window.Site || {});
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  Site.reduced = motion.matches;
  if (motion.addEventListener) motion.addEventListener('change', (e) => { Site.reduced = e.matches; document.dispatchEvent(new Event('site:motion')); });
  Site.t = (en, es) => (root.lang === 'es' ? es : en);
  const KEY = 'lang';
  const param = new URLSearchParams(location.search).get('lang');
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* private mode */ }
  const set = (lang, save) => {
    root.dataset.show = lang;
    root.lang = lang;
    document.querySelectorAll('.langs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.set === lang)));
    if (save) try { localStorage.setItem(KEY, lang); } catch (e) { /* private mode */ }
    document.dispatchEvent(new Event('site:lang'));
    // Embedded booking page (agenda): load it in the same language.
    document.querySelectorAll('iframe[data-src]').forEach((f) => {
      const url = new URL(f.dataset.src);
      url.searchParams.set('hl', lang);
      if (f.src !== url.href) f.src = url.href;
      f.title = lang === 'es' ? f.dataset.titleEs : f.dataset.titleEn;
    });
  };
  // Saved only when chosen (a button, or ?lang=): a French visitor sees English
  // here but keeps French on the main page.
  set(param === 'es' || param === 'en' ? param : saved === 'es' ? 'es' : 'en', param === 'es' || param === 'en');
  document.querySelectorAll('.langs button').forEach((b) => b.addEventListener('click', () => set(b.dataset.set, true)));

  // Copy buttons: copy the template in the language on screen.
  document.querySelectorAll('[data-copy]').forEach((btn) => btn.addEventListener('click', async () => {
    const box = btn.closest('.copybox');
    const text = box.querySelector('pre').innerText;
    try { await navigator.clipboard.writeText(text); } catch (e) { return; }
    const label = btn.textContent;
    btn.textContent = btn.dataset.done;
    setTimeout(() => { btn.textContent = label; }, 1600);
  }));

  // A paper sound when you open a note: a letter sliding out of its envelope,
  // low noise that opens up as it slides (Web Audio, nothing to download), as
  // loud as the sounds on the main page. A plain click waits a moment before
  // leaving, so the sound is heard.
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null, out = null, grain = null;
  const wake = () => {
    if (!AC) return false;
    try {
      if (!ctx) {
        ctx = new AC();
        out = ctx.createGain();
        out.gain.value = 0.25;
        out.connect(ctx.destination);
        grain = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.5), ctx.sampleRate);
        const d = grain.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    } catch (e) { return false; }
  };
  const paper = () => {
    if (!wake()) return false;
    try {
      const t = ctx.currentTime + 0.005;
      const src = ctx.createBufferSource();
      src.buffer = grain;
      const low = ctx.createBiquadFilter();
      low.type = 'lowpass';
      low.Q.value = 0.7;
      low.frequency.setValueAtTime(700, t);
      low.frequency.exponentialRampToValueAtTime(1900, t + 0.21);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.31, t + 0.09);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.21);
      src.connect(low).connect(g).connect(out);
      src.start(t, Math.random() * 0.2, 0.24);
      return true;
    } catch (e) { return false; }
  };
  document.querySelectorAll('.note-card').forEach((a) => a.addEventListener('click', (e) => {
    const played = paper();
    if (!played || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setTimeout(() => { window.location.href = a.href; }, 190);
  }));

  // Email links: a mailto does nothing without a mail app, so also copy the address.
  document.querySelectorAll('a[href^="mailto:"]').forEach((a) => {
    const addr = a.getAttribute('href').slice(7).split('?')[0];
    const label = a.textContent;
    let timer = 0;
    a.addEventListener('click', () => {
      if (!navigator.clipboard || !navigator.clipboard.writeText) return;
      navigator.clipboard.writeText(addr).then(() => {
        a.textContent = `${root.lang === 'es' ? 'copiado' : 'copied'}: ${addr}`;
        clearTimeout(timer);
        timer = setTimeout(() => { a.textContent = label; }, 3200);
      }, () => {});
    });
  });
})();
