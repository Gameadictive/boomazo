// Escena 3D de la portada. La estrella del icono golpea un calendario de vídeos y,
// al bajar por la página, representa cada paso de «Cómo funciona».
// Solo dibuja cuando algo se mueve: en reposo no gasta batería.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { ESTRELLA, TRIANGULO } from './formas.js';

const CORAL = 0xff4d1f, AZUL = 0x8ea2ff, TINTA = 0x232833;
const COLS = 7, FILAS = 4, PASO_X = .98, PASO_Y = 1.5;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const limitar = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- Piezas ---------- */

function crearEstrella() {
  const forma = new THREE.Shape(ESTRELLA.map(p => new THREE.Vector2(...p)));
  forma.holes.push(new THREE.Path(TRIANGULO.map(p => new THREE.Vector2(...p))));
  const B = .2, H = .8;
  let g = new THREE.ExtrudeGeometry(forma, {
    depth: H - 2 * B, bevelThickness: B, bevelSize: B, bevelOffset: -B, bevelSegments: 10,
  });
  g.translate(0, 0, B); // apoyada en z = 0
  g = toCreasedNormals(g, .6);
  const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({
    color: CORAL, roughness: .42, clearcoat: .35, clearcoatRoughness: .2,
  }));
  m.castShadow = m.receiveShadow = true;
  return m;
}

function textura(w, h, pintar) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  pintar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Miniaturas inventadas, con los mismos temas que los vídeos de ejemplo de las capturas.
const DIBUJOS = {
  cafe(c) {
    c.fillStyle = '#8ea2ff'; c.fillRect(0, 0, 270, 450);
    c.fillStyle = '#ff7a59'; c.fillRect(0, 305, 270, 145);
    c.strokeStyle = '#fff6ea'; c.lineWidth = 17;
    c.beginPath(); c.arc(190, 246, 30, 0, 7); c.stroke();
    c.fillStyle = '#fff6ea'; c.beginPath(); c.roundRect(66, 192, 126, 132, [8, 8, 52, 52]); c.fill();
    c.strokeStyle = '#c94a26'; c.lineWidth = 9; c.lineCap = 'round';
    for (const x of [104, 154]) {
      c.beginPath(); c.moveTo(x, 164); c.bezierCurveTo(x - 24, 138, x + 24, 124, x, 96); c.stroke();
    }
  },
  terraza(c) {
    c.fillStyle = '#ff7a59'; c.fillRect(0, 0, 270, 450);
    c.fillStyle = '#ffd3a0'; c.beginPath(); c.arc(184, 128, 46, 0, 7); c.fill();
    c.fillStyle = '#3c4a9c'; c.fillRect(0, 292, 270, 158);
    c.fillStyle = '#fff6ea'; c.beginPath(); c.moveTo(44, 214); c.lineTo(135, 152); c.lineTo(226, 214); c.fill();
    c.fillRect(130, 210, 10, 152);
  },
  camiseta(c) {
    c.fillStyle = '#3c4a9c'; c.fillRect(0, 0, 270, 450);
    c.fillStyle = '#ffd3a0'; c.beginPath();
    [[88, 142], [116, 142], [135, 162], [154, 142], [182, 142], [236, 194], [204, 230], [186, 214], [186, 330], [84, 330], [84, 214], [66, 230], [34, 194]]
      .forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.fill();
  },
};

function crearVideo(dibujo) {
  const w = .78, h = 1.3, r = .1, g = new THREE.Group();
  const f = new THREE.Shape();
  f.moveTo(-w / 2 + r, -h / 2);
  f.lineTo(w / 2 - r, -h / 2); f.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0);
  f.lineTo(w / 2, h / 2 - r); f.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2);
  f.lineTo(-w / 2 + r, h / 2); f.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI);
  f.lineTo(-w / 2, -h / 2 + r); f.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5);
  const canto = new THREE.ExtrudeGeometry(f, { depth: .06, bevelThickness: .03, bevelSize: .03, bevelSegments: 4, curveSegments: 10 });
  const cuerpo = new THREE.Mesh(toCreasedNormals(canto, .6), new THREE.MeshStandardMaterial({ color: 0xfff3e4, roughness: .45 }));
  cuerpo.position.z = .03;
  const cara = new THREE.ShapeGeometry(f, 10), p = cara.attributes.position, uv = cara.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
  const frente = new THREE.Mesh(cara, new THREE.MeshStandardMaterial({ map: textura(270, 450, DIBUJOS[dibujo]), roughness: .5 }));
  frente.position.z = .122;
  cuerpo.castShadow = cuerpo.receiveShadow = frente.receiveShadow = true;
  g.add(cuerpo, frente);
  return g;
}

function crearMovil() {
  const g = new THREE.Group(), W = 2.5, H = 4.9;
  const cuerpo = new THREE.Mesh(new RoundedBoxGeometry(W, H, .34, 8, .16),
    new THREE.MeshPhysicalMaterial({ color: 0x39414f, roughness: .35, metalness: .5, clearcoat: .4 }));
  // Pantalla genérica: ni logotipos ni la interfaz de TikTok.
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(W - .2, H - .2), new THREE.MeshStandardMaterial({
    transparent: true, roughness: .55, map: textura(460, 940, (c, w, h) => {
      c.beginPath(); c.roundRect(0, 0, w, h, 44); c.clip();
      c.fillStyle = '#10131a'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#39414f'; c.beginPath(); c.roundRect(w / 2 - 50, 24, 100, 22, 11); c.fill();
      c.beginPath(); c.roundRect(44, 96, 190, 22, 11); c.fill();
      c.strokeStyle = '#8ea2ff'; c.lineWidth = 5; c.setLineDash([18, 14]);
      c.beginPath(); c.roundRect(70, 152, 320, 520, 38); c.stroke();
      c.fillStyle = '#39414f';
      c.beginPath(); c.roundRect(44, 716, 372, 22, 11); c.fill();
      c.beginPath(); c.roundRect(44, 756, 240, 22, 11); c.fill();
      c.fillStyle = '#ff7a59'; c.beginPath(); c.roundRect(44, 820, 372, 74, 24); c.fill();
    }),
  }));
  pantalla.position.z = .172;
  cuerpo.castShadow = cuerpo.receiveShadow = pantalla.receiveShadow = true;
  g.add(cuerpo, pantalla);
  return g;
}

/* ---------- Escenas: portada y los cuatro pasos ---------- */
// p posición, r giro, e escala. Lo que no aparece se guarda (escala 0).

const casilla = (c, f, z = .24) => [(c - (COLS - 1) / 2) * PASO_X, ((FILAS - 1) / 2 - f) * PASO_Y, z];

const ESTADOS = [
  { // Portada: la estrella sobre el calendario
    mundo: [-.62, -.3, .1], ancho: 8.3, alto: 7.4, calendario: 1,
    estrella: { p: [0, 0, .3], r: [0, 0, 0], e: 1 },
    cafe: { p: casilla(5, 3), r: [0, 0, 0], e: 1 },
    terraza: { p: casilla(0, 0), r: [0, 0, 0], e: 1 },
    camiseta: { p: casilla(6, 1), r: [0, 0, 0], e: 1 },
  },
  { // 1. Conectar: app y móvil unidos por un cable
    mundo: [-.22, -.32, 0], ancho: 6.9, alto: 8, cable: 1,
    estrella: { p: [-1.75, 1, .1], r: [0, .25, -.15], e: .72 },
    movil: { p: [1.5, -.35, 0], r: [0, -.22, .06], e: .88 },
  },
  { // 2. Importar: eliges un vídeo entre los tuyos
    mundo: [-.2, .28, 0], ancho: 6.6, alto: 6.2,
    estrella: { p: [-1.05, .75, -1.1], r: [0, .1, .12], e: .95 },
    terraza: { p: [.35, -.6, .3], r: [0, 0, .2], e: 1.5 },
    camiseta: { p: [2.05, -.55, .1], r: [0, 0, -.24], e: 1.5 },
    cafe: { p: [1.2, -.25, 1.1], r: [0, 0, -.02], e: 1.85 },
  },
  { // 3. Programar y aprobar: el vídeo va a su día y la estrella lo sella
    mundo: [-.72, .3, -.08], ancho: 8.8, alto: 7.4, calendario: 1, sello: 1,
    estrella: { p: [casilla(4, 1)[0] + .5, casilla(4, 1)[1] - .75, .42], r: [0, 0, -.18], e: .36 },
    cafe: { p: casilla(4, 1), r: [0, 0, 0], e: 1 },
    terraza: { p: casilla(1, 0), r: [0, 0, 0], e: 1 },
    camiseta: { p: casilla(2, 2), r: [0, 0, 0], e: 1 },
  },
  { // 4. Terminar en el móvil: el borrador ocupa su hueco en la pantalla
    mundo: [-.24, -.42, .04], ancho: 5.8, alto: 7.5,
    movil: { p: [0, 0, 0], r: [0, 0, 0], e: 1.12 },
    cafe: { p: [0, .325, .19], r: [0, 0, 0], e: 2.05 },
    estrella: { p: [1.55, -2, .45], r: [0, 0, -.2], e: .42 },
  },
];

export function iniciar(marco, pasos) {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const render = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  render.toneMapping = THREE.NeutralToneMapping;
  render.shadowMap.enabled = true;
  render.shadowMap.type = THREE.PCFShadowMap;
  render.domElement.setAttribute('aria-hidden', 'true');
  marco.append(render.domElement);

  const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(26, 1, 1, 60);
  const pmrem = new THREE.PMREMGenerator(render);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  escena.environmentIntensity = .34;
  pmrem.dispose();

  const luz = new THREE.DirectionalLight(0xfff4e8, 2.6);
  luz.position.set(-4, 6.5, 8);
  luz.castShadow = true;
  luz.shadow.mapSize.set(1024, 1024);
  Object.assign(luz.shadow.camera, { left: -5.5, right: 5.5, top: 5.5, bottom: -5.5, near: 1, far: 22 });
  luz.shadow.radius = 5; luz.shadow.normalBias = .03;
  const contra = new THREE.DirectionalLight(0x8ea2ff, 1.5);
  contra.position.set(6, 1, -1);
  escena.add(luz, contra);

  const mundo = new THREE.Group();
  escena.add(mundo);

  const piezas = {
    estrella: crearEstrella(), movil: crearMovil(),
    cafe: crearVideo('cafe'), terraza: crearVideo('terraza'), camiseta: crearVideo('camiseta'),
  };
  // Cada pieza cuelga de un soporte: el soporte viaja entre pasos y la pieza bota.
  const soportes = {};
  for (const n in piezas) {
    const s = soportes[n] = new THREE.Group();
    s.add(piezas[n]); s.scale.setScalar(0); mundo.add(s);
  }

  const fichas = new THREE.InstancedMesh(new RoundedBoxGeometry(.9, 1.42, .4, 5, .1),
    new THREE.MeshStandardMaterial({ roughness: .5 }), COLS * FILAS);
  fichas.castShadow = fichas.receiveShadow = true;
  fichas.frustumCulled = false;
  const dias = [];
  for (let f = 0; f < FILAS; f++) for (let c = 0; c < COLS; c++) {
    const [x, y] = casilla(c, f);
    fichas.setColorAt(dias.length, new THREE.Color(TINTA));
    dias.push({ x, y, z: 0 });
  }
  mundo.add(fichas);

  // Suelo invisible que solo recoge sombras: asienta la escena sobre el color de la página.
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ color: 0x7a3413, opacity: .3 }));
  suelo.position.z = -.95; suelo.receiveShadow = true;
  mundo.add(suelo);

  const curva = new THREE.CatmullRomCurve3([V3(-1.95, -.05, .2), V3(-1.95, -.9, .3), V3(-1.2, -2.35, .45), V3(.3, -3, .45), V3(1.35, -2.95, .2), V3(1.5, -2.3, .02)]);
  const cable = new THREE.Mesh(new THREE.TubeGeometry(curva, 90, .085, 14), new THREE.MeshStandardMaterial({ color: AZUL, roughness: .4 }));
  cable.castShadow = true;
  const indices = cable.geometry.index.count;
  mundo.add(cable);

  /* ---------- Movimiento ---------- */
  let estado = 0, visible = false, pedido = 0, antes = 0, ahora = 0;
  let calendario = 0, tendido = 0;
  let golpe = null;                      // { t, altura, centro, onda }
  const encuadre = { ancho: ESTADOS[0].ancho, alto: ESTADOS[0].alto };
  const giro = new THREE.Vector2(), puntero = new THREE.Vector2();
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), ESC = V3(1, 1, 1), POS = V3(0, 0, 0);

  function golpear(espera = 0, altura = 1.5) {
    golpe = { t: -espera, altura, centro: ESTADOS[estado].estrella.p, fuerza: ESTADOS[estado].estrella.e };
    pedir();
  }

  // Alturas del golpe: sube, cae en seco y rebota un poco al aplastarse.
  const SUBE = .34, CAE = .15;
  function alturaGolpe(g) {
    const t = Math.max(0, g.t);
    if (g.entrada) return t < .42 ? 9 * (1 - (t / .42) ** 2) : 0;
    if (t < SUBE) return g.altura * (1 - (1 - t / SUBE) ** 3);
    if (t < SUBE + CAE) return g.altura * (1 - ((t - SUBE) / CAE) ** 2);
    return 0;
  }
  const tiempoOnda = g => (g ? g.t - (g.entrada ? .42 : SUBE + CAE) : -1);
  function onda(x, y, g, t) {
    if (!g || t < 0) return 0;
    const d = Math.hypot(x - g.centro[0], y - g.centro[1]), tl = t - d * .085;
    if (tl < 0) return 0;
    const bajo = limitar(d / (1.2 + 1.3 * g.fuerza), 0, 1) ** 2; // lo que pilla la estrella debajo no salta
    return 1.35 * bajo * (.45 + .55 * g.fuerza) * Math.exp(-d * .16) * Math.exp(-tl * 4.6) * Math.sin(tl * 13);
  }

  function avanzar(dt, saltar) {
    const E = ESTADOS[estado], k = saltar ? 1 : 1 - Math.exp(-dt * 5.2);
    let mov = 0;
    const hacia = (v, o, f = k) => { mov = Math.max(mov, Math.abs(o - v)); return v + (o - v) * f; };

    if (golpe) {
      golpe.t += dt;
      if (saltar || tiempoOnda(golpe) > 2.2) golpe = null;
      mov = 1;
    }
    const tOnda = tiempoOnda(golpe);

    for (const n in soportes) {
      const s = soportes[n], o = E[n];
      s.scale.setScalar(hacia(s.scale.x, o ? o.e : 0));
      s.visible = s.scale.x > .01;
      if (o) {
        s.position.set(hacia(s.position.x, o.p[0]), hacia(s.position.y, o.p[1]), hacia(s.position.z, o.p[2]));
        s.rotation.set(hacia(s.rotation.x, o.r[0]), hacia(s.rotation.y, o.r[1]), hacia(s.rotation.z, o.r[2]));
      }
    }

    // La estrella cae y se aplasta; los vídeos botan con su casilla.
    const st = piezas.estrella;
    st.position.z = golpe ? alturaGolpe(golpe) / Math.max(.3, soportes.estrella.scale.x) : 0;
    const ap = tOnda >= 0 ? .3 * Math.exp(-tOnda * 9) * Math.cos(tOnda * 24) : 0;
    st.scale.set(1 + ap * .35, 1 + ap * .35, 1 - ap);

    calendario = hacia(calendario, E.calendario ? 1 : 0);
    fichas.visible = calendario > .01;
    dias.forEach((d, i) => {
      d.z = calendario > .5 ? onda(d.x, d.y, golpe, tOnda) : 0;
      // Las casillas se recogen hacia abajo, primero las de los bordes.
      const q = limitar(calendario * 1.5 - Math.hypot(d.x, d.y) * .12, 0, 1);
      ESC.setScalar(q);
      POS.set(d.x, d.y, d.z - (1 - q) * 2);
      fichas.setMatrixAt(i, M.compose(POS, Q, ESC));
    });
    fichas.instanceMatrix.needsUpdate = true;
    for (const n of ['cafe', 'terraza', 'camiseta']) {
      const s = soportes[n];
      const z = E.calendario ? onda(s.position.x, s.position.y, golpe, tOnda) : 0;
      piezas[n].position.z = Math.max(0, z * (E.sello && n === 'cafe' ? 1 : 1.4));
      piezas[n].rotation.x = z * .35;
    }

    tendido = hacia(tendido, E.cable ? 1 : 0, saltar ? 1 : 1 - Math.exp(-dt * (E.cable ? 3 : 12)));
    cable.visible = tendido > .02;
    cable.geometry.setDrawRange(0, Math.floor(indices * tendido / (14 * 6)) * 14 * 6);

    giro.x = hacia(giro.x, quieto.matches ? 0 : puntero.x);
    giro.y = hacia(giro.y, quieto.matches ? 0 : puntero.y);
    const [rx, ry, rz] = E.mundo;
    const u = mundo.userData;
    u.x = hacia(u.x ?? rx, rx); u.y = hacia(u.y ?? ry, ry); u.z = hacia(u.z ?? rz, rz);
    mundo.rotation.set(u.x + giro.y * .16, u.y + giro.x * .24, u.z);

    encuadre.ancho = hacia(encuadre.ancho, E.ancho);
    encuadre.alto = hacia(encuadre.alto, E.alto);
    const tan = Math.tan(THREE.MathUtils.degToRad(camara.fov / 2));
    camara.position.z = Math.max(encuadre.alto / 2 / tan, encuadre.ancho / 2 / tan / camara.aspect);
    camara.position.y = tOnda >= 0 ? -.07 * Math.exp(-tOnda * 8) * Math.sin(tOnda * 40) : 0;
    return mov > .0015;
  }

  function fotograma(t) {
    pedido = 0;
    const dt = Math.min(.04, antes ? (t - antes) / 1000 : .016);
    antes = t;
    const sigue = avanzar(dt, quieto.matches);
    render.render(escena, camara);
    if (sigue && visible) pedir(); else antes = 0;
  }
  function pedir() { if (!pedido && visible) pedido = requestAnimationFrame(fotograma); }

  function medir() {
    const w = marco.clientWidth, h = marco.clientHeight;
    if (!w || !h) return;
    render.setPixelRatio(Math.min(devicePixelRatio, 2));
    render.setSize(w, h);
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
    pedir();
  }

  function elegirPaso() {
    // El paso activo es el último cuyo comienzo ha pasado de la línea de lectura.
    const apilado = innerWidth < 900;
    const linea = apilado ? (marco.getBoundingClientRect().bottom + innerHeight) / 2 : innerHeight * .62;
    let n = 0;
    pasos.forEach((p, i) => { if (p.getBoundingClientRect().top < linea) n = i + 1; });
    if (n === estado) return;
    estado = n;
    pasos.forEach((p, i) => p.classList.toggle('activo', i === n - 1));
    golpe = null;
    if (ESTADOS[n].sello && !quieto.matches) golpear(.75, 1.9);
    pedir();
  }

  /* ---------- Entradas ---------- */
  const rayo = new THREE.Raycaster(), xy = new THREE.Vector2();
  const tocaEstrella = e => {
    const r = marco.getBoundingClientRect();
    xy.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
    rayo.setFromCamera(xy, camara);
    return rayo.intersectObject(piezas.estrella).length > 0;
  };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !visible || quieto.matches) return;
    puntero.set(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1);
    pedir();
  }, { passive: true });
  marco.addEventListener('pointermove', e => {
    marco.style.cursor = e.pointerType === 'mouse' && !quieto.matches && tocaEstrella(e) ? 'pointer' : '';
  });
  marco.addEventListener('click', e => {
    if (!quieto.matches && !(golpe && tiempoOnda(golpe) < .25) && tocaEstrella(e)) golpear();
  });
  addEventListener('scroll', elegirPaso, { passive: true });
  quieto.addEventListener('change', pedir);
  new ResizeObserver(() => { medir(); elegirPaso(); }).observe(marco);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; pedir(); }).observe(marco);
  render.domElement.addEventListener('webglcontextlost', () => { marco.classList.remove('lista'); });
  render.domElement.addEventListener('webglcontextrestored', () => { marco.classList.add('lista'); pedir(); });

  // Arranque: todo en su sitio y, si se admite movimiento, la estrella cae del cielo.
  medir();
  elegirPaso();
  avanzar(0, true);
  if (estado === 0 && !quieto.matches) {
    golpe = { t: -.15, entrada: true, altura: 0, centro: [0, 0], fuerza: 1 };
    piezas.estrella.position.z = 9;
  }
  render.compile(escena, camara);
  render.render(escena, camara);
  marco.classList.add('lista');

  return { // para las pruebas: avanzar el reloj a mano
    simular(s) { for (let t = 0; t < s; t += 1 / 60) avanzar(1 / 60, false); render.render(escena, camara); },
    golpear, estado: () => estado, info: () => render.info.render,
  };
}

const marco = document.getElementById('escena');
if (marco) {
  try {
    const api = iniciar(marco, [...document.querySelectorAll('ol.steps > li')]);
    if (new URLSearchParams(location.search).has('prueba')) window.boomazo = api;
  } catch (e) {
    document.documentElement.classList.remove('con3d'); // vuelve la imagen fija
    console.warn('Escena 3D no disponible:', e);
  }
}
