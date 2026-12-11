// noprotect
/* ==========================================================================
   MULTIMEDIA ARCADE · DESIGN.exe  —  versión p5.js
   Todo se dibuja en el canvas con coordenadas de diseño fijas (DW x DH)
   y se escala para entrar en la ventana.
   ========================================================================== */

// ---------- Medidas de diseño ----------
// (DH ya no incluye el panel de cámara: el gabinete se escala más grande)
const DW = 1226, DH = 1176, CX = 608;
const SX = 140, SY = 158, SW = 936, SH = 702;         // pantalla CRT

// ---------- Colores ----------
const C = {
  bg: '#0a0710', fg: '#f3ecf8', muted: '#a59bbd',
  violet: '#9b4dff', magenta: '#ff10bf', cyan: '#14d4ff', lime: '#98f03a', amber: '#ffb52b',
  metal: '#363642', metalDark: '#14141b', screen: '#05040c'
};

// ---------- Textos de los TPs (se usan en INTRODUCCIÓN y en TRABAJOS) ----------
const TP_TEXTS = [
  'desarrollamos un juego de misterio, donde el jugador era un detective que debía descubrir quién había asesinado a un integrante de la familia Varela mediante pistas.',
  'realizamos un videomapping interviniendo sobre un edificio, transformando su arquitectura y proyecciones con una estética eléctrica.',
  'creamos un espacio de desahogo donde una persona puede expresarse libremente, mientras unas partículas reaccionaban a su voz y movimientos, generando una obra visual única.'
];
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);

// ---------- Contenido multimedia de cada TP (imágenes + parte reproducible) ----------
// Las imágenes y el video van en la carpeta "assets" (tp1-1.jpg … tp3-4.jpg y tp2.mp4).
// kind 'iframe' = sketch de p5.js jugable · kind 'video' = video.
// btn = texto del botón (al final del scroll) que abre la pantalla grande · hint = texto de ayuda en esa pantalla.
// Imágenes de proceso (van primero, en este orden) + las imágenes finales ya existentes.
const TP_PROCESO = [
  ['tp1-proceso-1', 'tp1-pasillo', 'tp1-proceso-4'],
  ['tp2-proceso-1', 'tp2-proceso-2', 'tp2-proceso-3'],
  ['tp3-proceso-3', 'tp3-proceso-4', 'tp3-proceso-1', 'tp3-proceso-2']   // Contención y Expresión primero
];
const tpImgs = n => [].concat(
  TP_PROCESO[n - 1].map(f => 'assets/' + f + '.jpg'),
  [1, 2, 3, 4].map(k => 'assets/tp' + n + '-' + k + '.jpg'));
const TP_MEDIA = [
  { kind: 'iframe', url: 'https://editor.p5js.org/vmanieri/full/CYkq9bK-O', btn: 'JUGÁ EL JUEGO', hint: 'Hacé clic en el juego para jugar.', iw: 600, ih: 492, imgs: tpImgs(1) },
  { kind: 'video', url: 'assets/tp2.mp4', btn: 'REPRODUCÍ EL VIDEOMAPPING', hint: 'Dale play para ver el videomapping.', imgs: tpImgs(2) },
  { kind: 'iframe', url: 'https://editor.p5js.org/flor.jaime19/full/eimC2xaaM', btn: 'ENTRÁ A LA EXPERIENCIA', hint: 'Hacé clic en la obra para interactuar.', imgs: tpImgs(3) }
];

// ---------- Secciones ----------
// Cada tarjeta: card(título, subtítulo, descripción larga, [lista de detalles], media opcional)
// Cada tarjeta abre su propia pantalla de detalle.
const card = (title, desc, info, points, media) => ({ title, desc, info, points, media });
const SECTIONS = [
  { id: 'contenidos', name: 'INTRODUCCIÓN', tag: 'LEVEL 01', xp: 250, color: C.lime, off: '#5f9a33', on: '#b6ff5c',
    titleW: null, tagW: 128, lab: [['INTRODUCCIÓN', 108]],
    desc: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
    cards: [] },
  { id: 'tools', name: 'HERRAMIENTAS', tag: 'LEVEL 02', xp: 200, color: C.violet, off: '#7e44c4', on: '#d467ff',
    titleW: null, tagW: 128, lab: [['HERRAMIENTAS', 108]],
    desc: 'Tres herramientas, tres flujos: activá cada etapa para descubrir cómo funcionan.',
    cards: [] },
  { id: 'trabajos', name: 'TRABAJOS', tag: 'LEVEL 03', xp: 300, color: C.magenta, off: '#b0127f', on: '#ff1ad9',
    titleW: null, tagW: 128, lab: [['TRABAJOS', null]],
    desc: 'Misiones completadas a lo largo de la carrera.',
    cards: [
      card('TP1', 'Videojuego de misterio.', cap(TP_TEXTS[0]), ['Herramientas: p5.js, Claude', 'Año: 2DO 2C', 'Materia: Diseño Multimedia II'], TP_MEDIA[0]),
      card('TP2', 'Videomapping eléctrico.', cap(TP_TEXTS[1]), ['Herramientas: Resolume Arena, After Effects, Google\u00A0Flow', 'Año: 2DO 2C', 'Materia: Diseño Multimedia II'], TP_MEDIA[1]),
      card('TP3', 'Obra de arte multimedial abstracta.', cap(TP_TEXTS[2]), ['Herramientas: p5.js, ml5.js, Claude, ElevenLabs', 'Año: 2DO 2C', 'Materia: Diseño Multimedia II'], TP_MEDIA[2])
    ] },
  { id: 'referentes', name: 'REFERENTES', tag: 'LEVEL 04', xp: 250, color: C.cyan, off: '#1590b0', on: '#22ffff',
    titleW: null, tagW: 128, lab: [['REFERENTES', null]],
    desc: 'Cinco referentes: jugá los niveles y llegá a cada terminal para descubrirlos.',
    cards: [] },
  { id: 'final', name: 'NIVEL FINAL', tag: 'BOSS', xp: 500, color: C.amber, off: '#b07a22', on: '#ffe03a',
    titleW: 421, tagW: 66, lab: [['NIVEL', 56], ['FINAL', 54]],
    desc: 'Derrotá al jefe final: cada nivel vencido desbloquea un párrafo de la reflexión.',
    cards: [] }
];
const TOTAL_XP = 1500;

// ---------- Estado del juego ----------
let mode = 'boot';              // 'boot' | 'hub' | id de sección
let selected = 0;
let tilt = 0;
let visited = new Set();
let modeChangedAt = 0;
let barPct = 0;
let detail = -1;                // tarjeta abierta (-1 = ninguna)
let playing = false;            // pantalla grande del juego / video de un TP
let refFrom = null;             // si se abrió un referente desde el detalle de un TP: a dónde volver al cerrarlo
let infoScr = false;            // pantalla "MÁS INFO" de un TP (preguntas y respuestas con scroll)
let gallery = false;            // pantalla con todas las imágenes de un TP (una debajo de la otra)
let descActive = false;         // se "entró" al recuadro de descripción con OK (permite scrollear y abrir el botón)
let cardSel = 0;                // tarjeta seleccionada con joystick/teclado
let scrollY = 0, scrollMax = 0; // scroll de la descripción de los TPs
let scrollDir = 0, keyScroll = 0;

// ---------- Layout ----------
let S = 1, OX = 0, OY = 0;
function layout() {
  S = Math.min(width / DW, height / DH);
  OX = (width - DW * S) / 2;
  OY = height - DH * S;
}
const gb = b => b * S * pixelDensity();                     // blur de sombra en px de dispositivo
const toD = (mx, my) => ({ x: (mx - OX) / S, y: (my - OY) / S });

// ---------- Cámara / manos ----------
const MP_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs';
const MP_WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const MP_MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

const cam = { status: 'idle', error: null, detected: 0, stream: null, video: null, lm: null, session: 0, raf: 0, lastT: -1 };
// Posición de reposo de cada mano (punta del dedo) y estado actual
const HAND_REST = { left: { px: 218, py: 1008 }, right: { px: 987, py: 1010 } };
const mkHand = k => ({ px: HAND_REST[k].px, py: HAND_REST[k].py, rot: 0, curl: 0, pressed: false, lastHit: null, lastHitT: -9999 });
const hands = { left: mkHand('left'), right: mkHand('right') };
let camTargets = null;

// ---- Ajustes de sensibilidad de las manos (podés tocarlos) ----
const SWAP_HANDEDNESS = true;                 // si tu mano izquierda mueve la mano derecha virtual, poné false
// cada mano cubre TODO el gabinete con su propia zona de la cámara (se superponen en el centro),
// así la derecha llega cómodo a la palanca (izquierda) y la izquierda al botón OK (derecha)
const CAM_XS = { left: [0.02, 0.78], right: [0.22, 0.98] };   // mismo ancho (0,76) que el original = misma sensibilidad; solo se corre un poco para cada mano
const BTN_FIST = 0.65, BTN_RISE = 0.3;        // para presionar un botón: el puño tiene que cerrarse hasta 0,65 y haber subido al menos 0,3 en el último segundo (o sea, se tiene que ver el movimiento de cerrar, no alcanza con apoyar la mano)
const HOLD_MS = 1500;                         // si la cámara pierde una mano un instante, la mano virtual se queda donde estaba en vez de volver a su lugar de reposo
const CAM_Y = [0.15, 0.80];                   // zona vertical de la cámara que cubre de la pantalla a los botones
const PTR_X = [60, 1160], PTR_Y = [540, 1170];// recorrido de la mano virtual en el gabinete
const FIST_ON = 0.55, FIST_OFF = 0.35;        // cuánto hay que cerrar el puño para agarrar / soltar la palanca (más bajo = más fácil de agarrar)
const HAND_SCALE = 0.8;                       // tamaño de las manos virtuales
const JOY_STEP_DIST = 75, JOY_STEP_MS = 900;  // al girar la palanca con la mano: cuánto hay que moverla y cada cuánto avanza de botón (más alto = menos sensible)

// ---------- Interacción ----------
let pressedBtn = -1, okAt = -9999, hoverCursor = 'default';
let hovers = [];
const grabs = { mouse: null, left: null, right: null };       // perillas agarradas (por mouse o por cada mano)
const btnHeld = { mouse: -1, left: -1, right: -1 };
const okHeld = { mouse: false, left: false, right: false };   // botón universal OK presionado
const joyVis = { x: 0, y: 0 };
const hoverIs = (type, i) => { for (const h of hovers) { if (h && h.t === type && (i === undefined || h.i === i)) { return true; } } return false; };

// ===========================================================================
//  Utilidades de dibujo
// ===========================================================================
function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; }

function rr(ctx, x, y, w, h, r) {
  let tl, tr, br, bl;
  if (Array.isArray(r)) [tl, tr, br, bl] = r; else tl = tr = br = bl = r;
  ctx.beginPath();
  ctx.moveTo(x + tl, y); ctx.lineTo(x + w - tr, y); ctx.arcTo(x + w, y, x + w, y + tr, tr);
  ctx.lineTo(x + w, y + h - br); ctx.arcTo(x + w, y + h, x + w - br, y + h, br);
  ctx.lineTo(x + bl, y + h); ctx.arcTo(x, y + h, x, y + h - bl, bl);
  ctx.lineTo(x, y + tl); ctx.arcTo(x, y, x + tl, y, tl); ctx.closePath();
}

function cssGrad(ctx, x, y, w, h, deg, stops) {
  const a = deg * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a);
  const len = Math.abs(w * dx) + Math.abs(h * dy), cx = x + w / 2, cy = y + h / 2;
  const g = ctx.createLinearGradient(cx - dx * len / 2, cy - dy * len / 2, cx + dx * len / 2, cy + dy * len / 2);
  stops.forEach(([p, c]) => g.addColorStop(p, c));
  return g;
}

function metalFill(ctx, x, y, w, h) {
  return cssGrad(ctx, x, y, w, h, 160, [[0, C.metal], [0.45, C.metalDark], [0.7, C.metal], [1, C.metalDark]]);
}

// ---------- Texto (con tracking y ajuste a un ancho objetivo) ----------
const wCache = {};
function rawW(str, weight, fam, tr) {
  const key = str + '|' + weight + '|' + fam + '|' + tr;
  if (wCache[key] !== undefined) return wCache[key];
  const ctx = drawingContext; ctx.save();
  ctx.font = `${weight} 100px ${fam}, sans-serif`;
  let w;
  if (!tr) w = ctx.measureText(str).width;
  else {
    w = 0;
    for (const ch of str) { w += ctx.measureText(ch).width + tr * 100; }
    w -= tr * 100;
  }
  ctx.restore();
  wCache[key] = w; return w;
}
function clearWidthCache() {
  for (const k in wCache) { delete wCache[k]; }
  for (const k in fragCache) { delete fragCache[k]; }
}
function fitSize(str, weight, fam, tr, target) { return target / rawW(str, weight, fam, tr || 0) * 100; }

function txt(str, x, y, o) {
  const ctx = drawingContext;
  const weight = o.w || 400, fam = o.f || 'Rajdhani', tr = o.tr || 0;
  const wRef = rawW(str, weight, fam, tr);
  let size = o.s || 16;
  if (o.fit) size = o.fit / wRef * 100;
  else if (o.maxW && wRef * size / 100 > o.maxW) size = o.maxW / wRef * 100;
  const width = wRef * size / 100;
  let sx = x; if (o.a === 'center') sx = x - width / 2; else if (o.a === 'right') sx = x - width;
  ctx.save();
  ctx.font = `${weight} ${size}px ${fam}, sans-serif`;
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  ctx.fillStyle = o.c || C.fg;
  const paint = () => {
    if (!tr) ctx.fillText(str, sx, y);
    else { let cx = sx; for (const ch of str) { ctx.fillText(ch, cx, y); cx += ctx.measureText(ch).width + tr * size; } }
  };
  if (o.glow) {
    ctx.shadowColor = o.c || C.fg;
    ctx.shadowBlur = gb(o.glow * 3); paint();
    ctx.shadowBlur = gb(o.glow); paint();
    ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
  }
  paint();
  ctx.restore();
  return width;
}

// parte un texto largo en líneas que entren en maxW
function wrapText(str, maxW, size, weight, fam) {
  const ctx = drawingContext; ctx.save(); ctx.font = `${weight} ${size}px ${fam}, sans-serif`;
  const lines = []; let line = '';
  for (const w of str.split(' ')) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  ctx.restore(); return lines;
}

// parte un texto en líneas de hasta "max" caracteres, cortando siempre entre palabras.
// Si la última línea queda con una o dos palabritas sueltas, se reparte con la anterior para que queden parejas.
function wrapChars(str, max) {
  const lines = []; let line = '';
  for (const w of str.split(' ')) {
    const test = line ? line + ' ' + w : w;
    if (test.length > max && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  const n = lines.length;
  if (n >= 2 && lines[n - 1].length < 15) {
    const all = (lines[n - 2] + ' ' + lines[n - 1]).split(' ');
    let best = -1, bd = Infinity;
    for (let k = 1; k < all.length; k++) {
      const a = all.slice(0, k).join(' '), b = all.slice(k).join(' ');
      if (a.length <= max && b.length <= max) { const d = Math.abs(a.length - b.length); if (d < bd) { bd = d; best = k; } }
    }
    if (best > 0) lines.splice(n - 2, 2, all.slice(0, best).join(' '), all.slice(best).join(' '));
  }
  return lines;
}

// corta en la menor cantidad de líneas posible (hasta max caracteres) y las deja parejas, así casi todas quedan entre 50 y 60
function wrapEven(str, max) {
  const w = str.split(' '), N = w.length, len = (a, b) => w.slice(a, b).join(' ').length;
  for (let n = Math.max(1, Math.ceil(str.length / max)); n <= N; n++) {
    const target = str.length / n, INF = 1e9, dp = [], from = [];
    for (let k = 0; k <= n; k++) { dp.push(new Array(N + 1).fill(INF)); from.push(new Array(N + 1).fill(-1)); }
    dp[0][0] = 0;
    for (let k = 1; k <= n; k++) {
      for (let j = 1; j <= N; j++) {
        for (let i = k - 1; i < j; i++) {
          const L = len(i, j); if (L > max || dp[k - 1][i] >= INF) continue;
          const c = dp[k - 1][i] + (L - target) * (L - target);
          if (c < dp[k][j]) { dp[k][j] = c; from[k][j] = i; }
        }
      }
    }
    if (dp[n][N] < INF) {
      const out = []; let j = N;
      for (let k = n; k >= 1; k--) { const i = from[k][j]; out.unshift(w.slice(i, j).join(' ')); j = i; }
      return out;
    }
  }
  return [str];
}

// brillo neón de un rectángulo (outer + inner)
function neonRect(ctx, x, y, w, h, r, color, lw, glow) {
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.shadowColor = color;
  rr(ctx, x, y, w, h, r);
  ctx.shadowBlur = gb(glow * 3.3); ctx.globalAlpha *= 0.5; ctx.stroke();
  ctx.globalAlpha = 1; ctx.shadowBlur = gb(glow); ctx.stroke();
  ctx.restore();
  ctx.save(); rr(ctx, x, y, w, h, r); ctx.clip();
  ctx.strokeStyle = color; ctx.shadowColor = color; ctx.shadowBlur = gb(glow); ctx.lineWidth = lw * 2;
  rr(ctx, x, y, w, h, r); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; rr(ctx, x, y, w, h, r); ctx.stroke(); ctx.restore();
}

// triángulo chico (dir -1 = apunta a la izquierda, 1 = a la derecha)
function tri(ctx, x, y, dir) {
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - dir * 10, y - 5); ctx.lineTo(x - dir * 10, y + 5); ctx.closePath(); ctx.fill();
}

// ---------- Patrón de scanlines ----------
let scanPattern = null;
function makeScanPattern() {
  const c = document.createElement('canvas'); c.width = 1; c.height = 3;
  const g = c.getContext('2d'); g.fillStyle = rgba(C.fg, 0.06); g.fillRect(0, 0, 1, 1);
  scanPattern = drawingContext.createPattern(c, 'repeat');
}

// ===========================================================================
//  Lógica del juego
// ===========================================================================
// "MÁS INFO" de cada TP: preguntas y respuestas (pantalla con scroll)
const TP_QA = [
  [['¿Qué buscábamos?', 'Crear un juego de misterio en el que el jugador tuviera que investigar y descubrir quién asesinó a la familia Varela.'],
   ['¿Qué resolvimos?', 'Desarrollamos una historia interactiva con distintos espacios para explorar, pistas para encontrar y un culpable que el jugador debía descubrir.'],
   ['¿Qué cambiaríamos?', 'Mejoraríamos algunos aspectos de la jugabilidad, como el desplazamiento entre zonas, y agregaríamos más interacciones y formas de investigar.']],
  [['¿Qué buscábamos?', 'Transformar visualmente un edificio a través de proyecciones, jugando con sus formas, luces y colores.'],
   ['¿Qué resolvimos?', 'Creamos una composición audiovisual con una estética eléctrica que modificaba la apariencia de la arquitectura y la transformaba.'],
   ['¿Qué cambiaríamos?', 'Trabajaríamos más las transiciones y la relación entre las animaciones y las formas del edificio para lograr una integración mayor.']],
  [['¿Qué buscábamos?', 'Crear un espacio de expresión y desahogo donde las personas pudieran liberar emociones a través de sus movimientos, gestos y voz que a la vez generaban una obra de arte.'],
   ['¿Qué resolvimos?', 'Desarrollamos una experiencia en la que una proyección de partículas reaccionaba a la participación de cada persona y generaba una composición visual única.'],
   ['¿Qué cambiaríamos?', 'Mejoraríamos la respuesta de las partículas a los movimientos para que la interacción fuera más precisa, y eliminaríamos los colores análogos para generar composiciones con diferencias en su paleta cromática.']]
];
SECTIONS.find(q => q.id === 'trabajos').cards.forEach((c, i) => { c.qa = TP_QA[i]; });
const curSection = () => SECTIONS.find(s => s.id === mode) || null;

// el botón de cámara (pantalla de inicio) se ve mientras la cámara no esté activa
const camBtnVisible = () => mode === 'boot' && cam.status !== 'active';
const camBtnClickable = () => camBtnVisible() && (cam.status === 'idle' || cam.status === 'error');

// ---- Foco: qué elemento de la pantalla está elegido con la palanca ----
let focus = 0;
function focusItems() {
  const L = focusItemsBase();
  if (toolFrom && inTl() && !TL.gal) { const k = L.findIndex(x => x.t === 'menu'); L.splice(k < 0 ? L.length : k, 0, { t: 'back' }); }   // llegó desde un TP: aparece VOLVER
  return L;
}
function focusItemsBase() {
  if (mode === 'boot') return camBtnClickable() ? [{ t: 'start' }, { t: 'cam' }] : [{ t: 'start' }];
  if (mode === 'hub') return SECTIONS.map((_, i) => ({ t: 'row', i }));
  if (mode === 'thanks') return [{ t: 'kmenu' }, { t: 'kreset' }];
  const s = curSection();
  if (!s) return [];
  if ((inRef() && RG.gal) || (inTl() && TL.gal)) return [{ t: 'back' }, { t: 'menu' }];
  if (detail >= 0 && infoScr) return [{ t: 'back' }, { t: 'menu' }];
  if (inRef() && RG.state === 'popup') return [{ t: 'game' }, { t: 'rimg' }].concat(refTpLinks(RG.view).map((_, j) => ({ t: 'rtp', i: j })), [{ t: 'menu' }]);
  if (detail >= 0 && (playing || gallery)) return [{ t: 'back' }, { t: 'menu' }];                   // pantalla grande: VOLVER · MENU
  if (detail >= 0) {
    const media = !!s.cards[detail].media;
    const L = media ? [{ t: 'prev' }, { t: 'next' }, { t: 'info' }, { t: 'gal' }, { t: 'play' }].concat(tpToolLinks(detail).map(l => ({ t: 'ttl', i: l.i })), tpRefIdx(detail + 1).map(i => ({ t: 'tpref', i })), [{ t: 'back' }, { t: 'menu' }])   // ANTERIOR · SIGUIENTE · VER IMÁGENES · JUGAR / VER VIDEO · VOLVER · MENU
                    : [{ t: 'prev' }, { t: 'next' }, { t: 'back' }, { t: 'menu' }];
    return L.filter(x => !(x.t === 'prev' && detail === 0) && !(x.t === 'next' && detail === s.cards.length - 1));   // sin ANTERIOR en la primera ni SIGUIENTE en la última
  }
  // juego terminado: la palanca ◄ ► recorre las pestañas (01-0N) y se elige con OK; en REFERENTES también el recuadro con scroll
  if (inGame() && bk.state === 'done') return FRAGMENTS.map((_, i) => ({ t: 'tab', i })).concat(bk.view === 2 ? FRAG_TP.map((_, k) => ({ t: 'ctp', i: k })) : [], [{ t: 'menu' }]);
  if (inTl() && TL.state === 'done') return TOOLS.map((_, i) => ({ t: 'ttab', i })).concat([{ t: 'timg' }], TOOLS[TL.view].tps.map(k => ({ t: 'tuse', i: k })), [{ t: 'menu' }]);
  if (inRef() && RG.state === 'done') return REFS.map((_, i) => ({ t: 'rtab', i })).concat(refTpLinks(RG.view).map((_, j) => ({ t: 'rtp', i: j })), [{ t: 'rimg' }, { t: 'menu' }]);
  if (inFn() && FN.state === 'done') return FN_TEXTS.map((_, i) => ({ t: 'ftab', i })).concat([{ t: 'finfo' }, { t: 'menu' }]);
  if (s.id === 'contenidos' || s.id === 'referentes' || s.id === 'tools' || s.id === 'final' || inPz()) return [{ t: 'game' }, { t: 'menu' }];                    // juego · MENU
  return s.cards.map((_, i) => ({ t: 'card', i })).concat([{ t: 'menu' }]);     // tarjetas · MENU (en TRABAJOS resuelto: TP1 · TP2 · TP3)
}
function isFocus(t, i) { const it = focusItems()[focus]; return !!it && it.t === t && (i === undefined || it.i === i); }

function setMode(m) { sfx(m === 'hub' ? (mode === 'boot' ? 'start' : 'back') : m === 'thanks' ? 'fanfare' : 'enter'); toolFrom = null; infoScr = false; pzCancel(); refFrom = null; tpFrom = null; RG.gal = false; TL.gal = false; mode = m; detail = -1; playing = false; gallery = false; descActive = false; scrollY = 0; focus = m === 'hub' ? selected : 0; modeChangedAt = millis(); }
function openSection(id) {
  selected = SECTIONS.findIndex(s => s.id === id);
  setMode(id); cardSel = 0;
  visited = new Set(visited).add(id);
}
function openDetail(i) { infoScr = false; detail = i; playing = false; gallery = false; descActive = false; cardSel = i; scrollY = 0; modeChangedAt = millis(); focus = Math.max(0, navIdx()); }   // el foco arranca en SIGUIENTE (o ANTERIOR si es la última)
// índice de SIGUIENTE, o de ANTERIOR si no hay SIGUIENTE
function navIdx() { const L = focusItems(); const k = L.findIndex(x => x.t === 'next'); return k >= 0 ? k : L.findIndex(x => x.t === 'prev'); }
function pageDetail(dir) {
  const n = curSection().cards.length;
  const to = detail + dir;
  if (to < 0 || to >= n) return;                               // sin loop: la primera es la primera y la última es la última
  const was = focusItems()[focus];
  infoScr = false; detail = to; playing = false; gallery = false; descActive = false; cardSel = detail; scrollY = 0; modeChangedAt = millis();
  // el foco se queda en el mismo botón (si ANTERIOR desaparece, pasa a SIGUIENTE)
  const L = focusItems(); let k = was ? L.findIndex(x => x.t === was.t) : -1;
  if (k < 0) k = navIdx();
  focus = Math.max(0, k);
}
function openPlay() { playing = true; focus = 0; modeChangedAt = millis(); }
function openRefFromTp(i) {
  const from = { sec: mode, detail: detail, ref: i };
  openSection('referentes');
  if (!RG.init) { RG.init = true; loadRefLevel(0); }
  if (RG.state === 'popup') RG.state = RG.prev || 'play';
  openRefPopup(i, true);
  refFrom = from;
}
let tpFrom = null;
function openTpFromFrag(k) {
  openSection('trabajos'); openDetail(k); tpFrom = { k, sec: 'contenidos' };
}
function openTpFromTool(k) {
  const v = TL.view;
  openSection('trabajos'); openDetail(k); tpFrom = { k, sec: 'tools', view: v };
}
function returnFromTp() {
  const f = tpFrom; tpFrom = null;
  if (f.sec === 'referentes') {
    openSection('referentes'); RG.view = f.view;
    focus = Math.max(0, focusItems().findIndex(x => x.t === 'rtp' && x.i === f.j));
    return;
  }
  if (f.sec === 'tools') {
    openSection('tools'); TL.view = f.view; TL.sy = 0; TL.active = false;
    focus = Math.max(0, focusItems().findIndex(x => x.t === 'tuse' && x.i === f.k));
    return;
  }
  openSection('contenidos'); bk.view = 2;
  focus = Math.max(0, focusItems().findIndex(x => x.t === 'ctp' && x.i === f.k));
}
let toolFrom = null;     // si se abrió una herramienta desde el detalle de un TP: a dónde volver
function openToolFromTp(ti) {
  const f = { detail: detail, tool: ti };
  openSection('tools');
  if (!TL.init) tlInit();
  if (TL.state === 'done') { TL.view = ti; TL.sy = 0; TL.active = false; toolFrom = f; focus = Math.max(0, focusItems().findIndex(x => x.t === 'ttab' && x.i === ti)); }
  else { if (TL.state !== 'review') TL.prev = TL.state; TL.state = 'review'; TL.view = ti; toolFrom = f; focus = 0; }     // sin terminar el juego: se la mira en modo repaso
}
function returnFromTool() {
  const f = toolFrom; toolFrom = null;
  if (TL.state === 'review') { TL.state = TL.prev; TL.view = TL.level; }
  openSection('trabajos'); openDetail(f.detail);
  focus = Math.max(0, focusItems().findIndex(x => x.t === 'ttl' && x.i === f.tool));
}
function returnFromRef() {
  const f = refFrom; refFrom = null;
  openSection(f.sec); openDetail(f.detail); cardSel = f.detail;
  focus = Math.max(0, focusItems().findIndex(x => x.t === 'tpref' && x.i === f.ref));
}
function openGallery() { gallery = true; scrollY = 0; focus = 0; modeChangedAt = millis(); }
let thanksSeen = false;       // la pantalla final aparece una sola vez, al volver al menú con los cinco niveles completos
function goHome() {
  if (mode === 'boot') return;
  if (mode !== 'hub' && mode !== 'thanks' && !thanksSeen && doneCount() === SECTIONS.length) { thanksSeen = true; setMode('thanks'); return; }
  setMode('hub');
}
const TK_DY = 30;     // baja todo el bloque para que quede centrado en la pantalla
const thanksBtnRect = i => ({ x: SX + SW / 2 - 238, y: SY + 450 + TK_DY + i * 62, w: 476, h: 48 });
function drawThanks(ctx, t) {
  const cx = SX + SW / 2, col = C.cyan, s = { color: col }, pulse = 0.5 + 0.5 * Math.sin(t / 700);
  txt('NIVEL FINAL SUPERADO  ·  100%', cx, SY + 92 + TK_DY, { w: 600, f: 'Orbitron', tr: 0.3, s: 14, a: 'center', c: C.lime, alpha: 0.8 });
  txt('¡GRACIAS POR JUGAR!', cx, SY + 150 + TK_DY, { w: 900, f: 'Orbitron', fit: 640, a: 'center', c: col, glow: 6 + 4 * pulse });
  txt('MI RECORRIDO POR MULTIMEDIA II', cx, SY + 202 + TK_DY, { w: 700, f: 'Orbitron', tr: 0.2, s: 20, a: 'center', c: '#f3ecf8' });
  ctx.fillStyle = rgba(col, 0.35); ctx.fillRect(cx - 200, SY + 232 + TK_DY, 400, 1);
  wrapEven('Completaste los cinco niveles y recorriste todo lo que fue la materia: ideas, herramientas, trabajos y referentes.', 58).forEach((ln, k) =>
    txt(ln, cx, SY + 270 + TK_DY + k * 30, { w: 500, f: 'Rajdhani', s: 24, a: 'center', c: '#f3ecf8' }));
  txt('LOURDES MUÑOZ  ·  DISEÑO MULTIMEDIA II', cx, SY + 380 + TK_DY, { w: 600, f: 'Orbitron', tr: 0.25, s: 14, a: 'center', c: col, alpha: 0.85 });
  drawTpButton(ctx, s, thanksBtnRect(0), 'VOLVER AL MENÚ', 'play', isFocus('kmenu'), hoverIs('kmenu'));
  drawTpButton(ctx, s, thanksBtnRect(1), 'EMPEZAR DE CERO', 'info', isFocus('kreset'), hoverIs('kreset'));
}
// retrocede un nivel: pantalla grande → detalle → sección → menú
function goBack() {
  sfx('back');
  if (fnScrollActive() && FN.state === 'done') { FN.active = false; return; }
  if (inFn() && FN.state === 'popup') { closeFnPopup(); return; }
  if (inTl() && TL.gal) { TL.gal = false; scrollY = 0; focus = Math.max(0, focusItems().findIndex(x => x.t === 'timg')); return; }
  if (inTl() && toolFrom) { returnFromTool(); return; }
  if (inRef() && RG.gal) { RG.gal = false; scrollY = 0; focus = Math.max(0, focusItems().findIndex(x => x.t === 'rimg')); return; }   // de las imágenes vuelve al referente
  if (inRef() && RG.state === 'popup') { closeRefPopup(); return; }
  if (infoScr) { infoScr = false; scrollY = 0; modeChangedAt = millis(); focus = Math.max(0, focusItems().findIndex(x => x.t === 'info')); return; }   // vuelve a la descripción, con MÁS INFO elegido
  if (gallery) {
    gallery = false; scrollY = 0; modeChangedAt = millis();
    focus = Math.max(0, focusItems().findIndex(x => x.t === 'gal'));                          // vuelve a la descripción, con el botón de imágenes elegido
  } else if (playing) {
    playing = false; modeChangedAt = millis();
    focus = Math.max(0, focusItems().findIndex(x => x.t === 'play'));                         // vuelve a la descripción, con el botón de jugar elegido
  } else if (detail >= 0 && tpFrom) { returnFromTp(); }                                        // venía de CONTENIDOS: vuelve ahí
  else if (detail >= 0) { detail = -1; scrollY = 0; focus = cardSel; modeChangedAt = millis(); }
  else goHome();
}
// rectángulo en pantalla de cada elemento enfocable (para moverse en cualquier dirección)
function itemRect(it) {
  switch (it.t) {
    case 'start': return { x: 456, y: 492, w: 303, h: 72 };
    case 'cam': return CAMBTN;
    case 'row': return rowRect(it.i);
    case 'card': return cardRect(it.i);
    case 'kmenu': return thanksBtnRect(0);
    case 'kreset': return thanksBtnRect(1);
    case 'menu': return menuRect();
    case 'back': return backRect();
    case 'prev': return prevRect();
    case 'next': return nextRect();
    case 'gal': return galBtnRect();
    case 'play': return playBtnRect();
    case 'tpref': return tpRefRect(detail, tpRefIdx(detail + 1).indexOf(it.i));
    case 'game': return ARENA;
    case 'ctp': return fragTpRect(it.i);
    case 'tab': case 'rtab': case 'ttab': case 'ftab': return tabRect(it.i);
    case 'rimg': return refImgBtnRect(RG.view);
    case 'rtp': return refTpRect(RG.view, it.i);
    case 'finfo': return fnInfoRect();
    case 'info': return infoBtnRect();
    case 'timg': return tlImgBtnRect();
    case 'ttl': { const l = tpToolLinks(detail).find(q => q.i === it.i); return l ? l.rect : null; }
    case 'tuse': return tlUseRect(TOOLS[TL.view].tps.indexOf(it.i));
  }
  return null;
}
// la palanca / las flechas mueven el foco hacia donde apuntan (arriba, abajo, izquierda, derecha)
function navigate(dx, dy) {
  const L = focusItems(); if (L.length < 2 || !L[focus]) return;
  if (mode === 'thanks') { focus = constrain(focus + (dy || dx), 0, L.length - 1); return; }
  if (dx && !dy && inTl() && TL.state === 'done' && !TL.gal) {          // herramientas completas: ◄ ► recorren en orden pestañas → "utilizado en" → VER EJEMPLOS → MENU
    const j = constrain(focus + dx, 0, L.length - 1);
    if (j !== focus) { focus = j; TL.active = false; if (L[j].t === 'tuse' || L[j].t === 'timg') TL.sy = TL.smax; }
    return;
  }
  const cur = itemRect(L[focus]); if (!cur) return;
  const cc = { x: cur.x + cur.w / 2, y: cur.y + cur.h / 2 };
  if (dx && dy) {                                  // diagonal: el elemento más cercano dentro de ese cuadrante
    const n = Math.SQRT1_2, nx = dx * n, ny = dy * n;
    let b = -1, bsc = Infinity;
    L.forEach((it, j) => {
      if (j === focus) return;
      const r = itemRect(it); if (!r) return;
      const vx = r.x + r.w / 2 - cc.x, vy = r.y + r.h / 2 - cc.y;
      const d = vx * nx + vy * ny, perp = Math.abs(vx * ny - vy * nx);
      if (d > 4 && perp <= d * 1.6) { const sc = d + perp; if (sc < bsc) { bsc = sc; b = j; } }
    });
    if (b >= 0) { focus = b; descActive = false; RG.active = false; FN.active = false; TL.active = false; if (mode === 'hub') selected = focus; return; }
    navigate(dx, 0); return;                       // si no hay nada en esa diagonal, usa el movimiento horizontal
  }
  let best = -1, bs = Infinity;
  L.forEach((it, j) => {
    if (j === focus) return;
    const r = itemRect(it); if (!r) return;
    const d = (r.x + r.w / 2 - cc.x) * dx + (r.y + r.h / 2 - cc.y) * dy;       // avance (con signo) en la dirección elegida
    const gapX = Math.max(0, r.x - (cur.x + cur.w), cur.x - (r.x + r.w));
    const gapY = Math.max(0, r.y - (cur.y + cur.h), cur.y - (r.y + r.h));
    const along = dx ? gapX : gapY, perp = dx ? gapY : gapX;
    // los elementos alineados con el actual (misma fila / misma columna) tienen prioridad absoluta sobre los que quedan "de costado"
    const aligned = perp === 0;
    if (d > 4) { const sc = (aligned ? 0 : 10000) + along + 2 * perp; if (sc < bs) { bs = sc; best = j; } }
  });
  let j = best;                                  // si no hay nada adelante, el foco se queda donde está (sin loop)
  if (j < 0) return;
  if (dy < 0 && L[j] && (L[j].t === 'tab' || L[j].t === 'rtab' || L[j].t === 'ttab' || L[j].t === 'ftab')) {        // al subir hacia las pestañas, cae en la de lo que se está viendo
    const v = L[j].t === 'tab' ? bk.view : L[j].t === 'rtab' ? RG.view : L[j].t === 'ftab' ? FN.view : TL.view, k = L.findIndex(x => x.t === L[j].t && x.i === v);
    if (k >= 0) j = k;
  }
  focus = j; descActive = false; RG.active = false; FN.active = false; TL.active = false;
  if (mode === 'hub') selected = focus;
}
function nav(dx, dy) { tilt = dx + dy; navigate(dx, dy); }
// ejecuta un elemento (lo usan el botón OK, el mouse y las manos)
function activate(it) {
  if (!it) return;
  if (it.t !== 'game' && it.t !== 'menu' && it.t !== 'back' && it.t !== 'row' && it.t !== 'start' && it.t !== 'kmenu' && it.t !== 'pzblock' && it.t !== 'pzslot') sfx('select');
  if (it.t === 'start') setMode('hub');
  else if (it.t === 'cam') { activateCamera(); focus = 0; }
  else if (it.t === 'row') openSection(SECTIONS[it.i].id);
  else if (it.t === 'card') openDetail(it.i);
  else if (it.t === 'menu') goHome();
  else if (it.t === 'kmenu') setMode('hub');
  else if (it.t === 'kreset') { try { location.reload(); } catch (err) { setMode('hub'); } }   // empezar de cero: se recarga todo (vuelve a la pantalla de inicio)
  else if (it.t === 'back') goBack();
  else if (it.t === 'prev') pageDetail(-1);
  else if (it.t === 'next') pageDetail(1);
  else if (it.t === 'play') openPlay();
  else if (it.t === 'gal') openGallery();
  else if (it.t === 'info') { infoScr = true; scrollY = 0; focus = 0; modeChangedAt = millis(); }
  else if (it.t === 'tpref') openRefFromTp(it.i);
  else if (it.t === 'ctp') openTpFromFrag(it.i);
  else if (it.t === 'game') { if (inFn()) fnAction(); else if (inRef()) refAction(); else if (inTl()) tlAction(); else if (inPz()) pzAction(); else gameAction(); }
  else if (it.t === 'pzblock') pzPickBlock(it.i);
  else if (it.t === 'pzslot') { if (pz.phase === 'place') { pz.slotCur = it.i; pzPlace(it.i); } }
  else if (it.t === 'tab') viewTab(it.i);
  else if (it.t === 'rtab') refView(it.i);
  else if (it.t === 'ttab') tlView(it.i);
  else if (it.t === 'ftab') fnView(it.i);
  else if (it.t === 'finfo') FN.active = !FN.active;
  else if (it.t === 'tuse') openTpFromTool(it.i);
  else if (it.t === 'ttl') openToolFromTp(it.i);
  else if (it.t === 'rtp') openTpFromRef(it.i);
  else if (it.t === 'timg') { TL.gal = true; scrollY = 0; focus = 0; modeChangedAt = millis(); }
  else if (it.t === 'rimg') { RG.gal = true; scrollY = 0; focus = 0; modeChangedAt = millis(); }   // pantalla con las imágenes del referente

}
function confirmSel() {
  const fi = focusItems()[focus];
  if (fi && (fi.t === 'menu' || fi.t === 'rimg' || fi.t === 'back' || fi.t === 'rtp') && ((inFn() && FN.state === 'play') || inRef())) { activate(fi); return; }   // con MENU / VER IMAGEN elegidos, OK los acciona aunque se esté jugando   // con MENU elegido, OK sale aunque se esté jugando
  if (inFn() && FN.state !== 'done') { fnAction(); return; }
  if (inRef() && RG.state !== 'done') { refAction(); return; }   // jugando o con el pop-up abierto, OK salta / continúa          // en REFERENTES, OK siempre salta / interactúa
  const it = focusItems()[focus];
  // dentro del recuadro de descripción, OK abre el juego/video si el botón está a la vista
  activate(it);
}
// la experiencia (XP, % y barra) se gana recién cuando se completa todo el nivel / la misión de cada sección, no al entrar
const isDone = id => id === 'contenidos' ? bk.state === 'done' : id === 'tools' ? TL.state === 'done' : id === 'trabajos' ? pz.state === 'solved'
                   : id === 'referentes' ? RG.state === 'done' : id === 'final' ? FN.state === 'done' : false;
const doneCount = () => SECTIONS.filter(s => isDone(s.id)).length;
const xpNow = () => SECTIONS.filter(s => isDone(s.id)).reduce((a, s) => a + s.xp, 0);

// ---------- Atajo para quien corrige: la tecla Q completa el minijuego de la sección actual (no se indica en ningún lado) ----------
function skipMinigame() {
  if (detail >= 0) { infoScr = false; detail = -1; playing = false; gallery = false; descActive = false; scrollY = 0; tpFrom = null; }   // si hay un TP abierto, lo cierra y completa el minijuego de la sección
  if (mode === 'contenidos') {
    if (!bk.init) { bk.init = true; buildLevel(); }
    bk.unlocked = bk.unlocked.map(() => true); bk.level = FRAGMENTS.length - 1; bk.state = 'done'; bk.view = 0; bk.parts = []; focus = 0;
  } else if (mode === 'tools') {
    if (!TL.init) tlInit();
    TL.unlocked = TL.unlocked.map(() => true); TL.level = TOOLS.length - 1; TL.stage = 3; TL.go = true; TL.state = 'done'; TL.view = 0; TL.sy = 0; TL.active = false; TL.gal = false; focus = 0;
  } else if (mode === 'trabajos') {
    if (!pz.init) pzInit();
    pz.placed = [true, true, true]; pz.pool = [-1, -1, -1]; pz.held = -1; pz.phase = 'pick'; pz.state = 'solved'; pz.flashAt = millis() - 5000; focus = 0;
  } else if (mode === 'referentes') {
    if (!RG.init) { RG.init = true; loadRefLevel(0); }
    RG.unlocked = RG.unlocked.map(() => true); RG.level = REFS.length - 1; RG.state = 'done'; RG.view = 0; RG.sy = 0; RG.active = false; focus = 0;
  } else if (mode === 'final') {
    if (!FN.init) fnInit();
    FN.unlocked = FN.unlocked.map(() => true); FN.phase = FN_TEXTS.length - 1; FN.go = true; FN.state = 'done'; FN.view = 0; FN.sy = 0; FN.active = false; FN.bullets = []; FN.shots = []; focus = 0;
  } else return;
  modeChangedAt = millis();
}

// ---------- Teclado ----------
// la Q se escucha en la fase de captura (antes que cualquier otro manejador) y en window y document, por si el editor se queda con el foco
let lastQ = -9999;
const onQ = e => {
  const q = e.code === 'KeyQ' || e.keyCode === 81 || e.key === 'q' || e.key === 'Q';
  if (!q || e.ctrlKey || e.metaKey || e.altKey) return;
  const n = millis(); if (n - lastQ < 250) return; lastQ = n;
  skipMinigame();
};
window.addEventListener('keydown', onQ, true);
document.addEventListener('keydown', onQ, true);
function keyPressed() { onQ({ key: key, keyCode: keyCode }); }
function keyTyped() { onQ({ key: key, keyCode: keyCode }); }
// el teclado (Q, A, D, flechas, Enter) solo llega si la ventana tiene el foco: cualquier clic o toque sobre el arcade se lo da (p5 cancela el clic y el navegador no lo hacía solo)
['pointerdown', 'mousedown', 'touchstart'].forEach(ev => window.addEventListener(ev, () => { try { window.focus(); } catch (err) {} }, true));
try { window.focus(); } catch (err) {}
window.addEventListener('keydown', e => {
  if (e.key === 'q' || e.key === 'Q') return;
  if ((e.key === 'a' || e.key === 'A' || e.key === 'd' || e.key === 'D') && !e.ctrlKey && !e.metaKey && !e.altKey && ((inRef() && RG.state !== 'done') || (inFn() && FN.state !== 'done'))) {   // atajo para probar: A / D mueven al personaje de REFERENTES y la nave del NIVEL FINAL (sin indicarlo en ningún lado)
    keyDir = (e.key === 'a' || e.key === 'A') ? -1 : 1; tilt = keyDir; e.preventDefault(); return;
  }
  const lr = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
  // juego terminado (CONTENIDOS / REFERENTES completos): izquierda / derecha releen hacia atrás y hacia adelante
  if (lr && inTl() && TL.state !== 'done') { /* jugando HERRAMIENTAS: ◄ ► no hacen nada (solo OK) */ }
  else if (lr && inPz()) { if (!e.repeat) pzMove(lr); }                                                    // rompecabezas de TRABAJOS: ◄ ► eligen bloque / TP
  else if (inPz() && pz.phase === 'place' && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { pzCancel(); if (e.key === 'ArrowUp') nav(0, -1); }   // ▲ ▼ sueltan el bloque
  else if (((inGame() && bk.state !== 'done') || (inRef() && RG.state !== 'done') || (inFn() && FN.state !== 'done')) && lr) { keyDir = lr; tilt = keyDir; }   // en CONTENIDOS mueven la paleta, en REFERENTES al personaje (con el juego terminado, ◄ ► mueven la selección de pestañas)
  else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && scrollActive() && edgeNav(e.key === 'ArrowUp' ? -1 : 1)) { /* ▲ ▼ entre MENU / VOLVER y el contenido */ }
  else if (inTl() && TL.state === 'done' && !TL.gal && (e.key === 'ArrowUp' || e.key === 'ArrowDown') && tlLinkVert(e.key === 'ArrowUp' ? -1 : 1)) { /* movió entre los links "Utilizado para…" */ }
  else if (scrollActive() && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { keyScroll = e.key === 'ArrowUp' ? -1 : 1; }      // dentro del recuadro de descripción arriba/abajo hacen scroll
  else if (e.key === 'ArrowLeft') nav(-1, 0);
  else if (e.key === 'ArrowRight') nav(1, 0);
  else if (e.key === 'ArrowUp') nav(0, -1);
  else if (e.key === 'ArrowDown') nav(0, 1);
  else if (e.key === 'Enter' || e.key === ' ') confirmSel();
  else if (e.key === 'Escape') goBack();
  else return;
  e.preventDefault();
});
window.addEventListener('keyup', () => { tilt = 0; keyDir = 0; keyScroll = 0; });

// ===========================================================================
//  Cámara + MediaPipe (solo al presionar ACTIVAR CÁMARA)
// ===========================================================================
function describeCameraError(err) {
  const name = err && err.name;
  if (!navigator.mediaDevices) return 'La cámara requiere una conexión segura (HTTPS o localhost).';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError')
    return window.self !== window.top
      ? 'Permiso denegado. Si estás en un iframe, abrí el juego en una pestaña nueva y permití la cámara.'
      : 'Permiso de cámara denegado. Habilitalo desde el candado de la barra de direcciones.';
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') return 'No se encontró ninguna cámara conectada.';
  if (name === 'NotReadableError' || name === 'TrackStartError') return 'La cámara está siendo usada por otra aplicación.';
  return (err && err.message) ? err.message : 'No se pudo iniciar la cámara.';
}

function releaseCamera() {
  cam.session++;
  if (cam.raf) cancelAnimationFrame(cam.raf); cam.raf = 0;
  if (cam.lm) { try { cam.lm.close(); } catch (e) {} cam.lm = null; }
  if (cam.stream) { cam.stream.getTracks().forEach(t => t.stop()); cam.stream = null; }
  if (cam.video) cam.video.srcObject = null;
  camTargets = null; cam.hold = {}; cam.solo = null;
}
function deactivateCamera() { releaseCamera(); cam.status = 'idle'; cam.error = null; cam.detected = 0; }

async function activateCamera() {
  if (cam.status === 'requesting' || cam.status === 'loading') return;
  releaseCamera();
  const session = cam.session;
  cam.status = 'requesting'; cam.error = null; cam.detected = 0;
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('nomedia');
    const stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' }, audio: false });
    if (session !== cam.session) { stream.getTracks().forEach(t => t.stop()); return; }
    cam.stream = stream; cam.video.srcObject = stream; await cam.video.play();
    if (session !== cam.session) return;
    cam.status = 'loading';
    const vision = await import(MP_URL);
    const fileset = await vision.FilesetResolver.forVisionTasks(MP_WASM);
    let lm;
    try {
      lm = await vision.HandLandmarker.createFromOptions(fileset, { baseOptions: { modelAssetPath: MP_MODEL, delegate: 'GPU' }, runningMode: 'VIDEO', numHands: 2 });
    } catch (e) {
      lm = await vision.HandLandmarker.createFromOptions(fileset, { baseOptions: { modelAssetPath: MP_MODEL, delegate: 'CPU' }, runningMode: 'VIDEO', numHands: 2 });
    }
    if (session !== cam.session) { lm.close(); return; }
    cam.lm = lm; cam.status = 'active'; cam.activeAt = millis();
    const loop = () => {
      if (session !== cam.session) return;
      const v = cam.video;
      if (v.readyState >= 2 && v.currentTime !== cam.lastT) {
        cam.lastT = v.currentTime;
        try { processHands(cam.lm.detectForVideo(v, performance.now())); } catch (e) {}
      }
      cam.raf = requestAnimationFrame(loop);
    };
    loop();
  } catch (err) {
    if (session !== cam.session) return;
    releaseCamera(); cam.status = 'error'; cam.error = describeCameraError(err);
  }
}

function processHands(res) {
  const list = (res && res.landmarks) || [];
  const hd = (res && (res.handedness || res.handednesses)) || [];
  cam.detected = list.length;
  const items = list.map((lmk, i) => {
    const idx = [0, 5, 9, 13, 17];
    const mx = 1 - idx.reduce((a, j) => a + lmk[j].x, 0) / idx.length;      // espejado
    const my = idx.reduce((a, j) => a + lmk[j].y, 0) / idx.length;
    const w = lmk[0], m = lmk[9];
    const rot = -Math.atan2(m.x - w.x, -(m.y - w.y));
    const palm = Math.hypot(m.x - w.x, m.y - w.y) || 1;
    const tips = [8, 12, 16, 20].map(j => Math.hypot(lmk[j].x - w.x, lmk[j].y - w.y) / palm);
    const ratio = tips.reduce((a, b) => a + b, 0) / tips.length;
    const label = hd[i] && hd[i][0] ? hd[i][0].categoryName : null;
    // el px depende de qué mano es (cada una tiene su zona de cámara), así que se calcula después de asignar el lado
    return {
      mx, label,
      mk: side => ({
        px: PTR_X[0] + constrain((mx - CAM_XS[side][0]) / (CAM_XS[side][1] - CAM_XS[side][0]), 0, 1) * (PTR_X[1] - PTR_X[0]),
        py: PTR_Y[0] + constrain((my - CAM_Y[0]) / (CAM_Y[1] - CAM_Y[0]), 0, 1) * (PTR_Y[1] - PTR_Y[0]),
        rot: constrain(rot, -0.6, 0.6),
        curl: constrain((1.9 - ratio) / 0.9, 0, 1)
      })
    };
  });
  // Asignación por posición, sin depender de la etiqueta izquierda/derecha de MediaPipe (que se confunde y dejaba una mano atada a un solo recorrido):
  // con 2 manos, la de más a la izquierda en la imagen es la izquierda; con 1 sola, sigue siendo la misma mano virtual mientras se mueva continua.
  const out = { left: null, right: null };
  if (items.length >= 2) {
    const sorted = items.slice().sort((p, q) => p.mx - q.mx);
    out.left = sorted[0].mk('left'); out.right = sorted[1].mk('right'); cam.solo = null;
  } else if (items.length === 1) {
    const it = items[0], pl = it.mk('left'), pr = it.mk('right');
    const dl = Math.hypot(pl.px - hands.left.px, pl.py - hands.left.py), dr = Math.hypot(pr.px - hands.right.px, pr.py - hands.right.py);
    const now = millis();
    let side = cam.solo;
    if (!side || now - (cam.soloT || 0) > HOLD_MS || (side === 'left' ? dl : dr) > 320) { side = dl <= dr ? 'left' : 'right'; }   // si no hay continuidad, toma la mano virtual más cercana
    cam.solo = side; cam.soloT = now; out[side] = side === 'left' ? pl : pr;
  }
  const nowT = millis(); cam.hold = cam.hold || {};
  for (const sd of ['left', 'right']) { if (out[sd]) { cam.hold[sd] = { t: out[sd], until: nowT + HOLD_MS }; } }
  camTargets = out;
}

function updateHands() {
  const tg = {
    left: Object.assign({ rot: 0, curl: 0 }, HAND_REST.left),
    right: Object.assign({ rot: 0, curl: 0 }, HAND_REST.right)
  };
  if (cam.status === 'active') {
    for (const k of ['left', 'right']) {
      if (camTargets && camTargets[k]) { tg[k] = camTargets[k]; }
      else if (cam.hold && cam.hold[k] && millis() < cam.hold[k].until) { tg[k] = Object.assign({}, cam.hold[k].t, { curl: 0 }); }   // se perdió un instante: queda donde estaba
    }
  } else if (mouseX > 0 && mouseY > 0 && mouseX < width && mouseY < height) {
    // con el mouse la mano más cercana acompaña al puntero (solo visual)
    const m = toD(mouseX, mouseY), k = m.x < CX ? 'left' : 'right';
    tg[k] = { px: constrain(m.x, 60, 1160), py: constrain(m.y, 960, 1180), rot: 0, curl: mouseIsPressed ? 1 : 0 };
  }
  for (const k of ['left', 'right']) {
    const h = hands[k], g = tg[k];
    h.px += (g.px - h.px) * 0.4; h.py += (g.py - h.py) * 0.4;
    h.rot += (g.rot - h.rot) * 0.3; h.curl += (g.curl - h.curl) * 0.35;
  }
}

// ---------- Interacción con las manos: cerrar el puño = presionar el botón que tenés debajo / agarrar la palanca ----------
function handInteract(t) {
  for (const k of ['left', 'right']) {
    const h = hands[k];
    if (cam.status !== 'active') {
      if (h.pressed) { h.pressed = false; releaseSrc(k, true); }
      h.pending = null;
      continue;
    }
    const present = !!(camTargets && camTargets[k]);
    const was = h.pressed;
    if (!present) { h.pressed = false; }
    else if (!h.pressed && h.curl > FIST_ON) { h.pressed = true; }
    else if (h.pressed && h.curl < FIST_OFF) { h.pressed = false; }
    const p = { x: h.px, y: h.py }, hit = hitTest(p, true);
    if (hit) { h.lastHit = hit; h.lastHitT = t; }
    if (hit && hit.t === 'joy') { h.lastJoyT = t; }
    // historial del último segundo: el valor más abierto que tuvo la mano
    h.hist = (h.hist || []).filter(e => t - e.t < 900);
    if (present) { h.hist.push({ t, c: h.curl }); } else { h.hist = []; }
    const recentMin = h.hist.length ? Math.min(...h.hist.map(e => e.c)) : h.curl;
    // al empezar a cerrar el puño: sobre la palanca la agarra; sobre un botón queda "pendiente" y se presiona cuando el puño está bien cerrado
    if (h.pressed && !was) {
      const target = hit || (t - h.lastHitT < 300 ? h.lastHit : null);
      if (target && target.t !== 'joy') { if (t - (cam.activeAt || 0) > 1000) { h.pending = target; } }
      else if (target || t - (h.lastJoyT || -9999) < 600) { pressTarget({ t: 'joy' }, k, p); }
    }
    if (h.pending && h.pressed && h.curl > BTN_FIST && h.curl - recentMin >= BTN_RISE) { pressTarget(h.pending, k, p); h.pending = null; }
    if (!h.pressed) { h.pending = null; }
    if (!h.pressed && was) { releaseSrc(k, !present); }
  }
}

// ===========================================================================
//  Hit-test y acciones (las usan mouse y manos por igual)
// ===========================================================================
const BTN_X = i => 367 + 120 * i, BTN_Y = 1010;
const OK_X = 1016, OK_Y = 1012;                 // botón universal OK (donde estaba la manivela)
const CAMBTN = { x: 456, y: 594, w: 303, h: 52 };   // botón de cámara de la pantalla de inicio
function menuRect() { return { x: SX + SW - 41 - 114, y: SY + 91, w: 114, h: 37 }; }
function backRect() { const m = menuRect(); return { x: m.x - 12 - m.w, y: m.y, w: m.w, h: m.h }; }   // VOLVER: a la izquierda de MENU
function rowRect(i) { return { x: SX + 41, y: SY + 187 + i * 96, w: SW - 83, h: 56 }; }
function cardRect(i) {
  if (mode === 'trabajos') return pzCardRect(i);   // tarjeta de cada TP (rompecabezas resuelto)
  const cw = (SW - 80 - 12) / 2;
  return { x: SX + 40 + (i % 2) * (cw + 12), y: SY + 266 + Math.floor(i / 2) * 104, w: cw, h: 92 };
}
const DESC_R = { x: SX + 40, y: SY + 262, w: 520, h: 310 };      // recuadro DESCRIPCIÓN de los TPs
function prevRect() { return { x: SX + 40, y: SY + 608, w: 190, h: 46 }; }
function nextRect() { return { x: SX + SW - 40 - 190, y: SY + 608, w: 190, h: 46 }; }
const inR = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
const inC = (p, cx, cy, r) => Math.hypot(p.x - cx, p.y - cy) <= r;

function hitTest(p, forHand) {
  if (!forHand && camBtnClickable() && inR(p, CAMBTN)) { return { t: 'cam' }; }
  for (let i = 0; i < 5; i++) {
    if (inC(p, BTN_X(i), BTN_Y, 52)) { return { t: 'btn', i }; }
  }
  if (inC(p, 199, 1020, forHand ? 150 : 84) || inC(p, 190 + joyVis.x, 931 + joyVis.y, forHand ? 85 : 42)) { return { t: 'joy' }; }   // para las manos el área de agarre es más generosa
  if (inC(p, OK_X, OK_Y, 70)) { return { t: 'ok' }; }
  if (mode === 'boot' && inR(p, { x: 456, y: 492, w: 303, h: 72 })) { return { t: 'start' }; }
  if (mode === 'hub') {
    for (let i = 0; i < 5; i++) {
      if (inR(p, rowRect(i))) { return { t: 'row', i }; }
    }
  }
  if (mode === 'thanks') { return inR(p, thanksBtnRect(0)) ? { t: 'kmenu' } : inR(p, thanksBtnRect(1)) ? { t: 'kreset' } : null; }
  const s = curSection();
  if (s) {
    if (inR(p, menuRect())) { return { t: 'menu' }; }
    if ((inRef() && RG.gal) || (inTl() && TL.gal)) { return inR(p, backRect()) ? { t: 'back' } : null; }
    if ((detail >= 0 || (inTl() && toolFrom)) && inR(p, backRect())) { return { t: 'back' }; }
    if (s.id === 'contenidos' && detail < 0) {
      if (bk.state === 'done' && bk.view === 2) { for (let k = 0; k < FRAG_TP.length; k++) { if (inR(p, fragTpRect(k))) { return { t: 'ctp', i: k }; } } }
      for (let i = 0; i < FRAGMENTS.length; i++) { if (inR(p, tabRect(i))) { return { t: 'tab', i }; } }
      if (inR(p, ARENA)) { return { t: 'game' }; }
    }
    if (s.id === 'tools' && detail < 0) {
      for (let i = 0; i < TOOLS.length; i++) { if (inR(p, tabRect(i))) { return { t: 'ttab', i }; } }
      if (TL.state === 'done' && p.y < ARENA.y + TL_VIEW_BOT) {
        if (inR(p, tlImgBtnRect())) { return { t: 'timg' }; }
        const tp = TOOLS[TL.view].tps;
        for (let j = 0; j < tp.length; j++) { if (p.y > ARENA.y + TL_VIEW_TOP && inR(p, tlUseRect(j))) { return { t: 'tuse', i: tp[j] }; } }
      }
      if (inR(p, ARENA)) { return { t: 'game' }; }
    }
    if (s.id === 'final' && detail < 0) {
      if (FN.state === 'popup') { if (inR(p, ARENA)) { return { t: 'game' }; } }
      else {
        for (let i = 0; i < FN_TEXTS.length; i++) { if (inR(p, tabRect(i))) { return { t: 'ftab', i }; } }
        if (FN.state === 'done' && inR(p, fnInfoRect())) { return { t: 'finfo' }; }
        if (FN.state !== 'done' && inR(p, ARENA)) { return { t: 'game' }; }
      }
    }
    if (s.id === 'referentes' && detail < 0) {
      if (RG.state === 'popup') { if (inR(p, refImgBtnRect(RG.view))) { return { t: 'rimg' }; } { const rl = refTpLinks(RG.view); for (let j = 0; j < rl.length; j++) { if (inR(p, refTpRect(RG.view, j))) { return { t: 'rtp', i: j }; } } } if (inR(p, ARENA)) { return { t: 'game' }; } }       // con el pop-up abierto, un clic continúa
      else {
        for (let i = 0; i < REFS.length; i++) { if (inR(p, tabRect(i))) { return { t: 'rtab', i }; } }
        if (RG.state === 'done') { if (inR(p, refImgBtnRect(RG.view))) { return { t: 'rimg' }; } const rl = refTpLinks(RG.view); for (let j = 0; j < rl.length; j++) { if (inR(p, refTpRect(RG.view, j))) { return { t: 'rtp', i: j }; } } }
        if (RG.state !== 'done' && inR(p, ARENA)) { return { t: 'game' }; }
      }
    }
    if (detail < 0) {
      if (inPz()) {
        if (pz.state === 'play') {
          for (let i = 0; i < 3; i++) { if (pz.pool[i] >= 0 && inR(p, pzBlockRect(i))) { return { t: 'pzblock', i }; } }
          for (let i = 0; i < 3; i++) { if (!pz.placed[i] && inR(p, pzSlotRect(i))) { return { t: 'pzslot', i }; } }
        }
        if (inR(p, ARENA)) { return { t: 'game' }; }
      } else {
        for (let i = 0; i < s.cards.length; i++) { if (inR(p, cardRect(i))) { return { t: 'card', i }; } }
      }
    } else if (!playing && !gallery && !infoScr) {
      if (s.cards[detail] && s.cards[detail].media && !gallery) {
        if (inR(p, infoBtnRect())) { return { t: 'info' }; }
        if (inR(p, galBtnRect())) { return { t: 'gal' }; }
        if (inR(p, playBtnRect())) { return { t: 'play' }; }
        { const tl = tpToolLinks(detail); for (let k = 0; k < tl.length; k++) { if (inR(p, tl[k].rect)) { return { t: 'ttl', i: tl[k].i }; } } }
        const rl = tpRefIdx(detail + 1);
        for (let k = 0; k < rl.length; k++) { if (inR(p, tpRefRect(detail, k))) { return { t: 'tpref', i: rl[k] }; } }
      }
      if (detail > 0 && inR(p, prevRect())) { return { t: 'prev' }; }
      if (detail < s.cards.length - 1 && inR(p, nextRect())) { return { t: 'next' }; }
    }
  }
  return null;
}

function beginGrab(kind, p, src) { grabs[src] = { kind, sx: p.x, sy: p.y, moved: false, last: -9999, ax: 0, ay: 0 }; }
function endGrab(src, cancel) {
  const g = grabs[src];
  if (!g) { return; }
  grabs[src] = null;
  if (g.kind === 'joy') { tilt = 0; }
  // la palanca solo mueve la selección; para confirmar se usa el botón OK
}
function pointerOf(src) { return src === 'mouse' ? toD(mouseX, mouseY) : { x: hands[src].px, y: hands[src].py }; }

function pressTarget(h, src, p) {
  if (h.t === 'btn') { btnHeld[src] = h.i; openSection(SECTIONS[h.i].id); }
  else if (h.t === 'joy') { beginGrab('joy', p, src); sfx('clack'); }
  else if (h.t === 'ok') { okHeld[src] = true; okAt = millis(); confirmSel(); }
  else {
    const k = focusItems().findIndex(x => x.t === h.t && x.i === h.i);
    if (k >= 0) { focus = k; }
    RG.active = false;
    if (h.t !== 'finfo') FN.active = false;
    activate(h);
  }
}
function releaseSrc(src, cancel) { btnHeld[src] = -1; okHeld[src] = false; endGrab(src, cancel); }

// Palanca: arrastrar (con la mano en puño o con el mouse) cambia de opción; mantener sigue avanzando
function updateGrabs(t) {
  for (const src of ['mouse', 'left', 'right']) {
    const g = grabs[src];
    if (!g) { continue; }
    const p = pointerOf(src), dx = p.x - g.sx, dy = p.y - g.sy, thr = src === 'mouse' ? 26 : (mode === 'hub' ? 60 : JOY_STEP_DIST);   // en SELECT LEVEL la palanca responde con menos recorrido
    if (Math.hypot(dx, dy) > thr) {
      const dist = Math.hypot(dx, dy), ux = dx / dist, uy = dy / dist;       // 8 direcciones: arriba, abajo, izquierda, derecha y las 4 diagonales
      g.ax = Math.abs(ux) > 0.38 ? Math.sign(ux) : 0; g.ay = Math.abs(uy) > 0.38 ? Math.sign(uy) : 0;
      if (t - g.last > (src === 'mouse' ? (mode === 'hub' ? 340 : 450) : (mode === 'hub' ? 640 : JOY_STEP_MS))) {   // SELECT LEVEL: pasa de nivel más rápido
        if (inFn() && FN.state !== 'done' && (FN.state === 'popup' || g.ax !== 0)) { /* NIVEL FINAL: ◄ ► mueven la nave (con el pop-up, la palanca solo hace scroll); ▲ ▼ llegan a MENU */ }
        else if (inRef() && RG.state !== 'done' && !RG.gal && g.ax !== 0) { /* en REFERENTES ◄ ► caminan (con el pop-up solo hay scroll); ▲ ▼ llegan a MENU */ }
        else if (inTl() && TL.state !== 'done' && g.ax !== 0) { /* jugando HERRAMIENTAS lo horizontal no hace nada: se juega con OK */ }
        else if (inGame() && bk.state !== 'done' && g.ax !== 0) { /* en CONTENIDOS lo horizontal mueve la paleta */ }
        // (con el juego terminado la palanca mueve la selección entre las pestañas / recuadros y se confirma con OK)
        else if (inPz() && (g.ax !== 0 || pz.phase === 'place')) {
          // rompecabezas de TRABAJOS: ◄ ► eligen bloque / TP; con un bloque en la mano, ▲ ▼ lo sueltan
          if (g.ax !== 0) pzMove(g.ax); else { pzCancel(); if (g.ay < 0) navigate(0, -1); }   // con un bloque en la mano, ▲ lo suelta y sigue hasta MENU
          g.last = t;
        }
        else if (scrollActive() && g.ay !== 0 && edgeNav(g.ay)) { g.last = t; g.moved = true; }
        else if (inTl() && TL.state === 'done' && !TL.gal && g.ay !== 0 && tlLinkVert(g.ay)) { g.last = t; }
        else if (scrollActive() && g.ay !== 0) { /* dentro del recuadro de descripción lo vertical hace scroll */ }
        else { navigate(g.ax, g.ay); g.moved = true; g.last = t; }   // en cualquier otro caso mueve la selección hacia donde apunta la palanca
      }
    } else { g.ax = 0; g.ay = 0; }
    if (g.kind === 'joy') { tilt = g.ax + g.ay; }
  }
  let jx = tilt * 22, jy = 0, sd = keyScroll;
  for (const src of ['mouse', 'left', 'right']) {
    const g = grabs[src];
    if (!g) { continue; }
    const dg = (g.ax && g.ay) ? 0.75 : 1; jx = g.ax * 22 * dg; jy = g.ay * 22 * dg;
    if (g.kind === 'joy' && g.ay) { sd = g.ay; }
  }
  scrollDir = scrollActive() ? sd : 0;
  joyVis.x += (jx - joyVis.x) * 0.3; joyVis.y += (jy - joyVis.y) * 0.3;
}

function mousePressed() {
  const p = toD(mouseX, mouseY), h = hitTest(p, false);
  if (!h) { return; }
  if (h.t === 'cam') { activateCamera(); focus = 0; }
  else { pressTarget(h, 'mouse', p); }
  return false;
}
function mouseReleased() { releaseSrc('mouse', false); }
function mouseWheel(e) {
  if (scrollable()) { scrollY = constrain(scrollY + e.delta, 0, scrollMax); return false; }
  if (fnScrollable()) { FN.sy = constrain(FN.sy + e.delta, 0, FN.smax); return false; }
  if (tlScrollable()) { TL.sy = constrain(TL.sy + e.delta, 0, TL.smax); return false; }
}
function windowResized() { resizeCanvas(windowWidth, windowHeight); layout(); }

// ===========================================================================
//  p5: setup / draw
// ===========================================================================
// ===========================================================================
//  SONIDO: todo generado con WebAudio (no hace falta subir ningún archivo de audio)
//  · sfx('nombre') = efectos tipo videojuego · música de fondo en loop que cambia según la pantalla
//  · el navegador solo permite audio después del primer clic / tecla, por eso se activa ahí
//  · la tecla M silencia / activa todo (atajo sin indicar)
// ===========================================================================
const AU = { ctx: null, master: null, sfxBus: null, musBus: null, noiseBuf: null, muted: false, key: '', step: 0, next: 0, last: {} };
function auInit() {
  if (AU.ctx) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = AU.ctx = new AC();
    AU.master = c.createGain(); AU.master.gain.value = AU.muted ? 0 : 0.9;
    const comp = c.createDynamicsCompressor(); AU.master.connect(comp); comp.connect(c.destination);
    AU.sfxBus = c.createGain(); AU.sfxBus.gain.value = 0.55; AU.sfxBus.connect(AU.master);
    AU.musBus = c.createGain(); AU.musBus.gain.value = 0.30; AU.musBus.connect(AU.master);
    const n = c.sampleRate, buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    AU.noiseBuf = buf;
  } catch (err) { AU.ctx = null; }
}
function auResume() { auInit(); try { if (AU.ctx && AU.ctx.state === 'suspended') AU.ctx.resume(); } catch (err) {} }
['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchend', 'keydown', 'keyup', 'focus'].forEach(ev => window.addEventListener(ev, auResume, true));
document.addEventListener('visibilitychange', auResume);
// la música se intenta activar desde que carga la página; si el navegador la bloquea (política de autoplay), se reintenta hasta que deje, y arranca sola con la primera interacción
auInit();
setInterval(() => { try { if (!AU.ctx) auInit(); if (AU.ctx && AU.ctx.state === 'suspended') { const pr = AU.ctx.resume(); if (pr && pr.catch) pr.catch(() => {}); } } catch (err) {} }, 400);
window.addEventListener('keydown', e => {
  if ((e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && !e.altKey) { AU.muted = !AU.muted; if (AU.master) AU.master.gain.value = AU.muted ? 0 : 0.9; }
});
const midiHz = m => 440 * Math.pow(2, (m - 69) / 12);
function tone(freq, dur, type, vol, when, slide, bus) {
  const c = AU.ctx; if (!c || c.state !== 'running') return;
  const t0 = c.currentTime + (when || 0), o = c.createOscillator(), g = c.createGain();
  o.type = type || 'square'; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(25, freq * slide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(bus || AU.sfxBus); o.start(t0); o.stop(t0 + dur + 0.03);
}
function noiseHit(dur, vol, when, hp, bus) {
  const c = AU.ctx; if (!c || c.state !== 'running') return;
  const t0 = c.currentTime + (when || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = AU.noiseBuf; f.type = 'highpass'; f.frequency.value = hp || 800;
  g.gain.setValueAtTime(Math.max(0.0002, vol), t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f); f.connect(g); g.connect(bus || AU.sfxBus); s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.03);
}
const arp = (notes, step, type, vol, dur) => notes.forEach((m, k) => tone(midiHz(m), dur || step * 1.6, type || 'square', vol || 0.2, k * step));
function sfx(name) {
  if (!AU.ctx || AU.ctx.state !== 'running') return;
  const now = AU.ctx.currentTime;
  if (AU.last[name] && now - AU.last[name] < 0.06) return;      // evita que el mismo sonido se pise al instante
  AU.last[name] = now;
  switch (name) {
    case 'move':    tone(660, 0.05, 'square', 0.16); tone(990, 0.04, 'square', 0.08, 0.03); break;
    case 'select':  arp([72, 79], 0.055, 'square', 0.2); break;
    case 'back':    tone(520, 0.09, 'square', 0.18, 0, 0.6); tone(330, 0.1, 'square', 0.16, 0.06); break;
    case 'enter':   tone(180, 0.28, 'sawtooth', 0.13, 0, 4.5); arp([72, 76, 79, 84], 0.05, 'square', 0.14); break;
    case 'start':   tone(988, 0.07, 'square', 0.22); tone(1319, 0.3, 'square', 0.22, 0.07); break;
    case 'clack':   tone(140, 0.05, 'square', 0.2, 0, 0.5); noiseHit(0.03, 0.12, 0, 1500); break;
    case 'paddle':  tone(300, 0.07, 'square', 0.22, 0, 1.3); break;
    case 'wall':    tone(210, 0.04, 'triangle', 0.2); break;
    case 'brick':   tone(880 + Math.random() * 380, 0.08, 'square', 0.2); noiseHit(0.07, 0.16, 0, 2200); break;
    case 'launch':  tone(300, 0.16, 'square', 0.2, 0, 2.6); break;
    case 'lose':    tone(440, 0.45, 'sawtooth', 0.2, 0, 0.25); break;
    case 'clear':   arp([72, 76, 79, 84, 88], 0.075, 'square', 0.2); break;
    case 'fanfare': arp([67, 72, 76, 79, 84, 79, 84, 88, 91], 0.1, 'square', 0.2, 0.2); arp([48, 55, 60, 64, 67], 0.18, 'triangle', 0.22, 0.4); break;
    case 'stage':   tone(520, 0.1, 'square', 0.2, 0, 1.9); tone(1040, 0.16, 'triangle', 0.22, 0.08); break;
    case 'miss':    tone(130, 0.18, 'square', 0.2, 0, 0.7); tone(110, 0.2, 'square', 0.18, 0.09); break;
    case 'jump':    tone(260, 0.16, 'square', 0.2, 0, 2.2); break;
    case 'land':    noiseHit(0.06, 0.16, 0, 400); tone(120, 0.06, 'triangle', 0.25); break;
    case 'fall':    tone(520, 0.5, 'square', 0.16, 0, 0.12); break;
    case 'coin':    tone(988, 0.07, 'square', 0.22); tone(1319, 0.34, 'square', 0.22, 0.07); break;
    case 'pick':    tone(600, 0.06, 'square', 0.2); tone(800, 0.06, 'square', 0.16, 0.04); break;
    case 'place':   arp([72, 76, 79], 0.06, 'square', 0.22); noiseHit(0.05, 0.1, 0, 1800); break;
    case 'shoot':   tone(1100, 0.13, 'square', 0.13, 0, 0.18); break;
    case 'bossShot':tone(200, 0.2, 'sawtooth', 0.13, 0, 0.45); break;
    case 'bossHit': tone(170, 0.1, 'sawtooth', 0.22, 0, 0.6); noiseHit(0.08, 0.16, 0, 1200); break;
    case 'hurt':    tone(330, 0.32, 'sawtooth', 0.24, 0, 0.18); noiseHit(0.25, 0.2, 0, 500); break;
    case 'boom':    noiseHit(0.9, 0.3, 0, 200); tone(160, 0.8, 'sawtooth', 0.26, 0, 0.1); arp([60, 55, 48], 0.2, 'square', 0.16, 0.3); break;
  }
}
// ---- música de fondo: arpegio + bajo + batería, en loop. Cambia de clima según la pantalla ----
const AU_TRACKS = {
  menu: { bpm: 98,  base: 57, prog: [0, -4, -2, -7], arp: [0, 7, 12, 15, 12, 7, 3, 7],   lead: [12, null, null, null, 10, null, 7, null, 12, null, null, null, 15, null, 14, null], kick: 8, snare: 0, hat: true,  arpWave: 'square',   arpVol: 0.05 },
  game: { bpm: 118, base: 55, prog: [0, -5, -2, -7], arp: [0, 3, 7, 12, 7, 3, 12, 7],   lead: [12, null, 15, null, 14, null, 10, null, 12, null, 7, null, 10, null, 14, null], kick: 4, snare: 8, hat: true,  arpWave: 'square',   arpVol: 0.05 },
  boss: { bpm: 150, base: 52, prog: [0, 0, -2, -4], arp: [0, 12, 7, 12, 3, 12, 7, 15],  lead: [19, null, 17, null, 15, null, 12, null, 19, null, 22, null, 19, null, 15, null], kick: 4, snare: 8, hat: true,  arpWave: 'sawtooth', arpVol: 0.045 },
  win:  { bpm: 124, base: 60, prog: [0, 5, 7, 0],    arp: [0, 4, 7, 12, 7, 4, 7, 12],    lead: [12, null, 16, null, 19, null, 16, null, 24, null, 19, null, 16, null, 19, null], kick: 8, snare: 0, hat: true,  arpWave: 'square',   arpVol: 0.05 }
};
function auTrackKey() {
  if (mode === 'boot' || mode === 'hub') return 'menu:0';
  if (mode === 'thanks') return 'win:0';
  if (mode === 'final') return (FN.state === 'play' && FN.go ? 'boss:0' : 'game:7');
  return 'game:' + ({ contenidos: 0, tools: 2, trabajos: 4, referentes: 5 }[mode] || 0);
}
function auStep(T, shift, s, when) {
  const c = AU.ctx, bar = Math.floor(s / 16) % T.prog.length, pos = s % 16, root = T.base + shift + T.prog[bar], off = when - c.currentTime;
  const sd = 60 / T.bpm / 4;
  if (pos % 4 === 0) tone(midiHz(root - 12), sd * 3.4, 'triangle', 0.36, off, null, AU.musBus);                                   // bajo
  tone(midiHz(root + T.arp[pos % 8]), sd * 0.9, T.arpWave, T.arpVol, off, null, AU.musBus);                                      // arpegio
  const L = T.lead[pos]; if (L !== null && L !== undefined) tone(midiHz(root + L), sd * 2.4, 'square', 0.045, off, null, AU.musBus);   // melodía
  if (T.kick && pos % T.kick === 0) tone(130, 0.11, 'sine', 0.5, off, 0.3, AU.musBus);                                           // bombo
  if (T.snare && pos % 16 === T.snare) noiseHit(0.1, 0.1, off, 1500, AU.musBus);                                                  // redoblante
  if (T.hat && pos % 2 === 1) noiseHit(0.03, 0.05, off, 6000, AU.musBus);                                                         // hi-hat
}
function auTick() {
  const c = AU.ctx; if (!c || c.state !== 'running') return;
  const key = auTrackKey();
  if (key !== AU.key) { AU.key = key; AU.step = 0; AU.next = c.currentTime + 0.08; }
  if (AU.next < c.currentTime - 0.4) AU.next = c.currentTime + 0.05;
  const [name, shift] = key.split(':'), T = AU_TRACKS[name], sd = 60 / T.bpm / 4;
  while (AU.next < c.currentTime + 0.32) { auStep(T, +shift, AU.step, AU.next); AU.next += sd; AU.step++; }
}
setInterval(auTick, 90);
// "ir de botón en botón": suena cuando el foco cambia dentro de la misma pantalla
let _auKey = '', _auFocus = 0;
function auWatch() {
  let key;
  try { key = mode + '|' + detail + '|' + infoScr + gallery + playing + '|' + RG.state + RG.gal + TL.state + TL.gal + FN.state + bk.state + pz.state + '|' + focusItems().length; } catch (err) { return; }
  if (key === _auKey && focus !== _auFocus) sfx('move');
  _auKey = key; _auFocus = focus;
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  layout();
  cam.video = document.getElementById('cam-video');
  makeScanPattern();
  SECTIONS.forEach(s => s.cards.forEach(c => { if (c.media) c.media.imgs.forEach(getImg); }));   // precarga las imágenes de los TPs
  TOOLS.forEach(t => (t.imgs || []).forEach(getImg));
  REFS.forEach((r, i) => refImgs(i).forEach(getImg));                                                                // precarga las imágenes de los referentes
  ['400 16px Orbitron', '500 16px Orbitron', '600 16px Orbitron', '700 16px Orbitron', '900 16px Orbitron',
   '400 16px Rajdhani', '500 16px Rajdhani', '600 16px Rajdhani', '700 16px Rajdhani'].forEach(f => document.fonts.load(f).then(clearWidthCache));
  document.fonts.ready.then(clearWidthCache);
}

function draw() {
  const ctx = drawingContext, t = millis();
  updateHands();
  handInteract(t);
  updateGrabs(t);
  updateScroll(Math.min(deltaTime, 40) / 1000);
  if (inGame()) updateGame(Math.min(deltaTime, 40) / 1000, t);
  if (inTl()) updateTl(Math.min(deltaTime, 40) / 1000);
  if (inRef()) updateRef(Math.min(deltaTime, 40) / 1000, t);
  if (inFn()) updateFn(Math.min(deltaTime, 40) / 1000, t);
  if (mode === 'trabajos') updatePz(Math.min(deltaTime, 40) / 1000);
  auWatch();
  pressedBtn = Math.max(btnHeld.mouse, btnHeld.left, btnHeld.right);
  hovers = [hitTest(toD(mouseX, mouseY), false)];
  if (cam.status === 'active') {
    hovers.push(hitTest({ x: hands.left.px, y: hands.left.py }, true));
    hovers.push(hitTest({ x: hands.right.px, y: hands.right.py }, true));
  }
  barPct += (doneCount() / 5 - barPct) * 0.12;

  // ---- fondo de la página ----
  ctx.save();
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, width, height);
  drawBackdrop(ctx, t);

  // ---- gabinete ----
  ctx.translate(OX, OY); ctx.scale(S, S);
  drawMarquee(ctx, t);
  drawBezel(ctx);
  drawScreen(ctx, t);
  drawDeck(ctx, t);
  drawHands(ctx);
  ctx.restore();

  updateEmbed(); updateGifLayer();

  const want = hovers[0] ? 'pointer' : 'default';
  if (want !== hoverCursor) { hoverCursor = want; cursor(want); }
}

// ===========================================================================
//  Fondo: resplandor violeta + piso con grilla en perspectiva
// ===========================================================================
function drawBackdrop(ctx, t) {
  ctx.save();
  ctx.translate(width / 2, height * 0.3); ctx.scale(width * 0.4, height * 0.3);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.3);
  g.addColorStop(0, rgba(C.violet, 0.2)); g.addColorStop(0.55, rgba(C.violet, 0.12)); g.addColorStop(1, rgba(C.violet, 0));
  ctx.fillStyle = g; ctx.fillRect(-1.4, -1.4, 2.8, 2.8);
  ctx.restore();

  const hz = height / 2, off = (t / 2000) % 1, N = 9;
  ctx.save();
  ctx.strokeStyle = C.violet; ctx.lineWidth = 1;
  for (let k = 0; k < N + 1; k++) {
    const v = (k + off) / N; if (v > 1) continue;
    const y = hz + (height / 2) * v * v;
    ctx.globalAlpha = 0.25 * Math.min(1, v * 2.2);
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
  }
  const gap = Math.max(90, width / 12);
  for (let i = -14; i <= 14; i++) {
    const xb = width / 2 + i * gap;
    const gr = ctx.createLinearGradient(0, hz, 0, height);
    gr.addColorStop(0, rgba(C.violet, 0)); gr.addColorStop(1, rgba(C.violet, 0.25));
    ctx.strokeStyle = gr; ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.moveTo(width / 2, hz); ctx.lineTo(xb, height); ctx.stroke();
  }
  ctx.restore();
}

// ===========================================================================
//  Marquesina
// ===========================================================================
function drawMarquee(ctx, t) {
  const x = 103, y = 20, w = 1009, h = 90;
  ctx.save();
  rr(ctx, x, y, w, h, [32, 32, 0, 0]); ctx.fillStyle = metalFill(ctx, x, y, w, h); ctx.fill();
  ctx.save(); rr(ctx, x, y, w, h, [32, 32, 0, 0]); ctx.clip();
  ctx.fillStyle = rgba(C.fg, 0.25); ctx.fillRect(x, y, w, 2);
  const sh = ctx.createLinearGradient(0, y + h - 40, 0, y + h); sh.addColorStop(0, rgba(C.bg, 0)); sh.addColorStop(1, rgba(C.bg, 0.8));
  ctx.fillStyle = sh; ctx.fillRect(x, y + h - 40, w, 40); ctx.restore();
  ctx.fillStyle = C.magenta; ctx.fillRect(x, y + h - 6, w, 6);
  // parpadeo (flicker 3s)
  const ph = (t % 3000) / 3000;
  let a = 1; if (ph >= 0.48 && ph < 0.5) a = 1 - 0.6 * (ph - 0.48) / 0.02; else if (ph >= 0.5 && ph < 0.52) a = 0.4 + 0.6 * (ph - 0.5) / 0.02;
  ctx.globalAlpha = a;
  txt('MULTIMEDIA ARCADE', CX, 62, { w: 900, f: 'Orbitron', tr: 0.35, fit: 647, a: 'center', c: C.cyan, glow: 6 });
  ctx.restore();
}

// ===========================================================================
//  Bisel
// ===========================================================================
function drawBezel(ctx) {
  const x = 80, y = 110, w = 1056, h = 806;
  ctx.save();
  ctx.fillStyle = metalFill(ctx, x, y, w, h); ctx.fillRect(x, y, w, h);
  ctx.fillStyle = rgba(C.fg, 0.25); ctx.fillRect(x, y, w, 2);
  ctx.fillStyle = C.metalDark; ctx.fillRect(x, y, 11, h); ctx.fillRect(x + w - 11, y, 11, h);
  const sh = ctx.createLinearGradient(0, y + h - 60, 0, y + h); sh.addColorStop(0, rgba(C.bg, 0)); sh.addColorStop(1, rgba(C.bg, 0.65));
  ctx.fillStyle = sh; ctx.fillRect(x + 11, y + h - 60, w - 22, 60);
  // barras neón laterales
  for (const [bx, col] of [[91, C.magenta], [1119, C.cyan]]) {
    ctx.save(); ctx.fillStyle = col; ctx.shadowColor = col;
    ctx.shadowBlur = gb(40); ctx.globalAlpha = 0.5; ctx.fillRect(bx, 146, 5, 726);
    ctx.shadowBlur = gb(12); ctx.globalAlpha = 1; ctx.fillRect(bx, 146, 5, 726);
    ctx.shadowBlur = 0; ctx.fillRect(bx, 146, 5, 726); ctx.restore();
  }
  ctx.restore();
}

// ===========================================================================
//  Pantalla CRT
// ===========================================================================
function drawScreen(ctx, t) {
  ctx.save();
  rr(ctx, SX - 7, SY - 7, SW + 14, SH + 14, 47); ctx.fillStyle = '#0b0913'; ctx.fill();
  rr(ctx, SX - 7, SY - 7, SW + 14, SH + 14, 47); ctx.strokeStyle = rgba('#000000', 0.5); ctx.lineWidth = 2; ctx.stroke();
  rr(ctx, SX, SY, SW, SH, 40); ctx.clip();

  // fondo CRT
  ctx.fillStyle = C.screen; ctx.fillRect(SX, SY, SW, SH);
  ctx.save(); ctx.translate(SX + SW / 2, SY + SH * 0.46); ctx.scale(SW / 2, SH / 2);
  const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.2);
  rg.addColorStop(0, '#04020a'); rg.addColorStop(0.5, '#07040f'); rg.addColorStop(0.78, '#170b38'); rg.addColorStop(1, '#3a1c80');
  ctx.fillStyle = rg; ctx.fillRect(-1.3, -1.3, 2.6, 2.6); ctx.restore();
  const bg = ctx.createLinearGradient(0, SY + SH * 0.7, 0, SY + SH);
  bg.addColorStop(0, rgba(C.violet, 0)); bg.addColorStop(1, rgba(C.violet, 0.28));
  ctx.fillStyle = bg; ctx.fillRect(SX, SY + SH * 0.7, SW, SH * 0.3);

  // contenido (animación "boot" al cambiar de pantalla)
  const p = constrain((t - modeChangedAt) / 500, 0, 1), e = 1 - Math.pow(1 - p, 3);
  ctx.save();
  ctx.globalAlpha = e;
  const cx = SX + SW / 2, cy = SY + SH / 2, k = 0.96 + 0.04 * e;
  ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy);
  if (mode === 'boot') drawBoot(ctx, t);
  else {
    drawHUD(ctx);
    if (mode === 'hub') drawHub(ctx);
    else if (mode === 'thanks') drawThanks(ctx, t);
    else {
      const s = curSection();
      if (detail >= 0) { if (playing) drawPlayScreen(ctx, s, s.cards[detail]); else if (gallery) drawGalleryScreen(ctx, s, s.cards[detail]); else if (infoScr) drawTpInfoScreen(ctx, s, s.cards[detail]); else drawDetailScreen(ctx, s, detail); }
      else if (s.id === 'contenidos') drawContenidos(ctx, s, t);
      else if (s.id === 'referentes') drawReferentes(ctx, s, t);
      else if (s.id === 'tools') drawTools(ctx, s, t);
      else if (s.id === 'final') drawFinal(ctx, s, t);
      else if (s.id === 'trabajos') drawTrabajos(ctx, s, t);
      else drawSectionScreen(ctx, s);
    }
  }
  ctx.restore();

  // scanlines + brillo
  ctx.fillStyle = scanPattern; ctx.fillRect(SX, SY, SW, SH);
  ctx.beginPath(); ctx.moveTo(SX + 20, SY + 2); ctx.lineTo(SX + 262, SY + 2); ctx.lineTo(SX + 4, SY + 52); ctx.closePath();
  const gl = ctx.createLinearGradient(SX, SY, SX + 260, SY + 50); gl.addColorStop(0, 'rgba(255,255,255,0.06)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gl; ctx.fill();
  ctx.restore();
}

// ---------- Pantalla de inicio ----------
function drawBoot(ctx, t) {
  if ((t % 1000) < 650) txt('LOURDES MUÑOZ', CX, 338, { w: 400, f: 'Orbitron', tr: 0.5, fit: 366, a: 'center', c: C.cyan });

  // glitch del título (4s)
  const ph = (t % 4000) / 4000;
  let gx = 0, gy = 0, band = null;
  if (ph >= 0.93 && ph < 0.95) { gx = -3; gy = 1; band = [0.1, 0.4]; }
  else if (ph >= 0.95 && ph < 0.97) { gx = 3; gy = -1; band = [0.5, 0.8]; }
  else if (ph >= 0.97) { gx = -1; gy = 2; band = [0.3, 0.6]; }
  ctx.save();
  if (band) { const top = 357, hh = 80; ctx.beginPath(); ctx.rect(SX, top + hh * band[0] + gy, SW, hh * (band[1] - band[0])); ctx.clip(); }
  txt('Mi recorrido por Multimedia II', CX + gx, 397 + gy, { w: 900, f: 'Orbitron', fit: 850, a: 'center', c: C.magenta, glow: 6 });
  ctx.restore();

  // START GAME
  const bx = 456, by = 492, bw = 303, bh = 72;
  if (hoverIs('start') || isFocus('start')) { rr(ctx, bx, by, bw, bh, 8); ctx.fillStyle = rgba(C.magenta, hoverIs('start') ? 0.18 : 0.08 + 0.06 * Math.sin(t / 300)); ctx.fill(); }
  neonRect(ctx, bx + 1.5, by + 1.5, bw - 3, bh - 3, 8, C.magenta, 3, 12);
  txt('START GAME', CX, by + bh / 2, { w: 700, f: 'Orbitron', tr: 0.3, fit: 220, a: 'center', c: C.magenta, glow: 4 });

  drawCamButton(ctx, t);
}

// ---------- Botón de cámara (solo en la pantalla de inicio; desaparece al activarse) ----------
function drawCamButton(ctx, t) {
  if (!camBtnVisible()) { if (mode === 'boot') camHelpText(); return; }
  const b = CAMBTN, clickable = camBtnClickable();
  const label = { idle: 'ACTIVAR CÁMARA', requesting: 'ESPERANDO PERMISO…', loading: 'CARGANDO MANOS…', error: 'REINTENTAR CÁMARA' }[cam.status];
  const hov = hoverIs('cam'), foc = isFocus('cam');
  ctx.save();
  if (!clickable) ctx.globalAlpha *= 0.55;
  if (hov || foc) { rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fillStyle = rgba(C.cyan, hov ? 0.16 : 0.1); ctx.fill(); }
  neonRect(ctx, b.x + 1.5, b.y + 1.5, b.w - 3, b.h - 3, 12, C.cyan, 3, 10);
  // ícono cámara (lucide)
  ctx.save(); ctx.translate(b.x + 24, b.y + b.h / 2 - 10); ctx.scale(0.84, 0.84);
  ctx.strokeStyle = C.cyan; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.stroke(new Path2D('M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z'));
  ctx.beginPath(); ctx.arc(12, 13, 3, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  txt(label, b.x + 56, b.y + b.h / 2, { w: 700, f: 'Orbitron', tr: 0.1, s: 15, maxW: b.w - 72, c: C.cyan, glow: 3 });
  ctx.restore();
  // texto de ayuda / error
  if (cam.status === 'error') txt(cam.error || 'No se pudo iniciar la cámara.', CX, 723, { w: 500, f: 'Rajdhani', s: 18, maxW: SW - 120, a: 'center', c: C.magenta });
  else if (cam.status === 'requesting' || cam.status === 'loading') txt('Aceptá el permiso del navegador y mostrá tus manos a la cámara.', CX, 723, { w: 500, f: 'Rajdhani', s: 18, maxW: SW - 120, a: 'center', c: '#a9a4bb' });
  else camHelpText();
}
// texto de ayuda de la pantalla de inicio (queda siempre a la vista, aunque la cámara ya esté activa y el botón desaparezca)
function camHelpText() {
  txt('Controlá el arcade con tus manos', CX, 723, { w: 500, f: 'Rajdhani', s: 18, maxW: SW - 120, a: 'center', c: '#a9a4bb' });
  txt('(cerrá el puño para manejar la palanca y confirmá con el botón de OK).', CX, 723 + 24, { w: 500, f: 'Rajdhani', s: 18, maxW: SW - 120, a: 'center', c: '#a9a4bb' });
}

// ---------- HUD (P1 / barra / % / XP) ----------
function drawHUD(ctx) {
  const y = SY + 31, xp = xpNow();
  ctx.save(); ctx.globalAlpha *= 0.55;
  txt('P1', SX + 28, y, { w: 600, f: 'Orbitron', s: 16, c: C.cyan, alpha: 0.8 });
  const xpStr = 'XP ' + String(xp).padStart(4, '0') + '/' + TOTAL_XP;
  const sz = fitSize('XP 0000/1500', 700, 'Orbitron', 0.05, 174);
  txt(xpStr, SX + SW - 32, y, { w: 700, f: 'Orbitron', tr: 0.05, s: sz, a: 'right', c: C.lime });
  const pctStr = Math.round(doneCount() / 5 * 100) + '%';
  const pw = rawW(pctStr, 700, 'Orbitron', 0.05) * sz / 100;
  const xpLeft = SX + SW - 32 - 174;
  txt(pctStr, xpLeft - 18, y, { w: 700, f: 'Orbitron', tr: 0.05, s: sz, a: 'right', c: C.magenta });
  const x0 = SX + 73, x1 = xpLeft - 18 - pw - 18, bh = 8;
  rr(ctx, x0, y - bh / 2, x1 - x0, bh, 4); ctx.fillStyle = 'rgba(16,52,44,0.7)'; ctx.fill();
  const fw = (x1 - x0) * barPct;
  if (fw > 1) {
    ctx.save(); rr(ctx, x0, y - bh / 2, fw, bh, 4); ctx.clip();
    const g = ctx.createLinearGradient(x0, 0, x0 + fw, 0);
    g.addColorStop(0, C.violet); g.addColorStop(0.5, C.magenta); g.addColorStop(1, C.cyan);
    ctx.fillStyle = g; ctx.fillRect(x0, y - bh / 2, fw, bh); ctx.restore();
  }
  ctx.restore();
  ctx.fillStyle = rgba(C.violet, 0.3); ctx.fillRect(SX, SY + 62, SW, 1);
}

// ---------- SELECT LEVEL ----------
function drawHub(ctx) {
  txt('SELECT LEVEL', SX + 41, SY + 115, { w: 900, f: 'Orbitron', fit: 368, c: C.cyan, glow: 6 });
  txt('Mové la palanca y confirmá con el botón OK. Elegí tu camino en cualquier orden.', SX + 41, SY + 153, { w: 500, f: 'Rajdhani', s: 21, c: '#a99fc4' });
  SECTIONS.forEach((s, i) => {
    const r = rowRect(i), sel = i === selected, my = r.y + r.h / 2;
    ctx.save();
    rr(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fillStyle = sel ? rgba(s.color, 0.16) : (hoverIs('row', i) ? rgba(s.color, 0.1) : 'rgba(0,0,0,0.35)'); ctx.fill();
    if (sel) { ctx.shadowColor = s.color; ctx.shadowBlur = gb(14); }
    ctx.strokeStyle = sel ? rgba(s.color, 0.95) : rgba(C.violet, 0.22); ctx.lineWidth = sel ? 1.5 : 1;
    rr(ctx, r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, 6); ctx.stroke();
    ctx.restore();
    // punto de color
    ctx.save(); ctx.fillStyle = s.color; ctx.shadowColor = s.color; ctx.shadowBlur = gb(sel ? 10 : 0);
    ctx.globalAlpha *= sel ? 1 : 0.8; ctx.beginPath(); ctx.arc(r.x + 27, my, 8, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    txt(s.name, r.x + 52, my, { w: 600, f: 'Orbitron', s: 24, tr: 0.04, c: sel ? s.color : '#d6d1e2', alpha: sel ? 1 : 0.85, glow: sel ? 4 : 0 });
    const xpTxt = '+' + s.xp + 'XP';
    txt(xpTxt, r.x + r.w - 20, my, { w: 700, f: 'Orbitron', tr: 0.04, fit: 108, a: 'right', c: '#d0cbdd', alpha: 0.85 });
    const tag = s.tag;
    txt(tag, r.x + r.w - 20 - 108 - 18, my, { w: 500, f: 'Orbitron', tr: 0.15, fit: tag === 'BOSS' ? 57 : 101, a: 'right', c: '#9c96b0' });
  });
}

// ---------- Botón MENU / VOLVER (arriba a la derecha) ----------
// kind 'menu' = MENU (siempre en su lugar, lleva al menú) · kind 'back' = VOLVER (a la izquierda de MENU, retrocede una pantalla)
function drawBackButton(ctx, s, label, fit, kind) {
  kind = kind || 'menu';
  const m = kind === 'back' ? backRect() : menuRect();
  ctx.save();
  const foc = isFocus(kind);
  rr(ctx, m.x, m.y, m.w, m.h, 4);
  if (hoverIs(kind) || foc) { ctx.fillStyle = rgba(s.color, foc ? 0.22 : 0.15); ctx.fill(); }
  if (foc) { ctx.shadowColor = s.color; ctx.shadowBlur = gb(12); }
  ctx.strokeStyle = rgba(s.color, foc ? 1 : 0.7); ctx.lineWidth = foc ? 1.5 : 1; rr(ctx, m.x + 0.5, m.y + 0.5, m.w - 1, m.h - 1, 4); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = s.color; ctx.globalAlpha *= 0.85; tri(ctx, m.x + 22, m.y + m.h / 2, -1);
  ctx.restore();
  txt(label, m.x + 41, m.y + m.h / 2, { w: 500, f: 'Orbitron', tr: 0.1, fit, c: s.color, alpha: foc ? 1 : 0.85, glow: foc ? 3 : 0 });
}

// ---------- Pantalla de sección (tarjetas clickeables) ----------
function drawSectionScreen(ctx, s) {
  const x0 = SX + 40;
  txt(s.tag, x0, SY + 108, { w: 500, f: 'Orbitron', tr: 0.4, fit: s.tagW, c: s.color, alpha: 0.6 });
  drawBackButton(ctx, s, 'MENU', 55);
  txt(s.name, x0, SY + 165, Object.assign({ w: 900, f: 'Orbitron', c: s.color, glow: 6 }, s.titleW ? { fit: s.titleW } : { s: fitSize('TOOLS', 900, 'Orbitron', 0, 216) }));
  txt(s.desc, x0, SY + 223, { w: 500, f: 'Rajdhani', s: 23, c: '#cfc9de' });
  s.cards.forEach((c, i) => {
    const r = cardRect(i), sel = isFocus('card', i), hov = hoverIs('card', i);
    ctx.save();
    rr(ctx, r.x, r.y, r.w, r.h, 4);
    ctx.fillStyle = sel ? rgba(s.color, 0.14) : hov ? rgba(s.color, 0.08) : 'rgba(0,0,0,0.38)'; ctx.fill();
    if (sel) { ctx.shadowColor = s.color; ctx.shadowBlur = gb(12); }
    ctx.strokeStyle = rgba(s.color, sel ? 0.95 : 0.55); ctx.lineWidth = sel ? 1.5 : 1;
    rr(ctx, r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, 4); ctx.stroke();
    ctx.shadowBlur = 0; ctx.fillStyle = s.color; ctx.globalAlpha *= (sel || hov) ? 1 : 0.4;
    tri(ctx, r.x + r.w - 20, r.y + r.h / 2, 1);
    ctx.restore();
    txt(c.title, r.x + 19, r.y + 32, { w: 600, f: 'Orbitron', s: 19, tr: 0.04, c: s.color, glow: sel ? 3 : 0 });
    txt(c.desc, r.x + 19, r.y + 57, { w: 500, f: 'Rajdhani', s: 21, maxW: r.w - 60, c: '#e2deec' });
  });
}

// ---------- Pantalla de detalle (una por tarjeta) ----------
function panel(ctx, x, y, w, h, col, label) {
  ctx.save();
  rr(ctx, x, y, w, h, 4); ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.fill();
  ctx.strokeStyle = rgba(col, 0.55); ctx.lineWidth = 1; rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 4); ctx.stroke();
  ctx.fillStyle = rgba(col, 0.3); ctx.fillRect(x + 22, y + 46, w - 44, 1);
  ctx.restore();
  txt(label, x + 22, y + 26, { w: 600, f: 'Orbitron', tr: 0.3, s: 13, c: col, alpha: 0.75 });
}
function navBtn(ctx, r, col, label, dir, hov, foc) {
  ctx.save();
  rr(ctx, r.x, r.y, r.w, r.h, 4);
  if (hov || foc) { ctx.fillStyle = rgba(col, foc ? 0.22 : 0.15); ctx.fill(); }
  if (foc) { ctx.shadowColor = col; ctx.shadowBlur = gb(12); }
  ctx.strokeStyle = rgba(col, foc ? 1 : 0.6); ctx.lineWidth = foc ? 1.5 : 1; rr(ctx, r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, 4); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = col; tri(ctx, dir < 0 ? r.x + 20 : r.x + r.w - 20, r.y + r.h / 2, dir);
  ctx.restore();
  txt(label, dir < 0 ? r.x + 42 : r.x + r.w - 42, r.y + r.h / 2, { w: 600, f: 'Orbitron', tr: 0.12, s: 14, a: dir < 0 ? 'left' : 'right', c: col, glow: foc ? 3 : 0 });
}
function drawDetailScreen(ctx, s, i) {
  const c = s.cards[i], n = s.cards.length, x0 = SX + 40, cw = SW - 80;
  txt(s.tag + '  ·  ' + s.name, x0, SY + 108, { w: 500, f: 'Orbitron', tr: 0.3, s: 15, c: s.color, alpha: 0.6 });
  drawBackButton(ctx, s, 'MENU', 55);
  drawBackButton(ctx, s, 'VOLVER', 62, 'back');
  txt(c.title.toUpperCase(), x0, SY + 165, { w: 900, f: 'Orbitron', s: fitSize('TOOLS', 900, 'Orbitron', 0, 216), maxW: cw, c: s.color, glow: 6 });
  txt(c.desc, x0, SY + 223, { w: 500, f: 'Rajdhani', s: 23, c: '#cfc9de' });
  // cajas de contenido
  const py = DT.py, ph = DT.ph, lw = 520, rx = x0 + lw + 12, rw = cw - lw - 12;
  panel(ctx, x0, py, lw, ph, s.color, 'DESCRIPCIÓN');
  wrapText(c.info, lw - 44, 20, 500, 'Rajdhani').forEach((ln, k) =>
    txt(ln, x0 + 22, py + 72 + k * 28, { w: 500, f: 'Rajdhani', s: 20, c: '#e2deec' }));
  if (c.qa) drawTpButton(ctx, s, infoBtnRect(), 'MÁS INFO', 'info', isFocus('info'), hoverIs('info'), true);
  if (c.media) {
    drawTpButton(ctx, s, galBtnRect(), 'VER IMÁGENES', 'img', isFocus('gal'), hoverIs('gal'));
    drawTpButton(ctx, s, playBtnRect(), c.media.btn, 'play', isFocus('play'), hoverIs('play'));
  }
  panel(ctx, rx, py, rw, ph, s.color, 'DETALLES');
  let y = py + 72;
  const tl = tpToolLinks(i);
  c.points.forEach(pt => {
    ctx.save(); ctx.fillStyle = s.color; ctx.shadowColor = s.color; ctx.shadowBlur = gb(6);
    ctx.fillRect(rx + 22, y - 3, 7, 7); ctx.restore();
    const lns = wrapText(pt, rw - 62, 18, 600, 'Rajdhani');
    lns.forEach((ln, j) => {
      const ly = y + j * 23, ks = tl.filter(l => Math.abs(l.y - ly) < 1).sort((a, b) => a.x - b.x), tx = k0 => rx + 40 + pxW(ln.slice(0, k0));
      let pos = 0;
      ks.forEach(l => {
        if (l.k > pos) txt(ln.slice(pos, l.k), tx(pos), ly, { w: 600, f: 'Rajdhani', s: 18, c: '#e2deec' });
        const foc = isFocus('ttl', l.i), hov = hoverIs('ttl', l.i);
        if (foc || hov) {
          ctx.save(); rr(ctx, l.rect.x, l.rect.y, l.rect.w, l.rect.h, 4); ctx.fillStyle = rgba(s.color, foc ? 0.2 : 0.12); ctx.fill();
          ctx.shadowColor = s.color; ctx.shadowBlur = gb(foc ? 12 : 8); ctx.strokeStyle = rgba(s.color, 1); ctx.lineWidth = foc ? 1.8 : 1.2;
          rr(ctx, l.rect.x + 0.5, l.rect.y + 0.5, l.rect.w - 1, l.rect.h - 1, 4); ctx.stroke(); ctx.restore();
        }
        txt(l.name, l.x, ly, { w: 600, f: 'Rajdhani', s: 18, c: s.color, glow: foc ? 3 : 0 });
        ctx.fillStyle = s.color; ctx.fillRect(l.x, ly + 10, l.w, 1.5);                                       // subrayado
        pos = l.k + l.name.length;
      });
      if (pos < ln.length) txt(ln.slice(pos), tx(pos), ly, { w: 600, f: 'Rajdhani', s: 18, c: '#e2deec' });
    });
    y += lns.length * 23 + 10;
  });
  // referentes de este TP: nombre del proyecto (subrayado) y artista; se eligen con la palanca y OK abre su ventana
  if (mode === 'trabajos') {
    const rl = tpRefIdx(i + 1);
    if (rl.length) {
      ctx.fillStyle = rgba(s.color, 0.3); ctx.fillRect(rx + 22, y - 2, rw - 44, 1);
      txt('REFERENTES', rx + 22, y + 16, { w: 600, f: 'Orbitron', tr: 0.3, s: 12, c: s.color, alpha: 0.75 });
      rl.forEach((ri, k) => {
        const r = tpRefRect(i, k), foc = isFocus('tpref', ri), hov = hoverIs('tpref', ri), R = REFS[ri];
        if (foc || hov) {
          ctx.save(); rr(ctx, r.x, r.y, r.w, r.h, 4); ctx.fillStyle = rgba(s.color, foc ? 0.2 : 0.12); ctx.fill();
          ctx.shadowColor = s.color; ctx.shadowBlur = gb(foc ? 12 : 8); ctx.strokeStyle = rgba(s.color, 1); ctx.lineWidth = foc ? 1.8 : 1.2;
          rr(ctx, r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, 4); ctx.stroke(); ctx.restore();
        }
        const tw = Math.min(r.w - 20, rawW(R.title, 700, 'Rajdhani', 0) * 19 / 100);
        txt(R.title, r.x + 10, r.y + 15, { w: 700, f: 'Rajdhani', s: 19, maxW: r.w - 20, c: s.color, glow: foc ? 3 : 0 });
        ctx.fillStyle = s.color; ctx.fillRect(r.x + 10, r.y + 25, tw, 1.5);                  // subrayado
      });
    }
  }
  // navegación entre tarjetas
  if (i > 0) navBtn(ctx, prevRect(), s.color, 'ANTERIOR', -1, hoverIs('prev'), isFocus('prev'));   // en la primera no aparece
  if (i < n - 1) navBtn(ctx, nextRect(), s.color, 'SIGUIENTE', 1, hoverIs('next'), isFocus('next'));   // en la última no aparece
  txt(String(i + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0'), SX + SW / 2, SY + 631,
    { w: 700, f: 'Orbitron', tr: 0.15, s: 18, a: 'center', c: s.color, alpha: 0.8 });
}

// ---------- Pantalla grande del juego / video (se abre desde el botón de la descripción) ----------
const PB = { x: SX + 40, y: SY + 250, w: SW - 80, h: 420 };      // zona disponible para el juego / video
const IF_W = 800, IF_H = 500;                                    // tamaño interno de los sketches de p5.js embebidos (se escalan para entrar)
const VID_W = 832, VID_H = 464;                                  // proporción del video
function embedRect(m) {
  const asp = m.kind === 'video' ? VID_W / VID_H : (m.iw || IF_W) / (m.ih || IF_H);
  const w = Math.min(PB.w, PB.h * asp), h = w / asp;
  return { x: PB.x + (PB.w - w) / 2, y: PB.y + (PB.h - h) / 2, w, h };
}
function drawPlayScreen(ctx, s, c) {
  const m = c.media, x0 = SX + 40, R = embedRect(m);
  txt(s.tag + '  ·  ' + s.name + '  ·  ' + c.title, x0, SY + 108, { w: 500, f: 'Orbitron', tr: 0.3, s: 15, c: s.color, alpha: 0.6 });
  drawBackButton(ctx, s, 'MENU', 55);
  drawBackButton(ctx, s, 'VOLVER', 62, 'back');
  txt(c.title.toUpperCase(), x0, SY + 165, { w: 900, f: 'Orbitron', s: fitSize('TOOLS', 900, 'Orbitron', 0, 216), maxW: SW - 80 - 150, c: s.color, glow: 6 });
  txt(m.hint, x0, SY + 223, { w: 500, f: 'Rajdhani', s: 23, c: '#cfc9de' });
  // marco (el sketch / video HTML se superpone sobre este rectángulo)
  ctx.save();
  rr(ctx, R.x, R.y, R.w, R.h, 4); ctx.fillStyle = '#000'; ctx.fill();
  ctx.shadowColor = s.color; ctx.shadowBlur = gb(12);
  ctx.strokeStyle = rgba(s.color, 0.8); ctx.lineWidth = 1.5; ctx.stroke();
  ctx.restore();
  txt('CARGANDO…', R.x + R.w / 2, R.y + R.h / 2, { w: 700, f: 'Orbitron', tr: 0.2, s: 16, a: 'center', c: s.color, alpha: 0.5 });
}

// ===========================================================================
//  Descripción con scroll de los TPs: texto + imágenes + botón (al final)
//  (la palanca rosa / flechas ↑↓ / rueda del mouse hacen scroll)
// ===========================================================================
// paneles DESCRIPCIÓN / DETALLES de los TPs
const DT = { py: SY + 252, ph: 346 };
// botón chico "MÁS INFO": justo debajo de donde termina el texto de la descripción
function infoBtnRect() {
  const s = curSection(), c = s && s.cards[detail >= 0 ? detail : 0], n = c ? wrapText(c.info, 520 - 44, 20, 500, 'Rajdhani').length : 1;
  const textEnd = DT.py + 72 + (n - 1) * 28 + 10, maxY = DT.py + DT.ph - 16 - TPB_H * 2 - 10 - 34 - 8;
  return { x: SX + 62, y: Math.min(textEnd + 10, maxY), w: 190, h: 34 };
}
const tpRefIdx = n => REFS.map((r, i) => r.tp.indexOf('TP' + n) === 0 ? i : -1).filter(i => i >= 0);   // referentes que corresponden al TP n
// nombres de herramientas dentro de "Herramientas: …" en DETALLES: cada uno que tenga su propia sección es un link (subrayado)
const pxW = str => (rawW(str + '|', 600, 'Rajdhani', 0) - rawW('|', 600, 'Rajdhani', 0)) * 18 / 100;   // ancho en pantalla (cuenta el espacio del final)
function tpToolLinks(di) {
  const s = SECTIONS.find(q => q.id === 'trabajos'), c = s && s.cards[di], res = [];
  if (!c) return res;
  const rw = SW - 80 - 520 - 12, rx = SX + 40 + 520 + 12;
  let y = DT.py + 72;
  c.points.forEach(pt => {
    const lns = wrapText(pt, rw - 62, 18, 600, 'Rajdhani');
    if (/^Herramientas:/.test(pt)) lns.forEach((ln, j) => {
      TOOLS.forEach((T, ti) => {
        const lnN = ln.replace(/\u00A0/g, ' '), k = lnN.indexOf(T.name); if (k < 0) return;
        const bf = k === 0 ? ' ' : lnN[k - 1], af = lnN[k + T.name.length] || ' ';
        if (!/[\s,:]/.test(bf) || !/[\s,.]/.test(af)) return;
        const x = rx + 40 + pxW(ln.slice(0, k)), w = rawW(T.name, 600, 'Rajdhani', 0) * 18 / 100, ly = y + j * 23;
        res.push({ i: ti, name: T.name, k, x, w, y: ly, rect: { x: x - 5, y: ly - 12, w: w + 10, h: 24 } });
      });
    });
    y += lns.length * 23 + 10;
  });
  return res;
}
// rectángulo (en pantalla) del referente k de la lista del TP abierto: debajo de los detalles
function tpRefRect(di, k) {
  const s = SECTIONS.find(q => q.id === 'trabajos'), c = s && s.cards[di];
  const rw = SW - 80 - 520 - 12, rx = SX + 40 + 520 + 12;
  let y = DT.py + 72;
  if (c) c.points.forEach(pt => { y += wrapText(pt, rw - 62, 18, 600, 'Rajdhani').length * 23 + 10; });
  return { x: rx + 14, y: y + 32 + k * 36, w: rw - 28, h: 31 };
}
// botones de la descripción (abajo del recuadro DESCRIPCIÓN): VER IMÁGENES y el de jugar / ver el video
const TPB_W = 476, TPB_H = 44;
function galBtnRect() { return { x: SX + 62, y: DT.py + DT.ph - 16 - TPB_H * 2 - 10, w: TPB_W, h: TPB_H }; }
function playBtnRect() { return { x: SX + 62, y: DT.py + DT.ph - 16 - TPB_H, w: TPB_W, h: TPB_H }; }
function drawTpButton(ctx, s, r, label, icon, foc, hov, small) {
  const cy = r.y + r.h / 2;
  ctx.save();
  rr(ctx, r.x, r.y, r.w, r.h, 6);
  ctx.fillStyle = rgba(s.color, foc ? 0.28 : hov ? 0.22 : 0.12); ctx.fill();
  if (foc || hov) { ctx.shadowColor = s.color; ctx.shadowBlur = gb(12); }
  ctx.strokeStyle = rgba(s.color, foc || hov ? 1 : 0.8); ctx.lineWidth = foc ? 2 : 1.5;
  rr(ctx, r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, 6); ctx.stroke();
  ctx.shadowBlur = 0; ctx.fillStyle = s.color; ctx.strokeStyle = s.color; ctx.lineWidth = 2;
  if (icon === 'info') {                                         // iconito de información: círculo con una i
    ctx.beginPath(); ctx.arc(r.x + 22, cy, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.fillRect(r.x + 21, cy - 1, 2.2, 6); ctx.fillRect(r.x + 21, cy - 5, 2.2, 2.2);
  } else if (icon === 'img') {                                   // iconito de imagen: marco + montañita
    rr(ctx, r.x + 17, cy - 9, 20, 18, 3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r.x + 20, cy + 6); ctx.lineTo(r.x + 26, cy - 1); ctx.lineTo(r.x + 30, cy + 3); ctx.lineTo(r.x + 34, cy - 2); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(r.x + 20, cy - 9); ctx.lineTo(r.x + 20, cy + 9); ctx.lineTo(r.x + 36, cy); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  txt(label, r.x + (small ? 42 : 52), cy, { w: 700, f: 'Orbitron', tr: 0.1, s: small ? 13 : 15, maxW: r.w - (small ? 56 : 70), c: s.color, glow: foc || hov ? 3 : 0 });
}

const imgCache = {};
function getImg(src) {
  let im = imgCache[src];
  if (!im && /\.(mp4|webm)(\?.*)?$/i.test(src)) {          // video corto en loop (se dibuja en el canvas con drawImage, así se mueve)
    im = document.createElement('video'); im.ok = false; im.bad = false;
    im.muted = true; im.loop = true; im.autoplay = true; im.playsInline = true; im.preload = 'auto'; im.setAttribute('muted', '');
    Object.defineProperty(im, 'naturalWidth', { get() { return im.videoWidth; } });
    Object.defineProperty(im, 'naturalHeight', { get() { return im.videoHeight; } });
    im.addEventListener('loadeddata', () => { im.ok = true; const p = im.play(); if (p && p.catch) p.catch(() => {}); });
    im.addEventListener('error', () => { im.bad = true; });
    im.src = src; imgCache[src] = im;
    const kick = () => { if (im.paused) { const p = im.play(); if (p && p.catch) p.catch(() => {}); } };
    window.addEventListener('pointerdown', kick); window.addEventListener('keydown', kick);   // por si el navegador bloqueó el autoplay: arranca con la primera interacción
  }
  if (!im) {
    im = new Image(); im.ok = false; im.bad = false;
    // si no carga, prueba con otras extensiones habituales (jpg / jpeg / png / webp) y reintenta la original antes de rendirse
    const base = src.replace(/\.\w+$/, '');
    const tries = [src, ...['jpg', 'jpeg', 'png', 'JPG', 'PNG', 'webp'].map(e => base + '.' + e).filter(u => u !== src), src + '?retry=1'];
    let n = 0;
    im.onload = () => { im.ok = true; };
    im.onerror = () => { n++; if (n < tries.length) im.src = tries[n]; else im.bad = true; };
    im.src = tries[0]; imgCache[src] = im;
  }
  return im;
}

// pantalla de imágenes: todas las imágenes del TP, una debajo de la otra, con scroll (▲ ▼ con la palanca / flechas / rueda)
const GR = { x: SX + 40, y: SY + 250, w: SW - 80, h: 420 };      // ventana visible de la galería
const GR_IMG_W = 640, GR_GAP = 18;
function galPaths() {
  if (inTl() && TL.gal) return TOOLS[TL.view].imgs;
  if (inRef() && RG.gal) return refImgs(RG.view);
  const s = curSection();
  return (s && detail >= 0 && gallery && s.cards[detail] && s.cards[detail].media) ? s.cards[detail].media.imgs : null;
}
function galLayout(paths) {
  const imgs = []; let y = 14;
  paths.forEach(p => {
    const im = getImg(p), ratio = im.ok ? im.naturalHeight / im.naturalWidth : 0.65;
    const w = Math.min(GR_IMG_W, GR.w - 60), h = Math.round(w * ratio);
    imgs.push({ y, h, w }); y += h + GR_GAP;
  });
  return { imgs, total: y + 6 };
}
const infoActive = () => { const s = curSection(); return !!s && detail >= 0 && infoScr && !!s.cards[detail] && !!s.cards[detail].qa; };
function scrollable() {
  return !playing && (!!galPaths() || infoActive());
}
const scrollActive = () => scrollable() || refScrollActive() || fnScrollActive() || tlScrollActive();      // en la pantalla de imágenes ▲ ▼ scrollean directo
function updateScroll(dt) {
  if (!scrollable()) { scrollY = 0; scrollMax = 0; return; }
  const L = infoActive() ? tpInfoLayout(curSection().cards[detail]) : galLayout(galPaths());
  scrollMax = Math.max(0, L.total - GR.h);
  scrollY = constrain(scrollY + scrollDir * 360 * dt, 0, scrollMax);
}
function tpInfoLayout(c) {
  const items = []; let y = 16;
  c.qa.forEach(([q, a]) => {
    const lines = wrapEven(a, 60);
    items.push({ q, lines, y }); y += 40 + lines.length * 28 + 22;
  });
  return { items, total: y + 4 };
}
function drawTpInfoScreen(ctx, s, c) {
  const x0 = SX + 40, L = tpInfoLayout(c);
  txt(s.tag + '  ·  ' + s.name + '  ·  ' + c.title, x0, SY + 108, { w: 500, f: 'Orbitron', tr: 0.3, s: 15, c: s.color, alpha: 0.6 });
  drawBackButton(ctx, s, 'MENU', 55);
  drawBackButton(ctx, s, 'VOLVER', 62, 'back');
  txt(c.title.toUpperCase(), x0, SY + 165, { w: 900, f: 'Orbitron', s: fitSize('TOOLS', 900, 'Orbitron', 0, 216), maxW: SW - 80 - 150, c: s.color, glow: 6 });
  txt('Más información' + (scrollMax > 0 ? '  ·  ▲ ▼ para ver todo' : ''), x0, SY + 223, { w: 500, f: 'Rajdhani', s: 23, c: '#cfc9de' });
  ctx.save();
  rr(ctx, GR.x, GR.y, GR.w, GR.h, 4); ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.fill();
  ctx.strokeStyle = rgba(s.color, 0.55); ctx.lineWidth = 1; rr(ctx, GR.x + 0.5, GR.y + 0.5, GR.w - 1, GR.h - 1, 4); ctx.stroke();
  ctx.beginPath(); ctx.rect(GR.x + 1, GR.y + 1, GR.w - 2, GR.h - 2); ctx.clip();
  L.items.forEach(it => {
    const y = GR.y + it.y - scrollY;
    txt(it.q, GR.x + 30, y + 14, { w: 700, f: 'Rajdhani', s: 27, c: s.color, glow: 3 });
    it.lines.forEach((ln, k) => txt(ln, GR.x + 30, y + 48 + k * 28, { w: 500, f: 'Rajdhani', s: 22, c: '#e2deec' }));
  });
  ctx.restore();
  if (scrollMax > 0) {
    const bx2 = GR.x + GR.w - 14, th = Math.max(30, GR.h * GR.h / L.total), ty = GR.y + (GR.h - th) * (scrollY / scrollMax);
    ctx.save(); rr(ctx, bx2, GR.y, 4, GR.h, 2); ctx.fillStyle = rgba(s.color, 0.2); ctx.fill();
    ctx.shadowColor = s.color; ctx.shadowBlur = gb(6); rr(ctx, bx2, ty, 4, th, 2); ctx.fillStyle = rgba(s.color, 0.9); ctx.fill(); ctx.restore();
  }
}
function drawGalleryScreen(ctx, s, c) {
  const m = c.media; drawImagesScreen(ctx, s, c.title, m.imgs, 'Proceso');
}
function drawImagesScreen(ctx, s, title, paths, sub) {
  const m = { imgs: paths }, c = { title }, x0 = SX + 40, L = galLayout(paths);
  txt(s.tag + '  ·  ' + s.name + '  ·  ' + c.title, x0, SY + 108, { w: 500, f: 'Orbitron', tr: 0.3, s: 15, c: s.color, alpha: 0.6 });
  drawBackButton(ctx, s, 'MENU', 55);
  drawBackButton(ctx, s, 'VOLVER', 62, 'back');
  txt(c.title.toUpperCase(), x0, SY + 165, { w: 900, f: 'Orbitron', s: fitSize('TOOLS', 900, 'Orbitron', 0, 216), maxW: SW - 80 - 150, c: s.color, glow: 6 });
  txt(sub + (scrollMax > 0 ? '  ·  ▲ ▼ para ver todas' : ''), x0, SY + 223, { w: 500, f: 'Rajdhani', s: 23, c: '#cfc9de' });
  ctx.save();
  rr(ctx, GR.x, GR.y, GR.w, GR.h, 4); ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.fill();
  ctx.strokeStyle = rgba(s.color, 0.55); ctx.lineWidth = 1; rr(ctx, GR.x + 0.5, GR.y + 0.5, GR.w - 1, GR.h - 1, 4); ctx.stroke();
  ctx.beginPath(); ctx.rect(GR.x + 1, GR.y + 1, GR.w - 2, GR.h - 2); ctx.clip();
  ctx.translate(GR.x + (GR.w - Math.min(GR_IMG_W, GR.w - 60)) / 2, GR.y - scrollY);
  L.imgs.forEach((r, k) => {
    if (r.y + r.h < scrollY || r.y > scrollY + GR.h) return;
    const im = getImg(m.imgs[k]);
    ctx.save();
    rr(ctx, 0, r.y, r.w, r.h, 4); ctx.clip();
    if (im.ok) ctx.drawImage(im, 0, r.y, r.w, r.h);
    else {
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(0, r.y, r.w, r.h);
      txt(im.bad ? 'NO SE ENCONTRÓ ' + m.imgs[k] : 'CARGANDO…', r.w / 2, r.y + r.h / 2, { w: 600, f: 'Orbitron', tr: 0.1, s: 13, maxW: r.w - 20, a: 'center', c: s.color, alpha: 0.7 });
    }
    ctx.restore();
    ctx.save(); ctx.strokeStyle = rgba(s.color, 0.55); ctx.lineWidth = 1; rr(ctx, 0, r.y, r.w, r.h, 4); ctx.stroke(); ctx.restore();
  });
  ctx.restore();
  if (scrollMax > 0) {
    const bx2 = GR.x + GR.w - 14, th = Math.max(30, GR.h * GR.h / L.total), ty = GR.y + (GR.h - th) * (scrollY / scrollMax);
    ctx.save();
    rr(ctx, bx2, GR.y, 4, GR.h, 2); ctx.fillStyle = rgba(s.color, 0.2); ctx.fill();
    ctx.shadowColor = s.color; ctx.shadowBlur = gb(6);
    rr(ctx, bx2, ty, 4, th, 2); ctx.fillStyle = rgba(s.color, 0.9); ctx.fill();
    ctx.restore();
  }
}

// ---------- Elementos HTML (sketch de p5.js jugable / video) superpuestos al canvas ----------
// Solo existen mientras está abierta la pantalla grande (playing).
const embed = { key: null, wrap: null, el: null };
function embedWrap() {
  if (!embed.wrap) {
    const w = document.createElement('div');
    Object.assign(w.style, { position: 'fixed', overflow: 'hidden', zIndex: '5', display: 'none', pointerEvents: 'none' });
    document.body.appendChild(w); embed.wrap = w;
  }
  return embed.wrap;
}
function destroyEmbed() {
  const el = embed.el; embed.el = null; embed.key = null;
  if (el) {
    if (el.tagName === 'VIDEO') { el.pause(); el.removeAttribute('src'); el.load(); } else { el.src = 'about:blank'; }
    el.remove();
  }
  if (embed.wrap) embed.wrap.style.display = 'none';
}
function createEmbed(m) {
  let el;
  if (m.kind === 'video') {
    el = document.createElement('video');
    el.src = m.url; el.controls = true; el.playsInline = true; el.preload = 'metadata';
  } else {
    el = document.createElement('iframe');
    el.src = m.url;
    el.setAttribute('allow', 'microphone; camera; autoplay; fullscreen; clipboard-write');
    el.setAttribute('allowfullscreen', '');
  }
  Object.assign(el.style, { position: 'absolute', left: '0', top: '0', border: '0', background: '#000', transformOrigin: '0 0', pointerEvents: 'auto' });
  embedWrap().appendChild(el);
  embed.el = el;
}
// GIFs animados en la pantalla de imágenes: el canvas solo dibuja un cuadro fijo, así que se superponen como <img> reales (con la ventana de scroll recortada)
const gifLayer = { wrap: null, els: {} };
function updateGifLayer() {
  const paths = (!playing && galPaths()) || null, gifs = paths ? paths.map((p, k) => [p, k]).filter(([p]) => /\.gif(\?.*)?$/i.test(p)) : [];
  if (!gifLayer.wrap) {
    const w = document.createElement('div');
    Object.assign(w.style, { position: 'fixed', overflow: 'hidden', zIndex: '5', display: 'none', pointerEvents: 'none' });
    document.body.appendChild(w); gifLayer.wrap = w;
  }
  const w = gifLayer.wrap;
  if (!gifs.length) { w.style.display = 'none'; return; }
  const L = galLayout(paths);
  w.style.display = 'block';
  w.style.left = (OX + GR.x * S) + 'px'; w.style.top = (OY + GR.y * S) + 'px'; w.style.width = (GR.w * S) + 'px'; w.style.height = (GR.h * S) + 'px';
  Object.keys(gifLayer.els).forEach(k => { gifLayer.els[k].style.display = 'none'; });
  gifs.forEach(([p, k]) => {
    let el = gifLayer.els[p];
    if (!el) { el = document.createElement('img'); el.src = p; Object.assign(el.style, { position: 'absolute', borderRadius: '4px' }); w.appendChild(el); gifLayer.els[p] = el; }
    const r = L.imgs[k], im = getImg(p);
    if (!im.ok) { el.style.display = 'none'; return; }       // mientras no cargó, el canvas muestra "CARGANDO…"
    el.style.display = 'block';
    el.style.left = (((GR.w - r.w) / 2) * S) + 'px'; el.style.top = ((r.y - scrollY) * S) + 'px';
    el.style.width = (r.w * S) + 'px'; el.style.height = (r.h * S) + 'px';
  });
}
function updateEmbed() {
  const s = curSection(), c = s && detail >= 0 ? s.cards[detail] : null, m = c && c.media && playing ? c.media : null;
  const key = m ? s.id + ':' + detail : null;
  if (key !== embed.key) {
    destroyEmbed();
    if (m) createEmbed(m);
    embed.key = key;
  }
  if (!m || !embed.el) return;
  const R = embedRect(m), w = embedWrap(), el = embed.el;
  w.style.display = 'block';
  w.style.left = (OX + R.x * S) + 'px'; w.style.top = (OY + R.y * S) + 'px';
  w.style.width = (R.w * S) + 'px'; w.style.height = (R.h * S) + 'px';
  if (m.kind === 'video') {
    el.style.width = (R.w * S) + 'px'; el.style.height = (R.h * S) + 'px';
    el.style.transform = 'none';
  } else {
    const iw = m.iw || IF_W, ih = m.ih || IF_H;
    el.style.width = iw + 'px'; el.style.height = ih + 'px';
    el.style.transform = `scale(${R.w * S / iw})`;
  }
  el.style.pointerEvents = grabs.mouse ? 'none' : 'auto';   // mientras se arrastra la palanca con el mouse, el sketch no se lleva los eventos
}

// ===========================================================================
//  CONTENIDOS: rompeladrillos que destapa cada fragmento de texto
// ===========================================================================
const FRAG_TP = [   // resumen de cada trabajo en una frase (el título subrayado lleva al TP)
  { n: 'TP1 Videojuego', s: 'Un juego de misterio con un detective y pistas.' },
  { n: 'TP2 Videomapping', s: 'Proyecciones que transforman un edificio.' },
  { n: 'TP3 Obra de arte multimedial', s: 'Partículas que reaccionan a la voz y al movimiento.' }
];
const FRAGMENTS = [
  'Me gustó mucho el enfoque artístico y creativo de la materia o la posibilidad de experimentar que te da. Me pareció interesante cómo se pueden combinar el arte y la tecnología para crear experiencias que interactúan con el usuario.',
  'Además, aprendí a utilizar herramientas que no habíamos visto antes, como p5.js, Google Flow, ElevenLabs, Resolume Arena, entre otras. Y también descubrí medios como el videomapping, instalaciones artísticas y experiencias más interactivas.',
  FRAG_TP.map(t => t.n + ': ' + t.s).join('\n'),
  'Creo que todos los proyectos tienen algo en común: la combinación de tecnología, creatividad e interacción con el usuario. Antes pensaba que el diseño multimedia estaba más relacionado con los videojuegos y aplicaciones, pero esta cursada me permitió descubrir otras posibilidades, llevándome una mirada mucho más amplia y experimental.'
];
const ARENA = { x: SX + 40, y: SY + 205, w: SW - 80, h: 470 };
const PAD_Y = ARENA.y + ARENA.h - 30, BALL_R = 7;
const TXT_X = ARENA.x + 30, TXT_Y = ARENA.y + 78, TXT_W = ARENA.w - 60, LH = 27;
const GREENS = ['#98f03a', '#b6ff5c', '#6fcf2a', '#d2ff8a', '#4f9e22'];   // paleta verde de los ladrillos de CONTENIDOS
const bk = { init: false, level: 0, view: 0, unlocked: FRAGMENTS.map(() => false), state: 'ready', lives: 3,
             bricks: [], ball: { x: 0, y: 0, vx: 0, vy: 0 }, pad: ARENA.x + ARENA.w / 2, parts: [], flashAt: -9999 };
const fragCache = {};
let keyDir = 0, mouseMovedAt = -9999;
function mouseMoved() { mouseMovedAt = millis(); }
function mouseDragged() { mouseMovedAt = millis(); }

const inGame = () => mode === 'contenidos' && detail < 0;
const padW = () => 190;                  // largo de la paleta (antes 124)
const ballSpeed = () => 240;             // velocidad de la pelota en todos los niveles (antes 340; más chico = más lenta)
function tabRect(i) { return { x: ARENA.x + 16 + i * 72, y: ARENA.y + 12, w: 62, h: 28 }; }

// ---------- Columnas de texto y grilla (iguales en los 4 niveles) ----------
const COL_CHARS = 56;                    // líneas de entre 50 y 60 caracteres (cortadas entre palabras), igual que en NIVEL FINAL
const COL_S = 21, COL_LH = 26;           // misma tipografía y tamaño que el texto del NIVEL FINAL
const FRAG_SUB = ['Enfoque artístico', 'Herramientas y medios', 'Los tres trabajos', 'Un hilo en común'];   // subtítulo de cada fragmento
const COL_OFFSET = 214;                  // distancia del centro de cada columna al centro de la pantalla
const TP_GAP = 14;                       // espacio entre los TPs de arriba y el de abajo
// ---------- Cubito común: mismo estilo que los ladrillos del rompeladrillos (fondo oscuro + tinte + borde de neón, esquinas redondeadas) ----------
// Lo usan el jefe del NIVEL FINAL, el bichito y la terminal de REFERENTES, para que todo se vea hecho con las mismas piezas.
const CUBE = 11;
// trazo de un cubito (rectángulo redondeado) SIN empezar un camino nuevo, para juntar muchos en uno solo
function cubePath(ctx, x, y, sz) {
  const i = 1, r = 3, X = x + i, Y = y + i, W = sz - 2 * i, H = sz - 2 * i;
  ctx.moveTo(X + r, Y); ctx.lineTo(X + W - r, Y); ctx.arcTo(X + W, Y, X + W, Y + r, r);
  ctx.lineTo(X + W, Y + H - r); ctx.arcTo(X + W, Y + H, X + W - r, Y + H, r);
  ctx.lineTo(X + r, Y + H); ctx.arcTo(X, Y + H, X, Y + H - r, r);
  ctx.lineTo(X, Y + r); ctx.arcTo(X, Y, X + r, Y, r);
}
// varios cubitos juntos con UN solo brillo (mucho más liviano que un brillo por cubito). cells = [[x, y], ...]
function cubeBatch(ctx, cells, col, o) {
  if (!cells.length) return;
  o = o || {};
  ctx.save();
  ctx.beginPath(); cells.forEach(c => cubePath(ctx, c[0], c[1], CUBE));
  ctx.fillStyle = '#0d0a18'; ctx.fill();
  ctx.fillStyle = o.fill || rgba(col, o.tint === undefined ? 0.3 : o.tint); ctx.fill();
  ctx.shadowColor = col; ctx.shadowBlur = gb(o.glow === undefined ? 5 : o.glow);
  ctx.strokeStyle = o.stroke || col; ctx.lineWidth = o.lw || 1.2; ctx.stroke();
  ctx.restore();
}
// sprite de texto hecho de cubitos ('X' cubo · 'E' cubo claro · '.' vacío) con la esquina superior izquierda en (x, y)
function cubeSprite(ctx, rows, x, y, col, o) {
  o = o || {};
  const body = [], eyes = [];
  rows.forEach((row, ry) => [...row].forEach((c, rx) => {
    if (c === '.') return;
    (c === 'E' ? eyes : body).push([x + rx * CUBE, y + ry * CUBE]);
  }));
  cubeBatch(ctx, body, col, { tint: o.tint, glow: o.glow, lw: o.lw, fill: o.flash ? rgba('#ffffff', 0.7) : undefined, stroke: o.flash ? '#ffffff' : undefined });
  cubeBatch(ctx, eyes, col, { fill: rgba(o.eye || '#ffffff', 0.9), glow: o.eyeGlow === undefined ? 6 : o.eyeGlow });
}
const BRICK_ROWS = 8;                    // filas de bloques
const ROW_H = (7 * LH + 12) / 6;         // alto de cada fila
const BRICK_H = BRICK_ROWS * ROW_H;
const TEXT_CY = ARENA.y + 188;           // altura del centro del texto (más grande = más abajo)

function fragLines(i) {
  if (!fragCache[i]) {
    // cada párrafo se corta en líneas de hasta COL_CHARS caracteres (marcamos el final de cada párrafo con un null para dejar un respiro)
    const out = [];
    FRAGMENTS[i].split('\n').forEach((par, k) => { if (k > 0) out.push(null); wrapChars(par, COL_CHARS).forEach(l => out.push(l)); });
    fragCache[i] = out;
  }
  return fragCache[i];
}

function buildLevel() {
  const cols = 10, x0 = TXT_X - 12, y0 = TXT_Y - LH / 2 - 6, bw = (TXT_W + 24) / cols, bh = ROW_H;
  const palette = GREENS;                  // solo tonos verdes (el color de CONTENIDOS)
  bk.bricks = [];
  for (let r = 0; r < BRICK_ROWS; r++) {
    for (let c = 0; c < cols; c++) {
      const hp = 1;
      bk.bricks.push({ row: r, x: x0 + c * bw, y: y0 + r * bh, w: bw, h: bh, hp, max: hp, col: palette[(r + 2) % 5], hitAt: -9999 });
    }
  }
  bk.lives = 3; bk.state = 'ready'; bk.view = bk.level;
}
function launch() {
  const a = (Math.random() - 0.5) * 0.8, sp = ballSpeed();
  bk.ball.vx = Math.sin(a) * sp; bk.ball.vy = -Math.cos(a) * sp; bk.state = 'play'; sfx('launch');
}
// lo que hace el botón OK (o un clic en la arena) según el momento del juego
function gameAction() {
  if (bk.state === 'ready') launch();
  else if (bk.state === 'lost') buildLevel();
  else if (bk.state === 'cleared') {
    if (bk.level < FRAGMENTS.length - 1) { bk.level++; buildLevel(); }
    else { bk.state = 'done'; bk.view = 0; focus = 0; sfx('fanfare'); }
  }
  // con el juego terminado ('done') OK ya no hace nada: se relee con la palanca (◄ ►)
  else if (bk.state === 'review') {
    if (bk.unlocked[bk.level]) { bk.state = 'cleared'; bk.view = bk.level; } else buildLevel();
  }
}
// con el juego terminado: la palanca ◄ ► (o las flechas) pasa al fragmento anterior / siguiente
function gameStep(d) { if (bk.state === 'done') bk.view = constrain(bk.view + d, 0, FRAGMENTS.length - 1); }   // sin loop
// pestañas 01-04: releer un fragmento ya desbloqueado
function viewTab(i) {
  if (!bk.unlocked[i] || bk.state === 'play') return;
  bk.view = i;
  if (bk.state !== 'done') bk.state = 'review';
}
function burst(x, y, col, n) {
  for (let k = 0; k < n; k++) {
    const a = Math.random() * Math.PI * 2, sp = 80 + Math.random() * 220;
    bk.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80, life: 0.5 + Math.random() * 0.4, col });
  }
}

function updateGame(dt, t) {
  if (!bk.init) { bk.init = true; buildLevel(); }
  // ---- paleta: sigue al mouse o a la mano si están sobre la arena; si no, palanca / flechas ----
  const pw = padW();
  let target = null, dir = keyDir;
  if (cam.status === 'active') {
    for (const k of ['left', 'right']) {
      const h = hands[k];
      if (camTargets && camTargets[k] && inR({ x: h.px, y: h.py }, ARENA)) { target = h.px; }
    }
  } else if (t - mouseMovedAt < 800) {
    const m = toD(mouseX, mouseY);
    if (inR(m, ARENA)) { target = m.x; }
  }
  for (const src of ['mouse', 'left', 'right']) { const g = grabs[src]; if (g && g.kind === 'joy' && g.ax) { dir = g.ax; target = null; } }
  if (target !== null) bk.pad += (target - bk.pad) * 0.35;
  else bk.pad += dir * 640 * dt;
  bk.pad = constrain(bk.pad, ARENA.x + pw / 2 + 4, ARENA.x + ARENA.w - pw / 2 - 4);

  // ---- pelota ----
  const b = bk.ball;
  if (bk.state === 'ready') { b.x = bk.pad; b.y = PAD_Y - 6 - BALL_R; }
  else if (bk.state === 'play') {
    const N = 3;
    for (let k = 0; k < N && bk.state === 'play'; k++) {
      b.x += b.vx * dt / N; b.y += b.vy * dt / N;
      if (b.x < ARENA.x + BALL_R) { b.x = ARENA.x + BALL_R; b.vx = Math.abs(b.vx); sfx('wall'); }
      if (b.x > ARENA.x + ARENA.w - BALL_R) { b.x = ARENA.x + ARENA.w - BALL_R; b.vx = -Math.abs(b.vx); sfx('wall'); }
      if (b.y < ARENA.y + 50 + BALL_R) { b.y = ARENA.y + 50 + BALL_R; b.vy = Math.abs(b.vy); sfx('wall'); }
      // rebote en la paleta (el ángulo depende de dónde pega)
      if (b.vy > 0 && b.y + BALL_R >= PAD_Y - 6 && b.y < PAD_Y + 6 && Math.abs(b.x - bk.pad) <= pw / 2 + BALL_R) {
        const a = constrain((b.x - bk.pad) / (pw / 2), -1, 1) * 1.05, sp = ballSpeed();
        b.vx = Math.sin(a) * sp; b.vy = -Math.cos(a) * sp; b.y = PAD_Y - 6 - BALL_R;
        burst(b.x, PAD_Y - 6, C.fg, 5); sfx('paddle');
      }
      // ladrillos
      for (const br of bk.bricks) {
        if (br.hp <= 0) continue;
        const nx = constrain(b.x, br.x, br.x + br.w), ny = constrain(b.y, br.y, br.y + br.h);
        if ((b.x - nx) ** 2 + (b.y - ny) ** 2 > BALL_R * BALL_R) continue;
        const ox = Math.min(b.x + BALL_R - br.x, br.x + br.w - (b.x - BALL_R));
        const oy = Math.min(b.y + BALL_R - br.y, br.y + br.h - (b.y - BALL_R));
        if (ox < oy) { b.vx = -b.vx; b.x += b.x < br.x + br.w / 2 ? -ox : ox; }
        else { b.vy = -b.vy; b.y += b.y < br.y + br.h / 2 ? -oy : oy; }
        // un golpe rompe la fila entera
        for (const o of bk.bricks) { if (o.row === br.row && o.hp > 0) { o.hp = 0; burst(o.x + o.w / 2, o.y + o.h / 2, o.col, 6); } }
        sfx('brick');
        break;
      }
      // se cayó la pelota
      if (b.y > PAD_Y + 40) {
        bk.lives--; burst(b.x, PAD_Y, '#d2ff8a', 18); sfx('lose');
        bk.state = bk.lives > 0 ? 'ready' : 'lost';
      }
    }
    if (bk.state === 'play' && bk.bricks.every(br => br.hp <= 0)) {
      bk.state = 'cleared'; bk.unlocked[bk.level] = true; bk.flashAt = t; sfx('clear');
      for (let k = 0; k < 24; k++) burst(TXT_X + Math.random() * TXT_W, TXT_Y + Math.random() * BRICK_H, GREENS[k % 5], 3);
    }
  }
  // ---- partículas ----
  for (const p of bk.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; p.life -= dt; }
  bk.parts = bk.parts.filter(p => p.life > 0);
}

function drawFragLine(ln, cx, y, col, glow) {
  const m = /^(TP\d[^:]*:)(.*)$/.exec(ln);              // "TP1 Videojuego:" va resaltado
  if (m) {
    const rest = m[2].trim();
    const w1 = rawW(m[1], 700, 'Rajdhani', 0) * COL_S / 100;
    const w2 = rawW(rest, 500, 'Rajdhani', 0) * COL_S / 100;
    const x = cx - (w1 + 5 + w2) / 2;
    txt(m[1], x, y, { w: 700, f: 'Rajdhani', s: COL_S, c: col, glow: 2 + glow * 4 });
    txt(rest, x + w1 + 5, y, { w: 500, f: 'Rajdhani', s: COL_S, c: '#e2deec', glow: glow * 3 });
  } else txt(ln, cx, y, { w: 500, f: 'Rajdhani', s: COL_S, a: 'center', c: '#e2deec', glow: glow * 3 });
}

// composición igual a la del NIVEL FINAL: número + subtítulo arriba y el texto principal centrado abajo
// los tres trabajos uno al lado del otro, unidos por flechas con su puntito viajando (como el flujo de HERRAMIENTAS)
const FTP_COL = 240, FTP_GAP = 58, FTP_Y = 150;
const fragTpX = k => ARENA.x + ARENA.w / 2 - (3 * FTP_COL + 2 * FTP_GAP) / 2 + k * (FTP_COL + FTP_GAP);
const fragTpCache = [];
function fragTpInfo(k) {
  if (!fragTpCache[k]) {
    const tl = wrapText(FRAG_TP[k].n, FTP_COL - 16, 23, 700, 'Rajdhani'), sl = wrapText(FRAG_TP[k].s, FTP_COL, 20, 500, 'Rajdhani');
    fragTpCache[k] = { tl, sl, tw: tl.map(l => rawW(l, 700, 'Rajdhani', 0) * 23 / 100) };
  }
  return fragTpCache[k];
}
function fragTpRect(k) {
  const I = fragTpInfo(k), w = Math.min(FTP_COL, Math.max(...I.tw) + 28);
  return { x: fragTpX(k) + FTP_COL / 2 - w / 2, y: ARENA.y + FTP_Y, w, h: I.tl.length * 28 + 10 };
}
function drawFragArrow(ctx, k, col, t) {
  const x0 = fragTpX(k) + FTP_COL + 10, x1 = fragTpX(k + 1) - 10, y = ARENA.y + FTP_Y + 38;
  ctx.save();
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.shadowColor = col; ctx.shadowBlur = gb(10);
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1 - 8, y); ctx.stroke();
  tri(ctx, x1, y, 1);
  const q = (t / 800 + k * 0.35) % 1;
  ctx.fillStyle = '#ffffff'; ctx.shadowColor = '#ffffff'; ctx.shadowBlur = gb(8);
  ctx.beginPath(); ctx.arc(x0 + q * (x1 - 8 - x0), y, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function drawFragTps(col, glow) {
  const ctx = drawingContext, t = millis();
  FRAG_TP.forEach((tp, k) => {
    const r = fragTpRect(k), I = fragTpInfo(k), foc = isFocus('ctp', k), hov = hoverIs('ctp', k), act = bk.state === 'done', cx = fragTpX(k) + FTP_COL / 2;
    if (act && (foc || hov)) {
      ctx.save(); rr(ctx, r.x, r.y, r.w, r.h, 4); ctx.fillStyle = rgba(col, foc ? 0.2 : 0.12); ctx.fill();
      ctx.shadowColor = col; ctx.shadowBlur = gb(foc ? 12 : 8); ctx.strokeStyle = rgba(col, 1); ctx.lineWidth = foc ? 1.8 : 1.2;
      rr(ctx, r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, 4); ctx.stroke(); ctx.restore();
    }
    I.tl.forEach((ln, j) => {
      const ly = r.y + 16 + j * 28;
      txt(ln, cx, ly, { w: 700, f: 'Rajdhani', s: 23, a: 'center', c: col, glow: 2 + glow * 4 + (foc ? 2 : 0) });
      ctx.fillStyle = col; ctx.fillRect(cx - I.tw[j] / 2, ly + 12, I.tw[j], 1.5);                  // subrayado
    });
    I.sl.forEach((ln, j) => txt(ln, cx, r.y + r.h + 20 + j * 25, { w: 500, f: 'Rajdhani', s: 20, a: 'center', c: '#e2deec', glow: glow * 3 }));
    if (k < FRAG_TP.length - 1) drawFragArrow(ctx, k, col, t);
  });
}
function drawFragText(i, col, glow) {
  const lines = fragLines(i), cx = ARENA.x + ARENA.w / 2, two = n => String(n).padStart(2, '0');
  txt(two(i + 1) + '  ·  ' + FRAG_SUB[i], cx, ARENA.y + 80, { w: 600, f: 'Rajdhani', s: 23, a: 'center', c: '#f3ecf8', glow: glow * 3 });
  if (i === 2) { drawFragTps(col, glow); return; }
  const long = lines.length > 10, lh = long ? 24 : COL_LH, gap = long ? 6 : 10;
  let y = ARENA.y + (long ? 112 : 122);
  lines.forEach(ln => {
    if (ln === null) { y += gap; return; }
    drawFragLine(ln, cx, y, col, glow); y += lh;
  });
}

function drawContenidos(ctx, s, t) {
  const x0 = SX + 40, A = ARENA, foc = isFocus('game'), two = n => String(n).padStart(2, '0');
  txt(s.tag, x0, SY + 108, { w: 500, f: 'Orbitron', tr: 0.4, fit: s.tagW, c: s.color, alpha: 0.6 });
  drawBackButton(ctx, s, 'MENU', 55);
  txt(s.name, x0, SY + 165, { w: 900, f: 'Orbitron', s: fitSize('TOOLS', 900, 'Orbitron', 0, 216), c: s.color, glow: 6 });
  const got = bk.unlocked.filter(Boolean).length;
  txt('INTRODUCCIÓN ' + got + '/' + FRAGMENTS.length, x0 + A.w, SY + 168, { w: 600, f: 'Orbitron', tr: 0.2, s: 15, a: 'right', c: s.color, alpha: 0.75 });

  // arena
  ctx.save();
  rr(ctx, A.x, A.y, A.w, A.h, 6); ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.fill();
  if (foc) { ctx.shadowColor = s.color; ctx.shadowBlur = gb(10); }
  ctx.strokeStyle = rgba(s.color, foc ? 0.85 : 0.4); ctx.lineWidth = foc ? 1.5 : 1;
  rr(ctx, A.x + 0.5, A.y + 0.5, A.w - 1, A.h - 1, 6); ctx.stroke();
  ctx.shadowBlur = 0; ctx.fillStyle = rgba(s.color, 0.25); ctx.fillRect(A.x + 14, A.y + 50, A.w - 28, 1);
  ctx.restore();

  // pestañas de fragmentos
  FRAGMENTS.forEach((_, i) => {
    const r = tabRect(i), un = bk.unlocked[i], cur = i === bk.view, hov = un && hoverIs('tab', i);
    ctx.save();
    rr(ctx, r.x, r.y, r.w, r.h, 4);
    ctx.fillStyle = cur ? rgba(s.color, 0.22) : hov ? rgba(s.color, 0.12) : 'rgba(0,0,0,0.3)'; ctx.fill();
    ctx.strokeStyle = rgba(s.color, cur ? 0.95 : un ? 0.6 : 0.2); ctx.lineWidth = 1;
    rr(ctx, r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, 4); ctx.stroke();
    if (!un) {                                           // candadito
      ctx.strokeStyle = rgba(s.color, 0.45); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(r.x + 17, r.y + 12, 4, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = rgba(s.color, 0.45); ctx.fillRect(r.x + 12, r.y + 12, 10, 8);
    }
    ctx.restore();
    tabRing(ctx, s, r, isFocus('tab', i));
    txt(two(i + 1), un ? r.x + r.w / 2 : r.x + 40, r.y + r.h / 2 + 1, { w: 700, f: 'Orbitron', s: 13, tr: 0.1, a: 'center', c: s.color, alpha: un || cur ? 1 : 0.4 });
  });
  // nivel + vidas
  const playingG = ['ready', 'play', 'lost'].includes(bk.state);
  if (playingG) {
    for (let k = 0; k < 3; k++) {
      ctx.save(); ctx.fillStyle = k < bk.lives ? C.fg : rgba(C.fg, 0.15);
      if (k < bk.lives) { ctx.shadowColor = C.lime; ctx.shadowBlur = gb(8); }
      ctx.beginPath(); ctx.arc(A.x + A.w - 26 - k * 20, A.y + 26, 6, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    txt('NIVEL ' + two(bk.level + 1) + '   VIDAS', A.x + A.w - 92, A.y + 27, { w: 600, f: 'Orbitron', tr: 0.2, s: 13, a: 'right', c: s.color, alpha: 0.75 });
  }

  // texto del fragmento (queda debajo de los ladrillos)
  const fl = constrain(1 - (t - bk.flashAt) / 1200, 0, 1);
  drawFragText(bk.view, s.color, bk.view === bk.level ? fl : 0);

  // ladrillos
  if (playingG) {
    for (const br of bk.bricks) {
      if (br.hp <= 0) continue;
      const x = br.x + 1, y = br.y + 1, w = br.w - 2, h = br.h - 2, hit = t - br.hitAt < 120;
      ctx.save();
      rr(ctx, x, y, w, h, 3); ctx.fillStyle = '#0d0a18'; ctx.fill();
      ctx.fillStyle = hit ? rgba('#ffffff', 0.7) : rgba(br.col, br.hp > 1 ? 0.55 : 0.3); ctx.fill();
      ctx.shadowColor = br.col; ctx.shadowBlur = gb(br.hp > 1 ? 10 : 5);
      ctx.strokeStyle = br.col; ctx.lineWidth = br.hp > 1 ? 2 : 1.2; ctx.stroke();
      ctx.shadowBlur = 0;
      if (br.hp > 1) { ctx.strokeStyle = rgba('#ffffff', 0.5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 5, y + h / 2); ctx.lineTo(x + w - 5, y + h / 2); ctx.stroke(); }
      ctx.restore();
    }
    // paleta
    const pw = padW();
    ctx.save();
    ctx.shadowColor = s.color; ctx.shadowBlur = gb(14);
    const pg = ctx.createLinearGradient(0, PAD_Y - 6, 0, PAD_Y + 6); pg.addColorStop(0, '#ffffff'); pg.addColorStop(1, s.color);
    rr(ctx, bk.pad - pw / 2, PAD_Y - 6, pw, 12, 6); ctx.fillStyle = pg; ctx.fill();
    // pelota
    if (bk.state !== 'lost') {
      ctx.shadowColor = C.lime; ctx.shadowBlur = gb(16); ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(bk.ball.x, bk.ball.y, BALL_R, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  // partículas
  ctx.save();
  for (const p of bk.parts) { ctx.globalAlpha = constrain(p.life * 2, 0, 1); ctx.fillStyle = p.col; ctx.fillRect(p.x - 2, p.y - 2, 4, 4); }
  ctx.restore();

  // mensajes
  const blink = (t % 1000) < 600;
  let m1 = null, m2 = null;
  if (bk.state === 'ready') { m1 = blink ? 'ROMPÉ LOS BLOQUES PARA DESCUBRIR MÁS' : ''; m2 = 'Mové la paleta con la palanca rosa y lanzá con el botón OK.'; }
  else if (bk.state === 'lost') { m1 = 'SIN VIDAS'; m2 = 'Apretá OK para reintentar el nivel.'; }
  else if (bk.state === 'cleared') { m1 = 'FRAGMENTO ' + two(bk.level + 1) + ' DESBLOQUEADO'; m2 = bk.level < FRAGMENTS.length - 1 ? 'Apretá OK para jugar el nivel ' + two(bk.level + 2) + '.' : 'Apretá OK para terminar.'; }
  else if (bk.state === 'done') { m1 = 'INTRODUCCIÓN COMPLETA'; m2 = 'Elegí un fragmento con la palanca ◄ ► y apretá OK.'; }
  else if (bk.state === 'review') { m1 = 'FRAGMENTO ' + two(bk.view + 1); m2 = 'Apretá OK para volver al nivel ' + two(bk.level + 1) + '.'; }
  const my = playingG ? PAD_Y - 62 : PAD_Y - 30;
  if (m1) txt(m1, A.x + A.w / 2, my, { w: 700, f: 'Orbitron', tr: 0.2, s: 18, a: 'center', c: s.color, glow: 4 });
  if (m2) txt(m2, A.x + A.w / 2, my + 28, { w: 500, f: 'Rajdhani', s: 18, a: 'center', c: '#a9a4bb' });
}

// ===========================================================================
//  REFERENTES: mini juego de plataformas muy fácil.
//  La palanca camina (◄ ►), OK salta, y al llegar a la terminal OK abre un pop-up
//  que baja desde arriba con un referente. 5 niveles = 5 referentes. Caerse no cuesta nada (reaparecés al inicio).
//  Cuando se completa, la palanca ◄ ► relee los referentes hacia atrás y hacia adelante.
//  Cada referente tiene su imagen (campo "img", en la carpeta assets) al final de la info: se ve scrolleando
//  con la palanca ▲ ▼ (o las flechas ▲ ▼ / la rueda del mouse).
// ===========================================================================
const REFS = [
  { tp: 'TP1 — JUEGO', title: 'Criminal Case', by: 'Pretty Simple', year: '2012', img: 'assets/ref1.jpg',
    desc: 'Juego de investigación policial basado en encontrar pistas, analizar evidencias y resolver asesinatos.',
    why: 'Nos interesó su dinámica de misterio e investigación para el TP1.',
    rel: 'Inspiró la búsqueda de pistas y la resolución de enigmas del juego del TP1.' },
  { tp: 'TP2 — VIDEO MAPPING', title: 'Perspective Lyrique', by: '1024 Architecture', year: '2010', img: 'assets/ref2.jpg',
    desc: 'Mapping interactivo que transforma la fachada de un edificio en un rostro gigante.',
    why: 'Por la transformación visual de la arquitectura que buscamos lograr en el TP2.',
    rel: 'Inspiró la integración de proyecciones y espacio físico en el TP2.' },
  { tp: 'TP2 — VIDEO MAPPING', title: 'Video Mapping Palazzo Ducale', by: 'Luca Agnani Studio', year: '', img: 'assets/ref3.jpg',
    desc: 'Proyecciones audiovisuales que transforman la fachada de un edificio histórico.',
    why: 'Por sus efectos visuales y tridimensionales.',
    rel: 'Nos permitió explorar la adaptación de imágenes a superficies arquitectónicas para el TP2.' },
  { tp: 'TP3 — ARTE INTERACTIVO', title: 'Body Movies', by: 'Rafael Lozano-Hemmer', year: '2001', img: 'assets/ref4.jpg',
    desc: 'Instalación donde las sombras de los espectadores revelan imágenes proyectadas.',
    why: 'Por la participación activa del público, que buscamos en el TP3.',
    rel: 'Inspiró la interacción entre cuerpo, movimiento e imagen en el TP3.' },
  { tp: 'TP3 — ARTE INTERACTIVO', title: 'Pedra e Ar', by: 'Lygia Clark', year: '1966', img: 'assets/ref5.jpg',
    desc: 'Obra sensorial con una bolsa llena de aire y una piedra que se mueve al presionarla.',
    why: 'Por su exploración del cuerpo y los sentidos, presente en el TP3.',
    rel: 'Inspiró la interacción física y sensorial del TP3.' }
];

// Plataformas [x, y(superficie), ancho] en coordenadas locales de la arena (856 x 470). Todas se atraviesan desde abajo, así es difícil trabarse.
// goal = [x, y de la superficie donde está la terminal]
const REF_FLOOR = ARENA.h - 36;      // misma altura que la paleta del rompeladrillos de CONTENIDOS (PAD_Y - 6)
const REF_LEVELS = [
  { plats: [[0, REF_FLOOR, 856]], goal: [740, REF_FLOOR], hint: 'MOVÉ LA PALANCA ◄ ►  ·  OK PARA SALTAR  ·  LLEGÁ A LA TERMINAL Y APRETÁ OK' },
  { plats: [[0, REF_FLOOR, 380], [530, REF_FLOOR, 326], [410, REF_FLOOR - 60, 90]], goal: [760, REF_FLOOR], hint: 'SALTÁ LOS HUECOS USANDO LA LÍNEA DEL MEDIO · SI TE CAÉS VOLVÉS A EMPEZAR' },
  { plats: [[0, REF_FLOOR, 250], [400, REF_FLOOR, 160], [710, REF_FLOOR, 146], [280, REF_FLOOR - 60, 90], [590, REF_FLOOR - 60, 90]], goal: [790, REF_FLOOR], hint: 'CADA HUECO TIENE SU LÍNEA PARA SALTAR' },
  { plats: [[0, REF_FLOOR, 200], [360, REF_FLOOR, 160], [680, REF_FLOOR, 176], [230, REF_FLOOR - 60, 100], [550, REF_FLOOR - 80, 100]], goal: [780, REF_FLOOR], hint: 'SALTÁ DE LÍNEA EN LÍNEA' },
  { plats: [[0, REF_FLOOR, 300], [330, REF_FLOOR - 60, 100], [480, REF_FLOOR - 120, 100], [630, REF_FLOOR - 180, 100], [760, REF_FLOOR - 240, 96]], goal: [808, REF_FLOOR - 240], hint: 'ÚLTIMO NIVEL: SUBÍ SALTANDO DE LÍNEA EN LÍNEA' }
];
const RPW = 33, RPH = 33, REF_SPEED = 190, REF_G = 1500, REF_JUMP = 560;
const RG = { gal: false, init: false, level: 0, state: 'play', unlocked: REFS.map(() => false), view: 0, review: false, prev: 'play', popupAt: -9999,
             sy: 0, smax: 0, active: false,       // active: se "entró" con OK al recuadro con scroll (▲ ▼ scrollean)
                                               // scroll de la info del referente (pop-up / vista final)
             p: { x: 0, y: 0, vx: 0, vy: 0, face: 1, onGround: false, coyote: 0, buffer: 0 }, parts: [] };
const inRef = () => mode === 'referentes' && detail < 0;
const refScrollable = () => false;   // hay un referente a la vista: ▲ ▼ lo scrollean
const refScrollActive = () => refScrollable() && (RG.state === 'popup' || RG.active);   // pop-up: ▲ ▼ scrollean directo · vista final: hay que entrar al recuadro con OK

const refImgs = i => REFS[i].imgs || [REFS[i].img];   // para sumar más imágenes: imgs: ['assets/a.jpg', 'assets/b.jpg'] en el referente
const REF_CHARS = 60;           // los textos principales se cortan en líneas de hasta 60 caracteres (entre palabras)
const REF_IMG_MAXH = 380;       // alto máximo de la imagen del referente

function loadRefLevel(n) {
  RG.level = n; RG.state = 'play';
  const p = RG.p, base = REF_LEVELS[n].plats[0];
  p.x = 34; p.y = base[1] - RPH; p.vx = 0; p.vy = 0; p.onGround = true; p.coyote = 0; p.buffer = 0; p.face = 1;
}
function rburst(x, y, col, n) {
  for (let k = 0; k < n; k++) {
    const a = Math.PI + Math.random() * Math.PI, sp = 30 + Math.random() * 90;
    RG.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6, life: 0.3 + Math.random() * 0.3, col });
  }
}
function nearGoal() {
  const g = REF_LEVELS[RG.level].goal, p = RG.p;
  return Math.abs(p.x + RPW / 2 - g[0]) < 40 && p.y + RPH > g[1] - 46 && p.y + RPH < g[1] + 8;
}
function refJump() { if (RG.state === 'play') RG.p.buffer = 0.15; }
function openRefPopup(i, review) {
  sfx('coin'); RG.prev = RG.state; RG.state = 'popup'; RG.view = i; RG.review = review; RG.popupAt = millis(); RG.sy = 0; RG.active = false; focus = 0;
  if (!review) RG.unlocked[i] = true;
}
function closeRefPopup() {
  RG.sy = 0; RG.active = false; focus = 0;
  if (RG.review) { RG.state = RG.prev; if (refFrom) { returnFromRef(); } return; }
  if (RG.level < REFS.length - 1) { loadRefLevel(RG.level + 1); sfx('clear'); }
  else { RG.state = 'done'; RG.view = 0; sfx('fanfare'); }          // contenidos completos: se ve cada referente de izquierda a derecha, en orden
}
function refView(i) {
  if (RG.state === 'done') { RG.view = i; RG.sy = 0; RG.active = false; return; }
  if (RG.unlocked[i] && RG.state !== 'popup') openRefPopup(i, true);
}
// con el juego terminado: la palanca ◄ ► (o las flechas) pasa al referente anterior / siguiente
function refStep(d) { if (RG.state === 'done') { const v = constrain(RG.view + d, 0, REFS.length - 1); if (v !== RG.view) { RG.view = v; RG.sy = 0; } } }   // sin loop
// lo que hace el botón OK en este nivel
function refAction() {
  if (!RG.init) { RG.init = true; loadRefLevel(0); }
  if (RG.state === 'popup') { closeRefPopup(); return; }
  if (RG.state === 'done') return;                   // con todo completo, OK ya no cambia de referente: se usa la palanca ◄ ►
  if (nearGoal()) { openRefPopup(RG.level, false); return; }
  refJump();
}

function updateRef(dt, t) {
  if (!RG.init) { RG.init = true; loadRefLevel(0); }
  for (const q of RG.parts) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 500 * dt; q.life -= dt; }
  RG.parts = RG.parts.filter(q => q.life > 0);
  if (refScrollActive()) RG.sy = constrain(RG.sy + scrollDir * 360 * dt, 0, RG.smax);   // scroll del referente con ▲ ▼
  if (RG.state !== 'play') return;
  const p = RG.p, L = REF_LEVELS[RG.level];
  let dir = keyDir;
  for (const src of ['mouse', 'left', 'right']) { const g = grabs[src]; if (g && g.kind === 'joy' && g.ax) { dir = g.ax; } }
  p.vx += (dir * REF_SPEED - p.vx) * Math.min(1, dt * 14);
  if (dir) p.face = dir;
  p.vy = Math.min(p.vy + REF_G * dt, 900);
  p.coyote = p.onGround ? 0.12 : p.coyote - dt;
  p.buffer -= dt;
  if (p.buffer > 0 && p.coyote > 0) { p.vy = -REF_JUMP; p.buffer = 0; p.coyote = 0; p.onGround = false; sfx('jump'); rburst(p.x + RPW / 2, p.y + RPH, C.cyan, 6); }
  const prevBottom = p.y + RPH, wasGround = p.onGround;
  p.x = constrain(p.x + p.vx * dt, 0, ARENA.w - RPW); p.y += p.vy * dt;
  p.onGround = false;
  for (const pl of L.plats) {
    if (p.vy >= 0 && prevBottom <= pl[1] + 3 && p.y + RPH >= pl[1] && p.x + RPW > pl[0] + 3 && p.x < pl[0] + pl[2] - 3) {
      if (!wasGround && p.vy > 250) { rburst(p.x + RPW / 2, pl[1], C.cyan, 6); sfx('land'); }
      p.y = pl[1] - RPH; p.vy = 0; p.onGround = true;
    }
  }
  if (p.y > ARENA.h + 60) { sfx('fall'); rburst(p.x + RPW / 2, ARENA.h - 10, '#7ee8ff', 14); loadRefLevel(RG.level); }   // te caíste: volvés al inicio del nivel, sin penalidad
}

// personaje: un bloque cuadrado con el mismo estilo que los bloques del rompeladrillos / rompecabezas
function drawRefPlayer(ctx, p, t) {
  const moving = p.onGround && Math.abs(p.vx) > 20, bob = moving ? Math.abs(Math.sin(t / 90)) * 2 : 0;
  const step = moving && Math.floor(t / 110) % 2 === 0;
  // 3 x 3 cubitos: la fila del medio tiene los "ojos" (miran hacia donde camina) y al caminar alterna los pies
  const rows = ['XXX', p.face > 0 ? 'XEE' : 'EEX', step ? 'X.X' : 'XXX'];
  cubeSprite(ctx, rows, p.x, p.y + RPH - 3 * CUBE - bob, C.cyan, { eye: '#e8fbff' });
}

function drawRefPlat(ctx, pl, s) {
  const [x, y, w] = pl;
  ctx.save();
  ctx.shadowColor = s.color; ctx.shadowBlur = gb(14);
  const pg = ctx.createLinearGradient(0, y, 0, y + 12); pg.addColorStop(0, '#ffffff'); pg.addColorStop(1, s.color);
  rr(ctx, x, y, w, 12, 6); ctx.fillStyle = pg; ctx.fill();
  ctx.restore();
}

// terminal: un bloque apoyado en el piso con un rombo adentro que late; cerca, se ilumina y aparece "OK"
function drawRefGoal(ctx, s, t, near) {
  const [gx, gy] = REF_LEVELS[RG.level].goal, S2 = 4 * CUBE, x = gx - S2 / 2, y = gy - S2;
  const pulse = 0.5 + 0.5 * Math.sin(t / 300);
  // 4 x 4 cubitos: marco tenue y centro (2 x 2) que late; cerca de la terminal todo se enciende
  const ring = [], core = [];
  for (let ry = 0; ry < 4; ry++) {
    for (let rx = 0; rx < 4; rx++) {
      const isCore = rx > 0 && rx < 3 && ry > 0 && ry < 3;
      if (isCore) { core.push([x + rx * CUBE, y + ry * CUBE]); } else { ring.push([x + rx * CUBE, y + ry * CUBE]); }
    }
  }
  cubeBatch(ctx, ring, C.cyan, { tint: near ? 0.5 : 0.3, glow: near ? 10 : 5, lw: near ? 2 : 1.2 });
  cubeBatch(ctx, core, C.cyan, { fill: rgba('#e8fbff', near ? 0.85 : 0.35 + 0.35 * pulse), glow: near ? 12 : 5 + 5 * pulse, lw: near ? 2 : 1.4 });
  if (near && (t % 800) < 560) {                                   // cartelito "OK"
    const by = y - 26;
    ctx.save(); rr(ctx, gx - 26, by - 13, 52, 26, 4); ctx.fillStyle = '#0d0a18'; ctx.fill();
    ctx.shadowColor = C.cyan; ctx.shadowBlur = gb(10); ctx.strokeStyle = C.cyan; ctx.lineWidth = 1.8; ctx.stroke(); ctx.restore();
    txt('OK', gx, by + 1, { w: 900, f: 'Orbitron', s: 15, a: 'center', c: C.cyan, glow: 3 });
  }
}

function drawRefTabs(ctx, s) {
  REFS.forEach((_, i) => {
    const r = tabRect(i), un = RG.unlocked[i], cur = (RG.state === 'popup' || RG.state === 'done') && i === RG.view, hov = un && hoverIs('rtab', i);
    ctx.save();
    rr(ctx, r.x, r.y, r.w, r.h, 4);
    ctx.fillStyle = cur ? rgba(s.color, 0.22) : hov ? rgba(s.color, 0.12) : 'rgba(0,0,0,0.3)'; ctx.fill();
    ctx.strokeStyle = rgba(s.color, cur ? 0.95 : un ? 0.6 : 0.2); ctx.lineWidth = 1;
    rr(ctx, r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, 4); ctx.stroke();
    if (!un) {
      ctx.strokeStyle = rgba(s.color, 0.45); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(r.x + 17, r.y + 12, 4, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = rgba(s.color, 0.45); ctx.fillRect(r.x + 12, r.y + 12, 10, 8);
    }
    ctx.restore();
    tabRing(ctx, s, r, isFocus('rtab', i));
    txt(String(i + 1).padStart(2, '0'), un ? r.x + r.w / 2 : r.x + 40, r.y + r.h / 2 + 1, { w: 700, f: 'Orbitron', s: 13, tr: 0.1, a: 'center', c: s.color, alpha: un || cur ? 1 : 0.4 });
  });
}

// ---------- Info scrolleable de un referente: DESCRIPCIÓN · ELECCIÓN · RELACIÓN + imagen ----------
// Los textos se cortan en líneas de hasta REF_CHARS caracteres, siempre entre palabras.
// labels = con títulos de sección (pop-up) o sin ellos (vista final) · center = texto e imagen centrados
function refLayout(i, w) {
  const r = REFS[i], secs = [['DESCRIPCIÓN', r.desc], ['ELECCIÓN', r.why], ['RELACIÓN CON EL TP', r.rel]];
  const lo = 21, lh = 24, out = []; let y = 14;
  secs.forEach(([lab, body]) => {
    const lines = wrapChars(body, REF_CHARS);
    out.push({ lab, y, lines, lo, lh });
    y += lo + lines.length * lh + 7;
  });
  return { out, total: y };
}
// misma composición en el pop-up y en la vista final: título · número · autor · secciones a la izquierda · botón de imágenes
function refCardGeom() {
  const A = ARENA;
  if (RG.state === 'popup') { const G = refPopupGeom(); return { ox: G.tx, oy: G.py, tw: G.tw, px: G.px, pw: G.pw }; }
  return { ox: A.x + 64, oy: A.y + 50, tw: A.w - 128, px: A.x + 30, pw: A.w - 60 };
}
const REF_BTN_W = 340, REF_BTN_H = 40;
function refImgBtnRect(i) {
  const g = refCardGeom(), L = refLayout(i, g.tw);
  return { x: g.ox, y: g.oy + 98 + L.total + 2, w: REF_BTN_W, h: REF_BTN_H };
}
// cada "TP1/TP2/TP3" que aparece en los textos del referente es un link (subrayado) al TP correspondiente
function refTpLinks(i) {
  const g = refCardGeom(), L = refLayout(i, g.tw), y0 = g.oy + 98, out = [];
  L.out.forEach(sec => sec.lines.forEach((ln, k) => {
    const re = /TP(\d)/g; let m;
    while ((m = re.exec(ln))) {
      const x = g.ox + rawW(ln.slice(0, m.index), 500, 'Rajdhani', 0) * 21 / 100, w = rawW(m[0], 500, 'Rajdhani', 0) * 21 / 100;
      out.push({ tp: +m[1] - 1, x, w, y: y0 + sec.y + sec.lo + k * sec.lh, ln, at: m.index, len: m[0].length });
    }
  }));
  return out.filter(l => l.tp >= 0 && l.tp < 3);
}
const refTpRect = (i, j) => { const l = refTpLinks(i)[j]; return { x: l.x - 2, y: l.y - 13, w: l.w + 4, h: 26 }; };
function openTpFromRef(j) {
  const l = refTpLinks(RG.view)[j], v = RG.view;
  openSection('trabajos'); openDetail(l.tp); tpFrom = { k: l.tp, sec: 'referentes', j, view: v };
}
function drawRefCard(ctx, s, i, oyShift) {
  const g = refCardGeom(), r = REFS[i], two = n => String(n).padStart(2, '0'), ox = g.ox, oy = g.oy + (oyShift || 0), tw = g.tw;
  txt(r.title.toUpperCase(), ox, oy + 40, { w: 800, f: 'Orbitron', s: 34, maxW: tw - 110, c: s.color, glow: 6 });
  txt(two(i + 1) + ' / ' + two(REFS.length), ox + tw, oy + 40, { w: 600, f: 'Orbitron', tr: 0.15, s: 14, a: 'right', c: s.color, alpha: 0.8 });
  txt(r.by + (r.year ? '  ·  ' + r.year : ''), ox, oy + 76, { w: 600, f: 'Rajdhani', s: 24, c: '#f3ecf8' });
  const L = refLayout(i, tw), y0 = oy + 98;
  L.out.forEach(sec => {
    txt(sec.lab, ox, y0 + sec.y, { w: 600, f: 'Orbitron', tr: 0.25, s: 13, c: s.color, alpha: 0.85 });
    sec.lines.forEach((ln, k) => {
      const yy = y0 + sec.y + sec.lo + k * sec.lh, re = /TP(\d)/g; let m, cur = 0, found = false;
      while ((m = re.exec(ln))) {
        found = true;
        const pre = ln.slice(cur, m.index), px = ox + rawW(ln.slice(0, cur), 500, 'Rajdhani', 0) * 21 / 100, mx = ox + rawW(ln.slice(0, m.index), 500, 'Rajdhani', 0) * 21 / 100, mw = rawW(m[0], 500, 'Rajdhani', 0) * 21 / 100;
        if (pre) txt(pre, px, yy, { w: 500, f: 'Rajdhani', s: 21, c: '#e2deec' });
        const j = refTpLinks(i).findIndex(l => Math.abs(l.x - mx) < 1 && Math.abs(l.y - (y0 - (oyShift || 0) + sec.y + sec.lo + k * sec.lh)) < 1), foc = j >= 0 && isFocus('rtp', j), hov = j >= 0 && hoverIs('rtp', j);
        if (foc || hov) {
          ctx.save(); rr(ctx, mx - 2, yy - 13, mw + 4, 26, 4); ctx.fillStyle = rgba(s.color, foc ? 0.2 : 0.12); ctx.fill();
          ctx.shadowColor = s.color; ctx.shadowBlur = gb(foc ? 12 : 8); ctx.strokeStyle = rgba(s.color, 1); ctx.lineWidth = foc ? 1.8 : 1.2;
          rr(ctx, mx - 1.5, yy - 12.5, mw + 3, 25, 4); ctx.stroke(); ctx.restore();
        }
        txt(m[0], mx, yy, { w: 500, f: 'Rajdhani', s: 21, c: s.color, glow: foc ? 3 : 0 });
        ctx.fillStyle = s.color; ctx.fillRect(mx, yy + 10, mw, 1.5);                              // subrayado
        cur = m.index + m[0].length;
      }
      const rest = ln.slice(cur);
      if (rest) txt(rest, ox + rawW(ln.slice(0, cur), 500, 'Rajdhani', 0) * 21 / 100, yy, { w: 500, f: 'Rajdhani', s: 21, c: '#e2deec' });
      if (!found) { /* línea sin links: ya dibujada completa arriba */ }
    });
  });
  const br = refImgBtnRect(i), n = refImgs(i).length;
  drawTpButton(ctx, s, { x: br.x, y: br.y + (oyShift || 0), w: br.w, h: br.h }, n > 1 ? 'VER IMÁGENES' : 'VER IMAGEN', 'img', isFocus('rimg'), hoverIs('rimg'));
}

// geometría fija del pop-up (para elegir con la palanca y hacer clic aunque esté animándose)
function refPopupGeom() { const A = ARENA, pw = A.w - 60, ph = 440, px = A.x + 30, py = A.y + 15; return { pw, ph, px, py, tx: px + 34, tw: pw - 68 }; }

function drawRefPopup(ctx, s, t) {
  const A = ARENA, r = REFS[RG.view], two = n => String(n).padStart(2, '0');
  const p = constrain((t - RG.popupAt) / 520, 0, 1), c1 = 1.70158, c3 = c1 + 1, e = 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);   // baja desde arriba con un pequeño rebote
  const G = refPopupGeom(), pw = G.pw, ph = G.ph, px = G.px, py = G.py - (1 - e) * (ph + 40), tx = G.tx, tw = G.tw;
  ctx.fillStyle = 'rgba(0,0,0,' + (0.6 * Math.min(1, p * 2)) + ')'; ctx.fillRect(A.x, A.y, A.w, A.h);
  ctx.save();
  rr(ctx, px, py, pw, ph, 8); ctx.fillStyle = '#080614'; ctx.fill();
  ctx.shadowColor = s.color; ctx.shadowBlur = gb(18); ctx.strokeStyle = rgba(s.color, 0.95); ctx.lineWidth = 2; rr(ctx, px + 1, py + 1, pw - 2, ph - 2, 8); ctx.stroke();
  ctx.restore();
  drawRefCard(ctx, s, RG.view, py - G.py);
  if ((t % 1000) < 650) txt(RG.review ? 'OK PARA CERRAR' : RG.level < REFS.length - 1 ? 'OK PARA CONTINUAR AL SIGUIENTE NIVEL' : 'OK PARA TERMINAR', px + pw / 2, py + ph - 24, { w: 700, f: 'Orbitron', tr: 0.2, s: 14, a: 'center', c: s.color, glow: 3 });
}

function drawRefImagesScreen(ctx, s) {
  drawImagesScreen(ctx, s, REFS[RG.view].title, refImgs(RG.view), 'Imágenes del referente');
}
function drawReferentes(ctx, s, t) {
  if (RG.gal) { drawRefImagesScreen(ctx, s); return; }
  const x0 = SX + 40, A = ARENA, foc = isFocus('game'), two = n => String(n).padStart(2, '0');
  if (!RG.init) { RG.init = true; loadRefLevel(0); }
  txt(s.tag, x0, SY + 108, { w: 500, f: 'Orbitron', tr: 0.4, fit: s.tagW, c: s.color, alpha: 0.6 });
  drawBackButton(ctx, s, 'MENU', 55);
  txt(s.name, x0, SY + 165, { w: 900, f: 'Orbitron', s: fitSize('TOOLS', 900, 'Orbitron', 0, 216), c: s.color, glow: 6 });
  const got = RG.unlocked.filter(Boolean).length;
  txt('REFERENTES ' + got + '/' + REFS.length, x0 + A.w, SY + 168, { w: 600, f: 'Orbitron', tr: 0.2, s: 15, a: 'right', c: s.color, alpha: 0.75 });

  // arena
  ctx.save();
  rr(ctx, A.x, A.y, A.w, A.h, 6); ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.fill();
  if (foc) { ctx.shadowColor = s.color; ctx.shadowBlur = gb(10); }
  ctx.strokeStyle = rgba(s.color, foc ? 0.85 : 0.4); ctx.lineWidth = foc ? 1.5 : 1;
  rr(ctx, A.x + 0.5, A.y + 0.5, A.w - 1, A.h - 1, 6); ctx.stroke();
  ctx.restore();

  ctx.save();
  rr(ctx, A.x + 1, A.y + 1, A.w - 2, A.h - 2, 6); ctx.clip();
  if (RG.state === 'done') {
    const cx = A.x + A.w / 2;
    drawRefCard(ctx, s, RG.view, 0);
    txt('Elegí un referente con la palanca ◄ ► y apretá OK.', cx, A.y + A.h - 14, { w: 500, f: 'Rajdhani', s: 17, a: 'center', c: '#a9a4bb' });
  } else {
    ctx.save(); ctx.translate(A.x, A.y);
    // fondo: rejilla suave
    ctx.strokeStyle = rgba(s.color, 0.06); ctx.lineWidth = 1;
    for (let gx = 0; gx < A.w; gx += 48) { ctx.beginPath(); ctx.moveTo(gx, 52); ctx.lineTo(gx, A.h); ctx.stroke(); }
    for (let gy = 52; gy < A.h; gy += 48) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(A.w, gy); ctx.stroke(); }
    const L = REF_LEVELS[RG.level];
    L.plats.forEach(pl => drawRefPlat(ctx, pl, s));
    drawRefGoal(ctx, s, t, RG.state === 'play' && nearGoal());
    drawRefPlayer(ctx, RG.p, t);
    for (const q of RG.parts) { ctx.globalAlpha = constrain(q.life * 3, 0, 1); ctx.fillStyle = q.col; ctx.fillRect(q.x - 2, q.y - 2, 4, 4); }
    ctx.globalAlpha = 1;
    ctx.restore();
    txt(L.hint, A.x + A.w / 2, A.y + 74, { w: 600, f: 'Rajdhani', s: 17, maxW: A.w - 40, a: 'center', c: '#cfc9de', alpha: 0.9 });
    txt('NIVEL ' + two(RG.level + 1) + ' / ' + two(REFS.length), A.x + A.w - 20, A.y + 27, { w: 600, f: 'Orbitron', tr: 0.2, s: 13, a: 'right', c: s.color, alpha: 0.75 });
  }
  ctx.fillStyle = rgba(s.color, 0.25); ctx.fillRect(A.x + 14, A.y + 50, A.w - 28, 1);
  drawRefTabs(ctx, s);
  if (RG.state === 'popup') drawRefPopup(ctx, s, t);
  ctx.restore();
}

// ===========================================================================
//  TRABAJOS: rompecabezas. Arriba, TP1 · TP2 · TP3 en línea y en orden, cada uno con su casillero;
//  abajo, los tres bloques con las descripciones (mezclados) que hay que subir a su TP.
//  Palanca ◄ ► elige el bloque, OK lo agarra; ◄ ► elige el TP y OK lo ubica (▲ ▼ lo sueltan).
//  Si es el correcto queda fijo; si no, vuelve abajo.
//  Al completarlo te quedás en esta misma pantalla: la palanca elige un TP y OK abre directo su pantalla.
// ===========================================================================
const PZ_COL = ['#ff10bf', '#ff5ad6', '#c90a95'];   // solo tonos rosados (el color de TRABAJOS)
const PZ_W = 262, PZ_GAP = 16;
const pzX = i => ARENA.x + (ARENA.w - (3 * PZ_W + 2 * PZ_GAP)) / 2 + i * (PZ_W + PZ_GAP);
const pzHeadRect = i => ({ x: pzX(i), y: ARENA.y + 70, w: PZ_W, h: 40 });      // TP1 · TP2 · TP3 (arriba de todo)
const pzSlotRect = i => ({ x: pzX(i), y: ARENA.y + 150, w: PZ_W, h: 84 });     // casilleros: debajo de cada TP, separados por un espacio de 40
const pzBlockRect = i => ({ x: pzX(i), y: ARENA.y + 272, w: PZ_W, h: 76 });    // bloques mezclados: abajo, para subirlos a su TP
// tarjeta final de cada TP (mismo diseño que las de HERRAMIENTAS: título arriba a la izquierda y bajada abajo)
const PZ_DESC_W = PZ_W - 60;
const pzDescLines = i => wrapText(pzCard(i).desc, PZ_DESC_W, 21, 500, 'Rajdhani');
const pzCardH = () => 92 + (Math.max(...[0, 1, 2].map(i => pzDescLines(i).length)) - 1) * 24;   // las tres del mismo alto
const pzCardRect = i => ({ x: pzX(i), y: ARENA.y + 70, w: PZ_W, h: pzCardH() });
const PZ_MERGE_DELAY = 500, PZ_MERGE_MS = 800;      // al resolverlo: espera un poco y el bloque sube y se fusiona con su TP
const pzMergeE = t => {
  if (pz.state !== 'solved') return 0;
  const p = constrain((t - pz.flashAt - PZ_MERGE_DELAY) / PZ_MERGE_MS, 0, 1);
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;    // ease in-out
};
const pz = { init: false, state: 'play', pool: [0, 1, 2], placed: [false, false, false], phase: 'pick', cur: 0, slotCur: 0, held: -1,
             parts: [], wrongAt: -9999, wrongSlot: -1, wrongPiece: -1, flashAt: -9999 };
const inPz = () => mode === 'trabajos' && detail < 0 && pz.state !== 'solved';   // resuelto: la palanca navega entre los TP como tarjetas
const pzCard = i => SECTIONS.find(s => s.id === 'trabajos').cards[i];

function pzInit() {
  pz.init = true;
  let a;
  do { a = [0, 1, 2].sort(() => Math.random() - 0.5); } while (a.every((v, k) => v === k));   // nunca arranca resuelto
  pz.pool = a; pz.cur = 0;
}
const pzFirstFree = () => Math.max(0, pz.placed.findIndex(v => !v));
function pzBurst(x, y, col, n) {
  for (let k = 0; k < n; k++) {
    const a = Math.random() * Math.PI * 2, sp = 80 + Math.random() * 200;
    pz.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70, life: 0.5 + Math.random() * 0.4, col });
  }
}
function pzPickBlock(i) {
  if (!pz.init) pzInit();
  if (pz.state !== 'play' || pz.pool[i] < 0) return;
  pz.cur = i; pz.held = pz.pool[i]; pz.phase = 'place'; pz.slotCur = pzFirstFree(); sfx('pick');
}
function pzCancel() {
  if (pz.phase !== 'place') return;
  sfx('back');
  const k = pz.pool.indexOf(pz.held);
  if (k >= 0) pz.cur = k;
  pz.held = -1; pz.phase = 'pick';
}
// ◄ ► (d = -1 / 1): elige entre los bloques que quedan arriba, o entre los TP libres si hay un bloque en la mano
function pzMove(d) {
  if (!pz.init) pzInit();
  if (pz.state !== 'play') return;
  const ok = pz.phase === 'pick' ? k => pz.pool[k] >= 0 : k => !pz.placed[k];
  const key = pz.phase === 'pick' ? 'cur' : 'slotCur';
  for (let k = pz[key] + d; k >= 0 && k < 3; k += d) { if (ok(k)) { pz[key] = k; sfx('move'); return; } }   // sin loop
}
function pzPlace(slot) {
  if (pz.phase !== 'place' || pz.state !== 'play' || pz.placed[slot]) return;
  const piece = pz.held, k = pz.pool.indexOf(piece), r = pzSlotRect(slot);
  if (slot === piece) {                                   // correcto: queda fijo en su TP
    pz.placed[slot] = true; pz.pool[k] = -1; pz.held = -1; pz.phase = 'pick';
    pzBurst(r.x + r.w / 2, r.y + r.h / 2, PZ_COL[piece], 18); sfx('place');
    const free = pz.pool.findIndex(v => v >= 0); if (free >= 0) pz.cur = free;
    if (pz.placed.every(Boolean)) {
      pz.state = 'solved'; pz.flashAt = millis(); focus = 0; sfx('fanfare');          // el foco arranca en TP1
      for (let i = 0; i < 3; i++) { const q = pzSlotRect(i); pzBurst(q.x + q.w / 2, q.y + q.h / 2, PZ_COL[i], 14); }
    }
  } else {                                                // incorrecto: el bloque vuelve abajo
    pz.wrongAt = millis(); pz.wrongSlot = slot; pz.wrongPiece = piece; sfx('miss');
    pz.cur = k; pz.held = -1; pz.phase = 'pick';
  }
}
// OK
function pzAction() {
  if (!pz.init) pzInit();
  if (pz.state !== 'play') return;
  if (pz.phase === 'pick') pzPickBlock(pz.cur); else pzPlace(pz.slotCur);
}
function updatePz(dt) {
  if (!pz.init) pzInit();
  for (const p of pz.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; p.life -= dt; }
  pz.parts = pz.parts.filter(p => p.life > 0);
}

// bloque estilo rompeladrillos. modo: normal | sel | dim | ghost | placed
function drawPzBlock(ctx, r, piece, kind) {
  const col = PZ_COL[piece], sel = kind === 'sel', placed = kind === 'placed';
  const oy = sel ? -4 : 0;
  ctx.save();
  if (kind === 'ghost') ctx.globalAlpha *= 0.5;
  if (kind === 'dim') ctx.globalAlpha *= 0.35;
  rr(ctx, r.x + 2, r.y + 2 + oy, r.w - 4, r.h - 4, 6); ctx.fillStyle = '#0d0a18'; ctx.fill();
  ctx.fillStyle = rgba(col, sel ? 0.5 : placed ? 0.4 : 0.3); ctx.fill();
  ctx.shadowColor = col; ctx.shadowBlur = gb(sel ? 16 : placed ? 10 : 6);
  ctx.strokeStyle = col; ctx.lineWidth = sel ? 2.5 : 1.6; ctx.stroke();
  ctx.restore();
  const lines = wrapText(pzCard(piece).desc, r.w - 34, 21, 600, 'Rajdhani');
  const a = kind === 'ghost' ? 0.6 : kind === 'dim' ? 0.4 : 1;
  lines.forEach((ln, k) => txt(ln, r.x + r.w / 2, r.y + r.h / 2 + oy + (k - (lines.length - 1) / 2) * 25, { w: 600, f: 'Rajdhani', s: 21, a: 'center', c: '#f3ecf8', alpha: a }));
}

// transición: el bloque de cada TP sube, envuelve al título y termina como una tarjeta igual a las de HERRAMIENTAS
// (título en Orbitron alineado a la izquierda y bajada en Rajdhani), cada una con su color
function drawPzMerged(ctx, s, i, e) {
  const col = PZ_COL[i], H = pzHeadRect(i), B = pzSlotRect(i), F = pzCardRect(i);
  const done = e >= 1, sel = done && isFocus('card', i), hov = done && hoverIs('card', i);
  const L = (a, b) => a + (b - a) * e;
  // el título del TP (recuadro de arriba) se va desvaneciendo
  if (!done) {
    ctx.save(); ctx.globalAlpha *= 1 - e;
    rr(ctx, H.x, H.y, H.w, H.h, 4); ctx.fillStyle = rgba(s.color, 0.1); ctx.fill();
    ctx.strokeStyle = rgba(s.color, 0.6); ctx.lineWidth = 1; rr(ctx, H.x + 0.5, H.y + 0.5, H.w - 1, H.h - 1, 4); ctx.stroke();
    ctx.restore();
  }
  // marco: arranca siendo el bloque de abajo y crece hacia arriba hasta envolver al TP
  const r = { x: L(B.x + 2, F.x), y: L(B.y + 2, F.y), w: L(B.w - 4, F.w), h: L(B.h - 4, F.h) };
  ctx.save();
  rr(ctx, r.x, r.y, r.w, r.h, L(6, 4)); ctx.fillStyle = '#0d0a18'; ctx.fill();
  ctx.fillStyle = rgba(col, sel ? 0.3 : hov ? 0.22 : L(0.4, 0.14)); ctx.fill();
  ctx.shadowColor = col; ctx.shadowBlur = gb(sel ? 14 : L(10, 0));
  ctx.strokeStyle = rgba(col, sel ? 1 : L(1, 0.6)); ctx.lineWidth = sel ? 1.5 : L(1.6, 1); ctx.stroke();
  ctx.shadowBlur = 0; ctx.fillStyle = col; ctx.globalAlpha *= e * ((sel || hov) ? 1 : 0.4);
  tri(ctx, r.x + r.w - 20, r.y + r.h / 2, 1);
  ctx.restore();
  // título: del centro del recuadro TP a arriba a la izquierda, achicándose al tamaño de HERRAMIENTAS
  const title = pzCard(i).title, ts = L(22, 19), ttr = L(0.1, 0.04);
  const tw = rawW(title, 600, 'Orbitron', ttr) * ts / 100;
  const tx = L(H.x + H.w / 2 - tw / 2, F.x + 19), ty = L(H.y + H.h / 2 + 1, F.y + 32);
  if (e < 1) txt(title, tx, ty, { w: 600, f: 'Orbitron', s: ts, tr: ttr, c: s.color, alpha: 1 - e, glow: 4 });
  if (e > 0) txt(title, tx, ty, { w: 600, f: 'Orbitron', s: ts, tr: ttr, c: col, alpha: e, glow: sel ? 3 : 0 });
  // bajada: del centro del bloque a debajo del título, alineada a la izquierda
  const lines = pzDescLines(i), n = lines.length;
  lines.forEach((ln, k) => {
    const lw = rawW(ln, 500, 'Rajdhani', 0) * 21 / 100;
    const x = L(B.x + B.w / 2 - lw / 2, F.x + 19);
    const y = L(B.y + B.h / 2 + (k - (n - 1) / 2) * 25, F.y + 57 + k * 24);
    txt(ln, x, y, { w: 500, f: 'Rajdhani', s: 21, c: '#e2deec' });
  });
}

function drawTrabajos(ctx, s, t) {
  if (!pz.init) pzInit();
  const x0 = SX + 40, A = ARENA, foc = isFocus('game'), got = pz.placed.filter(Boolean).length, solved = pz.state === 'solved', me = pzMergeE(t);
  txt(s.tag, x0, SY + 108, { w: 500, f: 'Orbitron', tr: 0.4, fit: s.tagW, c: s.color, alpha: 0.6 });
  drawBackButton(ctx, s, 'MENU', 55);
  txt(s.name, x0, SY + 165, { w: 900, f: 'Orbitron', s: fitSize('TOOLS', 900, 'Orbitron', 0, 216), c: s.color, glow: 6 });
  txt('TRABAJOS ' + got + '/3', x0 + A.w, SY + 168, { w: 600, f: 'Orbitron', tr: 0.2, s: 15, a: 'right', c: s.color, alpha: 0.75 });

  // arena
  ctx.save();
  rr(ctx, A.x, A.y, A.w, A.h, 6); ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.fill();
  if (foc) { ctx.shadowColor = s.color; ctx.shadowBlur = gb(10); }
  ctx.strokeStyle = rgba(s.color, foc ? 0.85 : 0.4); ctx.lineWidth = foc ? 1.5 : 1;
  rr(ctx, A.x + 0.5, A.y + 0.5, A.w - 1, A.h - 1, 6); ctx.stroke();
  ctx.shadowBlur = 0; ctx.fillStyle = rgba(s.color, 0.25); ctx.fillRect(A.x + 14, A.y + 50, A.w - 28, 1);
  ctx.restore();
  txt('BLOQUES', A.x + 20, A.y + 27, { w: 600, f: 'Orbitron', tr: 0.2, s: 13, c: s.color, alpha: 0.75 });

  // bloques de abajo (mezclados)
  for (let i = 0; i < 3; i++) {
    const r = pzBlockRect(i), pid = pz.pool[i];
    if (pid < 0) {
      if (solved) continue;                                // resuelto: no quedan casilleros vacíos abajo
      ctx.save(); ctx.setLineDash([5, 5]); ctx.strokeStyle = rgba(s.color, 0.15); ctx.lineWidth = 1;
      rr(ctx, r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, 6); ctx.stroke(); ctx.restore();
      continue;
    }
    const holding = pz.phase === 'place' && pz.held === pid;
    const sel = pz.state === 'play' && pz.phase === 'pick' && pz.cur === i;
    drawPzBlock(ctx, r, pid, holding ? 'dim' : (sel || hoverIs('pzblock', i)) ? 'sel' : 'normal');
  }

  // TP1 · TP2 · TP3 en línea, en orden, arriba de todo, con su casillero abajo (separados por un espacio)
  for (let i = 0; i < 3; i++) {
    if (solved) { drawPzMerged(ctx, s, i, me); continue; }   // resuelto: bloque + TP se fusionan en una tarjeta
    const h = pzHeadRect(i);
    ctx.save(); rr(ctx, h.x, h.y, h.w, h.h, 4); ctx.fillStyle = rgba(s.color, 0.1); ctx.fill();
    ctx.strokeStyle = rgba(s.color, 0.6); ctx.lineWidth = 1; rr(ctx, h.x + 0.5, h.y + 0.5, h.w - 1, h.h - 1, 4); ctx.stroke(); ctx.restore();
    txt(pzCard(i).title, h.x + h.w / 2, h.y + h.h / 2 + 1, { w: 700, f: 'Orbitron', s: 22, tr: 0.1, a: 'center', c: s.color, glow: 4 });

    let r = pzSlotRect(i);
    const wp = constrain((t - pz.wrongAt) / 450, 0, 1), bad = pz.wrongSlot === i && wp < 1;
    if (bad) r = Object.assign({}, r, { x: r.x + Math.sin(wp * 40) * 7 * (1 - wp) });
    if (pz.placed[i]) { drawPzBlock(ctx, r, i, 'placed'); continue; }
    const cur = pz.phase === 'place' && pz.slotCur === i && pz.state === 'play';
    ctx.save();
    rr(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 6); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fill();
    ctx.setLineDash(cur ? [] : [7, 5]);
    if (cur || bad) { ctx.shadowColor = bad ? '#ffd0f3' : s.color; ctx.shadowBlur = gb(14); }
    ctx.strokeStyle = bad ? '#ffd0f3' : cur ? s.color : rgba(s.color, 0.4); ctx.lineWidth = cur || bad ? 2 : 1.2;
    rr(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 6); ctx.stroke();
    ctx.restore();
    if (cur) drawPzBlock(ctx, r, pz.held, 'ghost');
    else if (bad) drawPzBlock(ctx, r, pz.wrongPiece, 'ghost');
    else txt('?', r.x + r.w / 2, r.y + r.h / 2, { w: 700, f: 'Orbitron', s: 26, a: 'center', c: s.color, alpha: 0.3 });
  }

  // partículas
  ctx.save();
  for (const p of pz.parts) { ctx.globalAlpha = constrain(p.life * 2, 0, 1); ctx.fillStyle = p.col; ctx.fillRect(p.x - 2, p.y - 2, 4, 4); }
  ctx.restore();

  // mensajes
  const blink = (t % 1000) < 600;
  let m1, m2;
  if (solved) { m1 = 'MISIONES COMPLETAS'; m2 = 'Elegí un TP con la palanca ◄ ► y abrilo con OK.'; }
  else if (t - pz.wrongAt < 1400) { m1 = 'NO ES AHÍ'; m2 = 'Probá con otro TP. El bloque volvió abajo.'; }
  else if (pz.phase === 'place') { m1 = 'UBICALO DEBAJO DE SU TP'; m2 = 'Elegí el TP con la palanca ◄ ► y apretá OK. Con ▲ ▼ lo soltás.'; }
  else { m1 = blink ? 'ARMÁ EL ROMPECABEZAS' : ''; m2 = 'Elegí un bloque con la palanca ◄ ► y agarralo con OK.'; }
  const my = A.y + A.h - 60;
  if (m1) txt(m1, A.x + A.w / 2, my, { w: 700, f: 'Orbitron', tr: 0.2, s: 18, a: 'center', c: s.color, glow: 4 });
  if (m2) txt(m2, A.x + A.w / 2, my + 28, { w: 500, f: 'Rajdhani', s: 18, a: 'center', c: '#a9a4bb' });
}

// ===========================================================================
//  Panel de control
// ===========================================================================
function drawDeck(ctx, t) {
  const x = 67, y = 908, w = 1081, h = 252;
  ctx.save();
  rr(ctx, x, y, w, h, [26, 26, 64, 64]); ctx.fillStyle = metalFill(ctx, x, y, w, h); ctx.fill();
  ctx.save(); rr(ctx, x, y, w, h, [26, 26, 64, 64]); ctx.clip();
  ctx.fillStyle = rgba('#6d3fb0', 0.9); ctx.fillRect(x, y, w, 3);
  ctx.fillStyle = rgba(C.fg, 0.12); ctx.fillRect(x, y + 3, w, 2);
  const sh = ctx.createLinearGradient(0, y + h - 70, 0, y + h); sh.addColorStop(0, rgba(C.bg, 0)); sh.addColorStop(1, rgba(C.bg, 0.55));
  ctx.fillStyle = sh; ctx.fillRect(x, y + h - 70, w, 70);
  ctx.restore(); ctx.restore();

  drawJoystick(ctx);
  drawOkButton(ctx, t);
  SECTIONS.forEach((s, i) => drawButton(ctx, s, i));
}

function baseDisc(ctx, cx, cy, r) {
  ctx.save();
  const g = ctx.createRadialGradient(cx + r * 0.25, cy - r * 0.3, r * 0.1, cx, cy, r);
  g.addColorStop(0, '#12121c'); g.addColorStop(0.7, '#08080f'); g.addColorStop(1, '#040408');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}

function drawJoystick(ctx) {
  baseDisc(ctx, 199, 1020, 72);
  const bx = 190 + joyVis.x, by = 931 + joyVis.y - Math.abs(joyVis.x) * 0.15;
  ctx.save();
  ctx.strokeStyle = '#2b2b38'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(199 + joyVis.x * 0.2, 1020); ctx.lineTo(bx, by + 20); ctx.stroke();
  ctx.strokeStyle = '#4a4a5c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(197 + joyVis.x * 0.2, 1015); ctx.lineTo(bx - 2, by + 24); ctx.stroke();
  ctx.shadowColor = C.magenta; ctx.shadowBlur = gb(24);
  const g = ctx.createRadialGradient(bx - 8, by - 10, 3, bx, by, 34);
  g.addColorStop(0, '#ff4ad0'); g.addColorStop(0.6, '#ff10bf'); g.addColorStop(1, '#e000a8');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, 33, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ---------- Botón universal OK (confirma la opción elegida con la palanca) ----------
function drawOkButton(ctx, t) {
  const cx = OK_X, cy = OK_Y;
  const pressed = okHeld.mouse || okHeld.left || okHeld.right, dy = pressed ? 4 : 0;
  const hov = hoverIs('ok'), pulse = 0.5 + 0.5 * Math.sin(t / 350);
  const flash = constrain(1 - (t - okAt) / 300, 0, 1);
  ctx.save();
  // placa hexagonal cromada (ningún otro botón tiene esta forma)
  ctx.beginPath();
  for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; ctx.lineTo(cx + Math.cos(a) * 78, cy + Math.sin(a) * 78); }
  ctx.closePath();
  ctx.fillStyle = cssGrad(ctx, cx - 78, cy - 78, 156, 156, 160, [[0, '#5c5c70'], [0.5, '#1c1c26'], [1, '#40404f']]); ctx.fill();
  ctx.strokeStyle = rgba('#ffffff', 0.3); ctx.lineWidth = 2; ctx.stroke();
  // anillo blanco que late
  ctx.shadowColor = '#ffffff'; ctx.shadowBlur = gb(8 + 16 * pulse);
  ctx.strokeStyle = rgba('#ffffff', 0.3 + 0.45 * pulse); ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, 62, 0, Math.PI * 2); ctx.stroke();
  // aro oscuro
  ctx.shadowBlur = 0; ctx.fillStyle = '#07070d';
  ctx.beginPath(); ctx.arc(cx, cy, 55, 0, Math.PI * 2); ctx.fill();
  // botón blanco perlado (más grande que los de colores)
  ctx.shadowColor = '#ffffff'; ctx.shadowBlur = gb(16 + 24 * flash);
  const g = ctx.createRadialGradient(cx - 10, cy - 16 + dy, 4, cx, cy + dy, 50);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, pressed ? '#cfcbe0' : '#ebe8f4'); g.addColorStop(1, '#8e8aa3');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy + dy, 47, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0; ctx.strokeStyle = rgba('#ffffff', 0.7); ctx.lineWidth = 2; ctx.stroke();
  const hl = ctx.createLinearGradient(0, cy - 44, 0, cy); hl.addColorStop(0, 'rgba(255,255,255,0.6)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = hl; ctx.beginPath(); ctx.ellipse(cx, cy - 22 + dy, 30, 18, 0, 0, Math.PI * 2); ctx.fill();
  if (hov) {
    ctx.strokeStyle = rgba('#ffffff', 0.95); ctx.lineWidth = 2.5; ctx.shadowColor = '#ffffff'; ctx.shadowBlur = gb(14);
    ctx.beginPath(); ctx.arc(cx, cy, 70, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  txt('OK', cx, cy + dy + 2, { w: 900, f: 'Orbitron', s: 30, tr: 0.05, a: 'center', c: '#16141f' });
  txt('CONFIRMAR', cx, cy + 98, { w: 700, f: 'Rajdhani', tr: 0.15, s: 17, a: 'center', c: '#ffffff', glow: 3 });
}

function drawButton(ctx, s, i) {
  const cx = BTN_X(i), cy = BTN_Y, lit = (mode !== 'boot' && i === selected);
  const dy = pressedBtn === i ? 3 : 0;
  ctx.save();
  // aro oscuro
  ctx.fillStyle = '#07070d'; ctx.beginPath(); ctx.arc(cx, cy, 48, 0, Math.PI * 2); ctx.fill();
  if (lit) { ctx.shadowColor = s.on; ctx.shadowBlur = gb(26); }
  const base = lit ? s.on : s.off;
  const g = ctx.createRadialGradient(cx - 6, cy - 12 + dy, 3, cx, cy + dy, 40);
  g.addColorStop(0, lit ? '#ffffff' : shade(base, 1.25)); g.addColorStop(0.45, base); g.addColorStop(1, lit ? base : shade(base, 0.62));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy + dy, 39, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = lit ? rgba('#ffffff', 0.5) : rgba(base, 0.9); ctx.lineWidth = 3; ctx.stroke();
  // brillo
  const hl = ctx.createLinearGradient(0, cy - 36, 0, cy); hl.addColorStop(0, 'rgba(255,255,255,0.22)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = hl; ctx.beginPath(); ctx.ellipse(cx, cy - 18 + dy, 26, 17, 0, 0, Math.PI * 2); ctx.fill();
  if (hoverIs('btn', i)) {
    ctx.strokeStyle = rgba(s.on, 0.9); ctx.lineWidth = 2.5; ctx.shadowColor = s.on; ctx.shadowBlur = gb(12);
    ctx.beginPath(); ctx.arc(cx, cy, 46, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  // etiquetas
  s.lab.forEach(([word, wFit], li) => {
    const ly = 1078 + li * 19, size = wFit ? fitSize(word, 600, 'Rajdhani', 0.08, wFit) : fitSize('CONNECTIONS', 600, 'Rajdhani', 0.08, 133);
    txt(word, cx, ly, { w: 600, f: 'Rajdhani', tr: 0.08, s: size, a: 'center', c: lit ? s.on : '#8f8aa6', glow: lit ? 3 : 0 });
  });
}
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const f = v => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

// ===========================================================================
//  Manos en primera persona
// ===========================================================================
const FINGERS = [[-53, 98], [-17, 118], [19, 110], [55, 90]];
function drawHand(h, ax, ay, rot, mirror) {
  const ctx = drawingContext;
  ctx.save();
  ctx.translate(ax, ay); ctx.rotate(rot + h.rot); ctx.scale(HAND_SCALE, HAND_SCALE); if (mirror) ctx.scale(-1, 1);
  ctx.lineWidth = 4; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#a855ff'; ctx.shadowColor = '#a855ff'; ctx.shadowBlur = gb(16);
  FINGERS.forEach(([fx, len]) => {
    const L = len * (1 - 0.5 * h.curl);
    const g = ctx.createLinearGradient(0, -L, 0, 6); g.addColorStop(0, '#0e0e16'); g.addColorStop(1, '#1d1d29');
    rr(ctx, fx - 15.5, -L, 31, L + 8, 15.5); ctx.fillStyle = g; ctx.fill(); ctx.stroke();
  });
  // pulgar
  ctx.beginPath(); ctx.moveTo(74, 24); ctx.lineTo(97, 58); ctx.lineTo(100, 82); ctx.stroke();
  // palma
  rr(ctx, -77, 0, 154, 74, [6, 6, 34, 34]); ctx.fillStyle = '#1a1a25'; ctx.fill(); ctx.stroke();
  ctx.shadowBlur = gb(6); ctx.strokeStyle = C.cyan; ctx.lineWidth = 3; ctx.shadowColor = C.cyan;
  ctx.beginPath(); ctx.moveTo(-43, 54); ctx.lineTo(43, 54); ctx.stroke();
  ctx.restore();
}
function drawHands(ctx) {
  // el punto de interacción es la punta del dedo medio (~112 px sobre la palma)
  drawHand(hands.left, hands.left.px, hands.left.py + 112 * HAND_SCALE, 0, true);
  drawHand(hands.right, hands.right.px, hands.right.py + 112 * HAND_SCALE, 0.1, false);
}

// ===========================================================================
//  HERRAMIENTAS: 3 herramientas (p5.js · Claude · Google Flow), cada una con su flujo
//  ENTRADA → PROCESO → SALIDA. Mini juego de timing: un marcador va y viene por una barra y hay que
//  apretar OK cuando está dentro de la zona violeta para "activar" cada etapa. Al activarla, la caja
//  se ilumina, aparece su texto y la flecha envía un paquete de energía a la etapa siguiente.
//  3 herramientas = 3 niveles. Cuando se completan, la palanca ◄ ► las repasa (como en REFERENTES).
// ===========================================================================
const TOOLS = [
  { name: 'p5.js',
    intro: 'Programa para crear piezas visuales e interactivas con código: juegos, animaciones y obras generativas.',
    tps: [0, 2],
    steps: [['ENTRADA', 'Código e instrucciones'],
            ['PROCESO', 'p5.js interpreta el código y genera elementos visuales e interacciones.'],
            ['SALIDA', 'Videojuego interactivo']],
    imgs: ['assets/p5js-1.png', 'assets/p5js-2.png'],
    qa: [['¿Qué posibilidades abrió?', 'Me permitió crear un videojuego desde código y darle movimiento e interacción a los elementos en los TP\'s 1 y 3.'],
         ['¿Qué limitaciones encontré?', 'A veces se necesitaba corregir el código, ya que aparecían errores que podían hacer que el juego no funcionara.'],
         ['¿Cuándo la elegiría?', 'Para crear juegos y experiencias interactivas que necesiten programación o una interacción directa con el usuario.']] },
  { name: 'Claude',
    intro: 'Asistente de IA con el que se conversa: le escribís instrucciones y te devuelve textos, ideas o código.',
    tps: [0, 1, 2],
    steps: [['ENTRADA', 'Prompt o instrucciones escritas'],
            ['PROCESO', 'La IA interpreta las instrucciones y genera una respuesta.'],
            ['SALIDA', 'Textos, ideas o código generado']],
    imgs: ['assets/claude-1.png', 'assets/claude-2.png'],
    qa: [['¿Qué posibilidades abrió?', 'Me ayudó a generar código, resolver partes del videojuego sin tener que escribir todo desde cero y para desarrollar ideas en todos los TP\'s.'],
         ['¿Qué limitaciones encontré?', 'A veces no entendía mis indicaciones, cometía errores o modificaba cosas que no le había pedido. También tenía un límite de mensajes.'],
         ['¿Cuándo la elegiría?', 'Para recibir ayuda con programación, generar ideas o resolver problemas durante un proyecto.']] },
  { name: 'Google Flow',
    intro: 'Herramienta de IA para crear video: le das prompts e imágenes de referencia y genera escenas audiovisuales.',
    tps: [1],
    steps: [['ENTRADA', 'Prompts e imágenes de referencia'],
            ['PROCESO', 'La IA interpreta las indicaciones y genera escenas audiovisuales.'],
            ['SALIDA', 'Video generado mediante IA']],
    imgs: ['assets/google-flow-1.gif', 'assets/google-flow-2.gif'],
    qa: [['¿Qué posibilidades abrió?', 'Me permitió generar videos e imágenes con inteligencia artificial a partir de indicaciones, explorando distintas ideas visuales para el TP2.'],
         ['¿Qué limitaciones encontré?', 'A veces los resultados no coincidían con lo que imaginaba y tenía que modificar las indicaciones o volver a generar el contenido.'],
         ['¿Cuándo la elegiría?', 'Para crear videos, experimentar con imágenes y desarrollar propuestas audiovisuales sin tener que filmar todo desde cero.']] }
];
const TL_COL = ['#8a7dff', '#9b4dff', '#d467ff'];     // tres tonos de violeta: ENTRADA · PROCESO · SALIDA
const TL_CHARS = 60;                                   // los textos de intro se cortan en líneas de hasta 60 caracteres
const TLB = { w: 210, h: 124, gap: 56, y: ARENA.y + 186 };   // y: más abajo para no tapar el mini texto (que puede ocupar hasta 3 líneas)
const tlBoxRect = i => ({ x: ARENA.x + (ARENA.w - (3 * TLB.w + 2 * TLB.gap)) / 2 + i * (TLB.w + TLB.gap), y: TLB.y, w: TLB.w, h: TLB.h });
const TLBAR = { x: ARENA.x + (ARENA.w - 520) / 2, y: ARENA.y + 360, w: 520, h: 14 };
const TL = { gal: false, sy: 0, smax: 0, active: false, go: false, init: false, level: 0, stage: 0, view: 0, state: 'play', prev: 'play', unlocked: [false, false, false],
             m: 0.1, dir: 1, sp: 0.55, zc: 0.5, zw: 0.24, missAt: -9999, hitAt: -9999, flashAt: -9999, parts: [] };
const inTl = () => mode === 'tools' && detail < 0;
const tlScrollable = () => inTl() && TL.state === 'done' && !TL.gal;                 // con las herramientas completas hay un recuadro con scroll (preguntas y respuestas)
const tlScrollActive = () => tlScrollable();                              // ▲ ▼ scrollean directo (todo menos el título)
const TL_BTN_H = 40, TL_BTN_W = 340;
const TL_FLOW_DY = 48;                                                      // con las herramientas completas el diagrama baja un poco para dejar aire
const TL_QA_Y = 396, TL_VIEW_TOP = 106, TL_VIEW_BOT = ARENA.h - 34;      // preguntas y respuestas debajo del diagrama · ventana visible (relativa a la arena)
const tlShown = i => TL.state === 'play' ? i < TL.stage : true;      // qué etapas ya están reveladas

function tlNewZone() {
  TL.zw = Math.max(0.12, 0.24 - 0.02 * TL.stage - 0.025 * TL.level);          // la zona se achica un poco en cada etapa / nivel
  TL.zc = TL.zw / 2 + 0.06 + Math.random() * (1 - TL.zw - 0.12);
  TL.sp = 0.55 + 0.1 * TL.level + 0.07 * TL.stage;                            // y el marcador va un poco más rápido
}
function tlInit() { TL.go = false; TL.init = true; TL.level = 0; TL.stage = 0; TL.view = 0; TL.state = 'play'; TL.m = 0.1; TL.dir = 1; tlNewZone(); }
function tlBurst(x, y, col, n) {
  for (let k = 0; k < n; k++) {
    const a = Math.random() * Math.PI * 2, sp = 80 + Math.random() * 200;
    TL.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70, life: 0.5 + Math.random() * 0.4, col });
  }
}
// lo que hace el botón OK (o un clic en la arena)
function tlAction() {
  if (!TL.init) tlInit();
  const t = millis();
  if (TL.state === 'play' && !TL.go) { TL.go = true; sfx('launch'); return; }                  // el primer OK solo arranca el juego
  if (TL.state === 'play') {
    if (Math.abs(TL.m - TL.zc) <= TL.zw / 2) {                  // dentro de la zona: se activa la etapa
      const r = tlBoxRect(TL.stage);
      tlBurst(r.x + r.w / 2, r.y + r.h / 2, TL_COL[TL.stage], 18); sfx('stage');
      TL.hitAt = t; TL.stage++;
      if (TL.stage >= 3) {
        TL.state = 'cleared'; TL.unlocked[TL.level] = true; TL.flashAt = t; sfx('clear');
        for (let i = 0; i < 3; i++) { const q = tlBoxRect(i); tlBurst(q.x + q.w / 2, q.y + q.h / 2, TL_COL[i], 12); }
      } else tlNewZone();
    } else { TL.missAt = t; sfx('miss'); }                                       // fuera de la zona: se puede reintentar sin penalidad
  } else if (TL.state === 'cleared') {
    if (TL.level < TOOLS.length - 1) { TL.level++; TL.view = TL.level; TL.stage = 0; TL.state = 'play'; TL.m = 0.1; TL.dir = 1; tlNewZone(); }
    else { TL.state = 'done'; TL.view = 0; TL.sy = 0; TL.active = false; focus = 0; sfx('fanfare'); }
  } else if (TL.state === 'review') { if (toolFrom) { returnFromTool(); return; } TL.state = TL.prev; TL.view = TL.level; }
  // con todo completo ('done') OK ya no hace nada: se repasa con la palanca ◄ ►
}
// con el juego terminado: la palanca ◄ ► (o las flechas) pasa a la herramienta anterior / siguiente
function tlStep(d) { if (TL.state === 'done') { TL.view = constrain(TL.view + d, 0, TOOLS.length - 1); TL.sy = 0; } }   // sin loop
// pestañas 01-03: repasar una herramienta ya desbloqueada
function tlView(i) {
  if (!TL.unlocked[i]) return;
  if (TL.state === 'done') { TL.view = i; TL.sy = 0; TL.active = false; return; }
  if (TL.state !== 'review') TL.prev = TL.state;
  TL.state = 'review'; TL.view = i;
}
// donde ▲ ▼ scrollean (HERRAMIENTAS completas, pop-up de NIVEL FINAL): desde MENU / VOLVER ▼ baja a lo de abajo, y con el scroll arriba de todo ▲ sube a MENU / VOLVER
function edgeNav(dy) {
  if (!dy || !(inTl() || inFn())) return false;
  const L = focusItems(), cur = L[focus]; if (!cur || !L.some(x => x.t !== 'menu' && x.t !== 'back') || TL.gal) return false;
  if (cur.t === 'menu' || cur.t === 'back') {
    if (dy > 0) { const k = inTl() ? L.findIndex(x => x.t === 'ttab' && x.i === TL.view) : -1; if (k >= 0) focus = k; else navigate(0, 1); }
    return true;
  }
  const top = inTl() ? TL.sy <= 0.5 : FN.sy <= 0.5;
  if (dy < 0 && top) { navigate(0, -1); return true; }
  return false;
}
function tlLinkVert(dy) {
  const L = focusItems(), cur = L[focus]; if (!cur || cur.t !== 'tuse') return false;
  const us = L.map((x, j) => x.t === 'tuse' ? j : -1).filter(j => j >= 0), to = us.indexOf(focus) + dy;
  if (to >= 0 && to < us.length) focus = us[to];
  else if (dy < 0) { const k = L.findIndex(x => x.t === 'timg'); if (k >= 0) focus = k; }     // ▲ desde el primer link vuelve al botón VER EJEMPLOS
  return true;
}
function updateTl(dt) {
  if (!TL.init) tlInit();
  if (tlScrollActive() && (focusItems()[focus] || {}).t !== 'tuse') {                 // con un link "Utilizado para…" elegido, ▲ ▼ mueven entre links (no scrollean)
    TL.sy = constrain(TL.sy + scrollDir * 360 * dt, 0, TL.smax);
    const L = focusItems(), cur = L[focus];
    if (scrollDir > 0 && TL.sy >= TL.smax - 0.5 && !(cur && cur.t === 'timg')) { const k = L.findIndex(x => x.t === 'timg'); if (k >= 0) focus = k; }       // al llegar abajo de todo, la palanca ▼ elige el botón de imágenes
    else if (scrollDir < 0 && cur && cur.t === 'timg') focus = Math.max(0, L.findIndex(x => x.t === 'ttab' && x.i === TL.view));                         // al subir vuelve a las pestañas
  }
  if (TL.state === 'play' && TL.go) {
    TL.m += TL.dir * TL.sp * dt;
    if (TL.m > 1) { TL.m = 1; TL.dir = -1; } else if (TL.m < 0) { TL.m = 0; TL.dir = 1; }
  }
  for (const p of TL.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; p.life -= dt; }
  TL.parts = TL.parts.filter(p => p.life > 0);
}

// anillo de la pestaña elegida con la palanca (se confirma con OK)
function tabRing(ctx, s, r, foc) {
  if (!foc) return;
  ctx.save(); ctx.shadowColor = s.color; ctx.shadowBlur = gb(12); ctx.strokeStyle = rgba(s.color, 1); ctx.lineWidth = 2;
  rr(ctx, r.x - 1, r.y - 1, r.w + 2, r.h + 2, 5); ctx.stroke(); ctx.restore();
}
function drawTlTabs(ctx, s) {
  TOOLS.forEach((_, i) => {
    const r = tabRect(i), un = TL.unlocked[i], cur = i === TL.view && TL.state !== 'play', hov = un && hoverIs('ttab', i);
    ctx.save();
    rr(ctx, r.x, r.y, r.w, r.h, 4);
    ctx.fillStyle = cur ? rgba(s.color, 0.22) : hov ? rgba(s.color, 0.12) : 'rgba(0,0,0,0.3)'; ctx.fill();
    ctx.strokeStyle = rgba(s.color, cur ? 0.95 : un ? 0.6 : 0.2); ctx.lineWidth = 1;
    rr(ctx, r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, 4); ctx.stroke();
    if (!un) {
      ctx.strokeStyle = rgba(s.color, 0.45); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(r.x + 17, r.y + 12, 4, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = rgba(s.color, 0.45); ctx.fillRect(r.x + 12, r.y + 12, 10, 8);
    }
    ctx.restore();
    tabRing(ctx, s, r, isFocus('ttab', i));
    txt(String(i + 1).padStart(2, '0'), un ? r.x + r.w / 2 : r.x + 40, r.y + r.h / 2 + 1, { w: 700, f: 'Orbitron', s: 13, tr: 0.1, a: 'center', c: s.color, alpha: un || cur ? 1 : 0.4 });
  });
}

// una etapa del flujo: caja con el título (ENTRADA / PROCESO / SALIDA) y, al activarla, su texto
function drawTlBox(ctx, s, i, t) {
  const r = tlBoxRect(i), col = TL_COL[i], shown = tlShown(i), cur = TL.state === 'play' && i === TL.stage;
  const st = TOOLS[TL.view].steps[i], pulse = 0.5 + 0.5 * Math.sin(t / 260), cx = r.x + r.w / 2;
  const fade = (TL.state === 'play' && i === TL.stage - 1) ? constrain((t - TL.hitAt) / 350, 0, 1) : 1;
  ctx.save();
  rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fillStyle = '#0d0a18'; ctx.fill();
  ctx.fillStyle = rgba(col, shown ? 0.2 : cur ? 0.08 + 0.05 * pulse : 0.05); ctx.fill();
  if (shown || cur) { ctx.shadowColor = col; ctx.shadowBlur = gb(shown ? 12 : 8 + 8 * pulse); }
  ctx.strokeStyle = rgba(col, shown ? 1 : cur ? 0.9 : 0.3); ctx.lineWidth = (shown || cur) ? 2 : 1.2;
  rr(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 8); ctx.stroke();
  ctx.restore();
  txt(st[0], cx, r.y + 26, { w: 700, f: 'Orbitron', s: 15, tr: 0.1, a: 'center', c: col, alpha: (shown || cur) ? 1 : 0.5, glow: shown ? 3 : 0 });
  ctx.fillStyle = rgba(col, 0.35); ctx.fillRect(r.x + 18, r.y + 42, r.w - 36, 1);
  const cy = r.y + 46 + (r.h - 46) / 2;
  if (shown) {
    const lines = wrapText(st[1], r.w - 28, 17, 500, 'Rajdhani');
    lines.forEach((ln, k) => txt(ln, cx, cy + (k - (lines.length - 1) / 2) * 21, { w: 500, f: 'Rajdhani', s: 17, a: 'center', c: '#f3ecf8', alpha: fade }));
  } else txt('?', cx, cy, { w: 700, f: 'Orbitron', s: 30, a: 'center', c: col, alpha: cur ? 0.35 + 0.3 * pulse : 0.18 });
}

// ENTRADA → PROCESO → SALIDA como texto (igual que los tres trabajos de INTRODUCCIÓN): título subrayado, texto debajo y flechas con su puntito
function drawTlFlowText(ctx, t) {
  const st = TOOLS[TL.view].steps;
  for (let i = 0; i < 2; i++) {
    const a = tlBoxRect(i), b = tlBoxRect(i + 1), y = a.y + 22, x0 = a.x + a.w + 4, x1 = b.x - 4, col = TL_COL[i + 1];
    ctx.save();
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.shadowColor = col; ctx.shadowBlur = gb(10);
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1 - 8, y); ctx.stroke(); tri(ctx, x1, y, 1);
    const q = (t / 800 + i * 0.35) % 1;
    ctx.fillStyle = '#ffffff'; ctx.shadowColor = '#ffffff'; ctx.shadowBlur = gb(8);
    ctx.beginPath(); ctx.arc(x0 + q * (x1 - 8 - x0), y, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  for (let i = 0; i < 3; i++) {
    const r = tlBoxRect(i), col = TL_COL[i], cx = r.x + r.w / 2, tw = rawW(st[i][0], 700, 'Rajdhani', 0) * 24 / 100;
    txt(st[i][0], cx, r.y + 22, { w: 700, f: 'Rajdhani', s: 24, a: 'center', c: col, glow: 3 });
    ctx.fillStyle = col; ctx.fillRect(cx - tw / 2, r.y + 34, tw, 1.5);
    wrapText(st[i][1], r.w + 28, 20, 500, 'Rajdhani').forEach((ln, k) => txt(ln, cx, r.y + 64 + k * 25, { w: 500, f: 'Rajdhani', s: 20, a: 'center', c: '#e2deec' }));
  }
}
// flecha entre etapas: apagada y punteada hasta que la etapa anterior está activa; después se enciende y viaja un paquete
function drawTlArrow(ctx, s, i, t) {
  const a = tlBoxRect(i), b = tlBoxRect(i + 1), y = a.y + a.h / 2, x0 = a.x + a.w + 8, x1 = b.x - 8, lit = tlShown(i), col = TL_COL[i + 1];
  ctx.save();
  ctx.strokeStyle = lit ? col : rgba(s.color, 0.25); ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  if (lit) { ctx.shadowColor = col; ctx.shadowBlur = gb(10); } else ctx.setLineDash([6, 5]);
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1 - 8, y); ctx.stroke();
  ctx.setLineDash([]);
  tri(ctx, x1, y, 1);
  if (lit) {
    const k = (t / 800 + i * 0.35) % 1;
    ctx.fillStyle = '#ffffff'; ctx.shadowColor = '#ffffff'; ctx.shadowBlur = gb(8);
    ctx.beginPath(); ctx.arc(x0 + k * (x1 - 8 - x0), y, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawTlBar(ctx, s, t) {
  const B = TLBAR, col = TL_COL[Math.min(TL.stage, 2)], miss = t - TL.missAt < 350;
  txt('ACTIVANDO  ·  ' + TOOLS[TL.view].steps[Math.min(TL.stage, 2)][0], B.x + B.w / 2, B.y - 24, { w: 700, f: 'Orbitron', tr: 0.2, s: 13, a: 'center', c: col, glow: 3 });
  ctx.save();
  rr(ctx, B.x, B.y, B.w, B.h, 7); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fill();
  if (miss) { ctx.shadowColor = '#e9d2ff'; ctx.shadowBlur = gb(10); }
  ctx.strokeStyle = miss ? '#e9d2ff' : rgba(s.color, 0.5); ctx.lineWidth = miss ? 2 : 1;
  rr(ctx, B.x + 0.5, B.y + 0.5, B.w - 1, B.h - 1, 7); ctx.stroke();
  ctx.restore();
  // zona objetivo
  const zx = B.x + (TL.zc - TL.zw / 2) * B.w, zw = TL.zw * B.w;
  ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = gb(12);
  rr(ctx, zx, B.y + 1, zw, B.h - 2, 6); ctx.fillStyle = rgba(col, 0.45 + 0.15 * Math.sin(t / 200)); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
  // marcador
  const mx = B.x + TL.m * B.w, inZ = Math.abs(TL.m - TL.zc) <= TL.zw / 2;
  ctx.save(); ctx.shadowColor = inZ ? '#ffffff' : '#d467ff'; ctx.shadowBlur = gb(14); ctx.fillStyle = '#ffffff';
  rr(ctx, mx - 3, B.y - 8, 6, B.h + 16, 3); ctx.fill(); ctx.restore();
}

// preguntas y respuestas de la herramienta (debajo del diagrama; con las herramientas completas todo se scrollea junto, menos el título)
function tlQaLayout() {
  const qa = TOOLS[TL.view].qa, items = []; let y = 0;
  qa.forEach(([q, a]) => {
    const lines = wrapEven(a, 60);
    items.push({ q, lines, y }); y += 46 + lines.length * 27 + 30;
  });
  return { items, total: y };
}
function tlImgBtnRect() {
  const L = tlQaLayout();
  return { x: ARENA.x + 34, y: ARENA.y + TL_QA_Y + L.total + 8 - TL.sy, w: TL_BTN_W, h: TL_BTN_H };
}
// "Utilizado para el TPx": links chicos y subrayados a la derecha del botón VER EJEMPLOS (uno por cada TP donde se usó la herramienta)
const TL_USE_LABEL = k => 'Utilizado para el TP' + (k + 1), TL_USE_PITCH = 27;
function tlUseRectC(j) {
  const tp = TOOLS[TL.view].tps, k = tp[j], w = rawW(TL_USE_LABEL(k), 600, 'Rajdhani', 0) * 19 / 100 + 20, L = tlQaLayout();
  const by = ARENA.y + TL_QA_Y + L.total + 8, cy = by + TL_BTN_H / 2, top = cy - (tp.length * TL_USE_PITCH) / 2;
  return { x: ARENA.x + 34 + TL_BTN_W + 26, y: top + j * TL_USE_PITCH, w, h: 25 };
}
function tlUseRect(j) { const r = tlUseRectC(j); return { x: r.x, y: r.y - TL.sy, w: r.w, h: r.h }; }
function drawTlUse(ctx, s) {
  TOOLS[TL.view].tps.forEach((k, j) => {
    const r = tlUseRectC(j), foc = isFocus('tuse', k), hov = hoverIs('tuse', k), lab = TL_USE_LABEL(k);
    if (foc || hov) {
      ctx.save(); rr(ctx, r.x, r.y, r.w, r.h, 4); ctx.fillStyle = rgba(s.color, foc ? 0.2 : 0.12); ctx.fill();
      ctx.shadowColor = s.color; ctx.shadowBlur = gb(foc ? 12 : 8); ctx.strokeStyle = rgba(s.color, 1); ctx.lineWidth = foc ? 1.8 : 1.2;
      rr(ctx, r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, 4); ctx.stroke(); ctx.restore();
    }
    const tw = rawW(lab, 600, 'Rajdhani', 0) * 19 / 100;
    txt(lab, r.x + 10, r.y + 13, { w: 600, f: 'Rajdhani', s: 19, c: s.color, glow: foc ? 3 : 0 });
    ctx.fillStyle = s.color; ctx.fillRect(r.x + 10, r.y + 22, tw, 1.5);                       // subrayado
  });
}
function tlScrollMetrics() {
  const L = tlQaLayout(), content = TL_QA_Y + L.total + 6;
  TL.smax = Math.max(0, content + Math.max(TL_BTN_H, TOOLS[TL.view].tps.length * TL_USE_PITCH) + 12 - TL_VIEW_BOT); TL.sy = constrain(TL.sy, 0, TL.smax);
  return L;
}
function drawTlQa(ctx, s, L) {
  const A = ARENA;
  L.items.forEach(it => {
    const y = A.y + TL_QA_Y + it.y;
    txt(it.q, A.x + 34, y + 12, { w: 700, f: 'Rajdhani', s: 22, c: s.color, glow: 2 });
    it.lines.forEach((ln, k) => txt(ln, A.x + 34, y + 48 + k * 27, { w: 500, f: 'Rajdhani', s: 20, c: '#e2deec' }));
  });
}
function drawTlScrollBar(ctx, s) {
  if (TL.smax <= 0) return;
  const A = ARENA, y = A.y + TL_VIEW_TOP, h = TL_VIEW_BOT - TL_VIEW_TOP, bx = A.x + A.w - 12, th = Math.max(30, h * h / (h + TL.smax)), ty = y + (h - th) * (TL.sy / TL.smax);
  ctx.save(); rr(ctx, bx, y, 4, h, 2); ctx.fillStyle = rgba(s.color, 0.2); ctx.fill();
  ctx.shadowColor = s.color; ctx.shadowBlur = gb(6); rr(ctx, bx, ty, 4, th, 2); ctx.fillStyle = rgba(s.color, 0.9); ctx.fill(); ctx.restore();
  txt('▲ ▼ PARA SCROLLEAR', A.x + A.w - 20, A.y + 27, { w: 600, f: 'Orbitron', tr: 0.15, s: 11, a: 'right', c: s.color, alpha: 0.75 });
}

function drawTools(ctx, s, t) {
  if (!TL.init) tlInit();
  if (TL.gal) { drawImagesScreen(ctx, s, TOOLS[TL.view].name, TOOLS[TL.view].imgs, 'Imágenes de la herramienta'); return; }
  const x0 = SX + 40, A = ARENA, foc = isFocus('game'), two = n => String(n).padStart(2, '0');
  txt(s.tag, x0, SY + 108, { w: 500, f: 'Orbitron', tr: 0.4, fit: s.tagW, c: s.color, alpha: 0.6 });
  drawBackButton(ctx, s, 'MENU', 55);
  txt(s.name, x0, SY + 165, { w: 900, f: 'Orbitron', s: fitSize('TOOLS', 900, 'Orbitron', 0, 216), c: s.color, glow: 6 });
  if (toolFrom) drawBackButton(ctx, s, 'VOLVER', 62, 'back');
  const got = TL.unlocked.filter(Boolean).length;
  txt('HERRAMIENTAS ' + got + '/' + TOOLS.length, x0 + A.w, SY + 168, { w: 600, f: 'Orbitron', tr: 0.2, s: 15, a: 'right', c: s.color, alpha: 0.75 });

  // arena
  ctx.save();
  rr(ctx, A.x, A.y, A.w, A.h, 6); ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.fill();
  if (foc) { ctx.shadowColor = s.color; ctx.shadowBlur = gb(10); }
  ctx.strokeStyle = rgba(s.color, foc ? 0.85 : 0.4); ctx.lineWidth = foc ? 1.5 : 1;
  rr(ctx, A.x + 0.5, A.y + 0.5, A.w - 1, A.h - 1, 6); ctx.stroke();
  ctx.shadowBlur = 0; ctx.fillStyle = rgba(s.color, 0.25); ctx.fillRect(A.x + 14, A.y + 50, A.w - 28, 1);
  ctx.restore();
  drawTlTabs(ctx, s);
  if (TL.state === 'play') txt('NIVEL ' + two(TL.level + 1) + ' / ' + two(TOOLS.length), A.x + A.w - 20, A.y + 27, { w: 600, f: 'Orbitron', tr: 0.2, s: 13, a: 'right', c: s.color, alpha: 0.75 });

  // mini texto de la herramienta (arriba)
  const tool = TOOLS[TL.view];
  txt(two(TL.view + 1) + '  ' + tool.name, A.x + 30, A.y + 84, { w: 700, f: 'Orbitron', s: 36, tr: 0.05, c: s.color, glow: 5 });
  const dn = TL.state === 'done';
  let qaL = null;
  if (dn) { qaL = tlScrollMetrics(); ctx.save(); ctx.beginPath(); ctx.rect(A.x + 1, A.y + TL_VIEW_TOP, A.w - 2, TL_VIEW_BOT - TL_VIEW_TOP); ctx.clip(); ctx.translate(0, -TL.sy); }
  wrapChars(tool.intro, TL_CHARS).forEach((ln, k) => txt(ln, A.x + 30, A.y + (dn ? 130 : 120) + k * (dn ? 33 : 25), { w: 500, f: 'Rajdhani', s: dn ? 25 : 21, maxW: A.w - 60, c: '#f4effb' }));   // el texto de la herramienta se lee primero: grande y claro

  // flujo ENTRADA → PROCESO → SALIDA
  if (dn) { ctx.save(); ctx.translate(0, TL_FLOW_DY); drawTlFlowText(ctx, t); ctx.restore(); }   // con las herramientas completas: texto + flechas (sin cuadros que parezcan botones)
  else { for (let i = 0; i < 2; i++) drawTlArrow(ctx, s, i, t); for (let i = 0; i < 3; i++) drawTlBox(ctx, s, i, t); }
  if (dn) {
    drawTlQa(ctx, s, qaL); drawTlUse(ctx, s);
    const br = tlImgBtnRect(), n = (tool.imgs || []).length;
    drawTpButton(ctx, s, { x: br.x, y: br.y + TL.sy, w: br.w, h: br.h }, 'VER EJEMPLOS', 'img', isFocus('timg'), hoverIs('timg'));
    ctx.restore(); drawTlScrollBar(ctx, s);
  }
  if (TL.state === 'play') drawTlBar(ctx, s, t);

  // partículas
  ctx.save();
  for (const p of TL.parts) { ctx.globalAlpha = constrain(p.life * 2, 0, 1); ctx.fillStyle = p.col; ctx.fillRect(p.x - 2, p.y - 2, 4, 4); }
  ctx.restore();

  // mensajes
  const blink = (t % 1000) < 600;
  let m1 = null, m2 = null;
  if (TL.state === 'play' && !TL.go) { m1 = blink ? 'APRETÁ OK PARA EMPEZAR' : ''; m2 = 'Después apretá OK cuando el marcador blanco esté dentro de la zona violeta.'; }
  else if (TL.state === 'play') {
    if (t - TL.missAt < 1200) { m1 = 'CASI'; m2 = 'Probá de nuevo: apretá OK cuando el marcador esté en la zona.'; }
    else { m1 = blink ? 'ACTIVÁ CADA ETAPA DEL FLUJO' : ''; m2 = 'Apretá OK cuando el marcador blanco esté dentro de la zona violeta.'; }
  }
  else if (TL.state === 'cleared') { m1 = 'HERRAMIENTA ' + two(TL.level + 1) + ' DESBLOQUEADA'; m2 = TL.level < TOOLS.length - 1 ? 'Apretá OK para pasar a la siguiente.' : 'Apretá OK para terminar.'; }
  else if (TL.state === 'done') { m1 = null; m2 = 'Elegí una herramienta con la palanca ◄ ► y apretá OK.'; }
  else if (TL.state === 'review') { m1 = 'HERRAMIENTA ' + two(TL.view + 1); m2 = 'Apretá OK para volver.'; }
  const my = A.y + A.h - 46;
  if (m1) txt(m1, A.x + A.w / 2, my, { w: 700, f: 'Orbitron', tr: 0.2, s: 17, a: 'center', c: s.color, glow: 4 });
  if (m2) txt(m2, A.x + A.w / 2, dn ? A.y + A.h - 16 : my + 26, { w: 500, f: 'Rajdhani', s: 17, a: 'center', c: '#a9a4bb' });
}

// ===========================================================================
//  NIVEL FINAL: pelea contra el jefe (tipo Galaga, muy fácil).
//  La palanca ◄ ► mueve la nave y OK dispara. El jefe tiene 5 fases: cada vez que lo derrotás
//  se abre un pop-up (que baja desde arriba) con un párrafo de la REFLEXIÓN FINAL (▲ ▼ scrollean, OK continúa).
//  Si te tocan tres veces, las vidas se reponen y el jefe recupera la vida de esa fase (sin game over).
//  Con la reflexión completa: pestañas 01-05 con la palanca + OK, y recuadro con scroll (OK entra, OK sale).
// ===========================================================================
const FN_TITLE = 'REFLEXIÓN FINAL';
const FN_TEXTS = [
  { h: 'Nuevas posibilidades', p: 'A lo largo de la cursada aprendí que el diseño multimedia tiene muchas más posibilidades de las que pensaba. Antes lo relacionaba principalmente con los videojuegos, pero los trabajos me permitieron conocer otras formas de crear, como el videomapping, las instalaciones y las experiencias interactivas.' },
  { h: 'Arte y tecnología', p: 'Una de las cosas que más disfruté fue combinar el arte y la tecnología, y ver cómo las personas pueden formar parte de una experiencia y no ser solamente espectadores.' },
  { h: 'Las dificultades', p: 'También tuve algunas dificultades con las herramientas. Mientras desarrollaba el videojuego, por ejemplo, perdía bastante tiempo trabajando con la IA porque a veces cometía errores o no entendía lo que le pedía. Además, Claude se quedaba sin mensajes disponibles y tuve que pagar una suscripción para poder seguir trabajando. Esto me hizo darme cuenta de que, aunque la IA puede ayudar mucho, no siempre facilita el trabajo.' },
  { h: 'Lo que quiero explorar', p: 'Me gustaría seguir explorando las experiencias interactivas donde el cuerpo sea parte importante. Me interesa que las personas puedan jugar e interactuar con sus manos y movimientos, sin depender siempre del teclado y el mouse. Por ejemplo, con este trabajo final buscamos recuperar la experiencia de los arcades para que también puedan disfrutarla quienes nunca tuvieron la oportunidad de jugar en uno.' },
  { h: 'Conclusión', p: 'En conclusión, la materia me permitió descubrir nuevas formas de crear y entender el diseño multimedia desde otro lugar. Me llevo nuevos conocimientos y ganas de seguir experimentando con el arte y la tecnología.' }
];
const FN_BOSS_COL = ['#ffb52b', '#ff9d1a', '#ffd37a', '#ffe03a', '#e8860f'];     // el jefe cambia de tono en cada fase (siempre variantes del ámbar)
const FN_LIGHT = '#ffe9a8';                                                      // tono claro del ámbar: nave, tiros y destellos
const FN_CHARS = 56;                                                             // las columnas de texto se cortan en líneas de 50-60 caracteres
const FN_SPRITE = ['..X.......X..',
                   '...X.....X...',
                   '..XXXXXXXXX..',
                   '.XXEXXXXXEXX.',
                   'XXXXXXXXXXXXX',
                   'X.XXXXXXXXX.X',
                   'X.X.......X.X',
                   '...XX...XX...',
                   '..XX.....XX..'];
const FN_CELL = CUBE, FN_BW = 13 * FN_CELL, FN_BH = 9 * FN_CELL, FN_BY = 98, FN_SHIP_Y = ARENA.h - 52;
const FN_HP = 6, FN_LIVES = 3;
const FN = { go: false, init: false, phase: 0, state: 'play', unlocked: FN_TEXTS.map(() => false), view: 0, review: false, prev: 'play', popupAt: -9999,
             sy: 0, smax: 0, active: false,
             x: ARENA.w / 2, bx: ARENA.w / 2, bdir: 1, hp: FN_HP, lives: FN_LIVES, shots: [], bullets: [], parts: [],
             lastShot: -9999, nextFire: 0, invUntil: -9999, hitAt: -9999, hurtAt: -9999, deadAt: -1, retryAt: -9999 };
const inFn = () => mode === 'final' && detail < 0;
const fnScrollable = () => inFn() && (FN.state === 'popup' || FN.state === 'done');
const fnScrollActive = () => fnScrollable() && (FN.state === 'popup' || FN.active);

function fnStartPhase(n) {
  FN.phase = n; FN.state = 'play'; FN.hp = FN_HP; FN.lives = FN_LIVES; FN.deadAt = -1;
  FN.bx = ARENA.w / 2; FN.bdir = 1; FN.shots = []; FN.bullets = []; FN.invUntil = -9999;
  FN.nextFire = millis() + 1400;
}
function fnInit() { FN.go = false; FN.init = true; FN.x = ARENA.w / 2; FN.unlocked = FN_TEXTS.map(() => false); FN.view = 0; fnStartPhase(0); }
function fnBurst(x, y, col, n, sp0) {
  for (let k = 0; k < n; k++) {
    const a = Math.random() * Math.PI * 2, sp = (sp0 || 60) + Math.random() * (sp0 || 60) * 1.6;
    FN.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.4 + Math.random() * 0.5, col });
  }
}
function openFnPopup(i, review) {
  sfx('coin'); FN.prev = FN.state; FN.state = 'popup'; FN.view = i; FN.review = review; FN.popupAt = millis(); FN.sy = 0; FN.active = false; focus = 0;
  if (!review) FN.unlocked[i] = true;
}
function closeFnPopup() {
  FN.sy = 0; FN.active = false; focus = 0;
  if (FN.review) { FN.state = FN.prev; return; }
  if (FN.phase < FN_TEXTS.length - 1) { fnStartPhase(FN.phase + 1); sfx('clear'); }
  else { FN.state = 'done'; FN.view = 0; sfx('fanfare'); }
}
function fnView(i) {
  if (FN.state === 'done') { FN.view = i; FN.sy = 0; FN.active = false; return; }
  if (FN.unlocked[i] && FN.state !== 'popup') openFnPopup(i, true);
}
// OK: dispara (en juego) · continúa (pop-up)
function fnAction() {
  if (!FN.init) fnInit();
  if (FN.state === 'popup') { closeFnPopup(); return; }
  if (FN.state !== 'play' || FN.deadAt > 0) return;
  if (!FN.go) { FN.go = true; FN.nextFire = millis() + 1400; sfx('launch'); return; }          // el primer OK solo arranca el juego
  const t = millis();
  if (t - FN.lastShot < 190 || FN.shots.length >= 4) return;
  FN.lastShot = t; FN.shots.push({ x: FN.x, y: FN_SHIP_Y - 20 }); sfx('shoot');
}

function updateFn(dt, t) {
  if (!FN.init) fnInit();
  for (const q of FN.parts) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 140 * dt; q.life -= dt; }
  FN.parts = FN.parts.filter(q => q.life > 0);
  if (fnScrollActive()) FN.sy = constrain(FN.sy + scrollDir * 360 * dt, 0, FN.smax);
  if (FN.state !== 'play') return;
  const A = ARENA;
  let dir = keyDir;
  for (const src of ['mouse', 'left', 'right']) { const g = grabs[src]; if (g && g.kind === 'joy' && g.ax) { dir = g.ax; } }
  FN.x = constrain(FN.x + dir * 330 * dt, 28, A.w - 28);
  for (const s of FN.shots) { s.y -= 580 * dt; }
  FN.shots = FN.shots.filter(s => s.y > 56);
  if (!FN.go) { FN.nextFire = t + 1400; return; }                              // esperando el primer OK: el jefe no se mueve ni dispara
  // jefe derrotado: explota un momento y se abre el pop-up
  if (FN.deadAt > 0) { if (t - FN.deadAt > 950) openFnPopup(FN.phase, false); return; }
  // jefe: va y viene; más rápido y con más disparos en cada fase
  const ph = FN.phase;
  FN.bx += FN.bdir * (70 + 26 * ph) * dt;
  if (FN.bx > A.w - 90) { FN.bx = A.w - 90; FN.bdir = -1; } else if (FN.bx < 90) { FN.bx = 90; FN.bdir = 1; }
  if (t >= FN.nextFire) {
    sfx('bossShot');
    const offs = ph >= 3 ? [-42, 0, 42] : ph >= 1 ? [-26, 26] : [0];
    offs.forEach(o => FN.bullets.push({ x: FN.bx + o, y: FN_BY + FN_BH, vx: ph >= 3 ? o * 0.9 : 0, vy: 150 + 14 * ph }));
    FN.nextFire = t + (1700 - 170 * ph) * (0.85 + Math.random() * 0.3);
  }
  for (const b of FN.bullets) { b.x += b.vx * dt; b.y += b.vy * dt; }
  FN.bullets = FN.bullets.filter(b => b.y < A.h + 10 && b.x > 0 && b.x < A.w);
  // tiros de la nave contra el jefe
  for (const s of FN.shots) {
    if (s.dead) continue;
    if (s.x > FN.bx - FN_BW / 2 && s.x < FN.bx + FN_BW / 2 && s.y < FN_BY + FN_BH && s.y > FN_BY) {
      s.dead = true; FN.hp--; FN.hitAt = t; sfx('bossHit'); fnBurst(s.x, s.y, FN_BOSS_COL_OF(ph), 8, 60);
      if (FN.hp <= 0) { FN.deadAt = t; sfx('boom'); FN.bullets = []; fnBurst(FN.bx, FN_BY + FN_BH / 2, FN_BOSS_COL_OF(ph), 60, 90); fnBurst(FN.bx, FN_BY + FN_BH / 2, '#ffffff', 30, 120); break; }
    }
  }
  FN.shots = FN.shots.filter(s => !s.dead);
  // balas del jefe contra la nave
  if (t > FN.invUntil) {
    for (const b of FN.bullets) {
      if (Math.abs(b.x - FN.x) < 17 && b.y > FN_SHIP_Y - 16 && b.y < FN_SHIP_Y + 14) {
        FN.lives--; sfx('hurt'); FN.invUntil = t + 1600; FN.hurtAt = t; fnBurst(FN.x, FN_SHIP_Y, FN_LIGHT, 22, 80); FN.bullets = FN.bullets.filter(q => q !== b);
        if (FN.lives <= 0) { FN.lives = FN_LIVES; FN.hp = FN_HP; FN.bullets = []; FN.retryAt = t; FN.nextFire = t + 1500; }   // sin game over: se reponen las vidas
        break;
      }
    }
  }
}
function FN_BOSS_COL_OF(ph) { return FN_BOSS_COL[ph % FN_BOSS_COL.length]; }

function fnInfoRect() { const A = ARENA, pw = Math.min(700, A.w - 80); return { x: A.x + A.w / 2 - pw / 2, y: A.y + 98, w: pw, h: A.h - 72 - 98 }; }
function fnPopupGeom() { return refPopupGeom(); }

function drawFnTabs(ctx, s) {
  FN_TEXTS.forEach((_, i) => {
    const r = tabRect(i), un = FN.unlocked[i], cur = (FN.state === 'popup' || FN.state === 'done') && i === FN.view, hov = un && hoverIs('ftab', i);
    ctx.save();
    rr(ctx, r.x, r.y, r.w, r.h, 4);
    ctx.fillStyle = cur ? rgba(s.color, 0.22) : hov ? rgba(s.color, 0.12) : 'rgba(0,0,0,0.3)'; ctx.fill();
    ctx.strokeStyle = rgba(s.color, cur ? 0.95 : un ? 0.6 : 0.2); ctx.lineWidth = 1;
    rr(ctx, r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, 4); ctx.stroke();
    if (!un) {
      ctx.strokeStyle = rgba(s.color, 0.45); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(r.x + 17, r.y + 12, 4, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = rgba(s.color, 0.45); ctx.fillRect(r.x + 12, r.y + 12, 10, 8);
    }
    ctx.restore();
    tabRing(ctx, s, r, isFocus('ftab', i));
    txt(String(i + 1).padStart(2, '0'), un ? r.x + r.w / 2 : r.x + 40, r.y + r.h / 2 + 1, { w: 700, f: 'Orbitron', s: 13, tr: 0.1, a: 'center', c: s.color, alpha: un || cur ? 1 : 0.4 });
  });
}

// párrafo de la reflexión con scroll: líneas de entre 50 y 60 caracteres (cortadas entre palabras), mismo tamaño y tipografía que REFERENTES
function drawFnContent(ctx, s, i, x, y, w, h, center) {
  const lines = wrapChars(FN_TEXTS[i].p, FN_CHARS), total = 14 + lines.length * 26 + 14;
  FN.smax = Math.max(0, total - h); FN.sy = constrain(FN.sy, 0, FN.smax);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x, y - FN.sy);
  lines.forEach((ln, k) => txt(ln, center ? w / 2 : 0, 24 + k * 26, { w: 500, f: 'Rajdhani', s: 21, a: center ? 'center' : 'left', c: '#e2deec' }));
  ctx.restore();
  if (FN.smax > 0) {
    const bx = x + w + 12, th = Math.max(30, h * h / total), ty = y + (h - th) * (FN.sy / FN.smax);
    ctx.save(); rr(ctx, bx, y, 4, h, 2); ctx.fillStyle = rgba(s.color, 0.2); ctx.fill();
    ctx.shadowColor = s.color; ctx.shadowBlur = gb(6); rr(ctx, bx, ty, 4, th, 2); ctx.fillStyle = rgba(s.color, 0.9); ctx.fill(); ctx.restore();
  }
}
function fnInfoUI(ctx, s, R, lx, ly) {
  const foc = isFocus('finfo'), act = fnScrollActive();
  if (foc || act) {
    ctx.save(); ctx.shadowColor = s.color; ctx.shadowBlur = gb(act ? 16 : 10); ctx.strokeStyle = rgba(s.color, 1); ctx.lineWidth = act ? 2 : 1.5;
    rr(ctx, R.x - 8, R.y - 4, R.w + 16, R.h + 8, 4); ctx.stroke(); ctx.restore();
  }
  const lab = act ? 'OK PARA SALIR  ·  ▲ ▼ SCROLL' : foc ? 'OK PARA ENTRAR' : (FN.smax > 0 ? '▼ + OK PARA SCROLLEAR' : null);
  if (lab) txt(lab, lx, ly, { w: 600, f: 'Orbitron', tr: 0.15, s: 11, a: 'right', c: s.color, alpha: 0.75 });
}

function drawFnBoss(ctx, t) {
  const ph = FN.phase, col = FN_BOSS_COL_OF(ph), dying = FN.deadAt > 0, flash = t - FN.hitAt < 90;
  if (dying && Math.floor(t / 60) % 2) return;                                 // parpadea mientras explota
  const x0 = FN.bx - FN_BW / 2, bob = Math.sin(t / 300) * 3;
  ctx.save(); ctx.translate(0, bob);
  cubeSprite(ctx, FN_SPRITE, x0, FN_BY, col, { flash, eye: '#fff6d6' });
  ctx.restore();
}
function drawFnShip(ctx, t) {
  const inv = t < FN.invUntil;
  if (inv && Math.floor(t / 90) % 2) return;
  ctx.save(); ctx.translate(FN.x, FN_SHIP_Y);
  ctx.shadowColor = FN_LIGHT; ctx.shadowBlur = gb(10);
  ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(16, 12); ctx.lineTo(7, 7); ctx.lineTo(0, 14); ctx.lineTo(-7, 7); ctx.lineTo(-16, 12); ctx.closePath();
  ctx.fillStyle = '#0d0a18'; ctx.fill(); ctx.fillStyle = rgba(FN_LIGHT, 0.3); ctx.fill(); ctx.strokeStyle = FN_LIGHT; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}

function drawFinal(ctx, s, t) {
  if (!FN.init) fnInit();
  const x0 = SX + 40, A = ARENA, foc = isFocus('game'), two = n => String(n).padStart(2, '0');
  txt(s.tag, x0, SY + 108, { w: 500, f: 'Orbitron', tr: 0.4, fit: s.tagW, c: s.color, alpha: 0.6 });
  drawBackButton(ctx, s, 'MENU', 55);
  txt(s.name, x0, SY + 165, { w: 900, f: 'Orbitron', c: s.color, glow: 6, fit: s.titleW });
  txt('REFLEXIÓN ' + FN.unlocked.filter(Boolean).length + '/' + FN_TEXTS.length, x0 + A.w, SY + 168, { w: 600, f: 'Orbitron', tr: 0.2, s: 15, a: 'right', c: s.color, alpha: 0.75 });

  ctx.save();
  rr(ctx, A.x, A.y, A.w, A.h, 6); ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.fill();
  if (foc) { ctx.shadowColor = s.color; ctx.shadowBlur = gb(10); }
  ctx.strokeStyle = rgba(s.color, foc ? 0.85 : 0.4); ctx.lineWidth = foc ? 1.5 : 1;
  rr(ctx, A.x + 0.5, A.y + 0.5, A.w - 1, A.h - 1, 6); ctx.stroke();
  ctx.restore();

  ctx.save();
  rr(ctx, A.x + 1, A.y + 1, A.w - 2, A.h - 2, 6); ctx.clip();
  if (FN.state === 'done') {
    const cx = A.x + A.w / 2;
    txt(two(FN.view + 1) + '  ·  ' + FN_TEXTS[FN.view].h, cx, A.y + 80, { w: 600, f: 'Rajdhani', s: 23, a: 'center', c: '#f3ecf8' });
    const IR = fnInfoRect();
    drawFnContent(ctx, s, FN.view, IR.x, IR.y, IR.w, IR.h, true);
    fnInfoUI(ctx, s, IR, A.x + A.w - 20, A.y + 27);
    txt('GAME COMPLETE', cx, A.y + A.h - 60, { w: 700, f: 'Orbitron', tr: 0.2, s: 18, a: 'center', c: s.color, glow: 4 });
    txt('Elegí un párrafo con la palanca ◄ ► y apretá OK.', cx, A.y + A.h - 32, { w: 500, f: 'Rajdhani', s: 18, a: 'center', c: '#a9a4bb' });
  } else {
    ctx.save(); ctx.translate(A.x, A.y);
    // estrellas que bajan despacio
    for (let k = 0; k < 46; k++) {
      const sx = (k * 97.3) % A.w, sp = 14 + (k % 5) * 9, sy = 56 + ((k * 61.7 + t / 1000 * sp) % (A.h - 56));
      ctx.fillStyle = rgba('#ffffff', 0.12 + (k % 4) * 0.06); ctx.fillRect(sx, sy, 2, 2);
    }
    drawFnBoss(ctx, t);
    // barra de vida del jefe + vidas
    const bw = 300, bx = 30, by = 66, col = FN_BOSS_COL_OF(FN.phase);
    txt('JEFE · NIVEL ' + two(FN.phase + 1), bx, by - 2, { w: 600, f: 'Orbitron', tr: 0.2, s: 11, c: col, alpha: 0.9 });
    ctx.save(); rr(ctx, bx, by + 8, bw, 10, 5); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fill();
    const fw = bw * Math.max(0, FN.hp) / FN_HP;
    if (fw > 0) { ctx.shadowColor = col; ctx.shadowBlur = gb(8); rr(ctx, bx, by + 8, fw, 10, 5); ctx.fillStyle = col; ctx.fill(); }
    ctx.restore();
    if (FN.state === 'play') {
      for (let k = 0; k < FN_LIVES; k++) {
        ctx.save(); ctx.fillStyle = k < FN.lives ? C.fg : rgba(C.fg, 0.15);
        if (k < FN.lives) { ctx.shadowColor = s.color; ctx.shadowBlur = gb(8); }
        ctx.beginPath(); ctx.arc(A.w - 26 - k * 20, 26, 6, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
    }
    // tiros y balas
    ctx.save(); ctx.shadowColor = FN_LIGHT; ctx.shadowBlur = gb(8); ctx.fillStyle = FN_LIGHT;
    for (const sh of FN.shots) { ctx.fillRect(sh.x - 2, sh.y - 8, 4, 16); }
    ctx.restore();
    ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = gb(8); ctx.fillStyle = '#ffffff';
    for (const b of FN.bullets) { rr(ctx, b.x - 4, b.y - 8, 8, 16, 3); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.restore();
    drawFnShip(ctx, t);
    for (const q of FN.parts) { ctx.globalAlpha = constrain(q.life * 2.5, 0, 1); ctx.fillStyle = q.col; ctx.fillRect(q.x - 2, q.y - 2, 4, 4); }
    ctx.globalAlpha = 1;
    ctx.restore();
    if (!FN.go && FN.state === 'play' && (t % 1000) < 650) txt('APRETÁ OK PARA EMPEZAR', A.x + A.w / 2, A.y + 300, { w: 700, f: 'Orbitron', tr: 0.2, s: 20, a: 'center', c: s.color, glow: 5 });
    const retry = t - FN.retryAt < 1800;
    if (FN.state === 'play') txt(retry ? '¡REINTENTÁ! SE REPUSIERON TUS VIDAS' : 'PALANCA ◄ ► MUEVE LA NAVE  ·  OK DISPARA  ·  VENCÉ AL JEFE PARA DESBLOQUEAR LA REFLEXIÓN', A.x + A.w / 2, A.y + A.h - 14,
        { w: 600, f: 'Rajdhani', s: 17, maxW: A.w - 30, a: 'center', c: retry ? '#ff8aa0' : '#cfc9de', alpha: 0.9 });
    txt('NIVEL ' + two(FN.phase + 1) + '   VIDAS', A.x + A.w - 92, A.y + 27, { w: 600, f: 'Orbitron', tr: 0.2, s: 13, a: 'right', c: s.color, alpha: 0.75 });
  }
  ctx.fillStyle = rgba(s.color, 0.25); ctx.fillRect(A.x + 14, A.y + 50, A.w - 28, 1);
  drawFnTabs(ctx, s);
  if (FN.state === 'popup') drawFnPopup(ctx, s, t);
  ctx.restore();
}

function drawFnPopup(ctx, s, t) {
  const A = ARENA, r = FN_TEXTS[FN.view], two = n => String(n).padStart(2, '0');
  const p = constrain((t - FN.popupAt) / 520, 0, 1), c1 = 1.70158, c3 = c1 + 1, e = 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
  const G = fnPopupGeom(), pw = G.pw, ph = G.ph, px = G.px, py = G.py - (1 - e) * (ph + 40), tx = G.tx, tw = G.tw;
  ctx.fillStyle = 'rgba(0,0,0,' + (0.6 * Math.min(1, p * 2)) + ')'; ctx.fillRect(A.x, A.y, A.w, A.h);
  ctx.save();
  rr(ctx, px, py, pw, ph, 8); ctx.fillStyle = '#080614'; ctx.fill();
  ctx.shadowColor = s.color; ctx.shadowBlur = gb(18); ctx.strokeStyle = rgba(s.color, 0.95); ctx.lineWidth = 2; rr(ctx, px + 1, py + 1, pw - 2, ph - 2, 8); ctx.stroke();
  ctx.restore();
  txt(r.h.toUpperCase(), tx, py + 40, { w: 800, f: 'Orbitron', s: 34, maxW: tw - 110, c: s.color, glow: 6 });
  txt(two(FN.view + 1) + ' / ' + two(FN_TEXTS.length), px + pw - 34, py + 40, { w: 600, f: 'Orbitron', tr: 0.15, s: 14, a: 'right', c: s.color, alpha: 0.8 });
  const R = { x: tx, y: py + 66, w: tw - 16, h: ph - 66 - 44 };
  drawFnContent(ctx, s, FN.view, R.x, R.y, R.w, R.h, false);
  if (FN.smax > 0) txt('SCROLL ▲ ▼', R.x + R.w, R.y - 10, { w: 600, f: 'Orbitron', tr: 0.15, s: 11, a: 'right', c: s.color, alpha: 0.75 });
  if ((t % 1000) < 650) txt(FN.review ? 'OK PARA CERRAR' : FN.phase < FN_TEXTS.length - 1 ? 'OK PARA CONTINUAR A LA SIGUIENTE NIVEL' : 'OK PARA TERMINAR', px + pw / 2, py + ph - 24, { w: 700, f: 'Orbitron', tr: 0.2, s: 14, a: 'center', c: s.color, glow: 3 });
}