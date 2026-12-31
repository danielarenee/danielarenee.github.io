/* Fig. 2 · SIRCm demo + cite box.
   Logic carried over verbatim from the previous index.html (main @ 37af535):
   RK4 integration of the transmission-driven SIRCm model, min/max binning,
   nice-number y axis and the Hopf-window status text.

   Usage (wired to the figure sheet in Phase 3):
     const demo = Demos.sirc.mount(container, { reduced });
     demo.destroy();
     const cite = Demos.cite.mount(container, bibtexString);
     cite.destroy();
*/
(() => {
  const Demos = (window.Demos = window.Demos || {});
  const tr = (en, es, fr) => (window.Site && window.Site.t ? window.Site.t(en, es, fr) : en);
  let uid = 0;

  // Model parameters from the paper (transmission-driven, ε̃₁ = ε̃₂ = ε̃).
  const mu = 0.02, alpha = 365 / 3, delta = 1 / 1.6, sigma = 0.07874, gamma = 0.35, beta = 600;
  // SIRC endemic equilibrium [S, I, R, C] each run starts from.
  const base = [0.178831178, 0.0011464667, 0.5154765951, 0.3045457602];
  const g0 = base[0] * base[1];
  const HOPF_LO = 0.63, HOPF_HI = 1.58;

  const rhs = (S, I, R, C, e, out) => {
    const k = 1 + e * S * I;
    out[0] = mu * (1 - S) - beta * S * I + k * gamma * C;
    out[1] = beta * S * I + sigma * beta * C * I - (mu + alpha) * I;
    out[2] = (1 - sigma) * beta * C * I + alpha * I - mu * R - k * delta * R;
    out[3] = k * delta * R - beta * C * I - mu * C - k * gamma * C;
  };
  const k1 = [0, 0, 0, 0], k2 = [0, 0, 0, 0], k3 = [0, 0, 0, 0], k4 = [0, 0, 0, 0];
  const simulate = (epsTilde) => {
    const e = epsTilde / g0, dt = 0.0005, steps = 20000, bins = 540, pts = [];
    let [S, I, R, C] = base, peak = 0, bin = -1, lo = 0, hi = 0, loAt = 0, hiAt = 0;
    const flush = () => { if (bin < 0) return; const x = bin / (bins - 1) * 10; if (loAt <= hiAt) pts.push([x, lo], [x, hi]); else pts.push([x, hi], [x, lo]); };
    for (let n = 0; n <= steps; n++) {
      const b = Math.min(bins - 1, Math.floor(n / steps * bins));
      if (b !== bin) { flush(); bin = b; lo = hi = I; loAt = hiAt = n; }
      if (I < lo) { lo = I; loAt = n; }
      if (I > hi) { hi = I; hiAt = n; }
      if (I > peak) peak = I;
      rhs(S, I, R, C, e, k1);
      rhs(S + dt / 2 * k1[0], I + dt / 2 * k1[1], R + dt / 2 * k1[2], C + dt / 2 * k1[3], e, k2);
      rhs(S + dt / 2 * k2[0], I + dt / 2 * k2[1], R + dt / 2 * k2[2], C + dt / 2 * k2[3], e, k3);
      rhs(S + dt * k3[0], I + dt * k3[1], R + dt * k3[2], C + dt * k3[3], e, k4);
      S += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
      I += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      R += dt / 6 * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
      C += dt / 6 * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]);
    }
    flush();
    return { pts, peak };
  };
  const niceMax = (v) => {
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((m) => m * p).find((m) => m >= v);
  };
  const statusFor = (t) => t < HOPF_LO
    ? tr('Stable: after a few damped waves, prevalence settles a little above the SIRC level.', 'Estable: tras unas cuantas olas amortiguadas, la prevalencia se asienta un poco por encima del nivel del SIRC.', 'Stable : après quelques vagues amorties, la prévalence se fixe un peu au-dessus du niveau du SIRC.')
    : t <= HOPF_HI
      ? tr('Inside the Hopf window: the endemic equilibrium is unstable, so the infection keeps returning in large waves, with no seasons needed.', 'Dentro de la ventana de Hopf: el equilibrio endémico es inestable, así que la infección sigue regresando en olas grandes, sin necesidad de estaciones.', 'Dans la fenêtre de Hopf : l’équilibre endémique est instable, donc l’infection revient sans cesse par grandes vagues, sans besoin de saisons.')
      : tr('Stable again: strong feedback pushes prevalence up toward the SIS-type ceiling, and the waves die out.', 'Estable otra vez: una retroalimentación fuerte empuja la prevalencia hacia el techo tipo SIS, y las olas se apagan.', 'De nouveau stable : une forte rétroaction pousse la prévalence vers le plafond de type SIS, et les vagues s’éteignent.');

  /* The chart is as wide as the space it gets (600–860 units), always 250 tall, so on a
     wide sheet it stretches sideways instead of growing taller. */
  const X0 = 48;
  const right = (w) => w - 12;
  const xAt = (w, yr) => X0 + yr / 10 * (right(w) - X0);
  const xTicks = (w) => [0, 2, 4, 6, 8, 10]
    .map((yr) => `<text x="${xAt(w, yr).toFixed(1)}" y="232" text-anchor="middle">${yr}</text>`).join('');

  const template = (id, w) => `
    <svg class="model-chart" viewBox="0 0 ${w} 250" role="img" aria-labelledby="${id}-title">
      <title id="${id}-title">${tr('Infected fraction I(t) over 10 years for the chosen mutation feedback', 'Fracción infectada I(t) a lo largo de 10 años para la retroalimentación de mutación elegida', 'Fraction infectée I(t) sur 10 ans pour la rétroaction de mutation choisie')}</title>
      <path d="M${X0} 14V214H${right(w)}" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".55"/>
      <path class="m-sirc" fill="none" stroke-width="1.6" stroke-dasharray="5 5"/>
      <path class="m-curve" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>
      <text class="m-ymax" x="42" y="18" text-anchor="end">0.5</text>
      <text x="42" y="218" text-anchor="end">0</text>
      <text x="52" y="11">I(t)</text>
      ${xTicks(w)}
      <text x="${((X0 + right(w)) / 2).toFixed(0)}" y="247" text-anchor="middle">${tr('time (years)', 'tiempo (años)', 'temps (années)')}</text>
    </svg>
    <div class="model-legend"><span>${tr('SIRCm, transmission-driven', 'SIRCm, impulsado por la transmisión', 'SIRCm, piloté par la transmission')}</span><span class="sirc">SIRC (ε = 0)</span></div>
    <div class="eps">
      <label for="${id}-eps">${tr('Mutation feedback', 'Retroalimentación de mutación', 'Rétroaction de mutation')} ε̃ <output id="${id}-out" for="${id}-eps">1.00</output></label>
      <input id="${id}-eps" type="range" min="0" max="1.99" step="0.01" value="1" aria-describedby="${id}-status">
      <div class="eps-scale" aria-hidden="true"><span style="left:0">0</span><span style="left:31.7%">0.63</span><span style="left:79.4%">1.58</span><span style="left:100%">1.99</span></div>
    </div>
    <p class="model-status" id="${id}-status" aria-live="polite"></p>
    <p class="model-note">${tr('Transmission-driven SIRCm from the paper with', 'SIRCm impulsado por la transmisión, del paper, con', 'SIRCm piloté par la transmission, tiré de l’article, avec')} ε̃₁ = ε̃₂ = ε̃, β₀ = 600, μ = 0.02, α = 365/3, δ = 1/1.6, σ = 0.07874, γ = 0.35. ${tr('Each run starts at the SIRC endemic equilibrium; the shaded band is the Hopf window where that equilibrium is unstable.', 'Cada simulación empieza en el equilibrio endémico del SIRC; la franja sombreada es la ventana de Hopf, donde ese equilibrio es inestable.', 'Chaque simulation part de l’équilibre endémique du SIRC ; la bande grisée est la fenêtre de Hopf, où cet équilibre est instable.')}</p>`;

  Demos.sirc = {
    mount(container) {
      const id = `sircm-${++uid}`;
      const cs = getComputedStyle(container);
      const inner = container.clientWidth - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0);
      const space = inner > 0 ? inner : Math.min(window.innerWidth, 920) - 88;
      const w = Math.round(Math.min(860, Math.max(600, space - 28)));
      const wrap = document.createElement('div');
      wrap.className = 'model';
      wrap.innerHTML = template(id, w);
      container.appendChild(wrap);

      const eps = wrap.querySelector('input[type="range"]');
      const out = wrap.querySelector('output');
      const status = wrap.querySelector('.model-status');
      const curve = wrap.querySelector('.m-curve');
      const sircLine = wrap.querySelector('.m-sirc');
      const yLabel = wrap.querySelector('.m-ymax');

      const render = () => {
        const t = +eps.value;
        const { pts, peak } = simulate(t);
        const yMax = niceMax(Math.max(peak, base[1]) * 1.05);
        const X = (yr) => xAt(w, yr);
        const Y = (v) => 214 - v / yMax * 200;
        curve.setAttribute('d', 'M' + pts.map(([yr, v]) => `${X(yr).toFixed(1)} ${Y(v).toFixed(1)}`).join(' L'));
        sircLine.setAttribute('d', `M${X0} ${Y(base[1]).toFixed(1)} H${right(w)}`);
        yLabel.textContent = String(+yMax.toPrecision(2));
        out.textContent = t.toFixed(2);
        status.textContent = statusFor(t);
      };

      let frame = 0;
      const onInput = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(render); };
      eps.addEventListener('input', onInput);
      // The chart is static (no animation), so the reduced-motion state is the same as the normal one.
      render();

      return {
        el: wrap,
        destroy() {
          cancelAnimationFrame(frame);
          eps.removeEventListener('input', onInput);
          wrap.remove();
        }
      };
    }
  };

  // Cite toggle + BibTeX box (the "cite" link in research.json, action "bibtex").
  Demos.cite = {
    mount(container, bibtex, boxHost) {
      const id = `cite-${++uid}`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill cite-toggle';
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-controls', id);
      btn.textContent = `${tr('cite', 'citar', 'citer')} ↓`;

      const box = document.createElement('div');
      box.className = 'cite-box';
      box.id = id;
      box.hidden = true;
      const pre = document.createElement('pre');
      pre.textContent = bibtex;
      const copy = document.createElement('button');
      copy.type = 'button';
      copy.className = 'copy-btn';
      copy.textContent = tr('copy BibTeX', 'copiar BibTeX', 'copier le BibTeX');
      box.append(pre, copy);

      const toggle = () => {
        const opening = box.hidden;
        box.hidden = !opening;
        btn.setAttribute('aria-expanded', String(opening));
        btn.textContent = `${tr('cite', 'citar', 'citer')} ${opening ? '↑' : '↓'}`;
      };
      let timer = 0;
      const doCopy = async () => {
        const label = tr('copy BibTeX', 'copiar BibTeX', 'copier le BibTeX');
        try {
          await navigator.clipboard.writeText(bibtex);
          copy.textContent = tr('copied!', '¡copiado!', 'copié !');
        } catch (e) {
          const range = document.createRange();
          range.selectNodeContents(pre);
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
          let copied = false;
          try { copied = document.execCommand('copy'); } catch (err) {}
          copy.textContent = copied ? tr('copied!', '¡copiado!', 'copié !') : tr('selected: press ⌘C or Ctrl+C', 'seleccionado: presiona ⌘C o Ctrl+C', 'sélectionné : appuie sur ⌘C ou Ctrl+C');
        }
        clearTimeout(timer);
        timer = setTimeout(() => { copy.textContent = label; }, 1800);
      };
      btn.addEventListener('click', toggle);
      copy.addEventListener('click', doCopy);
      container.append(btn);
      (boxHost || container).append(box);

      return {
        button: btn,
        box,
        destroy() {
          clearTimeout(timer);
          btn.removeEventListener('click', toggle);
          copy.removeEventListener('click', doCopy);
          btn.remove();
          box.remove();
        }
      };
    }
  };
})();
