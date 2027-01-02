/* Fig. 1 · dotted globe (DESIGN.md §6.3).
   Orthographic projection drawn on a <canvas> at ≥2× DPR. Land is a 72×144
   bit mask (2.5° cells, row 0 = north, col 0 = 180° W) sampled with longitude
   spacing ∝ 1/cos(lat). Pins and great-circle arcs come from data/places.json.
   Slow auto-spin, drag to rotate, country buttons fly to each place and, on
   arrival, a hello in the local language arches over the pin.
   Reduced motion: static view where all three places are visible; fly-to jumps. */
(() => {
  const Site = (window.Site = window.Site || {});
  const host = document.querySelector('[data-globe]');
  if (!host || !window.HTMLCanvasElement) return;

  const RAD = Math.PI / 180;
  const HOME = { lon: -30, lat: 22 }; // ~22° tilt; Mexico, Saudi Arabia and Canada all on the front side
  const SPIN = 4.5;                    // auto-spin, deg per second
  const STEP = 2.3;                    // dot spacing, deg
  const ARC_LIFT = 0.07;               // arc elevation, ≤ 7% of the radius
  const RESUME_MS = 3200;              // auto-spin resumes after a drag

  const css = getComputedStyle(document.documentElement);
  const token = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
  const COLORS = {
    sphere: token('--postcard-bg', '#F1EFE8'),
    edge: token('--line-2', '#DAD6CB'),
    dot: token('--muted', '#4B505C'),
    ink: token('--ink', '#111318'),
    paper: token('--paper', '#FBFAF7'),
    surface: token('--surface', '#FFFFFF')
  };

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const toVec = (lat, lon) => {
    const a = lat * RAD, b = lon * RAD;
    return [Math.cos(a) * Math.cos(b), Math.cos(a) * Math.sin(b), Math.sin(a)];
  };

  const decodeMask = (b64) => {
    const bin = atob(b64.trim());
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return (r, c) => (bytes[(r * 144 + c) >> 3] >> (7 - ((r * 144 + c) & 7))) & 1;
  };
  const landPoints = (isLand) => {
    const pts = [];
    for (let lat = -90 + STEP / 2; lat < 90; lat += STEP) {
      const n = Math.max(1, Math.round(360 * Math.cos(lat * RAD) / STEP));
      const r = clamp(Math.floor((90 - lat) / 2.5), 0, 71);
      for (let i = 0; i < n; i++) {
        const lon = -180 + (i + 0.5) * 360 / n;
        const c = clamp(Math.floor((lon + 180) / 2.5), 0, 143);
        if (isLand(r, c)) pts.push(...toVec(lat, lon));
      }
    }
    return new Float32Array(pts);
  };
  // Great-circle points from a to b. bend > 0 pushes the middle of the arc
  // toward the south (bend < 0, north), so two arcs can keep out of each other's way.
  const slerp = (a, b, n, bend = 0) => {
    const dot = clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1);
    const w = Math.acos(dot), s = Math.sin(w);
    let nx = a[1] * b[2] - a[2] * b[1], ny = a[2] * b[0] - a[0] * b[2], nz = a[0] * b[1] - a[1] * b[0];
    const nl = Math.hypot(nx, ny, nz) || 1;
    const flip = nz > 0 ? -1 : 1; // make the normal point south
    nx *= flip / nl; ny *= flip / nl; nz *= flip / nl;
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const k1 = Math.sin((1 - t) * w) / s, k2 = Math.sin(t * w) / s;
      let v = [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
      if (bend) {
        const k = bend * Math.sin(Math.PI * t);
        v = [v[0] + nx * k, v[1] + ny * k, v[2] + nz * k];
        const l = Math.hypot(v[0], v[1], v[2]);
        v = [v[0] / l, v[1] / l, v[2] / l];
      }
      out.push({ v, lift: 1 + ARC_LIFT * Math.sin(Math.PI * t) });
    }
    return out;
  };

  const init = (places, maskText) => {
    const canvas = document.createElement('canvas');
    canvas.className = 'globe-canvas';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', Site.t('A dotted globe showing where my research happens: ', 'Un globo de puntos que muestra dónde pasa mi investigación: ', 'Un globe en pointillés qui montre où se passe ma recherche : ') +
      places.map((p) => `${p.country} (${p.institution}, ${p.when}${p.status === 'incoming' ? Site.t(', incoming', ', próximamente', ', à venir') : ''})`).join(', ') + '.');
    host.replaceChildren(canvas);
    host.removeAttribute('aria-hidden');
    const ctx = canvas.getContext('2d');

    // Local greeting on a gentle arc: a wide circle (r = 60) whose edge passes ~20px from the pin,
    // so the letters barely tilt (tight circles make small mono text look wobbly in Chrome)
    const NS = 'http://www.w3.org/2000/svg';
    const hello = document.createElementNS(NS, 'svg');
    hello.setAttribute('class', 'globe-hello');
    hello.setAttribute('viewBox', '0 0 120 120');
    hello.setAttribute('aria-hidden', 'true');
    hello.setAttribute('focusable', 'false');
    // Two arcs, both read left to right: over the top, or under the pin (hello.side = "below")
    hello.innerHTML = '<path id="globe-hello-arc" d="M0 100a60 60 0 0 1 120 0" fill="none"/>' +
      '<path id="globe-hello-arc-below" d="M0 23a60 60 0 0 0 120 0" fill="none"/>' +
      '<text class="on-arc"><textPath href="#globe-hello-arc" startOffset="50%" text-anchor="middle"></textPath></text>' +
      // Arabic letters must join, and text on a path breaks them apart, so it sits flat above the pin
      '<text class="flat" x="60" y="40" text-anchor="middle"></text>';
    hello.style.display = 'none';
    host.append(hello);
    const helloText = hello.querySelector('.on-arc');
    const helloPath = hello.querySelector('textPath');
    const helloFlat = hello.querySelector('.flat');
    const helloSay = document.createElement('p'); // for screen readers
    helloSay.className = 'sr-only';
    helloSay.setAttribute('aria-live', 'polite');
    host.append(helloSay);

    const land = landPoints(decodeMask(maskText));
    const pins = places.map((p) => ({ ...p, v: toVec(p.lat, p.lon) }));
    const home = pins.find((p) => p.when === 'home') || pins[0];
    // Each arc starts at home, or at the place named in "from"; "bend" curves it (see slerp).
    const arcs = pins.filter((p) => p !== home).map((p) => ({
      pts: slerp((pins.find((q) => q.country === p.from) || home).v, p.v, 72, p.bend || 0),
      color: p.color,
      dashed: p.status === 'incoming'
    }));

    const segs = []; // arc points on screen this frame, for label placement
    let size = 0, ratio = 2, R = 0, cx = 0, cy = 0;
    let lon0 = HOME.lon, lat0 = HOME.lat;
    let raf = 0, last = 0, visible = true, dragging = false, fly = null, selected = -1, resumeAt = 0;
    let sinL = 0, cosL = 1, sinP = 0, cosP = 1;

    const setView = () => {
      sinL = Math.sin(lon0 * RAD); cosL = Math.cos(lon0 * RAD);
      sinP = Math.sin(lat0 * RAD); cosP = Math.cos(lat0 * RAD);
    };
    // world vector → [screen x offset, screen y offset, depth] in units of R
    const project = (x, y, z) => {
      const x1 = x * cosL + y * sinL;
      const y1 = -x * sinL + y * cosL;
      return [y1, -x1 * sinP + z * cosP, x1 * cosP + z * sinP];
    };

    const resize = () => {
      const w = Math.round(host.clientWidth);
      if (!w || w === size) return;
      size = w;
      ratio = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
      canvas.width = canvas.height = Math.round(size * ratio);
      canvas.style.width = canvas.style.height = `${size}px`;
      cx = cy = size / 2;
      R = size / 2 * 0.84;
      draw();
    };

    const BUCKETS = 6;
    const bucketPaths = Array.from({ length: BUCKETS }, () => []);
    const draw = () => {
      if (!R) return;
      setView();
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, size, size);

      // sphere
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.sphere;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = COLORS.edge;
      ctx.stroke();

      // land dots, opacity by depth (batched into a few alpha buckets)
      bucketPaths.forEach((b) => { b.length = 0; });
      for (let i = 0; i < land.length; i += 3) {
        const [px, py, d] = project(land[i], land[i + 1], land[i + 2]);
        if (d <= 0.02) continue;
        bucketPaths[Math.min(BUCKETS - 1, Math.floor(d * BUCKETS))].push(cx + px * R, cy - py * R);
      }
      const dotR = Math.max(0.8, R * 0.0062);
      ctx.fillStyle = COLORS.dot;
      bucketPaths.forEach((b, k) => {
        if (!b.length) return;
        ctx.globalAlpha = 0.16 + 0.62 * ((k + 0.5) / BUCKETS);
        ctx.beginPath();
        for (let j = 0; j < b.length; j += 2) {
          ctx.moveTo(b[j] + dotR, b[j + 1]);
          ctx.arc(b[j], b[j + 1], dotR, 0, Math.PI * 2);
        }
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // arcs: visibility from the un-lifted point, clipped just outside the sphere
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.09, 0, Math.PI * 2);
      ctx.clip();
      ctx.lineCap = 'round';
      segs.length = 0;
      arcs.forEach((arc) => {
        ctx.beginPath();
        let pen = false, lx = 0, ly = 0;
        arc.pts.forEach(({ v, lift }) => {
          const [px, py, d] = project(v[0], v[1], v[2]);
          if (d <= 0) { pen = false; return; }
          const sx = cx + px * R * lift, sy = cy - py * R * lift;
          if (pen) { ctx.lineTo(sx, sy); segs.push(lx, ly, (lx + sx) / 2, (ly + sy) / 2, sx, sy); } else ctx.moveTo(sx, sy);
          pen = true; lx = sx; ly = sy;
        });
        ctx.setLineDash(arc.dashed ? [5, 5] : []);
        ctx.lineWidth = 2;
        ctx.strokeStyle = arc.color;
        ctx.stroke();
      });
      ctx.restore();
      ctx.setLineDash([]);

      // pins + country labels
      ctx.font = `500 12px ${token('--sans', 'sans-serif')}`;
      ctx.textBaseline = 'middle';
      pins.forEach((p, i) => {
        const [px, py, d] = project(p.v[0], p.v[1], p.v[2]);
        if (d <= 0) return;
        const a = clamp((d - 0.04) * 5, 0, 1);
        const sx = cx + px * R, sy = cy - py * R;
        const r = Math.max(4, R * 0.026);
        ctx.globalAlpha = a;
        if (i === selected) {
          ctx.beginPath();
          ctx.arc(sx, sy, r * 2.3, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = a * 0.16;
          ctx.fill();
          ctx.globalAlpha = a;
        }
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        if (p.status === 'incoming') {
          ctx.fillStyle = COLORS.surface;
          ctx.fill();
          ctx.lineWidth = 2.4;
          ctx.strokeStyle = p.color;
          ctx.stroke();
        } else {
          ctx.fillStyle = p.color;
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = COLORS.surface;
          ctx.stroke();
        }
        // Label on the first side no arc runs through: its usual side, then the
        // other side, then above/below (the hello's side last). If every side is
        // crossed, it stays where it was.
        const w = ctx.measureText(p.country).width;
        const usual = px > 0.45 ? 'left' : 'right';
        const vert = p.hello && p.hello.side === 'below' ? ['above', 'below'] : ['below', 'above'];
        const order = [usual, usual === 'left' ? 'right' : 'left', ...vert];
        const spot = (side) => {
          if (side === 'right') return { x: sx + r + 7, y: sy, align: 'left', box: [sx + r + 5, sy - 8, sx + r + 9 + w, sy + 8] };
          if (side === 'left') return { x: sx - r - 7, y: sy, align: 'right', box: [sx - r - 9 - w, sy - 8, sx - r - 5, sy + 8] };
          const y = side === 'below' ? sy + r + 11 : sy - r - 11;
          return { x: sx, y, align: 'center', box: [sx - w / 2 - 2, y - 8, sx + w / 2 + 2, y + 8] };
        };
        const cost = (side) => {
          const [x0, y0, x1, y1] = spot(side).box;
          let n = (x0 < 0 || y0 < 0 || x1 > size || y1 > size) ? 100 : 0;
          for (let k = 0; k < segs.length; k += 2) {
            if (segs[k] >= x0 && segs[k] <= x1 && segs[k + 1] >= y0 && segs[k + 1] <= y1) n++;
          }
          return n;
        };
        let side = order.find((o) => cost(o) === 0);
        if (!side) {
          if (p.side) side = p.side;
          else {
            let best = Infinity;
            order.forEach((o) => { const c = cost(o); if (c < best) { best = c; side = o; } });
          }
        }
        p.side = side;
        const at = spot(side);
        ctx.textAlign = at.align;
        ctx.lineWidth = 4;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = COLORS.sphere;
        ctx.strokeText(p.country, at.x, at.y);
        ctx.fillStyle = COLORS.ink;
        ctx.fillText(p.country, at.x, at.y);
      });
      ctx.globalAlpha = 1;
      placeHello();
    };

    let helloFor = -1;
    const hideHello = () => {
      helloFor = -1;
      hello.style.display = 'none';
      hello.classList.remove('is-in');
    };
    const placeHello = () => {
      const p = pins[selected];
      if (!p || !p.hello || fly) { if (helloFor >= 0) hideHello(); return; }
      const [px, py, d] = project(p.v[0], p.v[1], p.v[2]);
      if (d <= 0.1) { if (helloFor >= 0) hideHello(); return; }
      hello.style.left = `${(cx + px * R).toFixed(1)}px`;
      hello.style.top = `${(cy - py * R).toFixed(1)}px`;
      if (helloFor === selected) return;
      helloFor = selected;
      const flat = p.hello.lang === 'ar';
      helloPath.textContent = flat ? '' : p.hello.text;
      helloPath.setAttribute('href', p.hello.side === 'below' ? '#globe-hello-arc-below' : '#globe-hello-arc');
      helloFlat.textContent = flat ? p.hello.text : '';
      helloText.setAttribute('lang', p.hello.lang || '');
      helloFlat.setAttribute('lang', p.hello.lang || '');
      helloSay.lang = p.hello.lang || '';
      helloSay.textContent = p.hello.text;
      hello.style.setProperty('--pc', p.color);
      hello.classList.remove('is-in');
      hello.style.display = '';
      void hello.getBoundingClientRect(); // restart the entrance
      hello.classList.add('is-in');
    };

    const spinning = () => !Site.reduced && !dragging && !fly && selected < 0 && performance.now() >= resumeAt;
    const tick = (now) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (fly) {
        const t = Math.min(1, (now - fly.start) / fly.dur);
        const e = ease(t);
        lon0 = fly.lon + fly.dLon * e;
        lat0 = fly.lat + fly.dLat * e;
        if (t >= 1) fly = null;
      } else if (spinning()) {
        lon0 -= SPIN * dt;
      }
      draw();
      if (visible && (fly || spinning())) raf = requestAnimationFrame(tick);
      else last = 0;
    };
    const kick = () => {
      if (raf || !visible || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; last = 0; };

    // Country buttons (one line, under the globe)
    const group = document.createElement('div');
    group.className = 'globe-places';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', Site.t('Turn the globe to a place', 'Gira el globo hacia un lugar', 'Tourner le globe vers un lieu'));
    const buttons = pins.map((p, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `place-btn${p.status === 'incoming' ? ' is-incoming' : ''}`;
      b.style.setProperty('--pc', p.color);
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '<span class="place-dot" aria-hidden="true"></span>';
      b.append(p.country);
      b.addEventListener('click', () => { if (Site.sound) Site.sound.play('place', i); select(i); });
      return b;
    });
    group.append(...buttons);
    host.after(group);
    const hint = document.querySelector('.globe-hint');
    if (hint) hint.hidden = false;

    const select = (i) => {
      selected = i;
      hideHello();
      buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      const p = pins[i];
      const lat = clamp(p.lat, 8, 38);
      if (Site.reduced || !visible) { // off screen nothing animates, so jump straight there
        fly = null;
        lon0 = p.lon; lat0 = lat;
        draw();
        return;
      }
      fly = { start: performance.now(), dur: 1100, lon: lon0, lat: lat0, dLon: ((p.lon - lon0) % 360 + 540) % 360 - 180, dLat: lat - lat0 };
      kick();
    };
    const clearSelection = () => {
      selected = -1;
      buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      hideHello();
    };

    // Drag to spin (touch-action: pan-y keeps vertical page scrolling on phones)
    let px0 = 0, py0 = 0;
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      dragging = true;
      fly = null;
      clearSelection();
      px0 = e.clientX; py0 = e.clientY;
      canvas.setPointerCapture(e.pointerId);
      canvas.classList.add('is-dragging');
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const k = 1 / RAD / R;
      lon0 -= (e.clientX - px0) * k;
      lat0 = clamp(lat0 + (e.clientY - py0) * k, -20, 60);
      px0 = e.clientX; py0 = e.clientY;
      draw();
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      canvas.classList.remove('is-dragging');
      resumeAt = performance.now() + RESUME_MS;
      setTimeout(kick, RESUME_MS + 30);
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('lostpointercapture', endDrag);

    // Only animate while on screen and the tab is visible
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) kick(); else stop();
      }).observe(host);
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else kick(); });
    document.addEventListener('site:motion', (e) => {
      if (e.detail.reduced) {
        stop();
        fly = null;
        if (selected < 0) { lon0 = HOME.lon; lat0 = HOME.lat; }
        draw();
      } else {
        kick();
      }
    });

    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(host);
    else window.addEventListener('resize', resize);
    resize();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    kick();

    Site.globe = { select, draw, get view() { return { lon: lon0, lat: lat0, selected, spinning: spinning() }; } };
  };

  Promise.all([
    Site.data,
    fetch('assets/land-mask.txt').then((r) => { if (!r.ok) throw new Error(`land-mask ${r.status}`); return r.text(); })
  ]).then(([data, mask]) => init(data.places, mask))
    .catch((err) => console.error('[globe] could not start', err));
})();
