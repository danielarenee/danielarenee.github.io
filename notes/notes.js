/* Notes and agenda: English / Español switch, shared with the main page
   (same saved choice). The agenda's Google booking page follows it too. First visit: English; ?lang=es or ?lang=en wins. */
(() => {
  const root = document.documentElement;
  const KEY = 'lang';
  const param = new URLSearchParams(location.search).get('lang');
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* private mode */ }
  const set = (lang) => {
    root.dataset.show = lang;
    root.lang = lang;
    document.querySelectorAll('.langs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.set === lang)));
    try { localStorage.setItem(KEY, lang); } catch (e) { /* private mode */ }
    // Embedded booking page (agenda): load it in the same language.
    document.querySelectorAll('iframe[data-src]').forEach((f) => {
      const url = new URL(f.dataset.src);
      url.searchParams.set('hl', lang);
      if (f.src !== url.href) f.src = url.href;
      f.title = lang === 'es' ? f.dataset.titleEs : f.dataset.titleEn;
    });
  };
  set(param === 'es' || param === 'en' ? param : saved === 'es' ? 'es' : 'en');
  document.querySelectorAll('.langs button').forEach((b) => b.addEventListener('click', () => set(b.dataset.set)));

  // Copy buttons: copy the template in the language on screen.
  document.querySelectorAll('[data-copy]').forEach((btn) => btn.addEventListener('click', async () => {
    const box = btn.closest('.copybox');
    const text = box.querySelector('pre').innerText;
    try { await navigator.clipboard.writeText(text); } catch (e) { return; }
    const label = btn.textContent;
    btn.textContent = btn.dataset.done;
    setTimeout(() => { btn.textContent = label; }, 1600);
  }));

  // A paper sound when you open a note: two quick rustles of filtered noise
  // (Web Audio, nothing to download), as loud as the sounds on the main page.
  // A plain click waits a moment before leaving, so the sound is heard.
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
        grain = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.3), ctx.sampleRate);
        const d = grain.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    } catch (e) { return false; }
  };
  const rustle = (at, from, to, q, peak, dur) => {
    const t = ctx.currentTime + 0.005 + at;
    const src = ctx.createBufferSource();
    src.buffer = grain;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.Q.value = q;
    band.frequency.setValueAtTime(from, t);
    band.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.006 + dur);
    src.connect(band).connect(g).connect(out);
    src.start(t, Math.random() * 0.15, dur + 0.03);
  };
  const paper = () => {
    if (!wake()) return false;
    try {
      rustle(0, 1800, 3600, 0.8, 0.5, 0.07);
      rustle(0.055, 2600, 5200, 1.1, 0.34, 0.1);
      return true;
    } catch (e) { return false; }
  };
  document.querySelectorAll('.note-card').forEach((a) => a.addEventListener('click', (e) => {
    const played = paper();
    if (!played || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setTimeout(() => { window.location.href = a.href; }, 150);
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
