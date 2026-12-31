/* Notes: English / Español switch, remembered between pages.
   First visit: the browser's language decides; ?lang=es or ?lang=en wins. */
(() => {
  const root = document.documentElement;
  const KEY = 'notes-lang';
  const param = new URLSearchParams(location.search).get('lang');
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* private mode */ }
  const guess = (navigator.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en';
  const set = (lang) => {
    root.dataset.show = lang;
    root.lang = lang;
    document.querySelectorAll('.langs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.set === lang)));
    try { localStorage.setItem(KEY, lang); } catch (e) { /* private mode */ }
  };
  set(param === 'es' || param === 'en' ? param : saved || guess);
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
