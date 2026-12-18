// sketch4.js, o
// entreniebla, 2026

function sketchO(p) {

  /*

   como perder la vida
   y seguir vivo,
   como abrazar la pata
   de la cama
   enmedio de la noche
   y soñarte como sueño,
   dando vueltas
   en la nada.

   */

  const cuadros = 12;      // cuadros por segundo
  const duracion = 15000;  // ms que dura cada variacion
  const estela = 150;      // 255 = sin rastro, mas bajo = rastro suave entre cuadros

  const tintas = [
    ['#cccccc', '#C90202', '#000000'], // la original
    ['#ece6da', '#D2312B', '#2b1d1a'], // el papel
    ['#ede0d4', '#9a031e', '#000000'],
    ['#000000', '#C90202', '#ede0d4'],
    ['#9a031e', '#ede0d4', '#000000'],
    ['#D88200', '#9a031e', '#000000'],
    ['#000000', '#D88200', '#ede0d4'],
    ['#ede0d4', '#000000', '#C90202']
  ];
  // [fondo, circulo, texto]

  const cielo = [
    'lluvia', 'contenida', 'escalera',
    'en tu', 'aliento',
    'sueño', 'creciente', ' + ',
    'encuentro', 'hilo',
    'tanta', 'risa', 'enlazada', ' / ',
    'mi amor', 'se amplia'
  ];

  // cada variacion es una pila de capas de la misma onda, como las paginas
  // del libro: L capas, un circulo cada "paso" pixeles, y no todos se dibujan
  const perfiles = [
    { nombre: 'cinta',    onda: 'tangente', L: 44, paso: 14, item: 1.0,  pal: 0.10, d0: 2,  dv: 10, spread: 0.0 },
    { nombre: 'silencio', onda: 'seno',     L: 20, paso: 26, item: 0.22, pal: 0.95, d0: 3,  dv: 40, spread: 0.9 },
    { nombre: 'nube',     onda: 'oleaje',   L: 14, paso: 22, item: 0.4,  pal: 0.35, d0: 10, dv: 50, spread: 0.12 },
    { nombre: 'marea',    onda: 'marea',    L: 24, paso: 20, item: 0.45, pal: 0.30, d0: 3,  dv: 24, spread: 0.35 },
    { nombre: 'hilo',     onda: 'hilo',     L: 22, paso: 20, item: 0.45, pal: 0.30, d0: 3,  dv: 22, spread: 0.3 },
    { nombre: 'zigzag',   onda: 'zigzag',   L: 18, paso: 22, item: 0.4,  pal: 0.35, d0: 3,  dv: 30, spread: 0.5 },
    { nombre: 'ruido',    onda: 'ruido',    L: 26, paso: 18, item: 0.45, pal: 0.30, d0: 3,  dv: 24, spread: 0.4 }
  ];

  // el movimiento va en orden; la tinta se sortea aparte con su propia baraja,
  // asi los mismos colores casi nunca vuelven con el mismo movimiento
  let barajaTintas = [];
  let ultimaTinta = 0;
  let ultimoPerfil = 0;

  let fuente;
  let tinta, perfil, par;
  let t, inicio, semilla;

  function azar(a, b, c) {
    const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + semilla) * 43758.5453;
    return s - Math.floor(s);
  }

  function sacarTinta() {
    if (barajaTintas.length === 0) {
      for (let i = 0; i < tintas.length; i++) barajaTintas.push(i);
      for (let i = barajaTintas.length - 1; i > 0; i--) {
        const j = Math.floor(p.random(i + 1));
        const guardado = barajaTintas[i];
        barajaTintas[i] = barajaTintas[j];
        barajaTintas[j] = guardado;
      }
      if (barajaTintas[barajaTintas.length - 1] === ultimaTinta) {
        const guardado = barajaTintas[0];
        barajaTintas[0] = barajaTintas[barajaTintas.length - 1];
        barajaTintas[barajaTintas.length - 1] = guardado;
      }
    }
    return barajaTintas.pop();
  }

  function armar() {
    const k = (2 * Math.PI) / p.random(260, 700);  // radianes por pixel
    par = {
      amp: p.random(0.12, 0.28) * p.height,
      k: k,
      k2: k * p.random(1.6, 2.7),
      dphi: p.random(0.15, 0.5),          // cuanto se corre la onda de una capa a la siguiente
      vel: p.random(0.0015, 0.005),        // que tan lento se mueve, radianes por cuadro
      alabeo: p.random(1.5, 3.5),          // cuanto tuerce Perlin la onda misma, en radianes
      viaje: (Math.PI / 800) * (perfil.paso / 5) * p.random(0.7, 1.4),
      volumen: p.random(0.7, 1.2),
      desplaza: p.random(50, 110)          // cuanto empuja Perlin cada palabra
    };
  }

  function amanecer(iTinta, iPerfil) {
    ultimaTinta = iTinta;
    ultimoPerfil = iPerfil;
    tinta = tintas[iTinta];
    perfil = perfiles[iPerfil];
    p.noiseSeed(p.int(p.random(99999)));
    semilla = p.random(1000);
    armar();
    t = 0;
    inicio = p.millis();
    p.background(tinta[0]);
    if (typeof detectarFondo === 'function') detectarFondo();
  }

  function cambiar() {
    amanecer(sacarTinta(), (ultimoPerfil + 1) % perfiles.length);
  }

  // altura de la onda de la capa f en el paso i (pixel x)
  function onda(f, i, x, n, fase0) {
    // Perlin tuerce la fase de la onda, despacio, distinto en cada capa
    const fase = fase0 + (p.noise(x * 0.0025 + semilla, f * 0.07, t * 0.003) - 0.5) * 2 * par.alabeo;
    switch (perfil.onda) {
      case 'tangente': // el movimiento de la version original
        return Math.tan(1 + (f * n + i) * par.viaje + t * par.vel * 0.15) * 10;
      case 'seno':
        return Math.sin(x * par.k + fase) * par.amp;
      case 'oleaje':
        return (Math.sin(x * par.k + fase) +
                0.6 * Math.sin(x * par.k2 - fase * 0.7)) * par.amp / 1.6;
      case 'marea':
        return Math.sin(par.k * x * (1 + 1.5 * x / p.width) + fase) * par.amp;
      case 'hilo':
        return Math.sin(x * par.k) * Math.sin(fase) * par.amp;
      case 'zigzag':
        return (2 / Math.PI) * Math.asin(Math.sin(x * par.k + fase)) * par.amp;
      case 'ruido':
        return (p.noise(x * par.k * 0.6 + f * 0.2 + semilla, t * 0.0015) - 0.5) * 2 * par.amp;
    }
    return 0;
  }

  // el tamaño de los circulos de cada capa, respirando muy despacio
  function cuerpo(f) {
    const base = Math.pow(azar(f, 0, 3), 2.4);
    const respiro = 0.85 + 0.3 * p.noise(f * 0.3 + semilla, t * 0.004);
    return par.volumen * (perfil.d0 + perfil.dv * base) * respiro;
  }

  p.preload = function() {
    fuente = p.loadFont('data/intervogue-soft-medium 2.otf');
  };

  p.setup = function() {
    p.createCanvas(p.windowWidth, p.windowHeight);
    p.frameRate(cuadros);
    p.textFont(fuente);
    p.textSize(14);
    p.noStroke();
    amanecer(0, 0);
  };

  p.draw = function() {
    t++;
    const fondo = p.color(tinta[0]);
    fondo.setAlpha(estela);
    p.background(fondo);
    const n = Math.floor(p.width / perfil.paso) + 1;
    const centro = p.height / 2 + (perfil.onda === 'tangente' ? 50 : 0);

    for (let f = 0; f < perfil.L; f++) {
      const fase = f * par.dphi + t * par.vel;
      const desfase = perfil.L > 1 ? (f / (perfil.L - 1) - 0.5) : 0;
      const d = cuerpo(f);

      for (let i = 0; i < n; i++) {
        if (azar(f, i, 1) > perfil.item) continue;
        const x0 = i * perfil.paso;
        const y = centro + desfase * perfil.spread * p.height
                + onda(f, i, x0, n, fase)
                + (p.noise(i * 0.05 + semilla, f * 0.13, t * 0.004) - 0.5) * par.desplaza;
        if (y < -150 || y > p.height + 150) continue;
        const x = x0 + (p.noise(i * 0.05 + 50, f * 0.13, t * 0.004 + 9) - 0.5) * par.desplaza * 0.5;

        p.fill(tinta[1]);
        p.ellipse(x, y, d, d);
        if (azar(f, i, 2) < perfil.pal) {
          p.fill(tinta[2]);
          p.text(cielo[Math.floor(azar(f, i, 4) * cielo.length)], x, y);
        }
      }
    }

    if (p.millis() - inicio > duracion) cambiar();
  };

  p.windowResized = function() {
    if (p.windowWidth === p.width && Math.abs(p.windowHeight - p.height) < 150) return;
    p.resizeCanvas(p.windowWidth, p.windowHeight);
  };
}
