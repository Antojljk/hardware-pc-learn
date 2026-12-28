/* =====================================================================
   Modèle 3D — ASUS ROG Astral GeForce RTX 5090 (OC Edition, 32 Go GDDR7)
   ---------------------------------------------------------------------
   Échelle réelle 1:1 (1 unité = 1 m). Dimensions officielles :
   357,6 × 149,3 × 76 mm (L × H × P), 3,8 slots, ~3 kg.

   Repère : X = longueur (équerre à −X, bout carte à +X), Y = hauteur,
   Z = épaisseur (face ventilateurs vers +Z, dos vers −Z).

   Points clés relevés sur photos (TechPowerUp, ASUS Edge Up) :
   - cadre « picture frame » en métal gunmetal moulé, coins chanfreinés,
     montant diagonal entre les ventilateurs 2 et 3, pourtour anguleux
     autour du 3e ventilateur avec ouïes triangulaires laissant voir
     les ailettes ; platine avant argentée gravée (badge ROG) ;
   - 3 ventilateurs Axial-Tech de 105 mm à pales larges courbes (7 pales
     vrillées, sans anneau de bout de pale) dans des puits sombres, moyeu
     au logo ROG et liseré usiné autour de chaque ouverture ;
   - grand anneau argenté gravé « REPUBLIC OF GAMERS · ROG ASTRAL »
     autour du 3e ventilateur (avant) et du ventilateur arrière ;
   - 4e ventilateur dans une vraie découpe circulaire de la backplate ;
   - backplate gunmetal à coins chanfreinés et bords biseautés : texte
     « GEFORCE RTX » vertical côté équerre, œil ROG + « ASTRAL »,
     étiquette, « PHASE CHANGE », patte de rétention en H autour du cœur
     (4 vis) avec fenêtre sur les condensateurs MLCC ;
   - barre ARGB logée sur l'arête haute côté dos (diffuseur gravé
     « REPUBLIC OF GAMERS »), inscription « GEFORCE RTX » sur le dessus
     du rail avant, connecteur 12V-2x6, dual BIOS, embases FAN ;
   - équerre inox ajourée (nid d'abeille percé + 3 DisplayPort / 2 HDMI
     en volume, patte de fixation à encoche), peigne PCIe doré à pistes.
   ===================================================================== */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const MM = 0.001;

export const DIMENSIONS = { longueur: 357.6, hauteur: 149.3, profondeur: 76 };

/* ---------- Logo ROG « œil » (3 polygones, espace 450 × 246) ---------- */
const ROG_EYE = [
  [[378, 48], [383, 49], [383, 52], [372, 69], [299, 99], [237, 129], [173, 165], [142, 187], [160, 195], [202, 205], [235, 207], [248, 204], [266, 192], [282, 174], [303, 139], [303, 134], [236, 153], [213, 162], [210, 162], [211, 159], [279, 126], [365, 89], [366, 93], [363, 95], [363, 100], [348, 132], [318, 182], [293, 212], [272, 228], [265, 231], [236, 231], [202, 225], [147, 210], [102, 191], [104, 186], [107, 186], [160, 148], [260, 87], [313, 63]],
  [[329, 10], [357, 10], [361, 13], [347, 16], [302, 33], [230, 72], [185, 102], [121, 152], [117, 153], [93, 174], [86, 185], [87, 195], [119, 234], [115, 234], [100, 225], [72, 201], [23, 128], [23, 125], [27, 126], [66, 146], [79, 150], [88, 150], [174, 67], [219, 33], [267, 18]],
  [[0, 145], [30, 171], [46, 181], [47, 184], [18, 176], [0, 168]],
];

function drawRogEye(c, cx, cy, w, h, fill = '#dfe3e8') {
  const k = Math.min(w / 450, h / 246);
  const ox = cx - (450 * k) / 2;
  const oy = cy - (246 * k) / 2;
  c.save();
  c.fillStyle = fill;
  for (const poly of ROG_EYE) {
    c.beginPath();
    poly.forEach(([x, y], i) => {
      const px = ox + x * k, py = oy + y * k;
      if (i) c.lineTo(px, py); else c.moveTo(px, py);
    });
    c.closePath();
    c.fill();
  }
  c.restore();
}

/* ---------- Outils canvas / géométrie ---------- */
function canvas(w, h) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  return cv;
}
function tex(cv) {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function seeds(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
function roundedRect(s, cx, cy, w, h, r) {
  const x = cx - w / 2, y = cy - h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
/** Extrusion en coordonnées mm : de zBack à zBack + depth + 2·bevel (en mm). */
function extrudePlate(shape, depth, bevel, zBack, curveSegments = 28, bevelSegments = 2) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    steps: 1,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments,
    curveSegments,
  });
  g.translate(0, 0, zBack + bevel);
  g.scale(MM, MM, MM);
  return g;
}
/** Extrusion d'un contour (coordonnées (z, y) en mm) le long de X, face avant à xFront. */
function extrudeAlongX(shape, depth, bevel, xFront, curveSegments = 10, bevelSegments = 2) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    steps: 1,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments,
    curveSegments,
  });
  // local (x, y, z) → monde (−z, y, x) : le contour (z, y) reste dans le plan YZ
  g.rotateY(-Math.PI / 2);
  g.translate(xFront - bevel, 0, 0);
  g.scale(MM, MM, MM);
  return g;
}
/** Extrusion d'un contour (x, z) en mm sur une épaisseur le long de Y, dessous à yBas. */
function extrudeAlongY(shape, depth, bevel, yBas, curveSegments = 10, bevelSegments = 2) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    steps: 1,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments,
    curveSegments,
  });
  // local (x, y, z) → monde (x, z, −y) : le contour (x, z) est dans le plan XZ
  g.rotateX(-Math.PI / 2);
  g.translate(0, yBas + bevel, 0);
  g.scale(MM, MM, MM);
  return g;
}
function boxMM(w, h, d, x = 0, y = 0, z = 0) {
  return new THREE.BoxGeometry(w * MM, h * MM, d * MM).translate(x * MM, y * MM, z * MM);
}
function polToShape(pts) {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return s;
}
/** Contour fermé (trou) orienté dans le sens horaire. */
function polyPath(pts) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
    a += x1 * y2 - x2 * y1;
  }
  const p = new THREE.Path();
  (a > 0 ? pts.slice().reverse() : pts).forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  p.closePath();
  return p;
}
function circlePath(cx, cy, r) {
  return new THREE.Path().absarc(cx, cy, r, 0, Math.PI * 2, true);
}
function roundedRectPath(cx, cy, w, h, r) {
  const p = new THREE.Path();
  roundedRect(p, cx, cy, w, h, r);
  return p;
}
/** UV planes : u = (x − x0) / (x1 − x0), v = (y − y0) / (y1 − y0). */
function planarUV(geo, x0, x1, y0, y1) {
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    uv.setXY(i, (p.getX(i) - x0) / (x1 - x0), (p.getY(i) - y0) / (y1 - y0));
  }
  uv.needsUpdate = true;
  return geo;
}

/* ---------- Textures ---------- */
function makeBackplateTexture() {
  // Backplate : x ∈ [−174, 180], y ∈ [−58, 68] → 1152 × 410 px (vue de dos inversée en X)
  const W = 1024, H = 364;
  const cv = canvas(W, H);
  const c = cv.getContext('2d');
  const S = W / 354;
  const px = (x) => (180 - x) * S;
  const py = (y) => (68 - y) * (H / 126);

  // fond gunmetal brossé
  const bg = c.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#3c4148');
  bg.addColorStop(0.45, '#30343a');
  bg.addColorStop(1, '#272b30');
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);
  const rnd = seeds(5090);
  for (let i = 0; i < 220; i++) {
    const y = rnd() * H, x = rnd() * W - 60, len = 30 + rnd() * 190;
    c.strokeStyle = rnd() > 0.5 ? `rgba(255,255,255,${0.02 + rnd() * 0.03})` : `rgba(0,0,0,${0.04 + rnd() * 0.07})`;
    c.lineWidth = 0.6 + rnd() * 1.2;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + len, y); c.stroke();
  }

  // facettes et lignes de panneaux (discrètes)
  c.fillStyle = 'rgba(255,255,255,0.045)';
  c.beginPath(); c.moveTo(px(-166), py(66)); c.lineTo(px(-110), py(66)); c.lineTo(px(-128), py(40)); c.lineTo(px(-166), py(26)); c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,0,0,0.22)';
  c.beginPath(); c.moveTo(px(-128), py(40)); c.lineTo(px(-110), py(66)); c.lineTo(px(-70), py(66)); c.lineTo(px(-92), py(30)); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.035)';
  c.beginPath(); c.moveTo(px(40), py(-56)); c.lineTo(px(96), py(-56)); c.lineTo(px(112), py(-44)); c.lineTo(px(52), py(-40)); c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,0,0,0.2)';
  c.beginPath(); c.moveTo(px(-90), py(-56)); c.lineTo(px(-40), py(-56)); c.lineTo(px(-26), py(-30)); c.lineTo(px(-102), py(-34)); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(8,10,12,0.6)';
  c.lineWidth = 2;
  for (const pts of [
    [[-166, 62], [-138, 62], [-128, 40], [-128, -30], [-104, -52], [-70, -52]],
    [[-118, 50], [-64, 50], [-52, 36], [-52, -22], [-34, -40], [26, -40], [44, -50], [96, -50]],
    [[-160, 30], [-150, 30], [-140, 20], [-140, -18], [-150, -28], [-160, -28]],
    [[36, 50], [70, 50], [70, 30]],
    [[60, -34], [84, -34], [96, -22]],
  ]) {
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(px(x), py(y)) : c.moveTo(px(x), py(y))));
    c.stroke();
  }

  // zone du ventilateur arrière (x = +112, y = +5)
  const fx = px(112), fy = py(5);
  const rHole = 52.4 * S;
  const rg = c.createRadialGradient(fx, fy, rHole * 0.3, fx, fy, rHole * 1.16);
  rg.addColorStop(0, '#0c0e10');
  rg.addColorStop(0.82, '#13161a');
  rg.addColorStop(1, 'rgba(19,22,26,0)');
  c.fillStyle = rg;
  c.beginPath(); c.arc(fx, fy, rHole * 1.16, 0, Math.PI * 2); c.fill();

  // « GEFORCE RTX » vertical, côté équerre
  c.save();
  c.translate(px(-152), py(3));
  c.rotate(-Math.PI / 2);
  c.fillStyle = '#c3c8cf';
  c.font = '800 38px "Inter", "Space Grotesk", sans-serif';
  if ('letterSpacing' in c) c.letterSpacing = '7px';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('GEFORCE RTX', 0, 0);
  c.restore();

  // œil ROG + ASTRAL (entre la patte de rétention et le ventilateur)
  drawRogEye(c, 402, py(7), 58, 32, '#d6dae0');
  c.fillStyle = '#c9ced5';
  c.font = '700 17px "Inter", "Space Grotesk", sans-serif';
  if ('letterSpacing' in c) c.letterSpacing = '3px';
  c.textAlign = 'right';
  c.textBaseline = 'middle';
  c.fillText('ASTRAL', 516, py(7) + 1);

  // étiquette blanche + mention HDMI (côté équerre, en haut)
  {
    const x = px(-92), y = py(52), w = 90, h = 40;
    c.fillStyle = '#e8eaed';
    c.fillRect(x, y, w, h);
    c.fillStyle = '#24272b';
    for (let i = 0; i < 32; i++) c.fillRect(x + 6 + i * 2.4, y + 6, i % 3 === 0 ? 1.6 : 0.8, 12);
    c.fillStyle = '#5d6268';
    c.fillRect(x + 6, y + 23, 60, 2);
    c.fillRect(x + 6, y + 28, 44, 2);
    c.fillRect(x + 6, y + 33, 52, 2);
    c.fillStyle = '#1b1d20';
    c.fillRect(x + w + 8, y + 4, 38, 18);
    c.fillStyle = '#dfe2e6';
    c.font = '700 11px "Inter", sans-serif';
    c.textAlign = 'left';
    c.fillText('HDMI', x + w + 12, y + 17);
  }

  // « PHASE CHANGE » près du bord bas
  c.fillStyle = 'rgba(170,177,185,0.85)';
  c.font = '700 10px "Inter", sans-serif';
  if ('letterSpacing' in c) c.letterSpacing = '1px';
  c.textAlign = 'center';
  c.fillText('◄ PHASE CHANGE ►', px(46), py(-50));
  c.fillStyle = 'rgba(160,167,175,0.65)';
  c.font = '600 9px "Inter", sans-serif';
  c.fillText('DESIGNED BY ASUS', px(-52), py(-48));
  return cv;
}

function makePlateTexture() {
  // Platine avant argentée : x ∈ [−172, 180], y ∈ [−58, 68] → 1024 × 366 px
  const W = 896, H = 320;
  const cv = canvas(W, H);
  const c = cv.getContext('2d');
  const px = (x) => ((x + 172) / 352) * W;
  const py = (y) => ((68 - y) / 126) * H;
  const S = W / 352;
  const g = c.createLinearGradient(0, 0, W * 0.9, H);
  g.addColorStop(0, '#aab0b7');
  g.addColorStop(0.42, '#989ea6');
  g.addColorStop(1, '#878d95');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  const rnd = seeds(9800);
  for (let i = 0; i < 180; i++) {
    const y = rnd() * H, x = rnd() * W - 40, len = 30 + rnd() * 170;
    c.strokeStyle = rnd() > 0.5 ? `rgba(255,255,255,${0.03 + rnd() * 0.04})` : `rgba(30,33,38,${0.03 + rnd() * 0.05})`;
    c.lineWidth = 0.6 + rnd() * 1.0;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + len, y); c.stroke();
  }
  // zones plus sombres (bas / droite)
  c.fillStyle = 'rgba(20,23,27,0.12)';
  c.beginPath(); c.moveTo(px(90), py(-56)); c.lineTo(px(176), py(-56)); c.lineTo(px(176), py(-20)); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(px(-172), py(-58)); c.lineTo(px(-100), py(-58)); c.lineTo(px(-172), py(-40)); c.closePath(); c.fill();

  // gravures : arcs autour des ventilateurs 1 et 2
  c.strokeStyle = 'rgba(38,42,48,0.78)';
  c.lineWidth = 1.4;
  for (const fx of [-108, 0]) {
    for (const [a0, a1] of [[-1.16, -0.42], [0.42, 1.16], [1.98, 2.72], [3.56, 4.3]]) {
      c.beginPath(); c.arc(px(fx), py(5), 58.2 * S, a0, a1); c.stroke();
    }
  }
  // lignes de panneaux en escalier
  const lines = [
    [[-163, 55], [-128, 55], [-121, 58.2], [-86, 58.2]],
    [[-163, 55], [-163, 49], [-152, 44]],
    [[-160, -46.5], [-96, -46.5], [-88, -49.5], [-32, -49.5]],
    [[-160, -46.5], [-160, -41]],
    [[52, 58], [78, 58], [86, 52]],
    [[64, 44], [94, 44]],
    [[-16, 56.5], [22, 56.5], [30, 52], [30, 40]],
    [[-72, 40], [-72, -34], [-58, -44]],
    [[-48, -40], [-22, -40], [-14, -30]],
    [[-142, 38], [-128, 30], [-128, -26]],
    [[-82, 34], [-64, 22], [-64, -22]],
  ];
  c.lineWidth = 1.25;
  for (const pts of lines) {
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(px(x), py(y)) : c.moveTo(px(x), py(y))));
    c.stroke();
  }
  // petits traits
  c.lineWidth = 1.1;
  for (const [x, y, dx, dy] of [[-152, 40, 10, 0], [-152, 36, 6, 0], [-150, 32, 10, 0], [-138, -34, 10, 0], [-138, -30, 6, 0]]) {
    c.beginPath(); c.moveTo(px(x), py(y)); c.lineTo(px(x + dx), py(y + dy)); c.stroke();
  }

  // badge « REPUBLIC OF GAMERS » entre les ventilateurs 1 et 2
  {
    const bx = px(-51), by = py(54.6);
    const bw = 30 * S, bh = 7.4 * S;
    c.save();
    c.translate(bx, by);
    c.fillStyle = '#c7ccd2';
    c.strokeStyle = '#44494f';
    c.lineWidth = 1.4;
    c.beginPath();
    c.roundRect(-bw / 2, -bh / 2, bw, bh, 2.2);
    c.fill();
    c.stroke();
    drawRogEye(c, -bw / 2 + 11, 0, 15, 8.6, '#262a2f');
    c.fillStyle = '#262a2f';
    c.font = '700 8px "Inter", "Space Grotesk", sans-serif';
    if ('letterSpacing' in c) c.letterSpacing = '0.6px';
    c.textBaseline = 'middle';
    c.textAlign = 'left';
    c.fillText('REPUBLIC OF', -bw / 2 + 22, -3.6);
    c.fillText('GAMERS', -bw / 2 + 22, 4.2);
    c.restore();
  }
  return cv;
}

function makePcbWindowTexture() {
  // fenêtre de la patte de rétention : dos du PCB avec rangées de condensateurs MLCC
  const cv = canvas(176, 152);
  const c = cv.getContext('2d');
  c.fillStyle = '#0e1318';
  c.fillRect(0, 0, 176, 152);
  const rnd = seeds(3232);
  for (let by = 0; by < 4; by++) {
    for (let bx = 0; bx < 4; bx++) {
      const ox = 10 + bx * 41, oy = 10 + by * 35;
      c.fillStyle = '#161c22';
      c.fillRect(ox - 2, oy - 2, 36, 30);
      for (let r = 0; r < 2; r++) {
        for (let k = 0; k < 5; k++) {
          if (bx === 1 && by === 1 && r === 0 || bx === 2 && by === 2 && r === 1) continue;
          const v = 0.75 + rnd() * 0.25;
          c.fillStyle = `rgb(${Math.round(186 * v)},${Math.round(152 * v)},${Math.round(92 * v)})`;
          c.fillRect(ox + k * 6.6, oy + r * 13 + 3, 4.6, 9);
          c.fillStyle = 'rgba(220,225,230,0.8)';
          c.fillRect(ox + k * 6.6, oy + r * 13 + 3, 4.6, 1.1);
          c.fillRect(ox + k * 6.6, oy + r * 13 + 10.9, 4.6, 1.1);
        }
      }
    }
  }
  // quelques composants noirs
  for (let i = 0; i < 7; i++) {
    c.fillStyle = '#1b1f24';
    c.fillRect(18 + i * 21, 138, 12, 7);
  }
  return cv;
}

function makeGeforceTexture() {
  // « GEFORCE RTX » + œil ROG (dessus du rail avant)
  const cv = canvas(560, 64);
  const c = cv.getContext('2d');
  c.clearRect(0, 0, 560, 64);
  c.fillStyle = '#d6dae0';
  c.font = '800 42px "Space Grotesk", "Inter", sans-serif';
  if ('letterSpacing' in c) c.letterSpacing = '3px';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('GEFORCE RTX', 345, 34);
  drawRogEye(c, 46, 33, 88, 48, '#d6dae0');
  return cv;
}

function makeRingTexture() {
  // anneau argent brossé (r 53,4 → 58,2 mm) avec texte gravé ; 512 px pour 116,4 mm
  const S = 512;
  const cv = canvas(448, 448);
  const c = cv.getContext('2d');
  c.scale(448 / S, 448 / S);
  const g = c.createRadialGradient(S * 0.38, S * 0.34, 20, S / 2, S / 2, S * 0.52);
  g.addColorStop(0, '#e2e6eb');
  g.addColorStop(0.5, '#bfc5cc');
  g.addColorStop(1, '#9aa1a9');
  c.fillStyle = g;
  c.fillRect(0, 0, S, S);
  // brossage circulaire
  c.save();
  c.translate(S / 2, S / 2);
  const rnd = seeds(9001);
  for (let i = 0; i < 260; i++) {
    const r = 205 + rnd() * 52;
    const a0 = rnd() * Math.PI * 2, a1 = a0 + 0.15 + rnd() * 0.5;
    c.strokeStyle = rnd() > 0.5 ? `rgba(255,255,255,${0.05 + rnd() * 0.06})` : `rgba(40,44,50,${0.04 + rnd() * 0.06})`;
    c.lineWidth = 0.6 + rnd() * 0.8;
    c.beginPath(); c.arc(0, 0, r, a0, a1); c.stroke();
  }
  // liserés
  for (const [r, w] of [[240, 2.2], [255, 3.4], [226, 1.4]]) {
    c.strokeStyle = 'rgba(55,60,67,0.75)';
    c.lineWidth = w;
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke();
  }
  // graduations
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const r0 = i % 5 === 0 ? 230 : 236;
    c.strokeStyle = 'rgba(55,60,67,0.8)';
    c.lineWidth = i % 5 === 0 ? 2.4 : 1.4;
    c.beginPath();
    c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    c.lineTo(Math.cos(a) * 243, Math.sin(a) * 243);
    c.stroke();
  }
  // texte circulaire gravé
  const msg = 'REPUBLIC OF GAMERS  •  ROG ASTRAL  •  REPUBLIC OF GAMERS  •  ROG ASTRAL  •  ';
  c.fillStyle = '#40454c';
  c.font = '800 15px "Inter", "Space Grotesk", sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const radius = 247.5;
  const widths = [...msg].map((ch) => c.measureText(ch).width + 1.1);
  const total = widths.reduce((a, b) => a + b, 0);
  let ang = -Math.PI / 2;
  for (let i = 0; i < msg.length; i++) {
    const dA = (widths[i] / total) * Math.PI * 2;
    const a = ang + dA / 2;
    c.save();
    c.rotate(a + Math.PI / 2);
    c.fillText(msg[i], 0, -radius);
    c.restore();
    ang += dA;
  }
  c.restore();
  return cv;
}

function makeHubTexture() {
  const S = 512;
  const cv = canvas(384, 384);
  const c = cv.getContext('2d');
  c.scale(384 / S, 384 / S);
  const g = c.createRadialGradient(S * 0.4, S * 0.36, 20, S / 2, S / 2, S * 0.52);
  g.addColorStop(0, '#2c3036');
  g.addColorStop(0.55, '#15171a');
  g.addColorStop(1, '#0a0b0d');
  c.fillStyle = g;
  c.fillRect(0, 0, S, S);
  c.strokeStyle = 'rgba(190,197,205,0.9)';
  c.lineWidth = 14;
  c.beginPath(); c.arc(S / 2, S / 2, S * 0.455, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = 'rgba(70,76,84,0.9)';
  c.lineWidth = 6;
  c.beginPath(); c.arc(S / 2, S / 2, S * 0.39, 0, Math.PI * 2); c.stroke();
  drawRogEye(c, S / 2, S / 2 - 6, 310, 170, '#dfe3e8');
  c.fillStyle = 'rgba(160,168,176,0.85)';
  c.font = '700 21px "Inter", sans-serif';
  if ('letterSpacing' in c) c.letterSpacing = '4px';
  c.textAlign = 'center';
  c.fillText('ASTRAL', S / 2, S * 0.8);
  return cv;
}

function makeRgbTexture(withText = false) {
  const W = withText ? 1024 : 64, H = withText ? 32 : 8;
  const cv = canvas(W, H);
  const c = cv.getContext('2d');
  const stops = [188, 214, 248, 284, 320, 352, 28, 188];
  const g = c.createLinearGradient(0, 0, W, 0);
  stops.forEach((h, i) => g.addColorStop(i / (stops.length - 1), `hsl(${h} 100% ${withText ? 72 : 62}%)`));
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  if (withText) {
    c.fillStyle = 'rgba(18,20,30,0.62)';
    c.font = '700 19px "Space Grotesk", "Inter", sans-serif';
    if ('letterSpacing' in c) c.letterSpacing = '11px';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('REPUBLIC OF GAMERS', W / 2, H / 2 + 1);
    const sh = c.createLinearGradient(0, 0, 0, H);
    sh.addColorStop(0, 'rgba(255,255,255,0.35)');
    sh.addColorStop(0.5, 'rgba(255,255,255,0)');
    sh.addColorStop(1, 'rgba(0,0,0,0.25)');
    c.fillStyle = sh;
    c.fillRect(0, 0, W, H);
  }
  return cv;
}

function makePinTexture() {
  const cv = canvas(256, 128);
  const c = cv.getContext('2d');
  c.fillStyle = '#0a0b0e';
  c.fillRect(0, 0, 256, 128);
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 8; col++) {
      if (row === 0 && col === 3) continue; // détrompeur
      const x = 22 + col * 27, y = 30 + row * 44;
      c.fillStyle = '#1c1e22';
      c.beginPath(); c.roundRect(x, y, 18, 26, 3); c.fill();
      c.fillStyle = '#c79a3a';
      c.fillRect(x + 5, y + 8, 8, 10);
    }
  }
  return cv;
}

function makePcieTexture() {
  // peigne doré : pistes séparées par des sillons sombres
  const cv = canvas(512, 32);
  const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, 32);
  g.addColorStop(0, '#e2b64c');
  g.addColorStop(0.5, '#c9993a');
  g.addColorStop(1, '#a97c2b');
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 32);
  for (let i = 0; i < 64; i++) {
    c.fillStyle = i % 4 === 0 ? 'rgba(60,42,12,0.85)' : 'rgba(60,42,12,0.42)';
    c.fillRect(i * 8 + 6.4, 0, i % 4 === 0 ? 2.4 : 1.3, 32);
  }
  return cv;
}

/* ---------- Pales de ventilateur (surface vrillée fermée, 7 pales) ---------- */
function makeBladeGeometry({ n, r0, r1, chord0, chord1, sweep, thick0, thick1, pitch0, pitch1, layers = 5, stations = 6 }) {
  const top = layers, bot = layers - 2, P = top + bot;
  const pos = [], idx = [];
  for (let b = 0; b < n; b++) {
    const base = pos.length / 3;
    const th0 = (b * Math.PI * 2) / n;
    for (let i = 0; i < stations; i++) {
      const t = i / (stations - 1);
      const r = r0 + (r1 - r0) * t;
      const theta = th0 + sweep * Math.pow(t, 1.12);
      const c = chord0 + (chord1 - chord0) * t;
      const th = thick0 + (thick1 - thick0) * t;
      const pitch = pitch0 + (pitch1 - pitch0) * t;
      for (let s = 0; s < P; s++) {
        let u, side;
        if (s < top) { u = -0.5 + s / (top - 1); side = 1; }
        else { const k = s - top + 1; u = 0.5 - k / (top - 1); side = -1; }
        const prof = 0.16 + 0.84 * Math.sqrt(Math.max(0, 1 - Math.pow(2 * u, 2)));
        const a = theta + (u * c) / r;
        const z = pitch * u * c + side * 0.5 * th * prof;
        pos.push(Math.cos(a) * r, Math.sin(a) * r, z);
      }
    }
    for (let i = 0; i < stations - 1; i++) {
      for (let s = 0; s < P; s++) {
        const s2 = (s + 1) % P;
        const a = base + i * P + s, b2 = base + i * P + s2;
        const c2 = base + (i + 1) * P + s2, d = base + (i + 1) * P + s;
        idx.push(a, d, b2, b2, d, c2);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.scale(MM, MM, MM);
  return g;
}

/* ---------- Silhouettes (mm, plan XY) ---------- */
const FAN_XS = [-108, 0, 108];
const FAN_Y = 5;
const FAN_R = 52.6;

// cadre avant : pourtour « picture frame » anguleux, coin droit chanfreiné
const FRAME_OUTER = [
  [-173, 62], [-167, 68], [144, 68], [179.2, 39.8], [179.2, -37], [158.5, -58],
  [-168, -58], [-173, -53],
];
const FRAME_INNER = [
  [-166.3, 55.5], [-160.5, 61.3], [141.5, 61.3], [172.4, 35.2], [172.4, -31.5],
  [152.8, -52.4], [-161.3, -52.4], [-166.3, -47.2],
];
const VENT_TOP = [[130, 62.6], [144, 65.4], [159, 51.5]];
const VENT_BOT = [[156, -54.8], [168.5, -48.2], [160, -46]];
const STRUT = [[31, 67.4], [46.5, 67.4], [62.5, 55.5], [53, 47.8], [36.5, 58.5]];

// backplate : coins chanfreinés, découpe réelle du 4e ventilateur
const BACK_OUTER = [
  [-174, 61], [-168.5, 66.5], [145, 66.5], [179.2, 34], [179.2, -30], [155, -56],
  [-170, -56], [-174, -51],
];
const BACK_FAN = { x: 112, y: 5, r: 52.4 };

/* ---------- Modèle ---------- */
export async function createGpuModel() {
  const gpu = new THREE.Group();
  gpu.name = 'GPU_ASUS_ROG_Astral_RTX_5090';

  /* ---- Matériaux ---- */
  const matFrame = new THREE.MeshStandardMaterial({ color: 0x282c31, metalness: 0.72, roughness: 0.5 });
  const matSilver = new THREE.MeshStandardMaterial({ color: 0x8f959d, metalness: 0.85, roughness: 0.38 });
  const matAccent = new THREE.MeshStandardMaterial({ color: 0x1e2126, metalness: 0.78, roughness: 0.48 });
  const matBack = new THREE.MeshStandardMaterial({ color: 0x272b30, metalness: 0.8, roughness: 0.48 });
  const matFin = new THREE.MeshStandardMaterial({ color: 0x22262b, metalness: 0.85, roughness: 0.38 });
  const matSteel = new THREE.MeshStandardMaterial({ color: 0xb4b9bf, metalness: 0.95, roughness: 0.27 });
  const matChrome = new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: 1.0, roughness: 0.16 });
  const matBlades = new THREE.MeshStandardMaterial({ color: 0x2b2e33, metalness: 0.28, roughness: 0.44 });
  const matBlack = new THREE.MeshStandardMaterial({ color: 0x0b0c0f, metalness: 0.35, roughness: 0.55 });
  const matRim = new THREE.MeshStandardMaterial({ color: 0x141619, metalness: 0.55, roughness: 0.48 });
  const matWell = new THREE.MeshStandardMaterial({ color: 0x0d0f12, metalness: 0.35, roughness: 0.58, side: THREE.DoubleSide });
  const matGrip = new THREE.MeshStandardMaterial({ color: 0x15171a, metalness: 0.55, roughness: 0.4 });
  const matPcb = new THREE.MeshStandardMaterial({ color: 0x0b0f14, metalness: 0.3, roughness: 0.6 });
  const matGold = new THREE.MeshStandardMaterial({ map: tex(makePcieTexture()), metalness: 0.95, roughness: 0.24 });

  const matBackTex = new THREE.MeshStandardMaterial({ map: tex(makeBackplateTexture()), metalness: 0.55, roughness: 0.5 });
  const matPlateDecal = new THREE.MeshStandardMaterial({ map: tex(makePlateTexture()), metalness: 0.72, roughness: 0.42 });
  const matPcbWin = new THREE.MeshStandardMaterial({ map: tex(makePcbWindowTexture()), metalness: 0.5, roughness: 0.45 });
  const matRing = new THREE.MeshStandardMaterial({ map: tex(makeRingTexture()), metalness: 0.9, roughness: 0.28 });
  const matHub = new THREE.MeshStandardMaterial({ map: tex(makeHubTexture()), metalness: 0.5, roughness: 0.34 });
  const rgbTex = tex(makeRgbTexture(false));
  const rgbTextTex = tex(makeRgbTexture(true));
  const matRgb = new THREE.MeshStandardMaterial({
    color: 0x101014, metalness: 0.1, roughness: 0.3,
    emissive: new THREE.Color('#ffffff'), emissiveMap: rgbTex, emissiveIntensity: 2.2,
  });
  const matRgbTop = new THREE.MeshStandardMaterial({
    color: 0x101014, metalness: 0.1, roughness: 0.3,
    map: rgbTextTex, emissive: new THREE.Color('#ffffff'), emissiveMap: rgbTextTex, emissiveIntensity: 2.0,
  });
  const matGeforce = new THREE.MeshStandardMaterial({
    map: tex(makeGeforceTexture()), transparent: true, metalness: 0.5, roughness: 0.35, depthWrite: false,
  });
  const matPins = new THREE.MeshStandardMaterial({ map: tex(makePinTexture()), metalness: 0.4, roughness: 0.5 });

  const add = (geo, mat, name) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    if (name) m.name = name;
    gpu.add(m);
    return m;
  };

  /* ---- 1. Dissipateur : peigne d'ailettes + caloducs ---- */
  {
    const fins = [];
    const n = 64;
    for (let i = 0; i < n; i++) {
      const x = -169 + (344 * i) / (n - 1);
      fins.push(boxMM(0.62, 117, 49, x, 4.5, -3));
    }
    add(mergeGeometries(fins, false), matFin, 'Ailettes');
    add(boxMM(338, 112, 10, 2.5, 5, -22), matBlack, 'Bloc_ailettes');
    const pipes = [];
    for (const [py, pz] of [[63.6, -23], [63.6, 18]]) {
      const pg = new THREE.CylinderGeometry(2.4 * MM, 2.4 * MM, 342 * MM, 10);
      pg.rotateZ(Math.PI / 2);
      pg.translate(2 * MM, py * MM, pz * MM);
      pipes.push(pg);
    }
    add(mergeGeometries(pipes, false), matChrome, 'Caloducs');
  }

  /* ---- 2. Façade : cadre gunmetal ajouré + platine argentée + montant ---- */
  {
    // cadre « picture frame » : trou central = contour de la platine, + 2 ouïes
    const frame = polToShape(FRAME_OUTER);
    frame.holes.push(polyPath(FRAME_INNER), polyPath(VENT_TOP), polyPath(VENT_BOT));
    add(extrudePlate(frame, 5.4, 1.0, 28.3, 8, 1), matFrame, 'Cadre_avant');
    // montant diagonal entre les ventilateurs 2 et 3 (relief sombre sur la platine)
    add(extrudePlate(polToShape(STRUT), 1.0, 0.65, 33.4, 8, 1), matFrame, 'Montant_avant');

    // platine argentée percée des 3 ouvertures de ventilateurs
    const plate = polToShape(FRAME_INNER);
    for (const fx of FAN_XS) plate.holes.push(circlePath(fx, FAN_Y, FAN_R));
    add(extrudePlate(plate, 1.4, 0.45, 33.2, 16, 1), matSilver, 'Platine_argentee');
    // décor gravé de la platine (badge ROG, arcs, lignes de panneaux)
    const decoShape = polToShape(FRAME_INNER);
    for (const fx of FAN_XS) decoShape.holes.push(circlePath(fx, FAN_Y, FAN_R));
    const deco = new THREE.ShapeGeometry(decoShape, 20);
    planarUV(deco, -172, 180, -58, 68);
    deco.scale(MM, MM, MM);
    const decoMesh = add(deco, matPlateDecal, 'Platine_decor');
    decoMesh.position.z = 35.52 * MM;
    decoMesh.castShadow = false;
  }

  /* ---- 3. Ventilateurs Axial-Tech : 3 face avant + 1 dans la backplate ---- */
  const gBlades = makeBladeGeometry({
    n: 7, r0: 14.4, r1: 50.9, chord0: 12, chord1: 30, sweep: 0.6,
    thick0: 3.0, thick1: 1.5, pitch0: 0.1, pitch1: 0.2,
  });
  const gHubCyl = new THREE.CylinderGeometry(15.2 * MM, 15.2 * MM, 6.4 * MM, 32);
  gHubCyl.rotateX(Math.PI / 2);
  gHubCyl.translate(0, 0, 0.9 * MM);
  const gHubCap = new THREE.CircleGeometry(13.9 * MM, 32);
  const gHubRing = new THREE.TorusGeometry(14.9 * MM, 0.75 * MM, 8, 40);
  gHubRing.translate(0, 0, 4.1 * MM);
  const gFanLip = new THREE.TorusGeometry(52.25 * MM, 1.1 * MM, 8, 64);
  gFanLip.translate(0, 0, 3.95 * MM);
  const gWell = new THREE.CylinderGeometry(52.4 * MM, 52.4 * MM, 9 * MM, 56, 1, true);
  gWell.rotateX(Math.PI / 2);
  gWell.translate(0, 0, -7.2 * MM);
  const gMotor = new THREE.CylinderGeometry(13.4 * MM, 13.4 * MM, 6 * MM, 24);
  gMotor.rotateX(Math.PI / 2);
  gMotor.translate(0, 0, -2.6 * MM);
  const strutParts = [];
  for (let i = 0; i < 4; i++) {
    const s = boxMM(39, 2.6, 4.4, 32.5, 0, 0);
    s.rotateZ(Math.PI / 4 + (i * Math.PI) / 2);
    s.translate(0, 0, -5.4 * MM);
    strutParts.push(s);
  }
  const gStruts = mergeGeometries(strutParts, false);

  function makeFan(name) {
    const fan = new THREE.Group();
    fan.name = name;
    const rotor = new THREE.Group();
    rotor.name = `Rotor_${name}`;
    const blades = new THREE.Mesh(gBlades, matBlades);
    blades.name = `${name}_Pales`;
    blades.castShadow = true;
    rotor.add(blades);
    const hubm = new THREE.Mesh(gHubCyl, matGrip);
    hubm.name = `${name}_Moyeu`;
    rotor.add(hubm);
    const cap = new THREE.Mesh(gHubCap, matHub);
    cap.name = `${name}_Logo`;
    cap.position.z = 4.12 * MM;
    rotor.add(cap);
    const hring = new THREE.Mesh(gHubRing, matChrome);
    hring.name = `${name}_Cerclage`;
    rotor.add(hring);
    fan.add(rotor);
    const lip = new THREE.Mesh(gFanLip, matSteel);
    lip.name = `${name}_Cadre`;
    fan.add(lip);
    const well = new THREE.Mesh(gWell, matWell);
    well.name = `${name}_Puits`;
    fan.add(well);
    const motor = new THREE.Mesh(gMotor, matRim);
    motor.name = `${name}_Stator`;
    fan.add(motor);
    const struts = new THREE.Mesh(gStruts, matRim);
    struts.name = `${name}_Branches`;
    fan.add(struts);
    return fan;
  }
  FAN_XS.forEach((fx, i) => {
    const f = makeFan(`GPU${i + 1}`);
    f.position.set(fx * MM, FAN_Y * MM, 30.8 * MM);
    gpu.add(f);
  });
  const f4 = makeFan('GPU4');
  f4.position.set(BACK_FAN.x * MM, BACK_FAN.y * MM, -32.4 * MM);
  f4.rotation.y = Math.PI;
  gpu.add(f4);

  /* ---- Anneaux argentés usinés et gravés (3e ventilateur avant + ventilateur arrière) ---- */
  function ringGeo(rIn = 53.2, rOut = 58.2) {
    const g = new THREE.RingGeometry(rIn * MM, rOut * MM, 80, 1);
    const pos = g.attributes.position, uv = g.attributes.uv;
    const R = rOut * MM;
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, 0.5 + pos.getX(i) / (2 * R), 0.5 + pos.getY(i) / (2 * R));
    }
    return g;
  }
  function addEngravedRing(name, cx, cy, z, faceBack) {
    const grp = new THREE.Group();
    grp.name = name;
    const rOut = 59.2, rIn = 52.85;
    const face = new THREE.Mesh(ringGeo(rIn + 0.05, rOut - 0.05), matRing);
    face.name = `${name}_Face`;
    face.castShadow = false;
    grp.add(face);
    const torOut = new THREE.Mesh(new THREE.TorusGeometry(rOut * MM, 0.75 * MM, 8, 80), matSteel);
    torOut.name = `${name}_Bord_externe`;
    torOut.position.z = 0.55 * MM;
    grp.add(torOut);
    const torIn = new THREE.Mesh(new THREE.TorusGeometry(rIn * MM, 0.6 * MM, 8, 80), matSteel);
    torIn.name = `${name}_Bord_interne`;
    torIn.position.z = 0.45 * MM;
    grp.add(torIn);
    const wallOut = new THREE.Mesh(new THREE.CylinderGeometry(rOut * MM, rOut * MM, 2.3 * MM, 80, 1, true), matSteel);
    wallOut.rotation.x = Math.PI / 2;
    wallOut.position.z = -1.35 * MM;
    wallOut.name = `${name}_Tranche`;
    grp.add(wallOut);
    grp.position.set(cx * MM, cy * MM, z * MM);
    if (faceBack) grp.rotation.y = Math.PI;
    gpu.add(grp);
    return grp;
  }
  addEngravedRing('Anneau_grave_avant', 108, FAN_Y, 37.0, false);
  addEngravedRing('Anneau_grave_dos', BACK_FAN.x, BACK_FAN.y, -37.0, true);

  /* ---- 4. Backplate : plaque chanfreinée + vraie découpe du ventilateur ---- */
  {
    const back = polToShape(BACK_OUTER);
    back.holes.push(circlePath(BACK_FAN.x, BACK_FAN.y, BACK_FAN.r));
    add(extrudePlate(back, 2.2, 0.45, -36.5, 16, 1), matBack, 'Backplate');
    // décor peint (GEFORCE RTX, œil ROG + ASTRAL, étiquette, lignes)
    const decoShape = polToShape(BACK_OUTER.map(([x, y]) => [-x, y]));
    decoShape.holes.push(new THREE.Path().absarc(-BACK_FAN.x, BACK_FAN.y, BACK_FAN.r, 0, Math.PI * 2, true));
    const deco = new THREE.ShapeGeometry(decoShape, 20);
    planarUV(deco, -180, 174, -58, 68);
    deco.rotateY(Math.PI);
    deco.scale(MM, MM, MM);
    const d = add(deco, matBackTex, 'Backplate_decor');
    d.position.z = -36.52 * MM;
    d.castShadow = false;
    // paroi du puits du 4e ventilateur
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(BACK_FAN.r * MM, BACK_FAN.r * MM, 3.0 * MM, 56, 1, true), matWell);
    wall.rotation.x = Math.PI / 2;
    wall.name = 'Puits_ventilateur_dos';
    wall.position.set(BACK_FAN.x * MM, BACK_FAN.y * MM, -34.9 * MM);
    gpu.add(wall);
  }

  /* ---- 5. Patte de rétention en H + fenêtre MLCC + vis de backplate ---- */
  {
    const parts = [];
    const frame = polToShape([[-65, -26], [1, -26], [1, 38], [-65, 38]]);
    frame.holes.push(roundedRectPath(-32, 6, 34, 30, 3));
    parts.push(extrudePlate(frame, 0.9, 0.4, -37.7, 4, 1));
    for (const [ax, ay] of [[-58, 38], [-6, 38], [-58, -26], [-6, -26]]) {
      const s = roundedRect(new THREE.Shape(), ax, ay, 18, 17, 4);
      parts.push(extrudePlate(s, 0.9, 0.4, -37.7, 4, 1));
    }
    add(mergeGeometries(parts, false), matGrip, 'Patte_retention');
    const win = new THREE.Mesh(new THREE.PlaneGeometry(33.4 * MM, 29.4 * MM), matPcbWin);
    win.name = 'Fenetre_MLCC';
    win.position.set(-32 * MM, 6 * MM, -36.56 * MM);
    win.rotation.y = Math.PI;
    gpu.add(win);
  }

  // vis (face avant : 2 × 4 autour des ventilateurs 1 et 2 ; dos : pourtour + patte)
  const gScrewHead = new THREE.CylinderGeometry(2.3 * MM, 2.3 * MM, 0.8 * MM, 14);
  gScrewHead.rotateX(Math.PI / 2);
  const gScrewSlotA = boxMM(3.0, 0.42, 0.16);
  const gScrewSlotB = boxMM(0.42, 3.0, 0.16);
  function addScrewSet(points, z, headMat, dir = 1) {
    const heads = [], sa = [], sb = [];
    for (const [x, y] of points) {
      heads.push(gScrewHead.clone().translate(x * MM, y * MM, z * MM));
      sa.push(gScrewSlotA.clone().translate(x * MM, y * MM, (z + dir * 0.43) * MM));
      sb.push(gScrewSlotB.clone().translate(x * MM, y * MM, (z + dir * 0.43) * MM));
    }
    const hm = add(mergeGeometries(heads, false), headMat, 'Vis_tetes');
    hm.castShadow = false;
    const sm = add(mergeGeometries([...sa, ...sb], false), matBlack, 'Vis_fentes');
    sm.castShadow = false;
    return hm;
  }
  {
    const front = [];
    for (const fx of [-108, 0]) {
      for (const dx of [-40.5, 40.5]) for (const dy of [-35.5, 45.5]) front.push([fx + dx, FAN_Y + dy]);
    }
    addScrewSet(front, 35.95, matSteel);
    for (const [x, y] of [[-169.8, 58.3], [-169.8, -48.5]]) addScrewSet([[x, y]], 35.95, matSteel);
    for (const [x, y] of [[177, 30], [177, -28], [164.5, -44]]) addScrewSet([[x, y]], 35.95, matSteel);
  }
  {
    const back = [[-168, 58], [-168, -47], [-140, 63], [-84, 63], [-20, 63], [40, 63], [70, -52], [172, 25], [167, -41]];
    addScrewSet(back, -36.95, matSteel, -1);
    addScrewSet([[-58, 38], [-6, 38], [-58, -26], [-6, -26]], -38.1, matSteel, -1);
    addScrewSet([[-163, 62.5], [168.5, 29], [163, -41]], -36.95, matSteel, -1);
  }

  /* ---- 6. Arête haute : barre ARGB côté dos, texte GEFORCE RTX, connecteurs ---- */
  {
    // logement ARGB (sur le bord haut de la backplate, au-dessus des ailettes)
    const housing = polToShape([
      [-64, 60.2], [-58, 63], [-54, 70.8], [162, 70.8], [166, 67.6], [170, 60.2], [170, 57.2], [-64, 57.2],
    ]);
    add(extrudePlate(housing, 6.0, 0.7, -31.2, 8), matAccent, 'Logement_RGB');
    const top = new THREE.Mesh(new THREE.PlaneGeometry(214 * MM, 3.3 * MM), matRgbTop);
    top.name = 'Barre_ARGB';
    top.position.set(53 * MM, 70.86 * MM, -26.2 * MM);
    top.rotation.x = -Math.PI / 2;
    top.castShadow = false;
    gpu.add(top);
    const front = new THREE.Mesh(new THREE.PlaneGeometry(214 * MM, 2.1 * MM), matRgb);
    front.name = 'Barre_ARGB_face';
    front.position.set(53 * MM, 69.4 * MM, -23.72 * MM);
    front.castShadow = false;
    gpu.add(front);

    // inscription « GEFORCE RTX » + œil sur le dessus du rail avant
    const gf = new THREE.Mesh(new THREE.PlaneGeometry(45 * MM, 5.15 * MM), matGeforce);
    gf.name = 'Texte_GEFORCE';
    gf.position.set(-124 * MM, 69.06 * MM, 32.0 * MM);
    gf.rotation.x = -Math.PI / 2;
    gf.castShadow = false;
    gpu.add(gf);
  }
  {
    // connecteur 12V-2x6 (boîtier chanfreiné posé sur le PCB)
    const sh = roundedRect(new THREE.Shape(), 0, 0, 23, 11.5, 2.2);
    const cg = extrudeAlongY(sh, 7.6, 0.55, 64.2, 3, 1);
    cg.translate(96 * MM, 0, -8 * MM);
    add(cg, matBlack, 'Connecteur_12V2x6');
    const pins = new THREE.Mesh(new THREE.PlaneGeometry(21 * MM, 8.6 * MM), matPins);
    pins.name = 'Connecteur_broches';
    pins.rotation.x = -Math.PI / 2;
    pins.position.set(96 * MM, 72.96 * MM, -8 * MM);
    gpu.add(pins);
    // languette
    const lsh = roundedRect(new THREE.Shape(), 0, 0, 6.2, 2.8, 1.0);
    const lg = extrudeAlongY(lsh, 2.2, 0.3, 66.6, 3, 1);
    lg.translate(84.2 * MM, 0, -8 * MM);
    add(lg, matGrip, 'Loquet_12V');
    // dual BIOS + embases FAN
    const sw = roundedRect(new THREE.Shape(), 0, 0, 8.4, 4.8, 0.9);
    const swg = extrudeAlongY(sw, 2.4, 0.3, 63.6, 3, 1);
    swg.translate(146 * MM, 0, -14 * MM);
    add(swg, matBlack, 'Switch_BIOS');
    add(boxMM(3.2, 3.6, 5.0, 146, 65.9, -12.8), matChrome, 'Levier_BIOS');
    for (const hx of [158, 169]) {
      const hs = roundedRect(new THREE.Shape(), 0, 0, 9.0, 5.4, 0.8);
      const hg = extrudeAlongY(hs, 3.0, 0.35, 63.8, 3, 1);
      hg.translate(hx * MM, 0, -14 * MM);
      add(hg, matBlack, hx === 158 ? 'Embase_FAN1' : 'Embase_FAN2');
    }
  }

  /* ---- 7. PCB, contacts PCIe dorés à pistes ---- */
  add(boxMM(270, 100, 1.6, -35, 4, -8), matPcb, 'PCB');
  {
    const cg = new THREE.BoxGeometry(89 * MM, 18 * MM, 1.6 * MM).translate(-104.5 * MM, -55 * MM, -8 * MM);
    add(cg, matPcb, 'Connecteur_PCIe');
    // peigne doré : boîte à UV recalées pour que les pistes courent le long de X
    const fg = new THREE.BoxGeometry(86 * MM, 6.2 * MM, 2.1 * MM);
    const uv = fg.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), uv.getY(i));
    fg.translate(-106 * MM, -60.2 * MM, -8 * MM);
    add(fg, matGold, 'Doigts_dores');
    add(boxMM(3.4, 8.2, 2.4, -124, -60.4, -8), matPcb, 'Cran_PCIe');
  }
  {
    const smd = [];
    for (let i = 0; i < 12; i++) smd.push(boxMM(4.2, 2.6, 3.2, -40 + i * 11, 53.2, -4.5));
    add(mergeGeometries(smd, false), matGrip, 'CMS');
  }

  /* ---- 8. Équerre inox ajourée (nid d'abeille + 5 sorties vidéo en volume) ---- */
  {
    const BR_X = -176.8; // face extérieure de l'équerre
    const plate = roundedRect(new THREE.Shape(), 0, 0, 73, 147.4, 2.6);
    // 5 ouvertures de ports : 3 DisplayPort + 2 HDMI (de haut en bas)
    const ports = [
      { y: 34, type: 'DP' }, { y: 16.5, type: 'DP' }, { y: -1, type: 'HDMI' },
      { y: -18.5, type: 'DP' }, { y: -36, type: 'HDMI' },
    ];
    for (const p of ports) plate.holes.push(roundedRectPath(-10, p.y, 15.2, 5.8, 1.5));
    // nid d'abeille (bandes haute et basse)
    const hexPath = (cx, cy, r) => {
      const p = new THREE.Path();
      for (let k = 0; k < 6; k++) {
        const a = (Math.PI / 3) * k;
        const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
        if (k) p.lineTo(x, y); else p.moveTo(x, y);
      }
      p.closePath();
      return p;
    };
    for (const sgn of [1, -1]) {
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 6; col++) {
          const cy = sgn * (47.4 + row * 4.6);
          const cz = -8 + (col - 2.5) * 5.4 + (row % 2) * 2.7;
          plate.holes.push(hexPath(cz, cy, 2.3));
        }
      }
    }
    add(extrudeAlongX(plate, 1.4, 0.35, BR_X, 6, 1), matSteel, 'Equerre_IO');
    // coques métalliques des ports (dans l'épaisseur de l'équerre)
    const shellGeos = [], cavGeos = [], tongueGeos = [];
    for (const p of ports) {
      const outer = roundedRect(new THREE.Shape(), -10, p.y, 15.0, 5.6, 1.5);
      outer.holes.push(roundedRectPath(-10, p.y, 13.2, 4.0, 0.8));
      shellGeos.push(extrudeAlongX(outer, 8.0, 0.12, -168.4, 3, 1));
      cavGeos.push(boxMM(0.5, 4.6, 13.6, -175.4, p.y, -10));
      const h = p.type === 'DP' ? 1.0 : 1.1;
      tongueGeos.push(boxMM(5.2, h, p.type === 'DP' ? 8.8 : 8.2, -173.2, p.y - 0.35, -10));
      const pinGeo = new THREE.PlaneGeometry(7.6 * MM, 0.7 * MM);
      pinGeo.rotateY(-Math.PI / 2);
      tongueGeos.push(pinGeo.translate(-170.55 * MM, (p.y - 0.35 + h / 2 + 0.02) * MM, -10 * MM));
    }
    add(mergeGeometries(shellGeos, false), matSteel, 'Ports_coques');
    add(mergeGeometries(cavGeos, false), matBlack, 'Ports_fonds');
    const tongues = add(mergeGeometries(tongueGeos, false), matGrip, 'Ports_langues');
    tongues.castShadow = false;
    // inscription verticale discrète sur la tranche libre (côté +Z)
    // patte de fixation supérieure (ployée vers +X, encoche en U)
    const tab = new THREE.Shape();
    const tz0 = 22, tz1 = 40, tx0 = BR_X, tx1 = BR_X + 19;
    tab.moveTo(tx0, -tz0);
    tab.lineTo(tx0, -tz1);
    tab.lineTo(tx1 - 3, -tz1);
    tab.quadraticCurveTo(tx1, -tz1, tx1, -tz1 + 3);
    tab.lineTo(tx1, -tz0 - 3);
    tab.quadraticCurveTo(tx1, -tz0, tx1 - 3, -tz0);
    tab.closePath();
    tab.holes.push(roundedRectPath(tx0 + 12, -(tz0 + tz1) / 2, 11, 4.6, 2.3));
    add(extrudeAlongY(tab, 1.0, 0.25, 73.9, 4, 1), matSteel, 'Patte_equerre');
  }

  return gpu;
}
