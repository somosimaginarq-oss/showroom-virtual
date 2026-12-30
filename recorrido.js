{
const $ = id => document.getElementById(id);
const todos = s => document.querySelectorAll(s);
const NS = 'http://www.w3.org/2000/svg';
const v1 = $('v1'), v2 = $('v2'), mapa = $('mapa'), svg = mapa.querySelector('svg'), cuerpo = document.body;
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const [P0, P1] = PROYECTO.pisos;
const CENTRO = [998, 570], ANCHO = 1150, ALTO = 890;   // edificio dentro de la planta
let vista = 'intro', piso = Math.round((P0 + P1) / 2), tip = null, sel = null, foto = 0, reloj = 0;
const pila = [];   // pantallas anteriores, para el botón Atrás

const [N1, ...N2] = PROYECTO.nombre.split(' ');
todos('.logo').forEach(e => { e.children[0].textContent = N1; e.children[1].textContent = N2.join(' '); });
const suena = SONIDO.suena;
todos('.aviso').forEach(e => e.textContent = PROYECTO.aviso + (DISPONIBILIDAD.ejemplo ? ' La disponibilidad es un ejemplo.' : ''));
$('frase1').textContent = PROYECTO.bienvenida;
$('frase2').textContent = PROYECTO.descripcion;
$('rango').textContent = `${PROYECTO.precios}.`;

const despues = (ms, f) => { clearTimeout(reloj); reloj = setTimeout(f, quieto ? 0 : ms); };
const estado = (p, t) => { const c = p + t.letra; return DISPONIBILIDAD.vendidos.includes(c) ? 'vendido' : DISPONIBILIDAD.reservados.includes(c) ? 'reservado' : 'disponible'; };
const NOMBRE = { disponible: 'Disponible', reservado: 'Reservado', vendido: 'Vendido' };
const libresEn = p => TIPOLOGIAS.filter(t => estado(p, t) === 'disponible').length;
const pisosLibres = t => { let n = 0; for (let p = P0; p <= P1; p++) n += estado(p, t) === 'disponible'; return n; };

function mostrar(v) {
  vista = v;
  cuerpo.dataset.v = v;
  for (const id of ['intro', 'planta', 'interior', 'niveles']) {
    $(id).classList.toggle('on', id === v);
    $(id).inert = id !== v;
  }
}
const recordar = () => pila.push({ v: vista, piso });

/* ---------- Encuadre ----------
   Cada imagen tiene una zona que siempre debe verse completa: [izquierda, arriba, derecha, abajo], de 0 a 1.
   La imagen llena la pantalla mientras esa zona entre entera. Si no entra, se reduce lo justo y el espacio
   que sobra se completa con la propia imagen reflejada y desenfocada. Nunca se deforma. */
const TV = /SMART-?TV|SmartTV|Tizen|Web0S|webOS|BRAVIA|AFT[A-Z]|CrKey|GoogleTV|Android TV|HbbTV|NetCast/i.test(navigator.userAgent) || /[?&]tv\b/.test(location.search);
let Z = 1;
function medir() {                   // en monitores grandes y televisores, textos y botones crecen con la pantalla
  const W = innerWidth, H = innerHeight;
  Z = Math.min(3, Math.max(1, Math.min(W / 1920, H / 1000), TV ? Math.min(W / 1370, H / 740) : 1));
  document.documentElement.style.setProperty('--z', Z.toFixed(3));
}
const FOTO_ANCHO = 1920, FOTO_ALTO = 1080, TODO = [0, 0, 1, 1];
function encajar(zona, libre = innerHeight) {
  const W = innerWidth, H = innerHeight, [x0, y0, x1, y1] = zona || TODO;
  const cubre = Math.max(W / FOTO_ANCHO, H / FOTO_ALTO), s = Math.min(cubre, W / ((x1 - x0) * FOTO_ANCHO), libre / ((y1 - y0) * FOTO_ALTO));
  return s > cubre * .975 ? cubre : s;
}
const colocar = (largo, pantalla, desde, hasta, reparto = .5) => largo <= pantalla ? (pantalla - largo) * reparto : Math.min(0, Math.max(pantalla - largo, pantalla / 2 - largo * (desde + hasta) / 2));
function poner(e, m) {
  Object.assign(e.style, { left: `${m.x}px`, top: `${m.y}px`, width: `${m.w}px`, height: `${m.h}px` });
  e.classList.toggle('borde-x', m.w < innerWidth - 1);
  e.classList.toggle('borde-y', m.h < innerHeight - 1);
}
const sobra = m => m.w < innerWidth - 1 || m.h < innerHeight - 1;
function reflejar(lienzo, img, m) {  // pinta la imagen en su sitio y su reflejo alrededor; el desenfoque lo da el CSS
  const k = 1 / 12, W = Math.ceil(innerWidth * k), H = Math.ceil(innerHeight * k), g = lienzo.getContext('2d');
  if (lienzo.width !== W || lienzo.height !== H) { lienzo.width = W; lienzo.height = H; }
  const x = m.x * k, y = m.y * k, w = m.w * k, h = m.h * k;
  for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) {
    g.setTransform(i ? -1 : 1, 0, 0, j ? -1 : 1, i ? 2 * x + (i > 0 ? 2 * w : 0) : 0, j ? 2 * y + (j > 0 ? 2 * h : 0) : 0);
    g.drawImage(img, x, y, w + .6, h + .6);
  }
}

// Edificio: la torre entera, de la corona al ingreso. x de 690 a 1200 e y de 30 a 1000 en la imagen de 1920 x 1080.
const ZONA_TORRE = [.36, .028, .625, .925];
const CENTRO_TORRE = { frontal: .491, izquierda: .516, derecha: .506 };   // centro de la torre en cada vista
let lado = 'frontal', hacia = 'frontal', girando = null;
const escenario = $('escenario'), ambiente = $('ambiente'), portada = new Image();
portada.src = 'media/portada.jpg';
let marcoTorre = null;
function encuadrarEdificio() {
  const W = innerWidth, H = innerHeight, panel = $('panelPiso'), alto = W / H < .85;
  const centro = CENTRO_TORRE[hacia], pie = panel.offsetHeight * Z, borde = Math.min(40, Math.max(16, W * .026)) * Z;
  const s = alto ? Math.min(H / FOTO_ALTO, (H - pie - borde) / 985) : encajar(ZONA_TORRE);
  const w = s * FOTO_ANCHO, h = s * FOTO_ALTO;
  let x = colocar(w, W, 0, 1);
  if (!alto && w > W) x = Math.min(0, Math.max(W - w, Math.min(W / 2, (W + ($('aIzq').offsetWidth - panel.offsetWidth) * Z) / 2) - w * centro));   // la torre queda centrada entre los iconos y el panel
  if (alto) x = Math.min(0, Math.max(W - w, W / 2 - w * centro));
  marcoTorre = { x, y: alto ? 0 : colocar(h, H, ZONA_TORRE[1], ZONA_TORRE[3]), w, h, s };
  poner(escenario, marcoTorre);
  // los iconos de giro van a media distancia entre el borde y la torre, y en altura siempre entre la barra y el panel
  $('intro').style.setProperty('--giro-x', `${Math.max(0, (x + w * (centro - .18)) / 2 - $('aIzq').offsetWidth * Z / 2)}px`);
  $('intro').style.setProperty('--giro-y', `${Math.min(H * .47, ($('barra').getBoundingClientRect().bottom + H - pie - parseFloat(getComputedStyle(panel).bottom) * Z) / 2)}px`);
  ubicarMarca();
  ambiente.hidden = !sobra(marcoTorre);
  pintarAmbiente(true);
}
let ultimo = 0;
function pintarAmbiente(ya) {
  if (ambiente.hidden || vista !== 'intro') return;
  const t = performance.now(), elige = cuerpo.classList.contains('elige');
  if (ya !== true && (t - ultimo < 90 || elige && !girando)) return;
  ultimo = t;
  const v = v2.classList.contains('on') ? v2 : v1, o = girando ? girando : elige ? (LADOS[lado].foto || $('noche')) : v.readyState > 1 ? v : portada;
  if (o.tagName === 'IMG' ? !o.naturalWidth : o.readyState < 2) return;
  reflejar(ambiente, o, marcoTorre);
}
(function vivo() { if (!v1.paused || !v2.paused || girando) pintarAmbiente(); requestAnimationFrame(vivo); })();
$('noche').onload = portada.onload = () => pintarAmbiente(true);

/* ---------- Videos ---------- */
function reproducir(v) {
  v.playbackRate = v.defaultPlaybackRate = PROYECTO.velocidadVideos || 1;
  return v.play().catch(e => { if (e.name !== 'AbortError' && vista === 'intro' && !cuerpo.classList.contains('elige')) cuerpo.classList.add('puerta'); });
}
// El video 1 termina y espera un clic para pasar al video 2.
function pausa() {
  if (vista !== 'intro' || cuerpo.classList.contains('dos') || cuerpo.classList.contains('elige')) return;
  cuerpo.classList.add('pausa');
  suena('abre');
}
$('intro').addEventListener('click', e => { if (cuerpo.classList.contains('pausa') && !e.target.closest('#saltar')) { suena('clic'); segundo(); } });
function segundo() {
  cuerpo.classList.remove('pausa');
  if (vista !== 'intro' || cuerpo.classList.contains('dos') || cuerpo.classList.contains('elige')) return;
  v2.currentTime = 0;
  cuerpo.classList.add('dos');
  v2.classList.add('on');            // el último cuadro del video 1 es el primero del video 2
  reproducir(v2);
}
function iniciar() {
  pila.length = 0;
  alFrente();
  cuerpo.classList.remove('dos', 'elige', 'puerta', 'pausa');
  v2.classList.remove('on'); v2.pause(); v2.currentTime = 0;
  v1.currentTime = 0;
  mostrar('intro');
  encuadrarEdificio();
  reproducir(v1);
}
function elegir() {                  // edificio completo, listo para elegir piso
  cuerpo.classList.remove('dos', 'puerta', 'pausa');
  alFrente();
  prepararVuelo();
  prepararGiros();
  cuerpo.classList.add('elige');
  mostrar('intro');
  ponerPiso(piso);
  encuadrarEdificio();
  despues(500, () => { v1.pause(); v2.pause(); });
}
v1.onended = pausa;
v1.onerror = segundo;
v2.onended = v2.onerror = () => { if (vista === 'intro' && cuerpo.classList.contains('dos')) elegir(); };
v1.onplaying = v2.onplaying = () => cuerpo.classList.remove('puerta');
$('empezar').onclick = () => { cuerpo.classList.remove('puerta'); SONIDO.abrir(); setTimeout(() => suena('entra'), 60); reproducir(v2.classList.contains('on') ? v2 : v1); };
$('saltar').onclick = elegir;

/* ---------- Música ---------- */
const audio = $('pista-audio');
audio.volume = .5;
const rotular = (id, si, t) => { const b = $(id); b.setAttribute('aria-pressed', si); b.setAttribute('aria-label', t); b.title = t; };
function musica(si) {
  rotular('musica', si, si ? 'Quitar música' : 'Activar música');
  if (si) audio.play().catch(() => musica(false)); else audio.pause();
}
musica(false);
$('musica').onclick = () => musica(audio.paused);
const sonidos = si => { SONIDO.poner(si); rotular('sonidos', si, si ? 'Silenciar sonidos' : 'Activar sonidos'); };
sonidos(SONIDO.activo);
$('sonidos').onclick = () => { sonidos(!SONIDO.activo); suena('clic'); };
addEventListener('pointerdown', SONIDO.abrir, true);
addEventListener('keydown', SONIDO.abrir, true);
// Sonido general de botones. Los que tienen uno propio lo indican en PROPIO.
const PROPIO = '.girar,[data-paso],#empezar,#continuar,#hora,#irPlanta,#atras,#aPlano,#cerrarFicha,.et,#interiores,#sonidos,.agenda,.cerrar,#saltarVuelo,.u';
document.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse') return;
  const b = e.target.closest('button,select,.btn');
  if (vista !== 'intro' && b && !b.disabled && !b.contains(e.relatedTarget)) suena('roce');
});
document.addEventListener('click', e => { const b = e.target.closest('button,a.btn,#solo input'); if (b && !b.matches(PROPIO)) suena('clic'); });

/* ---------- Edificio: sombreado y pisos ---------- */
// Medidas sobre el cuadro del video (1920 x 1080). El video está ampliado 2.2 % por la estabilización.
$('escena').setAttribute('transform', 'translate(-21.12 -11.88) scale(1.022)');
const TORRE = '735,790 735,500 738,400 742,340 750,295 765,255 785,215 800,195 825,165 850,140 880,118 900,103 950,83 1000,70 1050,69 1100,78 1117,84 1118,175 1142,152 1146,300 1148,400 1152,640 1153,765 1130,830 1098,872 1062,906 832,912 806,855 780,808';
// Curva de las losas: cuánto baja cada línea respecto de su punto más alto.
const CX = [733, 740, 750, 800, 850, 900, 950, 1000, 1050, 1100, 1125, 1153];
const CURVAS = [
  [127, [220, 195, 175, 85, 51, 26, 9, 0, 2, 18, 30, 42]], [212, [185, 155, 128, 75, 45, 24, 9, 0, 2, 17, 27, 37]],
  [345, [145, 125, 107, 62, 38, 18, 4, 0, 3, 15, 20, 27]], [454, [125, 110, 86, 49, 30, 14, 4, 0, 2, 12, 16, 21]],
  [568, [95, 80, 64, 36, 22, 12, 4, 0, 1, 6, 11, 15]], [684, [73, 62, 51, 28, 16, 9, 3, 0, 0, 3, 7, 10]],
  [804, [48, 45, 34, 24, 15, 8, 3, 0, 0, 1, 2, 3]], [900, [22, 22, 18, 13, 10, 7, 3, 0, 0, 0, 0, 0]]
];
const TECHO = 127, BASE = 898;
function sag(y, k) {
  let i = 0; while (i < CURVAS.length - 2 && y > CURVAS[i + 1][0]) i++;
  const [a, A] = CURVAS[i], [b, B] = CURVAS[i + 1], t = (y - a) / (b - a);
  return A[k] + (B[k] - A[k]) * t;
}
function curvaEn(x, y) {
  let k = 0; while (k < CX.length - 2 && x > CX[k + 1]) k++;
  const t = Math.min(1, Math.max(0, (x - CX[k]) / (CX[k + 1] - CX[k])));
  return y + sag(y, k) + (sag(y, k + 1) - sag(y, k)) * t;
}
const alto = (BASE - TECHO) / (P1 - P0 + 1);
const linea = y => { const p = []; for (let x = CX[0]; x <= 1153; x += 14) p.push([x, curvaEn(x, y)]); return p; };
// Vistas laterales. Cada una guarda la curva de una losa (x,y) y el borde de los árboles;
// las demás losas salen por perspectiva: todas convergen en la línea del horizonte.
const HORIZONTE = 965, LOSA = .845, PISO_BAJO = .094, PISO_ALTO = .937;
const pares = t => t.split(' ').map(p => p.split(',').map(Number));
const LADOS = {
  frontal: { torre: TORRE, izq: 733, der: 1153, losa: n => linea(BASE - n * alto), en: (x, n) => curvaEn(x, BASE - n * alto) },
  izquierda: {
    curva: '673,564 693,532 712,503 731,471 750,440 770,406 789,377 808,352 827,331 847,311 866,297 885,284 904,273 923,259 943,247 962,240 981,235 1000,230 1020,225 1039,222 1058,218 1077,215 1097,213 1116,213 1135,213 1154,213 1174,215 1193,218 1212,223 1231,230 1251,239 1270,250 1289,263 1308,280',
    pie: '1308,776 1265,763 1223,757 1165,763 1132,801 1111,838 1073,880 1032,888 973,859 950,822 900,805 800,805 752,803 707,838 671,863'
  },
  derecha: {
    curva: '698,360 714,315 731,290 748,272 764,259 781,249 798,239 815,232 831,226 848,220 865,216 882,213 886,213 888,226 898,226 915,226 932,226 934,226 936,223 949,225 965,233 967,233 982,239 999,246 1000,246 1016,255 1032,264 1049,275 1066,287 1083,300 1099,312 1116,326 1133,339 1150,355 1166,371 1183,390 1200,409 1217,435 1233,466 1250,526',
    pie: '1250,901 1161,918 986,907 969,863 932,847 873,851 840,822 800,797 736,797 696,822'
  },
};
for (const l of Object.values(LADOS)) if (l.curva) {
  const c = pares(l.curva), y = (v, a) => HORIZONTE - (HORIZONTE - v) * a / LOSA, a = n => PISO_BAJO + (PISO_ALTO - PISO_BAJO) * n / (P1 - P0 + 1);
  l.torre = c.map(p => `${p[0]},${y(p[1], 1).toFixed(0)}`).join(' ') + ' ' + l.pie;
  l.izq = c[0][0]; l.der = c[c.length - 1][0];
  l.losa = n => c.map(p => [p[0], y(p[1], a(n))]);
  l.en = (x, n) => { let k = 0; while (k < c.length - 2 && x > c[k + 1][0]) k++; const t = Math.min(1, Math.max(0, (x - c[k][0]) / (c[k + 1][0] - c[k][0]))); return y(c[k][1] + (c[k + 1][1] - c[k][1]) * t, a(n)); };
}
function trazarTorre() { for (const id of ['corteP', 'torre']) $(id).setAttribute('points', LADOS[lado].torre); }
trazarTorre();

// El rótulo del piso va a la derecha de la torre; si ahí lo taparía el panel, pasa a la izquierda, y si tampoco cabe se oculta.
let ladoMarca = 'der';
function ubicarMarca() {
  const L = LADOS[hacia], s = marcoTorre.s * 1.022, X = x => marcoTorre.x + marcoTorre.w / 2 + (x - 960.2) * s, largo = 200;
  const p = $('panelPiso').getBoundingClientRect(), v = $('aIzq').getBoundingClientRect();
  const nuevo = X(L.der + largo) < p.left ? 'der' : X(L.izq - largo) > v.right ? 'izq' : 'no';
  $('marca').style.display = nuevo === 'no' ? 'none' : '';
  if (nuevo !== ladoMarca) { ladoMarca = nuevo; ponerPiso(piso); }
}
function pisoEn(e) {
  const m = $('escena').getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
  let mejor = P0;
  for (let n = P0; n <= P1; n++) if (p.y <= LADOS[lado].en(p.x, n - P0)) mejor = n;
  return mejor;
}
function ponerPiso(n) {
  piso = Math.min(P1, Math.max(P0, n));
  todos('.nPiso').forEach(e => e.textContent = piso);
  todos('[data-paso]').forEach(b => b.disabled = b.dataset.paso < 0 ? piso === P0 : piso === P1);
  const L = LADOS[lado], k = piso - P0, d = a => a.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');
  $('franja').setAttribute('d', `M${d(L.losa(k))}L${d(L.losa(k + 1).reverse())}Z`);
  const der = ladoMarca !== 'izq', bx = der ? L.der : L.izq, my = L.en(bx, k + .5);
  $('marca').firstElementChild.setAttribute('d', `M${bx + (der ? 7 : -7)} ${my}h${der ? 52 : -52}`);
  const [t, t2] = $('marca').querySelectorAll('text'), l = libresEn(piso);
  t.textContent = `Piso ${piso}`; t2.textContent = l ? `${l} disponible${l > 1 ? 's' : ''}` : 'Sin disponibles';
  for (const x of [t, t2]) { x.setAttribute('x', bx + (der ? 71 : -71)); x.setAttribute('text-anchor', der ? 'start' : 'end'); };
  t.setAttribute('y', my + 9); t2.setAttribute('y', my + 36);
  $('deslizar').value = piso;
  [...$('marcas').children].forEach((m, i) => m.classList.toggle('on', i + P0 === piso));
  $('libres').textContent = l ? `${l} de ${TIPOLOGIAS.length} departamentos disponibles` : 'Sin departamentos disponibles';
  $('irPlanta').textContent = `Ver el piso ${piso}`;
  pintarPlanta();
}
// En el edificio solo suena el clic; pasar el cursor por los pisos es silencioso.
const tic = () => vista === 'intro' ? suena('clic') : suena('piso', (piso - P0) / (P1 - P0));
$('deslizar').min = P0; $('deslizar').max = P1;
for (let p = P0; p <= P1; p++) { const m = document.createElement('i'); m.style.setProperty('--l', libresEn(p) / TIPOLOGIAS.length); $('marcas').append(m); }
$('deslizar').oninput = e => ponerPiso(+e.target.value);
$('deslizar').onchange = tic;
$('torre').onpointermove = e => { if (e.pointerType === 'mouse') { $('torres').classList.add('encima'); const n = pisoEn(e); if (n !== piso) ponerPiso(n); } };
$('torre').onpointerleave = () => $('torres').classList.remove('encima');
$('torre').onclick = e => {
  ponerPiso(pisoEn(e)); tic();
  if (e.pointerType === 'touch') { if (!cuerpo.classList.contains('elige')) elegir(); return; }   // con el dedo: primero marca, luego botón
  aPlanta();
};
todos('[data-paso]').forEach(b => b.onclick = () => { ponerPiso(piso + +b.dataset.paso); tic(); if (vista === 'planta' && sel !== null) llenarFicha(); });
$('irPlanta').onclick = () => { tic(); aPlanta(); };

/* ---------- Edificio: vista frontal y laterales ----------
   Cada giro es un solo video: va del frente a la vista, se detiene un instante y vuelve al frente.
   Por eso ir y volver nunca corta la imagen. El orden es izquierda, frente, derecha: cada icono avanza un paso hacia su lado. */
const LLEGADA = 2.4, SALIDA = 2.7;    // segundos: la toma está quieta entre uno y otro
for (const v of ['izquierda', 'derecha']) {
  const g = document.createElement('video'), f = new Image();
  g.muted = true; g.playsInline = true; g.preload = 'none'; g.setAttribute('muted', ''); g.setAttribute('playsinline', '');
  f.className = 'lado'; f.alt = `ALTÉRIA RESIDENCES, vista lateral ${v}`;
  $('torres').before(g, f);
  Object.assign(LADOS[v], { giro: g, foto: f });
}
const ORDEN = ['izquierda', 'frontal', 'derecha'], aIzq = $('aIzq'), aDer = $('aDer');
let boton = aDer;                     // el icono que muestra el avance del giro
function prepararGiro(v) {
  const l = LADOS[v];
  if (!l.foto || l.foto.src) return;
  l.foto.src = `media/vista-${v}.jpg`;
  if (!quieto) { l.giro.src = `media/giro-${v}.mp4`; l.giro.preload = 'auto'; l.giro.load(); }
}
const prepararGiros = () => setTimeout(() => Object.keys(LADOS).forEach(prepararGiro), 1200);   // primero carga el vuelo a la planta
let turno = 0, luego = null;
const avance = x => boton.style.setProperty('--av', x);
function marcarLado(v) {              // en cada extremo queda solo el icono para regresar
  for (const [b, otro, d, t] of [[aIzq, aDer, -1, 'izquierdo'], [aDer, aIzq, 1, 'derecho']]) {
    const sig = ORDEN[ORDEN.indexOf(v) + d], foco = document.activeElement === b;
    b.setAttribute('aria-label', sig === 'frontal' ? 'Volver a la vista frontal' : `Ver el lado ${t}`);
    b.classList.remove('espera');
    if (!cuerpo.classList.contains('gira')) { b.disabled = !sig; b.classList.remove('anda'); b.style.removeProperty('--av'); if (foco && !sig) otro.focus({ preventScroll: true }); }
  }
}
marcarLado('frontal');
function llegar(v) {                  // la vista quedó quieta: vuelve el sombreado de pisos
  lado = hacia = v; girando = null;
  for (const [k, l] of Object.entries(LADOS)) if (l.foto) {
    l.foto.classList.toggle('on', k === v);
    l.giro.pause();
    if (k !== v) { l.giro.classList.remove('on'); if (l.giro.currentTime) l.giro.currentTime = 0; }
  }
  cuerpo.classList.remove('gira');
  marcarLado(v);
  trazarTorre(); ponerPiso(piso);
}
function alFrente() { turno++; luego = null; if (lado !== 'frontal' || cuerpo.classList.contains('gira')) llegar('frontal'); }
// Reproduce un tramo y avisa al terminar: true si se vio, false si el video no pudo cargar.
function tramo(v, ida, ritmo, yo) {
  return new Promise(fin => {
    const l = LADOS[v], g = l.giro, inicio = performance.now();
    let listo = false, movio = inicio, previo = -1;
    const cerrar = ok => { boton.classList.remove('espera'); fin(ok); };
    if (quieto || g.error) return cerrar(false);
    if (ida ? g.currentTime > .05 : g.currentTime < LLEGADA) g.currentTime = ida ? 0 : LLEGADA + .05;
    g.playbackRate = g.defaultPlaybackRate = ritmo;
    let fallo = false;
    g.play().catch(() => fallo = true);
    (function mira() {
      if (yo !== turno) return;
      const t = g.currentTime, ya = performance.now();
      if (t !== previo) { previo = t; movio = ya; }
      if (!listo && g.readyState > 1 && !g.seeking && (ida ? t > 0 && t < LLEGADA : t >= LLEGADA)) {
        listo = true; girando = g;
        boton.classList.remove('espera');
        g.classList.add('on');
        for (const o of Object.values(LADOS)) if (o.foto) { o.foto.classList.remove('on'); if (o !== l) o.giro.classList.remove('on'); }
      }
      if (!listo && ya - inicio > 250) boton.classList.add('espera');
      if (listo) avance(Math.min(1, ida ? t / LLEGADA : Math.max(0, (t - SALIDA) / (g.duration - SALIDA))).toFixed(3));
      if (fallo || g.error || ya - movio > (listo ? 2500 : 6000)) return cerrar(false);   // conexión lenta: cambia con un fundido
      if (ida ? t >= LLEGADA + .03 : g.ended || t >= g.duration - .04) { g.pause(); return cerrar(true); }
      requestAnimationFrame(mira);
    })();
  });
}
async function girar(v, alLlegar = null) {
  luego = alLlegar;
  escenario.classList.remove('asoma-izq', 'asoma-der');
  if (v !== hacia) {
    boton.classList.remove('anda', 'espera'); boton.style.removeProperty('--av');
    boton = ORDEN.indexOf(v) < ORDEN.indexOf(hacia) ? aIzq : aDer;
    boton.classList.add('anda'); avance(0);
  }
  if (cuerpo.classList.contains('gira')) { hacia = v; marcarLado(v); encuadrarEdificio(); return; }   // termina el tramo y sigue al nuevo destino
  if (v !== lado) {
    const yo = ++turno;
    hacia = v;
    prepararGiro(v);
    cuerpo.classList.add('gira');
    marcarLado(v);
    encuadrarEdificio();
    let en = lado;
    while (en !== hacia) {
      const vuelve = en !== 'frontal', meta = vuelve ? 'frontal' : hacia, directo = !vuelve || hacia === 'frontal' && !luego;
      const ok = await tramo(vuelve ? en : meta, !vuelve, (PROYECTO.velocidadGiros || 1) * (directo && en === lado ? 1 : 1.35), yo);
      if (yo !== turno) return;
      en = ok ? meta : hacia;
    }
    llegar(en);
    encuadrarEdificio();
  }
  const f = luego; luego = null;
  if (f) f();
}
function paso(d) {                    // -1 hacia la izquierda, 1 hacia la derecha
  const v = ORDEN[ORDEN.indexOf(hacia) + d];
  if (!v) return;
  suena('clic'); girar(v);
}
for (const [b, d, c] of [[aIzq, -1, 'asoma-izq'], [aDer, 1, 'asoma-der']]) {
  b.onclick = () => paso(d);
  // al acercar el mouse, el edificio se asoma hacia ese lado
  b.onpointerenter = e => { const v = ORDEN[ORDEN.indexOf(hacia) + d]; if (v) prepararGiro(v); if (e.pointerType === 'mouse' && !cuerpo.classList.contains('gira')) escenario.classList.add(c); };
  b.onpointerleave = () => escenario.classList.remove(c);
}
// Con el dedo, arrastrar el edificio también lo gira.
let dedo = null;
escenario.addEventListener('pointerdown', e => { dedo = e.pointerType !== 'mouse' && cuerpo.classList.contains('elige') ? [e.clientX, e.clientY] : null; });
addEventListener('pointerup', e => {
  if (!dedo) return;
  const x = e.clientX - dedo[0], y = e.clientY - dedo[1];
  dedo = null;
  if (vista === 'intro' && !enVuelo && Math.abs(x) > 48 && Math.abs(x) > 1.5 * Math.abs(y)) paso(x > 0 ? -1 : 1);
});

/* ---------- Planta ---------- */
function aPlanta(i = null, guardar = true) {
  if (guardar) { if (vista === 'intro') { if (hacia !== 'frontal' || cuerpo.classList.contains('gira')) return girar('frontal', aPlanta); elegir(); recordar(); return volar(); } recordar(); }
  $('planta').classList.remove('entra');
  cerrarEnPlanta();
  pintarPlanta();
  ubicar(null, false, 1.16);
  mapa.offsetWidth;
  mostrar('planta');
  ubicar(null, true);
  if (i !== null) seleccionar(i);
}
// Video 3: vuelo del edificio a la planta. Empieza en la imagen del edificio y termina en la de la planta;
// encuadrar() los hace coincidir en cualquier pantalla y, en vertical, gira la toma hasta la posición de la planta.
const caja = $('vuelo'), vv = caja.querySelector('video');
let enVuelo = false, plazo = 0;
function prepararVuelo() {
  if (quieto || vv.getAttribute('src')) return;
  vv.src = 'media/vuelo.mp4'; vv.preload = 'auto'; vv.load();
}
function encuadrar() {
  const W = innerWidth, H = innerHeight, d = vv.duration || 3.6, t = vv.currentTime, r = (a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * x * (x * (6 * x - 15) + 10); };
  const u = r(d * .3, d * .95), q = r(0, d * .45), a = W / H < .85 ? r(d * .42, d * .97) * Math.PI / 2 : 0, c = Math.cos(a), n = Math.sin(a), m = marcoTorre;
  const cubre = Math.max((W * c + H * n) / 1920, (W * n + H * c) / 1080) * (1.022 - .002 * u), s = m.s * 1.022 + (cubre - m.s * 1.022) * q, x = 960.2 - 2.1 * u, y = 540.4 + 6.8 * u;
  const X = m.x + m.w / 2 + (W / 2 - m.x - m.w / 2) * q, Y = m.y + m.h / 2 + (H / 2 - m.y - m.h / 2) * q;
  vv.style.transform = `matrix(${s * c},${s * n},${-s * n},${s * c},${X - s * (c * x - n * y)},${Y - s * (n * x + c * y)})`;
  vv.classList.toggle('borde-x', q < .97 && m.w < W - 1); vv.classList.toggle('borde-y', q < .97 && m.h < H - 1);
  if (!caja.hidden) requestAnimationFrame(encuadrar);
}
function volar() {
  if (enVuelo) return;
  if (quieto || vv.error) { suena('tipologia'); return aPlanta(null, false); }
  prepararVuelo();
  enVuelo = true;
  cuerpo.classList.add('vuela');
  caja.hidden = false; caja.classList.remove('fuera');
  vv.currentTime = 0;
  encuadrar();
  let empezo = false;
  vv.onplaying = () => { if (empezo) return; empezo = true; suena('vuelo'); clearTimeout(plazo); plazo = setTimeout(aterrizar, 6000); caja.classList.add('ve'); };
  vv.onended = aterrizar;
  vv.onerror = aterrizar;
  plazo = setTimeout(aterrizar, 3000);       // si la conexión no alcanza, pasa directo a la planta
  vv.playbackRate = vv.defaultPlaybackRate = PROYECTO.velocidadVuelo || 1;
  vv.play().catch(e => { if (e.name !== 'AbortError') aterrizar(); });
}
function aterrizar() {
  if (!enVuelo) return;
  enVuelo = false;
  clearTimeout(plazo);
  $('planta').classList.remove('entra');
  $('planta').classList.add('llega');
  cerrarEnPlanta(); pintarPlanta();
  const W = innerWidth, H = innerHeight, g = W / H < .85, cubre = Math.max(W / (g ? 1125 : 2000), H / (g ? 2000 : 1125)) * 1.02;
  ubicar(null, false);
  ubicar(null, false, cubre / escala);
  mostrar('planta');
  mapa.offsetWidth;
  caja.classList.add('fuera');
  cuerpo.classList.remove('vuela');
  setTimeout(() => { ubicar(null, true); $('planta').classList.remove('llega'); }, 120);
  setTimeout(() => { if (!enVuelo) { caja.hidden = true; caja.classList.remove('ve', 'fuera'); vv.pause(); } }, 500);
}
caja.onclick = () => { SONIDO.calla(); suena('clic'); aterrizar(); };

// En pantallas verticales la planta gira 90 grados para verse grande.
let escala = 1;
const plano = mapa.querySelector('img');
plano.onload = () => ubicar(null, false);
function ubicar(zoomEn, anim, extra = 1) {
  const W = innerWidth, H = innerHeight, gira = W / H < .85;
  const w = gira ? ALTO : ANCHO, h = gira ? ANCHO : ALTO, iw = gira ? 1125 : 2000, ih = gira ? 2000 : 1125;
  const cubre = Math.max(W / iw, H / ih), cabe = Math.min((W - 12) / w, (H - 12) / h);
  const s = Math.min(cubre * 1.02, cabe) * extra * (zoomEn ? 2.6 : 1);
  escala = s;
  const [px, py] = zoomEn || CENTRO, a = gira ? Math.PI / 2 : 0, c = Math.cos(a), n = Math.sin(a);
  const X = (x, y) => s * (c * x - n * y), Y = (x, y) => s * (n * x + c * y);
  const tx = W / 2 - X(px, py), ty = H / 2 - Y(px, py);
  mapa.classList.toggle('anim', anim);
  if (!zoomEn && extra === 1) {      // si la planta no llena la pantalla, su entorno sigue reflejado a los lados
    const m = { x: tx, y: ty, w: s * iw, h: s * ih }, hueco = !gira && sobra(m);
    mapa.classList.toggle('borde-x', hueco && m.w < W - 1); mapa.classList.toggle('borde-y', hueco && m.h < H - 1);
    $('fondo').hidden = !hueco;
    if (hueco && plano.naturalWidth) reflejar($('fondo'), plano, m);
  }
  mapa.style.transform = `matrix(${s * c},${s * n},${-s * n},${s * c},${tx},${ty})`;
  if (!zoomEn && extra === 1) TIPOLOGIAS.forEach((t, i) => {
    const [x, y] = t.centro;
    etiquetas[i].style.transform = `translate(${(tx + X(x, y)) / Z}px,${(ty + Y(x, y)) / Z}px) translate(-50%,-50%)`;
  });
}
function marcar(i) {
  svg.classList.toggle('hay', i !== null);
  zonas.forEach((z, j) => { z.classList.toggle('on', j === i); etiquetas[j].classList.toggle('on', j === i); });
}
function pintarPlanta() {
  TIPOLOGIAS.forEach((t, i) => {
    const e = estado(piso, t), em = etiquetas[i].lastChild;
    zonas[i].classList.toggle('vendido', e === 'vendido');
    em.dataset.e = e; em.textContent = NOMBRE[e];
  });
}
const entrando = () => $('planta').classList.contains('entra');
const zonas = [], etiquetas = [];
TIPOLOGIAS.forEach((t, i) => {
  const z = document.createElementNS(NS, 'polygon'), e = document.createElement('button');
  z.setAttribute('points', t.zona);
  e.className = 'et';
  e.innerHTML = '<b></b><span></span><em></em>';
  e.children[0].textContent = t.corto;
  e.children[1].textContent = `${t.dormitorios} dormitorios`;
  if (t.fotos.length) { const n = document.createElement("u"); n.textContent = "Ver interiores"; e.children[1].after(n); }
  for (const el of [z, e]) {
    el.style.setProperty('--c', t.color);
    el.onclick = () => { if (vista === 'planta' && !entrando()) { suena('tipologia'); t.fotos.length ? entrar(i) : seleccionar(i); } };
    el.onpointerenter = p => p.pointerType === 'mouse' && vista === 'planta' && !entrando() && (marcar(i), el === z && suena('piso', .25 + i * .2));
    el.onpointerleave = p => p.pointerType === 'mouse' && !entrando() && marcar(sel);
  }
  e.onfocus = () => e.matches(':focus-visible') && marcar(i);
  e.onblur = () => !entrando() && marcar(sel);
  svg.append(z); $('etiquetas').append(e);
  zonas.push(z); etiquetas.push(e);
});
function seleccionar(i) { sel = i; tip = TIPOLOGIAS[i]; marcar(i); llenarFicha(); ficha(true); }
function cerrarEnPlanta() { sel = null; marcar(null); ficha(false); }
svg.onclick = e => { if (e.target === svg && vista === 'planta' && !entrando()) cerrarEnPlanta(); };

/* ---------- Interiores ---------- */
const cache = {};
function lamina(src) {
  if (cache[src]) return cache[src];
  const d = document.createElement('div'), marco = document.createElement('div');
  d.className = 'foto'; marco.className = 'marco';
  d._f = TIPOLOGIAS.flatMap(t => t.fotos).find(f => f.src === src);
  d._marco = marco;
  d.append(marco);
  $('fotos').append(d);
  cache[src] = d;
  capa(d, src, '');
  return d;
}
function capa(d, src, clase) {       // una capa de noche y otra de día, cada una con su reflejo
  const im = new Image(), l = document.createElement('canvas');
  im.className = clase; l.className = `reflejo ${clase}`; im.alt = ''; im.draggable = false;
  im.onload = () => encuadrarFoto(d);
  im.src = src;
  d.insertBefore(l, d._marco); d._marco.append(im);
}
function encuadrarFoto(d) {
  const W = innerWidth, H = innerHeight, f = d._f, movil = W < 600 && W / H < .85;
  d.classList.toggle('movil', movil);
  if (movil) {                       // en el celular la foto llena el alto y se recorre con el dedo
    const w = Math.max(W, H * FOTO_ANCHO / FOTO_ALTO);
    d._marco.className = 'marco';
    Object.assign(d._marco.style, { left: 0, top: 0, width: `${w}px`, height: '100%' });
    d.scrollLeft = Math.round(w * (f.foco || .5) - W / 2);
    return;
  }
  d.scrollLeft = 0;
  const s = encajar(f.encuadre), [x0, y0, x1, y1] = f.encuadre || TODO, w = s * FOTO_ANCHO, h = s * FOTO_ALTO;
  const m = { x: colocar(w, W, x0, x1), y: colocar(h, H, y0, y1, .42), w, h };
  poner(d._marco, m);
  [...d._marco.children].forEach((im, i) => { const l = d.children[i]; l.hidden = !sobra(m); if (!l.hidden && im.naturalWidth) reflejar(l, im, m); });
}

function entrar(i) {
  recordar();
  cerrarEnPlanta();
  tip = TIPOLOGIAS[i];
  marcar(i);
  $('planta').classList.add('entra');
  ubicar(tip.centro, true);
  $('interior').style.setProperty('--c', tip.color);
  $('tipo').textContent = `${tip.nombre} ${piso}${tip.letra}`;
  llenarFicha();
  $('tabs').replaceChildren(...tip.fotos.map((f, j) => {
    const b = document.createElement('button');
    b.textContent = `${j + 1}. ${f.nombre}`;
    b.onclick = () => ver(j);
    return b;
  }));
  ver(0);
  hora(esDia);
  despues(260, () => {
    mostrar('interior');
    ficha(innerWidth >= 1280 * Z && innerHeight >= 700 * Z);
    $('sig').focus({ preventScroll: true });
  });
}
// Día y noche: la foto de día se superpone a la de noche con el mismo encuadre.
let esDia = false;
function cargarDia() {
  for (const d of Object.values(cache)) if (d._f.dia && d._marco.children.length < 2) capa(d, d._f.dia, 'dia');
}
function hora(si) {
  esDia = si;
  cargarDia();
  $('interior').classList.toggle('de-dia', si);
  $('hora').querySelector('i').textContent = si ? 'Ver de noche' : 'Ver de día';
  $('hora').setAttribute('aria-label', si ? 'Ver de noche' : 'Ver de día');
}
$('hora').onclick = () => { suena(esDia ? 'cierra' : 'abre'); hora(!esDia); };
function ver(j) {
  foto = j;
  const f = tip.fotos[j], d = lamina(f.src), sig = tip.fotos[j + 1];
  encuadrarFoto(d);
  for (const o of Object.values(cache)) o.classList.toggle('on', o === d);
  d._marco.firstChild.alt = `${f.nombre}, ${tip.nombre}`;
  $('cuarto').textContent = f.nombre;
  $('hora').hidden = !f.dia;
  [...$('tabs').children].forEach((b, k) => b.setAttribute('aria-current', k === j));
  $('sig').textContent = sig ? `Siguiente: ${sig.nombre}` : 'Ver otra tipología';
}
function volver() {
  const i = TIPOLOGIAS.indexOf(tip);
  if (pila.length && pila[pila.length - 1].v === 'planta') pila.pop();
  aPlanta(null, false);
  etiquetas[i].focus({ preventScroll: true });
}
$('aPlano').onclick = () => { suena('atras'); volver(); };
$('sig').onclick = () => foto < tip.fotos.length - 1 ? ver(foto + 1) : volver();

/* ---------- Atrás ---------- */
function atras() {
  suena('atras');
  if ($('ficha').classList.contains('planta') && !$('ficha').hidden && vista === 'planta') return cerrarEnPlanta();
  if (vista === 'interior') return foto > 0 ? ver(foto - 1) : volver();
  if (entrando()) return;
  if (vista === 'intro' && hacia !== 'frontal') return void girar('frontal');
  if (vista === 'intro') return iniciar();
  const a = pila.pop();
  ficha(false);
  if (!a || a.v === 'intro') return elegir();
  ponerPiso(a.piso);
  if (a.v === 'planta') aPlanta(null, false); else mostrar(a.v);
}
$('atras').onclick = atras;

/* ---------- Todos los niveles ---------- */
function niveles(solo = false) {
  if (vista !== 'niveles') recordar();
  ficha(false);
  $('soloLibres').checked = solo;
  $('grilla').classList.toggle('libres', solo);
  mostrar('niveles');
  $('niveles').scrollTop = 0;
}
$('verNiveles').onclick = () => niveles();
$('soloLibres').onchange = e => $('grilla').classList.toggle('libres', e.target.checked);
{
  const fila = (t, cs, th) => { const r = document.createElement('tr'); [t, ...cs].forEach((c, i) => { const d = document.createElement(th || !i ? 'th' : 'td'); d.append(c); r.append(d); }); return r; };
  const cab = t => { const h = document.createElement('thead'); h.append(fila(t, TIPOLOGIAS.map(x => x.corto), true)); return h; };
  const g = document.createElement('tbody'), cuenta = { disponible: 0, reservado: 0, vendido: 0 };
  for (let p = P1; p >= P0; p--) g.append(fila(p, TIPOLOGIAS.map((t, i) => {
    const e = estado(p, t), b = document.createElement('button');
    cuenta[e]++;
    b.className = `u ${e}`; b.textContent = p + t.letra;
    b.setAttribute('aria-label', `${p}${t.letra}, ${t.corto}, ${NOMBRE[e]}`); b.title = `${t.nombre}, ${NOMBRE[e].toLowerCase()}`;
    b.onclick = () => { suena('tipologia'); recordar(); ponerPiso(p); aPlanta(i, false); };
    return b;
  })));
  $('grilla').append(cab('Piso'), g);
  $('resumen').textContent = `${cuenta.disponible} disponibles, ${cuenta.reservado} reservados y ${cuenta.vendido} vendidos, de ${(P1 - P0 + 1) * TIPOLOGIAS.length} departamentos.`;
  const c = document.createElement('tbody');
  c.append(...[
    ['Techado', t => `${t.techado} m²`], ['Terraza', t => `${t.terraza} m²`], ['Total', t => `${t.techado + t.terraza} m²`],
    ['Dormitorios', t => t.dormitorios], ['Baños', t => t.banos], ['Estacionam.', t => t.estacionamientos], ['Disponibles', pisosLibres],
    ...(TIPOLOGIAS.some(t => t.precio) ? [['Precio', t => t.precio || 'Consultar']] : [])
  ].map(([n, f]) => fila(n, TIPOLOGIAS.map(t => String(f(t))))));
  $('compara').append(cab(''), c);
  const n = document.createElement('p'); n.textContent = `${PROYECTO.precios}.`; n.style.marginTop = '12px';
  $('compara').parentNode.after(n);
}

/* ---------- Ficha ---------- */
function llenarFicha() {
  const f = $('ficha'), e = estado(piso, tip);
  f.style.setProperty('--c', tip.color);
  $('depto').textContent = `Departamento ${piso}${tip.letra}`;
  f.querySelector('h3').textContent = tip.nombre;
  $('estado').dataset.e = e; $('estado').textContent = NOMBRE[e];
  $('area').children[0].textContent = `${tip.techado + tip.terraza} m²`;
  $('area').children[1].textContent = `${tip.techado} m² techados y ${tip.terraza} m² de terraza`;
  f.querySelector('dl').replaceChildren(...[
    ['Dormitorios', tip.dormitorios], ['Baños', tip.banos],
    ['Estacionamientos', tip.estacionamientos], ['Precio', tip.precio || 'Consultar']
  ].map(([a, b]) => {
    const d = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd');
    t.textContent = a; v.textContent = b; d.append(t, v); return d;
  }));
  f.querySelector('.nota').textContent = `${tip.precio ? '' : PROYECTO.precios + '. '}${PROYECTO.aviso}${DISPONIBILIDAD.ejemplo ? ' La disponibilidad es un ejemplo.' : ''}`;
  $('interiores').hidden = !tip.fotos.length || vista !== 'planta' || entrando();
  $('otros').hidden = e === 'disponible';
}
function ficha(si) {
  $('ficha').hidden = !si;
  $('ficha').classList.toggle('planta', vista === 'planta');
  $('verFicha').textContent = si ? 'Cerrar ficha' : 'Ver ficha';
  $('verFicha').setAttribute('aria-expanded', si);
}
$('verFicha').onclick = () => ficha($('ficha').hidden);
$('cerrarFicha').onclick = () => { suena('cierra'); const i = sel; cerrarEnPlanta(); if (i !== null) etiquetas[i].focus({ preventScroll: true }); };
$('interiores').onclick = () => { suena('tipologia'); entrar(sel); };
$('otros').onclick = () => niveles(true);

/* ---------- Solicitud de visita ---------- */
function visita() {
  const s = $('fDepto'), actual = !$('ficha').hidden || vista === 'interior' ? tip : null, op = [];
  const poner = (v, t) => { const o = document.createElement('option'); o.value = v; o.textContent = t; op.push(o); };
  if (actual) poner(`departamento ${piso}${actual.letra} (${actual.nombre})`, `${piso}${actual.letra}, ${actual.nombre}, ${NOMBRE[estado(piso, actual)].toLowerCase()}`);
  poner('', 'Quiero conocer todas las opciones');
  TIPOLOGIAS.forEach(t => poner(`tipología ${t.nombre}`, `${t.nombre}, ${t.dormitorios} dormitorios`));
  s.replaceChildren(...op);
  const h = new Date(); $('fFecha').min = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`;
  $('pedido').hidden = false; $('listo').hidden = true;
  suena('abre');
  $('visita').showModal();
}
$('pedido').onsubmit = e => {
  e.preventDefault();
  const f = $('fFecha').value.split('-').reverse().join('/'), d = $('fDepto').value;
  const msg = `Hola, quiero agendar una visita a ${PROYECTO.nombre}.\n${d ? `Me interesa: ${d}.\n` : ''}Nombre: ${$('fNombre').value.trim()}\nTeléfono: ${$('fTel').value.trim()}${f ? `\nFecha preferida: ${f}` : ''}`;
  $('mensaje').textContent = msg;
  const b = [], enlace = (t, h) => { const a = document.createElement('a'); a.className = 'btn oscuro'; a.textContent = t; a.href = h; a.target = '_blank'; a.rel = 'noopener'; b.push(a); };
  if (CONTACTO.whatsapp) enlace('Enviar por WhatsApp', `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(msg)}`);
  if (CONTACTO.correo) enlace('Enviar por correo', `mailto:${CONTACTO.correo}?subject=${encodeURIComponent('Agendar visita')}&body=${encodeURIComponent(msg)}`);
  const hay = b.length;
  $('listoTxt').textContent = hay ? 'Tu solicitud está lista. Envíala con el botón.' : 'Esta solicitud aún no se envía: falta definir el contacto de ventas.';
  const c = document.createElement('button'); c.className = 'btn borde'; c.textContent = 'Copiar texto';
  c.onclick = () => navigator.clipboard.writeText(msg).then(() => c.textContent = 'Copiado', () => c.textContent = 'No se pudo copiar');
  const x = document.createElement('button'); x.className = 'btn borde'; x.textContent = 'Cerrar'; x.onclick = () => $('visita').close();
  b.push(c, x);
  $('envios').replaceChildren(...b);
  $('pedido').hidden = true; $('listo').hidden = false;
};
todos('.cerrar').forEach(b => b.onclick = () => { suena('cierra'); $('visita').close(); });
todos('.agenda').forEach(b => b.onclick = visita);

/* ---------- Teclado y tamaño ---------- */
addEventListener('keydown', e => {
  if ($('visita').open || /INPUT|SELECT/.test(e.target.tagName)) return;
  if (cuerpo.classList.contains('puerta')) return;
  if (vista === 'interior') {
    if (e.key === 'ArrowRight' && foto < tip.fotos.length - 1) { e.preventDefault(); ver(foto + 1); }
    if (e.key === 'ArrowLeft' && foto > 0) { e.preventDefault(); ver(foto - 1); }
  } else if (vista === 'planta' || cuerpo.classList.contains('elige') && vista === 'intro') {
    const d = { ArrowUp: 1, ArrowDown: -1 }[e.key];
    const g = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (g && !enVuelo && vista === 'intro') { e.preventDefault(); paso(g); }
    if (d && !enVuelo) { e.preventDefault(); ponerPiso(piso + d); tic(); if (sel !== null) llenarFicha(); }
  }
  if (enVuelo) { if (e.key === 'Escape') caja.onclick(); return; }
  if (e.key === 'Escape') vista === 'intro' ? (cuerpo.classList.contains('elige') ? hacia !== 'frontal' && atras() : elegir()) : atras();
});
addEventListener('resize', () => {
  medir();
  if (enVuelo) aterrizar();
  encuadrarEdificio();
  ubicar(null, false);
  if (entrando()) ubicar(tip.centro, false);
  Object.values(cache).forEach(encuadrarFoto);
});

medir();
ubicar(null, false);
ponerPiso(piso);
encuadrarEdificio();
if (document.fonts) document.fonts.ready.then(() => { if (!enVuelo && vista === 'intro') encuadrarEdificio(); });
TIPOLOGIAS.forEach(t => t.fotos.forEach(f => lamina(f.src)));
cuerpo.classList.add('puerta');      // espera el clic de Entrar, que también habilita el sonido
}
