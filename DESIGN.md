# DESIGN.md — danielarenee.github.io, “Paper” redesign

> Brief de diseño para Claude Code. Léelo completo antes de tocar código y vuelve a él en cada fase.
> Referencia visual viva: artboard **E · Paper, round 3** en el canvas “Portfolio concepts — Daniela”
> (https://claude.ai/artifact/WW5wQM9z8wJumWqYJfrD5H). Si este documento y el canvas se contradicen, **gana este documento**.

---

## 0. Qué es y para quién

Portafolio de investigación de **Daniela Renée Ramírez Gutiérrez** (B.Sc. Data Science, UDLAP).

- **Audiencia principal:** comités de admisión de posgrado y posibles supervisores. **Secundaria:** colaboradores académicos y gente de industria (data science).
- **Lo que alguien debe concluir en 5 segundos:** *investigadora joven, rigurosa, internacional, con personalidad propia.*
- **Idea central:** el sitio se lee como un **paper con personalidad**: abstract, figuras numeradas, notas al margen, secciones con §. Lo académico da la estructura; la personalidad sale de su voz, su trabajo real y detalles de México. Nada de decoración genérica.

## 1. Principios (no negociables)

1. **Personal, no plantilla.** La personalidad viene de su contenido real (sus modelos, sus fotos, sus lugares, su voz), no de efectos.
2. **Honestidad cronológica.** Lo confirmado a futuro se marca **“incoming”** con su fecha (INRS, Québec, verano 2027). Lo aspiracional (maestrías aplicadas, programas sin respuesta) **no aparece** como experiencia. Nunca verbos en pasado para algo que no ha pasado.
3. **Cada proyecto tiene su espacio.** Display, no carrusel: todo el trabajo visible de un vistazo; la profundidad vive en la “pantallita” (figure sheet).
4. **Movimiento con propósito.** Transiciones suaves que guían la lectura; todo se apaga con `prefers-reduced-motion`.
5. **Sin clichés de IA.** Ver §10.

## 2. Stack y estructura del repo

- Sigue siendo **estático, sin build**, servido por GitHub Pages. Local: `python3 -m http.server 4173` (ya está en `.claude/launch.json`).
- Trabajar en la rama **`redesign/paper`** creada desde `main`. **No mergear a `main` ni hacer push sin que Daniela lo pida**: el sitio actual sigue en línea mientras tanto.
- Estructura propuesta:

```
index.html            ← solo estructura y marcado semántico
css/site.css          ← tokens + componentes
js/globe.js           ← globo (canvas)
js/sheet.js           ← pantallita de figuras
js/tabs.js            ← pestañas de §2
js/site.js            ← reveal fallback, copy email, init
data/profile.json     ← nombre, abstract, preguntas, KPIs, links
data/research.json    ← proyectos de §1
data/beyond.json      ← pestañas de §2
data/places.json      ← lugares del globo
assets/land-mask.txt  ← máscara de tierra para el globo (ver §6.3)
lens/                 ← fotos existentes (no borrar)
```

- **El contenido vive en `data/*.json`** para que agregar un proyecto, una charla o un honor sea editar una entrada, no HTML. Renderizar con JS vanilla, **pero** el HTML base debe incluir el contenido esencial (nombre, abstract, títulos de proyectos) para SEO y sin-JS; el JS lo enriquece.
- Conservar: `favicon.*`, `apple-touch-icon.png`, `og-image.jpg`, `robots.txt`, `sitemap.xml`, `404.html`, el JSON-LD de perfil (`application/ld+json`), `portrait-daniela.jpg`, `lens/*`.

## 3. Tokens

### Color
| Token | Valor | Uso |
|---|---|---|
| `--paper` | `#FBFAF7` | fondo |
| `--surface` | `#FFFFFF` | tarjetas, sheet |
| `--ink` | `#111318` | texto principal |
| `--ink-2` | `#2A2E38` | texto de lectura |
| `--muted` | `#4B505C` | metadatos (≥4.5:1 sobre `--paper`) |
| `--muted-2` | `#6A6E79` | etiquetas mono pequeñas |
| `--line` | `#E3E1D8` | bordes |
| `--line-2` | `#DAD6CB` | bordes de botones |
| `--blue` | `#2448C9` | acento de marca: “Hola!”, superíndices, firma, años en Honors |
| `--accent` | `#C2410C` | “say hola”, detalles cálidos (texto) |
| `--accent-bright` | `#E4572E` | solo gráficos/marcas grandes, nunca texto pequeño |

**Color por proyecto/lugar** (cada figura conserva su color en tarjeta, sheet y globo):
| | color | tint |
|---|---|---|
| KAUST · SIRC | `#0F766E` | `#EAF4F2` |
| Redes de carreteras | `#1E3A8A` | `#EEF1F8` |
| POMDP | `#6D28D9` | `#F3EFFC` |
| Río Atoyac | `#B45309` | `#FBF1E6` |
| Colorscore (side quest) | `#BE123C` | `#FCEEF1` |
| Globo: México / Saudi Arabia / Canada | `#1E3A8A` / `#0F766E` / `#C2410C` (Canada hueco = incoming) | |

### Tipografía
- **Figtree** (400/500/600) para todo el texto (antes Geist; cambiada en dic 2026 porque es más redondita y cercana). **Geist Mono** (400/500) para etiquetas, metadatos, nav, botones.
- **Prohibido:** Instrument Serif u otra serif condensada/alargada, letra a mano, Inter/Space Grotesk genéricos.
- Escala: H1 `clamp(44px, 5.2vw, 76px)` / 600 / tracking `-0.045em` · H2 de sección 44px / 600 / `-0.035em` · títulos de figura 32px / 600 · cuerpo 17–20px / 1.55–1.6 · etiquetas mono 11–13px, `letter-spacing .08–.12em`, MAYÚSCULAS.

### Forma y espacio
- Contenedor `max-width: 1240px`, padding lateral 32px.
- Radios: tarjetas 20px, sheet 20px, pills 999px, postal 6px.
- Sombras solo en hover y overlays: `0 30px 70px -40px rgba(17,19,24,.5)`.
- Targets táctiles ≥ 44px.

## 4. Arquitectura de la página

Header sticky → **§0 Hero/Abstract** (+ globo) → **§1 Research** → **§2 Beyond research** (pestañas) → **Postal “Say hola”**.

### 4.1 Header
`daniela_renée/ preprint v3` a la izquierda (mono). Nav: una línea con un punto por sección (abstract · research · beyond · mentoring · say hola, este último en `--accent`). La línea se llena hasta la sección donde vas y ese punto se rellena (`aria-current`, en `site.js`). En celular (≤740px) solo puntos, más el nombre de la sección actual. Fondo translúcido con blur, borde inferior `--line`.

### 4.2 Hero (§0)
Dos columnas que se apilan en móvil:
- **Izquierda:** H1 **“Hola, I’m Daniela Renée!”** (a todo el ancho del hero, en una línea en escritorio), todo en `--ink`, “Hola,” incluido (cambio de Daniela, 30 dic 2026; antes “Hola!” aparte + “I’m Daniela Renée”) → línea gris con pin “Puebla, Mexico” y birrete “B.Sc. Data Science, UDLAP” (`.hero-meta`) → abstract corto (sin etiqueta `ABSTRACT` desde el 31 dic 2026; la línea con puntos ya dice “abstract”) en su voz (texto de Daniela, 31 dic 2026):
  > I love math and statistics, and their applications across disciplines, especially where they meet biology¹. I’m most drawn to problems in public health and the environment.
  > Right now I’m a Data Science Intern at Pfizer U.S. Next summer, I’m flying to Québec² to do research (and to improve my French along the way).
  
  → `QUESTIONS I’M WORKING ON` (3 preguntas con flecha del color de su proyecto) → pills: **email me** (negra), Scholar, GitHub, LinkedIn → notas al margen (mono 12px): ¹ microbiología “for fun” (enlaza a lens), ² INRS vía Mitacs Globalink, verano 2027.
- **Derecha:** el **globo** (§6.3), máx. 380px, con 3 botones de país **en una sola línea** (México · Saudi Arabia · Canada) y caption `Fig. 1 · where the research happens…`.

### 4.3 Franja de KPIs
`<dl>` en grid de 5, borde superior `--ink`: **B.Sc. Data Science** (UDLAP, Puebla) · **2027** (expected graduation) · **9.9 / 10** (GPA) · **Top 15%** (Honors Program) · **Pfizer U.S.** (Data Science Intern). Etiqueta mono arriba, valor 26px/600, nota 13px.

### 4.4 §1 Research
Solo investigación. Una **fila grande por proyecto**, alternando lado de la ilustración (`row` / `row-reverse`), toda la fila clicable (`<a>` o `<button>` según semántica) → abre la sheet.

Cada fila: panel con tint + ilustración SVG (≈16:10) | texto: `FIG. n · LUGAR` + estado en color, título, una línea, `open fig. n →`.

Orden y contenido (ver `data/research.json`):
1. **Fig. 2 · KAUST · PREPRINT · UNDER REVIEW**: *Compartmental models with infection-driven immune escape*.
2. **Fig. 3 · UDLAP · PRESENTED OCT 2026**: *Constructing inter-city road connectivity networks* (con Héctor Maravillo).
3. **Fig. 4 · UDLAP · HONORS THESIS · ONGOING**: *Optimal pollution control with POMDPs*.
4. **Fig. 5 · UDLAP · IN PROGRESS**: *Wastewater treatment for the Río Atoyac basin*.

**Ilustraciones:** SIRC = curvas S/I/C con la infección oscilando dentro de una *instability band* sombreada; Atoyac = río con 3 estaciones y barras de calidad del agua; Redes y POMDP = las versiones simples del concepto D (grafo con nodo resaltado; árbol de decisión). Trazo limpio y consistente, `currentColor` = color del proyecto, acentos en `--accent-bright`.

### 4.5 Figure sheet (“pantallita”)
Overlay modal al abrir una figura:
- Scrim `rgba(17,19,24,.5)` (es un `<button>` “Close figure”); sheet blanca `max-width: 920px`, scroll interno, radio 20px.
- Barra superior tipo ventana: nombre de archivo mono (`fig-2_kaust.pdf`) + botón × (44×44).
- Ilustración grande sobre su tint, **o la demo interactiva** si el proyecto la tiene (§6.4) → metadatos → título 36px → **pregunta de investigación** con borde izquierdo de su color → grid `WHAT I DID` / `METHODS` → pills de links (preprint, code, slides, cite…).
- Accesibilidad: `role="dialog"`, `aria-modal`, foco atrapado, **Esc cierra**, devolver foco a la fila. URL con hash `#fig-2` para compartir y abrir directo.

### 4.6 §2 Beyond research (pestañas)
`role="tablist"`; pills negras si están activas. El panel entra con fade-up de 0.4s. Pestañas:
1. **Side quests**: Colorscore (tarjeta grande con ilustración; etiqueta `BUILD · CSC2025 · 1ST PLACE NATIONALLY, ACCESSIBILITY`). Aquí van las cosas que construye fuera del research.
2. **Writing & talks**: charla de redes (slides, oct 2026), póster de biorremediación de para-nitrofenol (dos congresos), artículos: algoritmos de ruta más corta, Worldcoin y privacidad biométrica (periódico estudiantil UDLAP), feminización de la IA y asistentes virtuales (revista *Contexto*). Chip de idioma o formato (ES / EN / SLIDES).
3. **Honors**: lista con año grande en `--blue`: CSC2025 1er lugar nacional, KAUST Applied Mathematics School (2025), beca Fundación Telmex–Telcel (2024–presente), Honors Program UDLAP (top 15%).
4. **Leadership**: School of Sciences Student Representative (2026–27), presidenta de la Mesa de Data Science (organizó el II Congreso Nacional de Ciencia de Datos, oct 2025), Micron Global Women’s Mentorship (abr 2026), moderadora del panel por el Día Internacional de la Mujer y la Niña en la Ciencia (feb 2026), jueza de ExpoScience (feb 2026).
5. **Through my lens**: las fotos de `lens/` como polaroids (inclinación leve en hover) con sus captions originales, en una tira que se mueve sola y que también puedes mover tú: arrastrarla o hacer swipe de lado (con impulso que se funde de vuelta en el movimiento lento), botones ← → (una foto por clic) y flechas del teclado. Hover o foco la detienen; clic levanta una foto. Con *reduced motion* no se mueve sola, solo cuando tú la mueves.

*(Updates se eliminó a propósito.)*

### 4.7 Postal final (“Say hola”)
Reinterpreta la postal del sitio original. Fondo `#F1EFE8`; tarjeta-postal blanca con divisor punteado vertical:
- **Izquierda:** H2 “Say hola”, línea de agradecimiento (**pendiente: texto de Daniela**), firma *¡gracias!* en `--blue`.
- **Derecha:** su azulejo de Talavera original (SVG de pétalos, enlazado a “What is Talavera?”) + timbre punteado `--accent` con silueta de México y “MÉXICO”; lista de dirección: Email (con botón **copy** → “copied!”), GitHub, LinkedIn, Scholar.
- Crédito: `Daniela Renée Ramírez Gutiérrez · Data Science, UDLAP` · `hecho en México`.

Es el **único** lugar donde aparece Talavera.

## 5. Movimiento

| Qué | Cómo |
|---|---|
| Reveal al hacer scroll | `@keyframes rise {from{opacity:0; transform:translateY(32px)}}` con `animation-timeline: view(); animation-range: entry 0% entry 38%` dentro de `@supports`. **Fallback:** IntersectionObserver que agrega `.is-in`. El estado final siempre es el estilo base (nada empieza oculto sin JS). |
| Hover en fila de research | `translateY(-6px)` + sombra; la ilustración escala a 1.05; la flecha avanza 4px. `cubic-bezier(.2,.8,.2,1)`, 0.45s. |
| Sheet | scrim fade 0.3s; sheet `translateY(18px) scale(.96) → none` 0.42s. |
| Pestañas | panel fade-up 0.4s. |
| Polaroids | `rotate(-1.5deg) translateY(-6px)`. |
| Globo | rotación lenta automática; se detiene al arrastrar; vuelo suave al elegir país. |
| **Reduced motion** | sin animaciones ni transiciones; globo estático centrado para que se vean los 3 lugares; el vuelo salta directo. Escuchar el `change` del media query. |

## 6. Interacciones

### 6.1 Copy email
`navigator.clipboard.writeText`, etiqueta “copied!” por 1.8s, con fallback silencioso.

### 6.2 Sheet
Ver §4.5. Una sola instancia que se llena desde `research.json`.

### 6.3 Globo (`js/globe.js`)
- `<canvas>` a 2× DPR, proyección **ortográfica**, inclinación ~22°.
- **Tierra en puntos:** máscara de 72×144 celdas (2.5°) generada de Natural Earth *lowres*, guardada en base64 (`assets/land-mask.txt`, ~1.7 KB). Muestrear con espaciado de longitud ∝ 1/cos(lat) para que los puntos queden uniformes. Opacidad de cada punto según su profundidad.
- **Pins:** México (UDLAP, 19.05° N, 98.28° W), Saudi Arabia (KAUST, 22.31° N, 39.10° E), Canada (INRS, 46.81° N, 71.21° W, **hueco = incoming**). Las etiquetas muestran **el país**, no la ciudad.
- **Arcos** de gran círculo (slerp) México→Saudi Arabia (sólido, teal) y México→Canada (punteado, `--accent`). Elevación pequeña (≤ 7%). **Visibilidad calculada sobre el punto sin elevar** y recorte (`clip`) a un círculo apenas mayor que la esfera, para que las líneas no se “buggeen” en el borde.
- Arrastrar con pointer events (`touch-action: pan-y` para no romper el scroll en móvil); los botones de país hacen *fly-to*.
- `aria-label` descriptivo; la caption repite la información en texto.

### 6.4 Demos dentro de la sheet (vienen del sitio original)
Reutiliza el código que **ya existe en el `index.html` actual de `main`**. No lo reinventes: extráelo a módulos y re-estilízalo con los tokens nuevos.
- **Fig. 2 (SIRC):** el plot interactivo con el slider de *mutation feedback* y la *instability band* sombreada (“Play with the model”). En la sheet reemplaza la ilustración estática; en la fila de §1 se queda la ilustración SVG.
- **Fig. 3 (redes):** el mapa/red de México donde al hacer clic en una ciudad se dibujan los caminos más cortos (Dijkstra), con su nota “Illustrative network, not the model from the talk”.
- **Fig. 2 también:** el toggle **cite** del original (BibTeX en un `<pre>` con botón copy).
- Las demos se inicializan **al abrir** la sheet y se destruyen al cerrarla (sin `requestAnimationFrame` corriendo en segundo plano). Respetan reduced motion: sin animación de dibujo, estado final directo.
- Controles accesibles: el slider es un `<input type="range">` con `<label>`; la red acepta teclado (Tab entre ciudades, Enter para seleccionar).

## 7. Modelo de contenido

```jsonc
// data/research.json
[{
  "id": "fig-2", "fig": 2, "where": "KAUST", "status": "Preprint · under review",
  "color": "#0F766E", "tint": "#EAF4F2", "viz": "sirc",
  "title": "Compartmental models with infection-driven immune escape",
  "short": "What happens to an epidemic when infection itself drives the mutations that let a pathogen escape immunity?",
  "question": "How do infection and immunity shape epidemic dynamics?",
  "did": "…", "methods": ["Compartmental ODEs", "Stability analysis", "Mathematica", "Python"],
  "links": [{ "label": "preprint", "href": "TODO" }, { "label": "model code", "href": "TODO" }, { "label": "cite", "action": "bibtex" }]
}]
```
`beyond.json` = `{ sideQuests[], writing[], honors[], leadership[], lens[] }`. `places.json` = `[{country, institution, lat, lon, status: "done" | "incoming", when}]`.

**Reglas de contenido:** inglés con toques en español (“Hola!”, “Say hola”, “¡gracias!”, “hecho en México”). Todo lo que hoy es borrador está marcado `TODO` en el JSON para que Daniela lo reescriba con su voz.

## 8. Accesibilidad
- Texto ≥ 4.5:1 (incluidas las etiquetas mono grises).
- Controles reales (`<button>`, `<a href>`); nada de `onclick` en `div`.
- Pestañas con flechas ←/→, `aria-selected`, `aria-controls`.
- Sheet con foco atrapado y Esc.
- SVGs decorativos con `aria-hidden`; fotos con `alt` descriptivo.
- Probar a 375px: hero apilado, botones del globo en una línea (reducir padding si hace falta), filas de research apiladas.

## 9. Rendimiento y SEO
- Solo Figtree y Geist Mono (`display=swap`, preconnect). Sin librerías de JS.
- Fotos: usar los `lens-*-t.jpg` como miniaturas y los grandes solo en la sheet/lightbox; `loading="lazy"`.
- Mantener metadatos, OG image, JSON-LD, sitemap y robots. Actualizar la descripción de `<meta>` con el nuevo abstract.

## 10. Qué NO hacer
- ❌ Serif alargada/condensada (Instrument Serif y similares), letra a mano.
- ❌ Gradientes decorativos, orbes, grano, retícula hexagonal, “glass”.
- ❌ Talavera fuera de la postal (nada de franjas ni azulejos girando).
- ❌ Simulación de partículas / agentes en el hero.
- ❌ Carrusel para el trabajo.
- ❌ Inventar datos: fechas, cifras, resultados o citas que no estén en el sitio original o aquí.
- ❌ Emojis como íconos.
- ❌ Modo oscuro (por ahora). Quitar el toggle “darkroom” y su CSS.

## 11. Lo que se trae del sitio original
- ✅ Bio y “Questions I’m working on” (reescritos en el abstract).
- ✅ Perfil académico → franja de KPIs.
- ✅ Los 4 proyectos con sus links reales (preprint, model code, analysis repo, slides PDF).
- ✅ Sharing science → Writing & talks. Honors, liderazgo, Through my lens → pestañas.
- ✅ La postal “Say hola” con Talavera, timbre de México y copy-email.
- ✅ SEO, favicons, OG, 404.
- ✅ Las demos interactivas (slider SIRC, red con Dijkstra) y el toggle de cita → dentro de las sheets de Fig. 2 y Fig. 3 (§6.4).
- ✅ Links del sitio del congreso y posts de LinkedIn → como links en las tarjetas de Leadership.
- ❌ **Se van:** modo oscuro “darkroom”, retrato en la página, timeline de Updates, polaroid del hero, retícula hexagonal, orbe, N(μ, σ²) decorativo. (`portrait-daniela.jpg` se queda en el repo porque lo usa la OG image/JSON-LD.)

## 12. Plan de implementación (una fase por sesión de Claude Code)
1. **Base:** rama `redesign/paper`; separar CSS/JS; tokens; header; contenido a `data/*.json`; HTML semántico con contenido esencial.
2. **Hero + KPIs + globo.**
3. **§1 Research:** filas, ilustraciones SVG, sheet (hash routing, foco, Esc) y las demos reales + cite dentro de Fig. 2 y Fig. 3 (§6.4).
4. **§2 Beyond research:** pestañas y sus 5 paneles.
5. **Postal final + copy email.**
6. **Movimiento y reduced motion.**
7. **QA:** responsive (375 / 768 / 1280 / 1440), contraste, teclado, Lighthouse, links reales, revisar cada `TODO`.

Al terminar cada fase: levantar el servidor local, revisar visualmente y resumir qué cambió. **No hacer commit, push ni merge sin que Daniela lo pida.**

## 13. Abierto / TODO de Daniela
- [x] Texto de agradecimiento de la postal (ronda 2: “Thanks for stopping by! …”).
- [ ] Descripciones cortas y *What I did* de cada proyecto (revisar los borradores).
- [ ] Links reales: Scholar, preprint, model code, slides, analysis repo.
- [ ] Confirmar el texto del BibTeX (venue/estado actual del paper).
- [ ] ¿Otros side quests además de Colorscore?

## 14. Cambios de Daniela sobre el MVP (30 dic 2026, ronda 2)
Mandan sobre lo de arriba donde choquen.
- **Hero:** abstract nuevo en dos párrafos (añade “public health and the environment” y “I’ll be conducting research in Québec”), abstract y preguntas más chicos. En pantallas ≥1024 px el globo sube junto al nombre.
- **KPIs:** Degree (UDLAP · class of 2027), GPA, **Rank 1st in my cohort**, Honors Program, Currently. Se quita “Expected 2027 graduation”.
- **§1:** filas más bajas. La ficha abre en la descripción; la demo va abajo en “Play with the model” y más chica (600 px). La línea de autores es solo de personas (coautores / supervisor / líder del grupo); el contexto (VSRP, fechas) va dentro de *What I did*.
  - Fig. 2: *What I did* con el texto de Daniela (KAUST, mayo–agosto 2026, Prof. David Ketcheson, Numerical Mathematics group).
  - Fig. 3: el mapa de red es la ilustración de la fila (se dibuja al entrar en pantalla y cambia de ciudad al pasar el mouse, sin nombres de ciudades); ya no está dentro de la ficha. Estado: “manuscript in preparation”. Sin “With Héctor Maravillo” en la fila.
  - Fig. 5: grupo liderado por la Dra. Daniela Cortés Toto; también *clustering* de contaminantes para diseñar el plan de tratamiento. Sin “water quality by station”.
  - Fig. 6 (nueva, en construcción, no abre ficha): Mitacs Globalink en INRS, Data Science and Environmental Science lab con Prof. Fateh Chebana, clima y salud pública.
- **§2:** pestañas como barra segmentada grande. “Side quests are things I build…” va fuera de la tarjeta. Colorscore dibujado como app en iPad (círculos azules vs triángulos amarillos, marcador, switch “Shapes”), fondo gris claro; el hackatón (CSC2025) se describe ahí y sale de Honors. Writing usa formatos (Talk slides, Poster, Newspaper article, University journal article). Honors con años chicos. “Leadership & community” en dos líneas de tiempo, textos reescritos. Through my lens: tira de polaroids que se desliza sola; clic = se detiene y levanta la foto; con *reduced motion* queda quieta y se desliza a mano. Nueva foto: presentando Colorscore.
- **Postal:** sin “¡gracias!” ni Scholar; texto “Thanks for stopping by!…”; vuelve la animación de la Talavera (florece al verse, inclinada, se mueve al pasar el mouse); pie solo “Daniela Renée”, sin “hecho en México”.
- **Cursor:** bolita + aro que la sigue; crece sobre lo clicable, punteado sobre el globo, onda al hacer clic. Solo con mouse y sin *reduced motion*.
- Menos texto chiquito en mono: se quitaron las líneas de meta confusas en §2.


### Ronda 3 (30 dic 2026)
- **§1:** cada ilustración se dibuja una sola vez al aparecer, simple: las curvas se trazan de izquierda a derecha, el árbol del POMDP aparece por niveles, el río se dibuja y las barras crecen. Con *reduced motion* (o sin JS) se ven terminadas.
- **Postal:** se quitó el sello “MÉXICO”; queda solo la Talavera.
- **§3 Mentoring (nuevo, antes de Say hola):** para estudiantes de Latinoamérica que aplican al extranjero: encontrar programas, revisar CV/SOP y dudas del proceso. Lista de programas a los que fue aceptada (KAUST AMS, KAUST VSRP, Mitacs GRI, OIST Research Internship, UBC Outstanding International Student Scholarship, “and more soon”) como sellos punteados. CTA: correo con asunto “Mentoring”. Contenido en `data/profile.json` → `mentoring`.
- **Header:** en teléfonos (≤420px) se oculta “§0” para que quepa §3; el nombre ya regresa arriba.
- **Pendiente de decidir:** boletos tipo *boarding pass* (México → Arabia Saudita → Canadá → Francia) como alternativa al globo; solo se mostró un preview, el sitio no cambió.

### Ronda 4 (30 dic 2026)
- **§3 Mentoring:** también para estudiantes de prepa. Sin 01/02/03: lista simple de viñetas (programas, CV/SOP, portfolio y LinkedIn, networking y escribir a profes, empezar a investigar y ferias como ExpoCiencias). Sin “en español o en inglés”; botón “escríbeme”. Los programas admitidos son boletos MEX → país (SAU, CAN, JPN) con ciudad; el último, punteado, “and more soon”. Francia no aparece todavía.
- **Cursor:** aro más chico (26px).
- **Postal:** “…or just to say hi.”
- **§2:** Community suma “Panelist, Science Connection Program · UPAEP” (jun 2025, fecha tomada del ID del post de LinkedIn). Through my lens suma la foto del póster de bacterias que degradan p-nitrofenol (caption por revisar).
- **Por pensar:** si el globo se queda con 3 lugares; cómo presentar el proyecto de biorremediación (p-nitrofenol) con fotos; favicon con una caricatura de Daniela con lentes en blanco y negro.

### Ronda 5 (30 dic 2026)
- **Ícono del sitio:** el dibujo de Daniela hecho por ella (crayón, rizos, lentes, ojos cerrados, rubor rosa), fondo transparente. `favicon.svg`, `favicon.ico` (16/32/48), `favicon-96.png`, `apple-touch-icon.png` (180, fondo papel), `doodle.webp` (360 px, postal). URLs con `?v=4`. El dibujo también va en el header (botón a la derecha del menú; dice una frase de `profile.json → says` en cada hover o tap) y en la postal "Say hola".
- **§3 Mentoring:** “Reviewing your CV…”, “Curating your portfolio and LinkedIn”, “¡te puedo ayudar!”. Boletos horizontales (~320×130) encimados en filas de tres: el talón “admit one” queda bajo el boleto anterior; el que está bajo el mouse sube al frente. Todo el boleto es link a la página oficial del programa (KAUST AMS, VSRP, Mitacs GRI, OIST, UBC). En celular la fila se desliza de lado.
- **Banner de LinkedIn (`og-image.jpg`):** sin foto: "Daniela Renée" (sin apellidos), frase del abstract, las figuras 2, 4 y 5 como tarjetas encimadas y el dibujo de Daniela grande, asomándose desde abajo a la izquierda. Sin "Research portfolio" ni la URL. `?v=3`.
- **404:** "Fig. 404 · page not found": una figura vacía (marco punteado, ejes sin datos, "no data") con el dibujo asomándose; dice una frase en cada hover o tap (lista dentro de `404.html`). Botón de regreso a la página principal.
- **Frases de los dibujitos:** `profile.json → says` (header: "hola" en español, inglés, francés, árabe, alemán, chino y portugués, cada uno con su `lang`) y `postcardSays` (postal); cada hover o tap dice la siguiente. En la postal el dibujo tiene los ojos abiertos (`doodle-open.webp`) y los cierra mientras habla (`doodle-closed.webp`, mismo encuadre); las frases largas van en dos líneas (17ch, `text-wrap: balance`).
- UBC se llama “Outstanding International Student Award” (nombre oficial). VSRP enlaza a admissions.kaust.edu.sa/study/internships.

### Ronda 6 (30 dic 2026)
- **Ícono:** sin insignia circular; solo la figura, más grande y con trazos irregulares, rizos más bajos y borde blanco tipo sticker (se ve en pestañas claras y oscuras). URLs `?v=3`.
- **Boletos:** en pantallas ≥700px forman un zigzag horizontal de lado a lado (siete medias columnas: arriba, abajo, arriba…), sin hueco a la derecha. En celular siguen como fila que se desliza.
- **Espacios:** menos aire entre §3 y Say hola. En la postal, entre 860 y 1120px la etiqueta va arriba del valor para que el correo no se parta.

### Ronda 7 (30 dic 2026)
- **Correo:** hola@danielarenee.me en el hero, en Mentoring (asunto “Mentoring”) y en la postal (Cloudflare Email Routing).
- **§3:** dos columnas como antes: a la izquierda la pregunta en dos líneas (“Starting out in research, or” / “applying abroad from Latin America?”), debajo “I’ve been there, and I’d love to help.”, el párrafo en español y el botón; a la derecha los bullets. El tamaño de la pregunta sigue el ancho de su columna (unidades de contenedor) para que la línea 2 siempre quepa. En celular 24px y las líneas fluyen solas.
- Mitacs GRI = Globalink Research Internship (confirmado).

### Ronda 8 (30 dic 2026)
- Fig. 3: “We presented it…”. Fig. 5: “Dr. Daniela Cortés Toto” (en inglés).
- Hoja de proyecto: la lista de chips se llama **Keywords** (antes Methods).
- Fig. 2 · “Play with the model”: la gráfica usa todo el ancho de la hoja (viewBox de 600 a 860 de ancho según el espacio, siempre 250 de alto).
- §3: “…estancias de investigación o universidades en el extranjero”.
- Hero: el mundo baja 44px (margin-top -28px → 16px); el abstract se queda en clamp(16.5px, 1.25vw, 18px).
- Fig. 1: al picar un país, el mundo gira y aparece un saludo local escrito en mono, del color del país, curveado alrededor del pin (sin recuadro): Mexico “¡Hola!” por abajo, Canada/Québec “Bonjour!” por arriba; Saudi Arabia “مرحبا!” va recto sobre el pin porque el texto en curva separa las letras árabes. Se va al arrastrar el mundo o al elegir otro país. Datos en `places.json` → `hello` (`text`, `lang`, `side`).
- Cursor: sobre las tarjetas de §1 aparece un solo “click me” en mono azul abrazando el círculo y girando despacio.
- Saludo y “click me”: Geist Mono solo se carga en 400/500, así que van en 500 (con 600 Chrome inventaba una negrita letra por letra y bailaban). Curva del saludo r = 60. CSS y JS llevan `?v=2` para saltar la caché de 10 min de GitHub Pages; súbelo cuando cambien.
- **Ventanita de figura (sheet), dic 2026:** 1120 px. Arriba solo "Fig. N" y el título. Izquierda: pregunta, What I did y los botones al final. Derecha: ficha técnica (Where, When, Status con punto de color, People, Venue, Keywords) con filas entre líneas finas, solo con los campos que tiene cada proyecto en `research.json`. BibTeX abre a lo ancho abajo.
- **KPIs (dic 2026):** se quitó la franja de KPIs de la página (Degree, GPA, Rank, Honors Program, Currently) a pedido de Daniela. Los datos siguen en `data/profile.json` → `kpis` por si se quieren usar después.
- **GPA y rank (dic 2026):** ya sin KPIs, viven en Honors → “Honors Program, UDLAP”: “1st in my cohort, with a cumulative GPA of 9.9 / 10.”
- **Notas (en preparación):** página aparte en `/notes/` (no es parte del scroll). Botón “mis notas →” junto a “escríbeme” en §3 Mentoring. Una columna angosta, botón EN | ES, lista simple y notas con caja para copiar. Por ahora `/notes/` es una página “en construcción” (noindex). El demo con una nota de ejemplo vive en `.review/notes-demo/` (no se publica).
- **Abstract:** en negritas (600, `--ink`) “data science”, “biology”, “public health” y “environment”.
- **Fotos de lens (dic 2026):** un solo tono para las 7, menos cálido que antes: las 1–5 perdieron un poco de calidez y las 6–7 ganaron un poco (+saturación leve). Miniaturas `?v=3`.
- **Puntos del header:** 11 px (10 px en teléfonos).
- **Botones de correo:** además de abrir el mailto, copian `hola@danielarenee.me` y lo muestran debajo del botón (“copied:” / “copiado:”), porque sin app de correo el mailto no hace nada.
- **Pie:** “© {año} Daniela Renée”; el año se pone solo con JS (fallback 2026).
- **Vista previa al compartir (og:title):** “Daniela Renée”.
- **Tipografía (dic 2026):** Figtree en lugar de Geist para el texto; Geist Mono se queda. También en 404 y /notes/. La imagen de vista previa (`og-image.jpg?v=4`, fuente `.review/og/og-f.html`) también va en Figtree.
- **Hero (31 dic 2026):** línea `.hero-meta` bajo el nombre (Puebla, Mexico · B.Sc. Data Science, UDLAP) y abstract nuevo en voz de Daniela. Términos en negrita: math, statistics, biology, public health, environment.
- **Avatar del header (31 dic 2026):** al pasar el mouse se ladea a la izquierda, la siguiente vez a la derecha, y así (`.face.tilt-right`).
- **Tarjetas de research (31 dic 2026):** entran una vez desde el lado de su dibujo (40 px, ~0.7 s, `--ease`) y luego su dibujo se dibuja solo; en celular (< 860 px) solo suben 24 px; con movimiento reducido, quietas. Ya no usan el `.reveal` genérico. Demo en `.review/demo-research/`.
- **Globo (31 dic 2026):** la línea México → Arabia Saudita curva hacia el sur (`"bend": 0.6` en places.json) para no chocar con la de Canadá. `globe.js` acepta `bend` y `from` por lugar.
- **Nombres del globo (31 dic 2026):** cada nombre va en el primer lado por donde no pasa ninguna línea (su lado normal, el otro, arriba o abajo; el lado del saludo al final), así ninguna línea tapa un nombre aunque el globo gire.
- **Agendar llamada (31 dic 2026):** botón “agenda una llamada →” en Mentoring (entre “escríbeme” y “mis notas”) que lleva a `/agenda/`, página en construcción (EN/ES, `noindex`, usa `notes.css`/`notes.js`). Cuando Daniela tenga su link de Google Calendar o Cal.com, el botón apunta ahí (↗) y puede volverse el principal.
