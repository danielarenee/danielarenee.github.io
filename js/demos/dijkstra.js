/* Fig. 3 · Dijkstra demo on an illustrative Mexico road network.
   Logic carried over verbatim from the previous index.html (main @ 37af535):
   the edge list is parsed into a weighted graph, O(n²) Dijkstra from the
   clicked city, and the shortest-path tree is drawn outward by distance.

   Usage:
     const demo = Demos.dijkstra.mount(container, { reduced });   // interactive
     const art = Demos.dijkstra.mount(container, { reduced, interactive: false, autoplay: false });
     art.play('Mérida');   // preview: draws the tree from a city, no input
     demo.destroy();
*/
(() => {
  const Demos = (window.Demos = window.Demos || {});
  const tr = (en, es, fr) => (window.Site && window.Site.t ? window.Site.t(en, es, fr) : en);
  const ns = 'http://www.w3.org/2000/svg';
  const pop = 'cubic-bezier(.3,1.6,.5,1)';

  // Mexico outline, same geometry as the #mx-outline symbol (viewBox 0 0 576 382).
  const OUTLINE = 'M8.8 13.4 L52.8 9.6 L119.8 37.4 L172.2 37.4 L172.2 28.4 L203.0 28.4 L231.1 51.0 L241.2 72.0 L264.1 84.4 L275.1 69.0 L297.1 68.6 L305.4 77.0 L313.6 90.8 L331.6 114.0 L339.3 136.0 L355.8 143.0 L375.1 145.0 L369.6 172.0 L364.1 220.0 L374.2 250.0 L393.4 280.0 L411.8 290.0 L425.5 301.0 L443.9 295.0 L473.2 291.0 L487.9 280.0 L496.1 267.0 L499.8 244.0 L513.6 238.0 L539.2 233.0 L564.9 236.0 L564.0 247.0 L553.0 260.0 L551.2 280.0 L545.7 299.0 L537.4 294.0 L527.3 306.0 L521.8 307.6 L488.2 307.6 L488.2 319.0 L480.0 319.0 L498.5 342.0 L474.5 342.6 L465.9 359.0 L465.5 373.0 L443.9 352.0 L425.5 340.0 L410.8 341.0 L387.0 351.0 L359.5 340.0 L324.6 328.0 L293.5 312.0 L282.5 305.0 L258.6 298.0 L243.9 282.0 L225.6 256.0 L218.3 234.0 L226.5 225.0 L205.4 200.0 L183.4 174.0 L157.7 152.0 L148.6 130.0 L122.9 106.0 L99.0 84.0 L80.7 40.0 L52.3 29.0 L51.0 44.0 L56.9 60.0 L75.2 84.0 L97.2 119.0 L115.5 146.0 L127.5 168.0 L133.9 180.0 L149.5 200.0 L141.2 206.4 L133.9 192.0 L110.0 176.0 L100.9 168.0 L100.9 152.0 L93.5 139.0 L79.8 130.0 L60.5 121.0 L46.2 107.0 L63.3 109.0 L65.1 102.0 L58.7 91.0 L44.0 72.0 L33.9 62.0 L28.4 52.0 L18.3 40.0 L17.4 27.0 Z';
  const EDGES = 'M10.3 13.8 L75.2 104 L133.7 181.2 M10.3 13.8 L121.8 82.6 M121.8 82.6 L187.3 168.0 M121.8 82.6 L211.1 91.4 M204.7 30.2 L211.1 91.4 M211.1 91.4 L260.3 153.2 M260.3 153.2 L317.1 150.2 M260.3 153.2 L237.3 183.6 M237.3 183.6 L205.2 199.2 M187.3 168.0 L205.2 199.2 M205.2 199.2 L261.4 250.6 M237.3 183.6 L275.5 208.6 M275.5 208.6 L304.8 221.0 M275.5 208.6 L261.4 250.6 M317.1 150.2 L304.8 221.0 M317.1 150.2 L362.1 219.4 M304.8 221.0 L315.7 252.2 M261.4 250.6 L292.0 241.6 M292.0 241.6 L315.7 252.2 M315.7 252.2 L338.8 275.4 M338.8 275.4 L355.8 283.2 M355.8 283.2 L393.8 280.6 M338.8 275.4 L325.0 327.0 M355.8 283.2 L382.8 322.8 M382.8 322.8 L449.0 329.0 M393.8 280.6 L452.5 304.2 M449.0 329.0 L452.5 304.2 M452.5 304.2 L496.5 267.0 M496.5 267.0 L513.2 244.6 M513.2 244.6 L564.0 240.8 M564.0 240.8 L537.4 294.0 M537.4 294.0 L496.5 267.0 M362.1 219.4 L393.8 280.6 M304.8 221.0 L362.1 219.4 M325.0 327.0 L382.8 322.8';
  const CITIES = [
    ['Tijuana', 10.3, 13.8], ['Vizcaíno', 75.2, 104], ['Hermosillo', 121.8, 82.6], ['Ciudad Juárez', 204.7, 30.2],
    ['Chihuahua', 211.1, 91.4], ['Monterrey', 317.1, 150.2], ['Torreón', 260.3, 153.2], ['Culiacán', 187.3, 168],
    ['La Paz', 133.7, 181.2], ['San Luis Potosí', 304.8, 221], ['Guadalajara', 261.4, 250.6], ['León', 292, 241.6],
    ['Querétaro', 315.7, 252.2], ['Mexico City', 338.8, 275.4], ['Puebla', 355.8, 283.2], ['Veracruz', 393.8, 280.6],
    ['Acapulco', 325, 327], ['Oaxaca', 382.8, 322.8], ['Tuxtla Gutiérrez', 449, 329], ['Villahermosa', 452.5, 304.2],
    ['Mérida', 513.2, 244.6], ['Cancún', 564, 240.8], ['Tampico', 362.1, 219.4], ['Mazatlán', 205.2, 199.2],
    ['Durango', 237.3, 183.6], ['Zacatecas', 275.5, 208.6], ['Campeche', 496.5, 267], ['Chetumal', 537.4, 294]
  ];
  const START = [338.8, 275.4]; // Mexico City
  const NOTE = tr('Click a city on the map to see the shortest paths from it. Illustrative network, not the model from the talk.', 'Haz clic en una ciudad del mapa para ver los caminos más cortos desde ahí. Red ilustrativa, no es el modelo de la ponencia.', 'Clique sur une ville de la carte pour voir les plus courts chemins à partir d’elle. Réseau illustratif, ce n’est pas le modèle de la présentation.');
  // City names on screen (the data keeps the English one for Mexico City).
  const shownName = (n) => (n === 'Mexico City' ? tr('Mexico City', 'Ciudad de México', 'Mexico') : n);

  const key = (x, y) => `${+x},${+y}`;
  const make = (tag, attrs) => {
    const el = document.createElementNS(ns, tag);
    Object.entries(attrs).forEach(([name, value]) => el.setAttribute(name, value));
    return el;
  };

  // Graph built once from the edge list.
  const names = new Map(CITIES.map(([name, x, y]) => [key(x, y), name]));
  const pos = new Map();
  const adj = new Map();
  EDGES.split('M').filter((seg) => seg.trim()).forEach((seg) => {
    const pts = seg.split('L').map((pt) => pt.trim().split(/\s+/).map(Number));
    pts.forEach(([x, y]) => {
      const k = key(x, y);
      if (!pos.has(k)) { pos.set(k, [x, y]); adj.set(k, []); }
    });
    for (let i = 1; i < pts.length; i++) {
      const a = key(...pts[i - 1]);
      const b = key(...pts[i]);
      const w = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      adj.get(a).push([b, w]);
      adj.get(b).push([a, w]);
    }
  });
  const shortest = (source) => {
    const dist = new Map([...pos.keys()].map((k) => [k, Infinity]));
    const parent = new Map();
    const open = new Set(pos.keys());
    dist.set(source, 0);
    while (open.size) {
      let u = null;
      open.forEach((k) => { if (u === null || dist.get(k) < dist.get(u)) u = k; });
      open.delete(u);
      adj.get(u).forEach(([v, w]) => {
        if (dist.get(u) + w < dist.get(v)) { dist.set(v, dist.get(u) + w); parent.set(v, u); }
      });
    }
    return { dist, parent };
  };

  Demos.dijkstra = {
    mount(container, opts = {}) {
      const reduced = opts.reduced ?? window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const animate = !reduced;
      const interactive = opts.interactive !== false;

      const wrap = document.createElement('div');
      wrap.className = 'netdemo';
      const map = interactive
        ? make('svg', { class: 'netdemo-map', viewBox: '0 0 576 382', role: 'group', 'aria-label': tr('Illustrative road network between 28 Mexican cities. Choose a city to draw the shortest paths from it.', 'Red carretera ilustrativa entre 28 ciudades de México. Elige una ciudad para dibujar los caminos más cortos desde ahí.', 'Réseau routier illustratif entre 28 villes mexicaines. Choisis une ville pour tracer les plus courts chemins à partir d’elle.') })
        : make('svg', { class: 'netdemo-map art', viewBox: '0 0 576 382', 'aria-hidden': 'true', focusable: 'false' });
      map.appendChild(make('path', { d: OUTLINE, fill: 'currentColor', 'fill-opacity': '.07', stroke: 'currentColor', 'stroke-width': '3.4', 'stroke-linejoin': 'round' }));
      const edges = make('path', { class: 'mx-edges', d: EDGES, fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', opacity: '.7' });
      map.appendChild(edges);
      const layer = make('g', { fill: 'none', stroke: 'currentColor', 'stroke-width': '2.6', 'stroke-linecap': 'round' });
      map.appendChild(layer);
      const nodeGroup = make('g', { class: 'mx-nodes', fill: 'currentColor' });
      // Each city is a keyboard stop: Tab moves between cities, Enter or Space draws its paths.
      const nodes = CITIES.map(([name, x, y]) => make('circle', interactive
        ? { cx: x, cy: y, r: key(x, y) === key(...START) ? '7' : '5', tabindex: '0', role: 'button', 'aria-label': `${tr('Shortest paths from', 'Caminos más cortos desde', 'Plus courts chemins depuis')} ${shownName(name)}` }
        : { cx: x, cy: y, r: key(x, y) === key(...START) ? '7' : '5' }));
      nodeGroup.append(...nodes);
      map.appendChild(nodeGroup);
      const marker = make('circle', { class: 'map-marker', r: '11', fill: 'none', 'stroke-width': '3', visibility: 'hidden' });
      const label = make('text', { class: 'map-label', 'text-anchor': 'middle' });
      map.append(marker);
      if (interactive) map.append(label); // the preview shows no city names
      wrap.append(map);
      if (interactive) {
        const note = document.createElement('p');
        note.className = 'map-note';
        note.textContent = NOTE;
        wrap.append(note);
      }
      container.appendChild(wrap);

      nodes.forEach((c) => {
        c.style.transformBox = 'fill-box';
        c.style.transformOrigin = 'center';
      });
      let current = null;
      let ring = null;
      let raf1 = 0, raf2 = 0;

      const point = (k) => {
        const shown = k || current;
        if (!shown) { label.textContent = ''; return; }
        const [x, y] = pos.get(shown);
        label.textContent = shownName(names.get(shown) || '');
        label.setAttribute('x', Math.min(Math.max(x, 70), 506));
        label.setAttribute('y', y < 44 ? y + 36 : y - 18);
      };

      const draw = (source, anim) => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
        const { dist, parent } = shortest(source);
        const far = Math.max(...dist.values());
        const total = anim ? 2.2 : 0;
        const at = (k) => dist.get(k) / far * total;
        const lines = [];
        layer.replaceChildren();
        parent.forEach((u, v) => {
          const [x1, y1] = pos.get(u);
          const [x2, y2] = pos.get(v);
          const len = Math.hypot(x2 - x1, y2 - y1);
          const line = make('line', { x1, y1, x2, y2 });
          if (anim) {
            line.style.strokeDasharray = `${len} ${len}`;
            line.style.strokeDashoffset = len + 1;
            line.style.transition = `stroke-dashoffset ${at(v) - at(u)}s linear ${at(u)}s`;
          }
          layer.appendChild(line);
          lines.push(line);
        });
        const [sx, sy] = pos.get(source);
        marker.setAttribute('cx', sx);
        marker.setAttribute('cy', sy);
        marker.removeAttribute('visibility');
        if (ring) { ring.remove(); ring = null; }
        if (anim) {
          nodes.forEach((c) => {
            c.style.transition = 'none';
            c.style.transform = 'scale(.45)';
            c.style.opacity = 0.35;
          });
          edges.style.transition = 'none';
          edges.style.opacity = 0.15;
          ring = make('circle', { class: 'dj-ring', cx: sx, cy: sy, r: '8', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' });
          map.appendChild(ring);
          raf1 = requestAnimationFrame(() => { raf2 = requestAnimationFrame(() => {
            lines.forEach((line) => { line.style.strokeDashoffset = 0; });
            nodes.forEach((c) => {
              const t = at(key(c.getAttribute('cx'), c.getAttribute('cy')));
              c.style.transition = `transform .4s ${pop} ${t}s, opacity .3s ease ${t}s`;
              c.style.transform = '';
              c.style.opacity = '';
            });
            edges.style.transition = `opacity .8s ease ${total}s`;
            edges.style.opacity = '';
          }); });
        } else {
          nodes.forEach((c) => { c.style.transition = 'none'; c.style.transform = ''; c.style.opacity = ''; });
          edges.style.transition = 'none';
          edges.style.opacity = '';
        }
        current = source;
        point(null);
      };

      const locate = (e) => {
        const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(map.getScreenCTM().inverse());
        return [p.x, p.y];
      };
      const nearest = (x, y, reach) => {
        let best = null;
        let bestDist = reach;
        pos.forEach(([px, py], k) => {
          const d = Math.hypot(px - x, py - y);
          if (d < bestDist) { bestDist = d; best = k; }
        });
        return best;
      };
      const onMove = (e) => {
        const k = nearest(...locate(e), 36);
        map.style.cursor = k ? 'pointer' : '';
        point(k);
      };
      const onLeave = () => point(null);
      const onClick = (e) => {
        const k = nearest(...locate(e), 60);
        if (k) draw(k, animate);
      };
      const nodeKey = (c) => key(c.getAttribute('cx'), c.getAttribute('cy'));
      const onFocus = (e) => { if (e.target.tagName === 'circle') point(nodeKey(e.target)); };
      const onBlur = () => point(null);
      const onKey = (e) => {
        if (e.target.tagName !== 'circle' || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        draw(nodeKey(e.target), animate);
        point(nodeKey(e.target));
      };
      if (interactive) {
        nodeGroup.addEventListener('focusin', onFocus);
        nodeGroup.addEventListener('focusout', onBlur);
        nodeGroup.addEventListener('keydown', onKey);
        map.addEventListener('pointermove', onMove);
        map.addEventListener('pointerleave', onLeave);
        map.addEventListener('click', onClick);
      }

      // Start from Mexico City; with reduced motion the final tree is shown at once.
      // A preview with autoplay: false waits for play() (e.g. when it scrolls into view).
      if (opts.autoplay !== false || reduced) draw(key(...START), animate);

      const select = (name) => {
        const hit = CITIES.find(([n]) => n === name);
        if (hit) draw(key(hit[1], hit[2]), animate);
      };
      return {
        el: wrap,
        select,
        play(name = 'Mexico City') { select(name); },
        destroy() {
          cancelAnimationFrame(raf1);
          cancelAnimationFrame(raf2);
          map.removeEventListener('pointermove', onMove);
          map.removeEventListener('pointerleave', onLeave);
          map.removeEventListener('click', onClick);
          nodeGroup.removeEventListener('focusin', onFocus);
          nodeGroup.removeEventListener('focusout', onBlur);
          nodeGroup.removeEventListener('keydown', onKey);
          wrap.remove();
        }
      };
    }
  };
})();
