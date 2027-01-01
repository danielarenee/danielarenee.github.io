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
