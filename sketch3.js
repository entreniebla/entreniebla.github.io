// sketch3.js, tormenta y río
// entreniebla, 2026

function sketchTormenta(p) {

  const tintas = [
    ['#ffffff', '#FFBC00', '#000000'], // la original
    ['#ede0d4', '#D88200', '#000000'], // el hueso
    ['#000000', '#FFBC00', '#ede0d4'], // el abismo
    ['#D88200', '#ede0d4', '#000000'], // el dorado
    ['#9a031e', '#FFBC00', '#000000'], // la urgencia
    ['#000000', '#D88200', '#9a031e']  // la noche
  ];
  // [fondo, niebla, yecto]

  const yect     = 0.00011;
  const silencio = 0.0003111;
  const nube     = 0.0009;
  const entrante = 0.00022222;
  const calma    = 0.4; // velocidad de yecto (1 = original)

  const duracion = 72000; // ms que dura cada tormenta

  let tinta, indiceTinta;
  let historial = [];
  let inicio = 0;

  function millisTormenta() {
    return Math.floor(p.millis() - inicio);
  }

  function amanecer(indice) {
    indiceTinta = indice;
    tinta = tintas[indice];
    historial.push(indice);
    if (historial.length > 2) historial.shift();
    p.noiseSeed(p.int(p.random(9999)));
    p.background(tinta[0]);
    inicio = p.millis();
    if (typeof detectarFondo === 'function') detectarFondo();
  }

  function cambiarTinta() {
    let nuevo = indiceTinta;
    while (historial.includes(nuevo)) {
      nuevo = p.int(p.random(tintas.length));
    }
    amanecer(nuevo);
  }

  function gota(x, y, color, alfa) {
    const c = p.color(color);
    c.setAlpha(alfa);
    const cuerpo = millisTormenta() % 17;
    p.noStroke();
    p.fill(c);
    p.ellipse(x, y, cuerpo, cuerpo);
  }

  function niebla() {
    const espacio = p.noise(millisTormenta() * yect) * p.width;
    const derivar = p.noise(millisTormenta() * silencio) * p.height;
    gota(espacio, derivar, tinta[1], 100);
  }

  function yecto() {
    const umbral = p.noise(millisTormenta() * nube * calma) * p.width;
    const brecha = p.noise(millisTormenta() * entrante * calma) * p.height;
    gota(umbral, brecha, tinta[2], 100);
  }

  p.setup = function() {
    p.createCanvas(p.windowWidth, p.windowHeight);
    p.frameRate(60);
    p.smooth();
    amanecer(0);
  };

  p.draw = function() {
    niebla();
    yecto();
    if (millisTormenta() > duracion) cambiarTinta();
  };

  p.windowResized = function() {
      if (p.windowWidth === p.width && Math.abs(p.windowHeight - p.height) < 150) return;
    p.resizeCanvas(p.windowWidth, p.windowHeight);
    if (tinta) p.background(tinta[0]);
  };
}
