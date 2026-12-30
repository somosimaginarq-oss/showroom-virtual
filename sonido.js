// Sonidos de interfaz, creados en el momento por el navegador. No usa archivos.
const SONIDO = (() => {
  let c, sal, eco, si = true, ult = 0;
  try { si = localStorage.getItem('sonidos') !== 'no'; } catch (e) {}
  function abrir() {                       // el navegador solo permite sonido después del primer clic
    if (!c) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return false;
      c = new A();
      const lim = c.createDynamicsCompressor(); lim.connect(c.destination);
      sal = c.createGain(); sal.gain.value = .55; sal.connect(lim);
      const n = c.sampleRate * 1.1, b = c.createBuffer(2, n, c.sampleRate);
      for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4); }
      eco = c.createConvolver(); eco.buffer = b;
      const g = c.createGain(); g.gain.value = .22; eco.connect(g); g.connect(sal);
    }
    if (c.state === 'suspended') c.resume();
    return true;
  }
  const listo = () => si && c && c.state === 'running';
  // tono con un modulador: da el timbre digital
  function tono(f, t, dur, vol, o = {}) {
    const t0 = c.currentTime + t, a = c.createOscillator(), m = c.createOscillator(), mg = c.createGain(), g = c.createGain();
    a.type = o.tipo || 'sine'; a.frequency.setValueAtTime(f, t0);
    if (o.hasta) a.frequency.exponentialRampToValueAtTime(o.hasta, t0 + dur);
    m.frequency.value = f * (o.razon || 3.01); mg.gain.setValueAtTime(f * (o.brillo ?? .5), t0); mg.gain.exponentialRampToValueAtTime(1, t0 + dur * .6);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + (o.sube || .003)); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    m.connect(mg); mg.connect(a.frequency); a.connect(g); g.connect(sal); if (o.eco !== 0) g.connect(eco);
    a.start(t0); m.start(t0); a.stop(t0 + dur + .02); m.stop(t0 + dur + .02);
  }
  let ruidoB;
  function ruido(t, dur, vol, f, q, hasta) {
    if (!ruidoB) { ruidoB = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = ruidoB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t0 = c.currentTime + t, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain();
    s.buffer = ruidoB; s.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t0);
    if (hasta) for (const [d, v] of hasta) b.frequency.exponentialRampToValueAtTime(v, t0 + d);
    if (Array.isArray(vol)) { g.gain.setValueAtTime(.0001, t0); for (const [d, v] of vol) g.gain.exponentialRampToValueAtTime(v, t0 + d); }
    else { g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); }
    s.connect(b); b.connect(g); g.connect(sal); g.connect(eco); s.start(t0, Math.random()); s.stop(t0 + dur + .05);
    return g;
  }
  // Lenguaje sonoro: superficies de vidrio y respuesta táctil, sin melodía.
  // Todo sale de tres piezas: toque (clic seco y golpe grave), aire (ruido filtrado muy suave) y halo (tono grave y difuso).
  function pasa(t, dur, vol, tipo, f, q = .7) {       // ruido muy corto con filtro fijo
    if (!ruidoB) { ruidoB = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = ruidoB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t0 = c.currentTime + t, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain();
    s.buffer = ruidoB; b.type = tipo; b.frequency.value = f; b.Q.value = q;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    s.connect(b); b.connect(g); g.connect(sal); s.start(t0, Math.random() * 1.5); s.stop(t0 + dur + .02);
  }
  function toque(t, fuerza, brillo = .5) {
    pasa(t, .005, .5 * fuerza, 'highpass', 5200 + 2600 * brillo);                       // contacto
    pasa(t + .001, .016, .32 * fuerza, 'bandpass', 1700 + 500 * brillo, 1.1);           // cuerpo
    const t0 = c.currentTime + t, o = c.createOscillator(), g = c.createGain();         // respuesta táctil
    o.frequency.setValueAtTime(165, t0); o.frequency.exponentialRampToValueAtTime(62, t0 + .028);
    g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(.5 * fuerza, t0 + .002); g.gain.exponentialRampToValueAtTime(.0001, t0 + .034);
    o.connect(g); g.connect(sal); o.start(t0); o.stop(t0 + .05);
  }
  function halo(t, dur, vol, corte = 700) {           // acorde grave, filtrado y sin ataque: se siente más que se oye
    const t0 = c.currentTime + t, f = c.createBiquadFilter(), g = c.createGain();
    f.type = 'lowpass'; f.frequency.setValueAtTime(180, t0); f.frequency.linearRampToValueAtTime(corte, t0 + dur * .35); f.frequency.linearRampToValueAtTime(160, t0 + dur);
    g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + dur * .3); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    for (const h of [110, 110.7, 164.6]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = h; o.connect(f); o.start(t0); o.stop(t0 + dur + .02); }
    f.connect(g); g.connect(sal); g.connect(eco);
  }
  const aire = (t, dur, vol, de, a) => ruido(t, dur, [[dur * .4, vol], [dur, .0001]], de, .6, [[dur, a]]);
  const S = {
    piso(k) { toque(0, .5, k); },                     // siempre el mismo toque; apenas más claro en los pisos altos
    roce() { toque(0, .2, .3); },
    clic() { toque(0, 1); toque(.052, .4, .9); },
    abre() { toque(0, .9); aire(.01, .26, .07, 700, 3800); halo(.01, .5, .09); },
    cierra() { toque(0, .8); aire(.01, .22, .06, 3400, 600); },
    atras() { toque(0, .9, .2); aire(.01, .2, .055, 2600, 500); },
    tipologia() { toque(0, 1); aire(.01, .34, .09, 500, 4200); halo(.01, .8, .13, 900); toque(.2, .35, .9); },
    entra() { toque(0, 1); aire(.02, .9, .09, 300, 3200); halo(.02, 1.7, .16, 1000); },
    vuelo() {
      const v = PROYECTO.velocidadVuelo || 1, e = a => a.map(([d, x]) => [d / v, x]);   // dura lo mismo que el video
      const g = ruido(0, 2.2 / v, e([[.45, .06], [1.25, .3], [1.75, .14], [2.15, .0001]]), 220, .7, e([[1.25, 1300], [2.1, 260]]));
      halo(.1, 2.1 / v, .17, 900); toque(2 / v, .7, .7);
      return g;
    }
  };
  // Edificio e interiores (sala, kitchenette y dormitorio): golpe de tecla con una nota.
  const ESCALA = [587.33, 659.25, 739.99, 880, 987.77, 1174.66, 1318.51, 1479.98, 1760, 1975.53];
  function tecla(t, fuerza) { ruido(t, .018, .42 * fuerza, 3100, 1.2); tono(150, t, .06, .34 * fuerza, { hasta: 72, brillo: 0, eco: 0 }); }
  function nota(i, t, vol, dur = .16) { tono(ESCALA[i], t, dur, vol, { razon: 2, brillo: .55 }); }
  const CALIDO = {
    roce() { tecla(0, .16); nota(5, .006, .035, .09); },
    clic() { tecla(0, 1); nota(5, .03, .11, .1); nota(8, .08, .1, .2); },
    abre() { tecla(0, .7); [3, 5, 8].forEach((n, i) => nota(n, .02 + i * .05, .09, .22)); },
    cierra() { tecla(0, .7); [8, 5, 3].forEach((n, i) => nota(n, .02 + i * .05, .08, .18)); },
    atras() { tecla(0, .9); nota(5, .02, .11, .12); nota(3, .08, .1, .2); }
  };
  let enVuelo = null;
  return {
    abrir,
    suena(n, k) {
      if (!listo()) return;
      const t = performance.now(), corto = n === 'piso' || n === 'roce';
      const v = document.body.dataset.v, calido = v === 'intro' || v === 'interior';
      if (corto && t - ult < 38) return;   // al mover rápido no se amontonan
      ult = t;
      const r = (calido && CALIDO[n] || S[n])(k); if (n === 'vuelo') enVuelo = r;
    },
    calla() { if (enVuelo) { enVuelo.disconnect(); enVuelo = null; } },
    get activo() { return si; },
    poner(v) { si = v; try { localStorage.setItem('sonidos', v ? 'si' : 'no'); } catch (e) {} if (c) sal.gain.setTargetAtTime(v ? .55 : 0, c.currentTime, .02); if (v) abrir(); },
    get contexto() { return c; }, get salida() { return sal; }
  };
})();
