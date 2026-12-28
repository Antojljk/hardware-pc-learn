/* =====================================================================
   Modèle 3D — Lian Li O11 Vision (boîtier « aquarium » 3 faces en verre)
   ---------------------------------------------------------------------
   Échelle réelle 1:1 (1 unité = 1 m). Repère : X = largeur (304 mm),
   Y = hauteur (464,5 mm), Z = profondeur (480 mm). Faces en verre :
   avant (+Z), côté (+X) et dessus (+Y). Panneaux : arrière acier ajouré,
   côté gauche (−X) en aluminium brossé, fond acier. Pieds de 27 mm.

   Formes (d'après les photos officielles Lian Li) :
   - pieds en coin chanfreinés (profils trapézoïdaux) ;
   - profilés de cadre en aluminium anodisé aux arêtes arrondies ;
   - vitres épaisses (4 / 4 / 3 mm) aux bords adoucis, sérigraphie
     dégradée dans le coin avant-droit (clé magnétique cachée) ;
   - panneau latéral gauche en aluminium brossé avec bouton loquet ;
   - panneau arrière en tôle pliée : deux grilles nid-d'abeille rondes
     (ventilateurs), ouverture E/S, 6+1 équerres PCIe ajourées,
     ouverture alimentation, ouïes, vis à main moletées, logo ;
   - bouton power sur le montant avant gauche, bandeau d'E/S en bas.

   Contenu (montage réel type O11 Vision, 2 chambres) :
   - 8 × UNI FAN SL-INFINITY 120 (sl-inf-fan.js) : 3 sur le radiateur du
     support latéral (face +X, visibles à travers la vitre), 3 sur le
     berceau du fond (souffle vers le haut), 2 à l'arrière (extraction,
     face miroir vers l'extérieur) ;
   - watercooling Galahad II LCD 360 (cooler-model.js) : radiateur 400 mm
     vertical monté contre le plateau carte mère dans la découpe du support
     latéral (z 111..235), 3 ventilateurs face vitre, bloc pompe sur le
     socket avec écran « CPU 58 °C » et bandes ARGB, 2 tuyaux tressés vers
     le bas du réservoir haut du radiateur ;
   - carte mère ATX (texture PCB, socket AM5, VRM, fentes DIMM/PCIe, cache
     E/S, chipset, connecteurs 24-pin / 8-pin) + SSD Samsung 990 PRO dans
     l'emplacement M.2_1, juste au-dessus de la carte graphique ;
   - carte graphique ASUS ROG Astral RTX 5090 (gpu-model.js), montée à
     l'horizontale dans la fente x16 (doigts dorés dans le connecteur),
     équerre à l'arrière dans les 4 équerres PCIe du haut, dos vers le haut,
     arête ARGB vers la vitre ;
   - kit mémoire Corsair Vengeance RGB (ram-model.js) dans les fentes ;
   - alimentation ROG Thor 1000W (psu-model.js) debout dans la 2ᵉ chambre,
     face AC vers l'arrière, panneau d'affichage vers le haut, cage disques
     au-dessus ;
   - faisceaux tressés 24-pin, 8-pin EPS et 12V-2x6 vers les passe-câbles,
     cage disques et câbles d'alimentation dans la 2ᵉ chambre ;
   - bandeau d'E/S façade (bouton power, USB, audio) en bas à droite.
   ===================================================================== */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createSlInfFan, SL_INF_DIMENSIONS } from './sl-inf-fan.js';
import { createGpuModel } from './gpu-model.js';
import { createRamKit } from './ram-model.js';
import { createCoolerPump, createCoolerRadiator } from './cooler-model.js';
import { createPsuModel } from './psu-model.js';
import { createSsdModel } from './ssd-model.js';

const MM = 0.001;

export const DIMENSIONS = {
  largeur: 304,
  hauteur: 464.5,
  profondeur: 480,
  pieds: 27,
  ventilateurs: { nombre: 8, ...SL_INF_DIMENSIONS },
  carteMere: 'ATX 305 × 244 mm',
  radiateurLateral: '360 mm (3 × 120)',
};

/* ---------- Outils ---------- */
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
/* Générateur pseudo-aléatoire déterministe (textures reproductibles) */
function rng(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/* Boîte simple (indexée, 12 triangles) pour les petites pièces */
function cbox(w, h, d, x = 0, y = 0, z = 0) {
  return new THREE.BoxGeometry(w * MM, h * MM, d * MM).translate(x * MM, y * MM, z * MM);
}
/* Boîte aux arêtes arrondies (toutes dimensions en mm) — segments = 1 : chanfrein adouci */
function rbox(w, h, d, r = 1.2, x = 0, y = 0, z = 0, seg = 1) {
  const rr = Math.max(0.02, Math.min(r, Math.min(w, h, d) / 2 - 0.02));
  const g = new RoundedBoxGeometry(w * MM, h * MM, d * MM, seg, rr * MM);
  g.translate(x * MM, y * MM, z * MM);
  return g;
}
/* Cylindre d'axe Z (mm) */
function cylZ(r, len, x, y, z, seg = 14, rTop = r) {
  const g = new THREE.CylinderGeometry(rTop * MM, r * MM, len * MM, seg);
  g.rotateX(Math.PI / 2);
  g.translate(x * MM, y * MM, z * MM);
  return g;
}

/* --- Contours arrondis (coordonnées mm, converties en mètres) --- */
function rrPoints(cx, cy, w, h, r, seg = 6) {
  const x = cx - w / 2, y = cy - h / 2;
  const R = Math.min(r, w / 2, h / 2);
  const pts = [];
  const arc = (ax, ay, a0, a1) => {
    for (let i = 0; i <= seg; i++) {
      const a = a0 + (a1 - a0) * (i / seg);
      pts.push([ax + Math.cos(a) * R, ay + Math.sin(a) * R]);
    }
  };
  arc(x + w - R, y + R, -Math.PI / 2, 0);
  arc(x + w - R, y + h - R, 0, Math.PI / 2);
  arc(x + R, y + h - R, Math.PI / 2, Math.PI);
  arc(x + R, y + R, Math.PI, Math.PI * 1.5);
  return pts;
}
function roundRectShape(cx, cy, w, h, r) {
  const s = new THREE.Shape();
  rrPoints(cx, cy, w, h, r).forEach(([px, py], i) => (i ? s.lineTo(px * MM, py * MM) : s.moveTo(px * MM, py * MM)));
  s.closePath();
  return s;
}
function roundRectHole(cx, cy, w, h, r) {
  const p = new THREE.Path();
  rrPoints(cx, cy, w, h, r).slice().reverse().forEach(([px, py], i) => (i ? p.lineTo(px * MM, py * MM) : p.moveTo(px * MM, py * MM)));
  p.closePath();
  return p;
}
function circleShape(cx, cy, r, seg = 40) {
  const s = new THREE.Shape();
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
    i ? s.lineTo(px * MM, py * MM) : s.moveTo(px * MM, py * MM);
  }
  s.closePath();
  return s;
}
function circleHole(cx, cy, r, seg = 40) {
  const p = new THREE.Path();
  for (let i = 0; i <= seg; i++) {
    const a = -(i / seg) * Math.PI * 2;
    const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
    i ? p.lineTo(px * MM, py * MM) : p.moveTo(px * MM, py * MM);
  }
  p.closePath();
  return p;
}
function ringShape(cx, cy, rOut, rIn) {
  const s = circleShape(cx, cy, rOut, 32);
  s.holes.push(circleHole(cx, cy, rIn, 32));
  return s;
}
function rrFrameShape(cx, cy, wOut, hOut, rOut, wIn, hIn, rIn) {
  const s = roundRectShape(cx, cy, wOut, hOut, rOut);
  s.holes.push(roundRectHole(cx, cy, wIn, hIn, rIn));
  return s;
}
/* Extrusion centrée en Z (mm). Le biseau agrandit le contour de bevelS
   et rétrécit les trous d'autant (bords chanfreinés des deux côtés). */
function extrudeC(shape, depth, bevelT = 0, bevelS = 0, bevelSeg = 2, curveSeg = 12) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: depth * MM,
    steps: 1,
    bevelEnabled: bevelT > 0,
    bevelThickness: bevelT * MM,
    bevelSize: bevelS * MM,
    bevelSegments: bevelSeg,
    curveSegments: curveSeg,
  });
  g.translate(0, 0, -(depth * MM) / 2);
  return g;
}

function setBasis(obj, ex, ey, ez) {
  const m = new THREE.Matrix4().makeBasis(
    new THREE.Vector3(...ex), new THREE.Vector3(...ey), new THREE.Vector3(...ez),
  );
  obj.quaternion.setFromRotationMatrix(m);
}

/* ---------- Textures ---------- */
/** Métal brossé (stries horizontales, raccord gauche/droite). */
function makeBrushedCanvas(seed, base, amp, w = 192, h = 192) {
  const cv = canvas(w, h);
  const c = cv.getContext('2d');
  const rnd = rng(seed);
  const g = c.createLinearGradient(0, 0, 0, h);
  const hi = base.map((v) => Math.min(255, Math.round(v + amp * 0.5)));
  const lo = base.map((v) => Math.max(0, Math.round(v - amp * 0.5)));
  g.addColorStop(0, `rgb(${hi.join(',')})`);
  g.addColorStop(0.45, `rgb(${base.join(',')})`);
  g.addColorStop(1, `rgb(${lo.join(',')})`);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < h * 11; i++) {
    const y = Math.floor(rnd() * h) + 0.5;
    const light = rnd() < 0.5;
    const a = 0.008 + rnd() * 0.026;
    const x0 = rnd() * w;
    const len = 24 + rnd() * w * 0.7;
    c.strokeStyle = light ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a * 1.15})`;
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(x0, y);
    c.lineTo(x0 + len, y);
    c.stroke();
    if (x0 + len > w) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(x0 + len - w, y);
      c.stroke();
    }
  }
  return cv;
}

/** Grille nid-d'abeille (trous hexagonaux, lèvre éclairée en haut à gauche). */
function makeHoneyCanvas(wPx, hPx, cols, seed = 7) {
  const cv = canvas(wPx, hPx);
  const c = cv.getContext('2d');
  const rnd = rng(seed);
  const bg = c.createLinearGradient(0, 0, wPx, hPx);
  bg.addColorStop(0, '#3a3f45');
  bg.addColorStop(0.5, '#2c3036');
  bg.addColorStop(1, '#24272c');
  c.fillStyle = bg;
  c.fillRect(0, 0, wPx, hPx);
  const sx = wPx / cols;
  const rows = Math.max(1, Math.round(hPx / (sx * 0.866)));
  const sy = hPx / rows;
  const R = Math.min(sx * 0.5, sy * 0.58);
  const hexAt = (cx, cy, rad) => {
    c.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = Math.PI / 6 + (k * Math.PI) / 3;
      const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
      if (k === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
  };
  for (let row = -1; row <= rows; row++) {
    for (let col = -1; col <= cols; col++) {
      const cx = (col + (row & 1 ? 0.5 : 0)) * sx + sx / 2;
      const cy = (row + 0.5) * sy;
      hexAt(cx - R * 0.09, cy - R * 0.09, R);
      c.fillStyle = 'rgba(150,160,172,0.6)';
      c.fill();
      hexAt(cx, cy, R * 0.92);
      c.fillStyle = '#07080a';
      c.fill();
      hexAt(cx + R * 0.14, cy + R * 0.14, R * 0.6);
      c.fillStyle = '#020203';
      c.fill();
    }
  }
  return cv;
}

/** Sérigraphie de coin des vitres : dégradé sombre depuis un coin (uv 0/1). */
function makeSilkCanvas(cornerU, cornerV) {
  const S = 128;
  const cv = canvas(S, S);
  const c = cv.getContext('2d');
  const cx = cornerU * S, cy = (1 - cornerV) * S;
  const ox = (1 - cornerU) * S, oy = cornerV * S;
  const g = c.createLinearGradient(cx, cy, ox, oy);
  g.addColorStop(0, 'rgba(7,8,10,0.94)');
  g.addColorStop(0.32, 'rgba(7,8,10,0.78)');
  g.addColorStop(0.66, 'rgba(7,8,10,0.32)');
  g.addColorStop(1, 'rgba(7,8,10,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, S, S);
  // fine trame diagonale (sérigraphie)
  c.strokeStyle = 'rgba(190,200,215,0.07)';
  c.lineWidth = 1;
  for (let i = -S; i < S * 2; i += 7) {
    c.beginPath();
    c.moveTo(i, 0);
    c.lineTo(i + S, S);
    c.stroke();
  }
  return cv;
}

/** Logo « O11 VISION » (fond transparent). */
function makeLogoCanvas() {
  const W = 384, H = 48;
  const cv = canvas(W, H);
  const c = cv.getContext('2d');
  c.clearRect(0, 0, W, H);
  c.font = '700 30px "Space Grotesk", "Inter", sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#b9c0c9';
  if ('letterSpacing' in c) c.letterSpacing = '6px';
  c.fillText('O11 VISION', W / 2, H / 2 + 1);
  return cv;
}

/** Carte mère ATX vue de dessus (plan YZ, +X vers la vitre). 2 px = 1 mm. */
function makeMoboTexture() {
  const W = 610, H = 502;
  const cv = canvas(W, H);
  const c = cv.getContext('2d');
  const Z0 = 92.5, YTOP = 339; // repères monde (mm)
  const px = (z) => (Z0 - z) * 2;
  const py = (y) => (YTOP - y) * 2;
  const R = (z0, z1, y0, y1, fill) => {
    const x = px(Math.max(z0, z1)), w = Math.abs(z1 - z0) * 2;
    const y = py(Math.max(y0, y1)), h = Math.abs(y1 - y0) * 2;
    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
  };
  const RN = (z0, z1, y0, y1, rad, fill) => {
    const x = px(Math.max(z0, z1)), w = Math.abs(z1 - z0) * 2;
    const y = py(Math.max(y0, y1)), h = Math.abs(y1 - y0) * 2;
    c.fillStyle = fill;
    c.beginPath();
    c.roundRect(x, y, w, h, rad * 2);
    c.fill();
  };

  // fond PCB
  const bg = c.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0d1015');
  bg.addColorStop(0.5, '#0a0c10');
  bg.addColorStop(1, '#0c0f14');
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);

  // pistes (lignes à 45° / 90°)
  const rnd = rng(7);
  c.lineWidth = 1.4;
  for (let i = 0; i < 90; i++) {
    const z = -205 + rnd() * 290, y = 92 + rnd() * 240;
    const l1 = 6 + rnd() * 26, l2 = 4 + rnd() * 12, dir = rnd() < 0.5 ? 1 : -1;
    c.strokeStyle = rnd() < 0.3 ? 'rgba(46,70,110,0.45)' : 'rgba(26,34,48,0.85)';
    c.beginPath();
    c.moveTo(px(z), py(y));
    c.lineTo(px(z + dir * l1), py(y));
    c.lineTo(px(z + dir * l1 + l2), py(y + l2));
    c.stroke();
  }
  // points de via
  for (let i = 0; i < 70; i++) {
    const z = -205 + rnd() * 290, y = 92 + rnd() * 240;
    c.fillStyle = 'rgba(120,128,140,0.5)';
    c.beginPath(); c.arc(px(z), py(y), 1.2 + rnd() * 1.2, 0, Math.PI * 2); c.fill();
  }

  // zone socket AM5 (z −172..−108, y 206..272)
  R(-176, -104, 202, 276, '#14161a');
  R(-171, -109, 207, 271, '#1d2026');
  c.strokeStyle = '#3b4049';
  c.lineWidth = 2;
  c.strokeRect(px(-168), py(268), 56 * 2, 56 * 2);
  c.fillStyle = '#343943';
  for (let i = 0; i < 20; i++) for (let j = 0; j < 20; j++) {
    c.beginPath(); c.arc(px(-166.5 + i * 2.85), py(266.5 - j * 2.85), 0.9, 0, Math.PI * 2); c.fill();
  }
  R(-176, -170, 214, 264, '#5a606a'); // levier socket
  // étriers de refroidissement
  for (const yy of [189, 289]) {
    for (const zz of [-163, -117]) {
      c.fillStyle = '#8b9099';
      c.beginPath(); c.arc(px(zz), py(yy), 3, 0, Math.PI * 2); c.fill();
    }
  }

  // étage d'alimentation VRM le long du bord haut : selfs + condensateurs
  for (let i = 0; i < 8; i++) R(-150 + i * 9.6, -144.6 + i * 9.6, 319, 326, '#2b2f37');
  for (let i = 0; i < 13; i++) {
    c.fillStyle = '#4b515b';
    c.beginPath(); c.arc(px(-148 + i * 5.6), py(311.5), 2.2, 0, Math.PI * 2); c.fill();
  }
  // connecteur 8-pin EPS (bord haut, entre le cache E/S et le VRM)
  R(-180, -152, 328, 338, '#1a1d22');
  for (let i = 0; i < 8; i++) R(-178 + i * 3.1, -175.4 + i * 3.1, 330, 336, '#3d434d');

  // fentes DIMM (4, verticales) — barrettes réelles aux positions −62,5 / −81,5
  for (const z of [-47, -62.5, -81.5, -97]) {
    R(z - 3, z + 3, 168, 309, '#1e2127');
    R(z - 1.4, z + 1.4, 172, 305, '#333842');
    R(z - 1.1, z + 1.1, 177, 300, '#15171b');
    R(z - 3.2, z + 3.2, 163, 171, '#4a5059');
    R(z - 3.2, z + 3.2, 306, 313, '#4a5059');
  }
  // connecteur 24-pin ATX
  R(62, 71, 198, 264, '#191c21');
  for (let i = 0; i < 12; i++) { R(63.6, 66.2, 201 + i * 5, 204.4 + i * 5, '#3d434d'); R(67, 69.6, 201 + i * 5, 204.4 + i * 5, '#3d434d'); }
  // prise d'alim CPU (à côté des DIMM)
  R(72, 83, 298, 334, '#191c21');
  for (let i = 0; i < 4; i++) R(74, 81, 302 + i * 7.6, 306.5 + i * 7.6, '#3d434d');

  // fente PCIe x16 (doigts de la RTX 5090 à z −206..−117) + petite fente PCIe
  RN(-206, -116, 124.5, 131.5, 1, '#22262c');
  R(-203, -119, 126.4, 129.6, '#454b55');
  R(-112, -100, 122.5, 133.5, '#3a3f48'); // loquet
  RN(-96, -64, 100, 106.5, 1, '#22262c');
  R(-93, -67, 101.8, 104.7, '#454b55');
  // blindage M.2_2 (entre socket et PCIe) avec rainures ; M.2_1 est sous le SSD
  RN(-30, 58, 148, 172, 3, '#2a2e35');
  c.save();
  c.strokeStyle = 'rgba(90,96,106,0.55)';
  c.lineWidth = 1;
  for (let i = -30; i < 60; i += 5) {
    c.beginPath(); c.moveTo(px(i), py(172)); c.lineTo(px(i + 14), py(148)); c.stroke();
  }
  c.restore();
  c.fillStyle = 'rgba(170,178,190,0.5)';
  c.font = '600 15px "Inter", sans-serif';
  c.fillText('M.2_2  PCIe 5.0', px(46), py(155.5));
  // chipset (sous son dissipateur)
  RN(-20, 26, 100, 142, 4, '#24282f');
  // condensateurs & connecteurs divers
  for (const [z, y] of [[40, 290], [46, 290], [52, 290], [58, 290], [-130, 170], [-122, 170], [-114, 170], [-106, 170], [30, 180], [36, 180], [-190, 150], [-196, 124]]) {
    c.fillStyle = '#59606b';
    c.beginPath(); c.arc(px(z), py(y), 3.2, 0, Math.PI * 2); c.fill();
  }
  // sérigraphie
  c.fillStyle = 'rgba(190,198,210,0.5)';
  c.font = '600 14px "Inter", sans-serif';
  c.fillText('HARDWAREPC  ·  ATX  ·  PCIe 5.0', px(56), py(96));
  return cv;
}

/** Bandeau d'E/S façade (64 × 9 mm). */
function makeIoTexture() {
  const W = 256, H = 36;
  const cv = canvas(W, H);
  const c = cv.getContext('2d');
  c.fillStyle = '#0c0d10';
  c.fillRect(0, 0, W, H);
  const rnd = rng(31);
  for (let i = 0; i < 60; i++) {
    c.strokeStyle = 'rgba(255,255,255,0.03)';
    c.beginPath(); c.moveTo(0, rnd() * H); c.lineTo(W, rnd() * H); c.stroke();
  }
  // bouton power
  c.strokeStyle = '#aab1bb';
  c.lineWidth = 2.4;
  c.beginPath(); c.arc(30, 18, 8.5, -Math.PI * 0.32, Math.PI * 1.32); c.stroke();
  c.beginPath(); c.moveTo(30, 7); c.lineTo(30, 17); c.stroke();
  // 2 × USB-A
  for (const x of [66, 100]) {
    c.fillStyle = '#04050a';
    c.beginPath(); c.roundRect(x, 10, 24, 16, 2.5); c.fill();
    c.strokeStyle = '#3b4048';
    c.lineWidth = 1.6;
    c.beginPath(); c.roundRect(x, 10, 24, 16, 2.5); c.stroke();
    c.fillStyle = '#1c2a44';
    c.fillRect(x + 4, 14, 16, 3);
  }
  // USB-C
  c.fillStyle = '#04050a';
  c.beginPath(); c.roundRect(140, 13, 22, 10, 5); c.fill();
  c.strokeStyle = '#3b4048';
  c.lineWidth = 1.6;
  c.beginPath(); c.roundRect(140, 13, 22, 10, 5); c.stroke();
  // jack audio
  c.fillStyle = '#04050a';
  c.beginPath(); c.arc(184, 18, 6.5, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#4a5059';
  c.beginPath(); c.arc(184, 18, 6.5, 0, Math.PI * 2); c.stroke();
  // LED
  c.fillStyle = '#7dffb0';
  c.shadowColor = '#7dffb0'; c.shadowBlur = 6;
  c.beginPath(); c.arc(236, 18, 2.6, 0, Math.PI * 2); c.fill();
  c.shadowBlur = 0;
  return cv;
}

function makeBraidTexture() {
  const S = 64;
  const cv = canvas(S, S);
  const c = cv.getContext('2d');
  c.fillStyle = '#14161a';
  c.fillRect(0, 0, S, S);
  for (let i = -S; i < S * 2; i += 8) {
    c.strokeStyle = 'rgba(64,70,80,0.85)';
    c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(i, 0); c.lineTo(i + S, S); c.stroke();
    c.strokeStyle = 'rgba(38,42,50,0.9)';
    c.beginPath(); c.moveTo(i + S, 0); c.lineTo(i, S); c.stroke();
  }
  const t = tex(cv);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(14, 2);
  return t;
}

/* ---------- Modèle ---------- */
export async function createCaseModel() {
  const root = new THREE.Group();
  root.name = 'Boitier_LianLi_O11_Vision';

  /* ---- Matériaux ---- */
  const matFrame = new THREE.MeshStandardMaterial({ color: 0x14171b, metalness: 0.78, roughness: 0.34 }); // alu anodisé
  const matSteel = new THREE.MeshStandardMaterial({ color: 0x0e1013, metalness: 0.42, roughness: 0.52 });
  const matSteelMid = new THREE.MeshStandardMaterial({ color: 0x22262b, metalness: 0.62, roughness: 0.4 });
  const matTray = new THREE.MeshStandardMaterial({ color: 0x101216, metalness: 0.35, roughness: 0.58 });
  const matVoid = new THREE.MeshStandardMaterial({ color: 0x040506, metalness: 0.1, roughness: 0.9 });
  const matGrip = new THREE.MeshStandardMaterial({ color: 0x121417, metalness: 0.5, roughness: 0.45 });
  const matRubber = new THREE.MeshStandardMaterial({ color: 0x0a0b0d, metalness: 0.05, roughness: 0.85 });
  const matScrew = new THREE.MeshStandardMaterial({ color: 0x8d939c, metalness: 0.95, roughness: 0.3 });
  const matKnob = new THREE.MeshStandardMaterial({ color: 0x464b54, metalness: 0.9, roughness: 0.34 });
  const matPortBlue = new THREE.MeshStandardMaterial({ color: 0x1e4fb8, metalness: 0.2, roughness: 0.45 });
  const matEdgeAlu = new THREE.MeshStandardMaterial({ color: 0x565c66, metalness: 0.95, roughness: 0.22 });
  const matLogo = new THREE.MeshStandardMaterial({ map: tex(makeLogoCanvas()), transparent: true, metalness: 0.6, roughness: 0.35, depthWrite: false });
  const matSilk = (cU, cV) => new THREE.MeshStandardMaterial({
    map: tex(makeSilkCanvas(cU, cV)), transparent: true, roughness: 0.3, metalness: 0, depthWrite: false,
    side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2,
  });

  // tôle arrière : acier brossé (UV d'extrusion en mètres → répétition)
  const texRear = tex(makeBrushedCanvas(101, [40, 43, 48], 14));
  texRear.wrapS = texRear.wrapT = THREE.RepeatWrapping;
  texRear.repeat.set(13, 13);
  const matRearPlate = new THREE.MeshStandardMaterial({ map: texRear, metalness: 0.55, roughness: 0.46 });
  // panneau latéral gauche : aluminium brossé
  const texSide = tex(makeBrushedCanvas(202, [40, 44, 50], 16));
  texSide.wrapS = texSide.wrapT = THREE.RepeatWrapping;
  texSide.repeat.set(7.5, 7.5);
  const matSidePanel = new THREE.MeshStandardMaterial({ map: texSide, metalness: 0.86, roughness: 0.3 });

  // grilles nid-d'abeille
  const matHoneyFan = new THREE.MeshStandardMaterial({ map: tex(makeHoneyCanvas(240, 240, 20, 3)), metalness: 0.45, roughness: 0.5 });
  const matHoneyPsu = new THREE.MeshStandardMaterial({ map: tex(makeHoneyCanvas(150, 256, 12, 5)), metalness: 0.45, roughness: 0.5 });

  const matMobo = new THREE.MeshStandardMaterial({ map: tex(makeMoboTexture()), metalness: 0.3, roughness: 0.52 });
  const matPcb = new THREE.MeshStandardMaterial({ color: 0x0c0e11, metalness: 0.25, roughness: 0.58 });
  const matShroud = new THREE.MeshStandardMaterial({ color: 0x0f1114, metalness: 0.4, roughness: 0.48 });
  const matFinsBlock = new THREE.MeshStandardMaterial({ color: 0x1c2027, metalness: 0.6, roughness: 0.42 });
  const matTube = new THREE.MeshStandardMaterial({ map: makeBraidTexture(), metalness: 0.15, roughness: 0.72 });
  const matGlass = new THREE.MeshPhysicalMaterial({
    color: 0xa9c6d9, metalness: 0.0, roughness: 0.045, transparent: true, opacity: 0.075,
    clearcoat: 1.0, clearcoatRoughness: 0.04, envMapIntensity: 1.8, side: THREE.DoubleSide, depthWrite: false,
  });
  // tranche du verre : plus opaque, légèrement verte (verre trempé)
  const matGlassEdge = new THREE.MeshPhysicalMaterial({
    color: 0x8fb9b6, metalness: 0.0, roughness: 0.06, transparent: true, opacity: 0.4,
    clearcoat: 1.0, clearcoatRoughness: 0.04, envMapIntensity: 2.0, side: THREE.DoubleSide, depthWrite: false,
  });
  const matIo = new THREE.MeshStandardMaterial({ map: tex(makeIoTexture()), metalness: 0.3, roughness: 0.45 });

  const add = (geo, mat, name, parent = root, cast = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast;
    m.receiveShadow = true;
    if (name) m.name = name;
    parent.add(m);
    return m;
  };
  const addPlane = (w, h, mat, x, y, z, rx = 0, ry = 0, rz = 0, name = '', parent = root) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w * MM, h * MM), mat);
    m.rotation.set(rx, ry, rz);
    m.position.set(x * MM, y * MM, z * MM);
    if (name) m.name = name;
    parent.add(m);
    return m;
  };

  /* ===================== 1. Coque / structure ===================== */
  // --- Pieds trapézoïdaux chanfreinés (27 mm) ---
  {
    const shape = new THREE.Shape();
    const pts = [[-34, 25.6], [34, 25.6], [29, 19], [24.5, 6.5], [20, 1.4], [-20, 1.4], [-24.5, 6.5], [-29, 19]];
    pts.forEach(([px, py], i) => (i ? shape.lineTo(px * MM, py * MM) : shape.moveTo(px * MM, py * MM)));
    shape.closePath();
    const foot = extrudeC(shape, 39, 1.4, 1.4, 2, 4); // épaisseur 39 + 2,8 ; hauteur ≈ 26,5 mm
    foot.rotateY(Math.PI / 2); // extrusion suivant X ; x du profil → −Z
    const parts = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const g = foot.clone();
      g.translate(sx * 112 * MM, 0.5 * MM, sz * 190 * MM); // posé sur y = 0, dessous au niveau des panneaux (y = 27)
      parts.push(g);
    }
    add(mergeGeometries(parts, false), matFrame, 'Pieds');
  }

  // --- Fond : plateau acier + ouïes + cadre du bracke de ventilateurs bas ---
  add(rbox(300, 3, 474, 1.2, 0, 29, 0), matSteel, 'Fond');
  {
    // ouïes oblongues à l'avant et à l'arrière du fond
    const slots = [];
    for (const z of [213, -213]) {
      for (const x of [-124, -92, -60, -28, 4, 36, 68, 100]) slots.push(cbox(24, 0.7, 5.6, x, 30.65, z));
    }
    add(mergeGeometries(slots, false), matVoid, 'Ouies_fond');
    // cadre surélevé (bracket) autour des 3 ventilateurs du bas
    const rails = [
      rbox(6, 4.2, 390, 1.5, -24.5, 32.1, 0),
      rbox(6, 4.2, 390, 1.5, 104.5, 32.1, 0),
      rbox(135, 4.2, 6, 1.5, 40, 32.1, -191),
      rbox(135, 4.2, 6, 1.5, 40, 32.1, 191),
    ];
    add(mergeGeometries(rails, false), matFrame, 'Cadre_ventilos_bas');
  }

  // --- Ceintures basses arrondies (sous les vitres) ---
  add(rbox(304, 7, 5.2, 1.8, 0, 31, 237.4), matFrame, 'Ceinture_basse_avant');
  add(rbox(5.2, 7, 476, 1.8, 149.4, 31, -0.4), matFrame, 'Ceinture_basse_cote');
  add(rbox(304, 7, 5, 1.8, 0, 31, -237.6), matFrame, 'Ceinture_basse_arriere');

  // --- Montant avant gauche (alu, arêtes arrondies) + bouton power ---
  add(rbox(5.5, 437.5, 5.5, 1.9, -149.2, 245.75, 237.2), matFrame, 'Arete_avant_gauche');
  {
    const rim = cylZ(4.5, 1.2, -149.2, 46, 240.35, 20);
    add(rim, matSteelMid, 'Bouton_power_cerne');
    const btn = cylZ(3.3, 1.6, -149.2, 46, 240.8, 20);
    add(btn, matGrip, 'Bouton_power');
    const reset = cylZ(1.1, 0.8, -149.2, 57, 240.25, 10);
    add(reset, matVoid, 'Bouton_reset');
  }
  // --- Montant arrière côté vitre (habillage alu) ---
  add(rbox(5.2, 437.5, 4.6, 1.6, 149.4, 245.75, -237.7), matFrame, 'Montant_arriere_droit');
  // --- Clé de coin (support magnétique caché derrière la sérigraphie) ---
  add(rbox(11, 22, 11, 2.4, 143.2, 446, 231.5), matFrame, 'Cle_coin');

  /* ===================== 2. Panneau latéral gauche (−X) ===================== */
  {
    // aluminium brossé, bords adoucis : 478 (Z) × 434,2 (Y) × 4 mm
    const shape = roundRectShape(0, 0, 477, 433.2, 4);
    const g = extrudeC(shape, 2.6, 0.7, 0.7, 2, 10);
    g.rotateY(Math.PI / 2); // épaisseur suivant X ; x du profil → −Z
    g.translate(-149.9 * MM, 244.3 * MM, 0.8 * MM);
    add(g, [matSidePanel, matEdgeAlu], 'Panneau_gauche');
    // bouton loquet (petite touche plastique près du bord arrière haut)
    add(rbox(1.4, 8.5, 17, 0.6, -152.3, 441, -196), matGrip, 'Loquet_panneau_gauche');
    add(cbox(1.6, 1.2, 11, -152.35, 441, -196), matSteelMid, 'Loquet_temoin');
    // vis à main arrière (maintien du panneau, côté arrière)
    add(mergeGeometries([
      cylZ(5.2, 2.8, -146.5, 440, -241.1, 16),
      cylZ(6.6, 1.0, -146.5, 440, -240.5, 18),
    ], false), matKnob, 'Vis_main_gauche');
  }

  /* ===================== 3. Panneau arrière (−Z) ===================== */
  {
    const rear = new THREE.Group();
    rear.name = 'Panneau_arriere';
    root.add(rear);

    // Repères des découpes (mm), alignés sur le contenu : carte mère (E/S à x −41..+1,
    // y 185..331), carte graphique en 4 slots (y 79..159), alimentation debout dans la
    // 2ᵉ chambre (x −136..−50, y 31..184), 2 ventilateurs arrière côté vitre.
    const fanA = { x: 70, y: 372.1, r: 57 };   // ventilateur arrière haut
    const fanB = { x: 70, y: 250.0, r: 57 };   // ventilateur arrière bas
    const io = { x: -21, y: 258, w: 44, h: 146, r: 4 };     // ouverture E/S carte mère
    const psu = { x: -93, y: 107.5, w: 90, h: 154, r: 4 };  // ouverture alimentation
    const slotY = [148.6, 128.3, 108.0, 87.7, 67.4, 47.0]; // 6 équerres PCIe (la CG en occupe 4 en haut)

    // Tôle pliée ajourée (extrusion avec trous réels, bords chanfreinés)
    const plate = roundRectShape(0, 245.75, 303, 436.5, 3); // + biseau 0,5 → 304 × 437,5
    plate.holes.push(circleHole(fanA.x, fanA.y, fanA.r, 40));
    plate.holes.push(circleHole(fanB.x, fanB.y, fanB.r, 40));
    plate.holes.push(roundRectHole(io.x, io.y, io.w, io.h, io.r));
    plate.holes.push(roundRectHole(psu.x, psu.y, psu.w, psu.h, psu.r));
    const plateGeo = extrudeC(plate, 2.6, 0.5, 0.5, 2, 18);
    plateGeo.translate(0, 0, -238.2 * MM); // face extérieure à z = −240,0
    add(plateGeo, [matRearPlate, matSteelMid], 'Tole_arriere', rear);

    // Grilles nid-d'abeille rondes (ventilateurs) + lunettes en relief
    const zBack = -238.72;
    for (const f of [fanA, fanB]) {
      const disc = new THREE.CircleGeometry((f.r + 1.6) * MM, 44);
      disc.rotateY(Math.PI);
      disc.translate(f.x * MM, f.y * MM, zBack * MM);
      add(disc, matHoneyFan, 'Grille_ventilo_arriere', rear);
    }
    const rings = [];
    for (const f of [fanA, fanB]) {
      const g = extrudeC(ringShape(f.x, f.y, f.r + 6.4, f.r + 1.0), 1.0, 0.45, 0.45, 1, 32);
      g.translate(0, 0, -240.0 * MM);
      rings.push(g);
    }
    // lunette E/S
    {
      const g = extrudeC(rrFrameShape(io.x, io.y, io.w - 1, io.h - 1, 8, io.w - 2, io.h - 2, 5), 1.0, 0.45, 0.45, 1, 6);
      g.translate(0, 0, -240.0 * MM);
      rings.push(g);
    }
    // lunette alimentation
    {
      const g = extrudeC(rrFrameShape(psu.x, psu.y, psu.w + 7, psu.h + 7, 6, psu.w - 1, psu.h - 1, 4), 1.3, 0.5, 0.5, 1, 6);
      g.translate(0, 0, -240.1 * MM);
      rings.push(g);
    }
    add(mergeGeometries(rings, false), matSteelMid, 'Lunettes_arriere', rear);

    // Grille de l'alimentation (plane, en retrait)
    addPlane(psu.w + 2, psu.h + 2, matHoneyPsu, psu.x, psu.y, zBack, 0, Math.PI, 0, 'Grille_alim', rear);

    // Cavité E/S : fond sombre + connecteurs en relief (colonne dans la découpe 44 × 146)
    add(cbox(io.w, io.h, 1.2, io.x, io.y, -238.2), matVoid, 'E/S_fond', rear);
    {
      const ports = [], blues = [];
      // 2 × 2 USB-A (haut)
      for (const dy of [56, 36]) for (const dx of [-10.5, 10.5]) {
        ports.push(cbox(15, 8, 3, io.x + dx, io.y + dy, -239.2));
        blues.push(cbox(12, 3.4, 1.0, io.x + dx, io.y + dy, -240.75));
      }
      // USB-C
      ports.push(cbox(16, 6, 2.6, io.x, io.y + 16, -239.2));
      blues.push(cbox(12, 2.2, 1.0, io.x, io.y + 16, -240.6));
      // RJ45
      ports.push(cbox(18, 16, 3, io.x, io.y - 4, -239.2));
      // 2 jacks audio
      for (const dx of [-10, 10]) ports.push(cylZ(5.6, 2.6, io.x + dx, io.y - 26, -239.2, 12));
      // 2 ports en bas (USB-A / USB-C)
      ports.push(cbox(15, 8, 2.6, io.x, io.y - 44, -239.2));
      blues.push(cbox(12, 3.2, 1.0, io.x, io.y - 44, -240.6));
      ports.push(cbox(15, 8, 2.6, io.x, io.y - 60, -239.2));
      add(mergeGeometries(ports, false), matGrip, 'E/S_connecteurs', rear);
      add(mergeGeometries(blues, false), matPortBlue, 'E/S_languettes', rear);
    }

    // 6 équerres PCIe (reliefs arrondis) — la carte graphique occupe les 4 emplacements du haut
    {
      const brackets = [], cutouts = [], screws = [];
      const x0 = -46, w = 140, hSlot = 16.4;
      slotY.forEach((yc, i) => {
        brackets.push(rbox(w, hSlot, 2.2, 0.9, x0 + w / 2, yc, -240.5));
        if (i >= 4) {
          for (const cx of [-34, -16, 2]) cutouts.push(cbox(14, 6.6, 0.7, cx, yc, -241.62));
        }
        screws.push(cylZ(2.7, 1.6, x0 + w - 8, yc, -241.9, 12));
      });
      add(mergeGeometries(brackets, false), matSteelMid, 'Equerres_PCIe', rear);
      add(mergeGeometries(cutouts, false), matVoid, 'Equerres_ajourees', rear);
      add(mergeGeometries(screws, false), matScrew, 'Vis_equerres', rear);
      // petite vis centrale de l'équerre x16 (carte graphique)
      add(cylZ(2.4, 1.6, x0 + w - 8, slotY[0], -242.6, 12), matScrew, 'Vis_GPU', rear);
    }

    // Vis à main moletées (4 coins)
    {
      const parts = [];
      for (const [tx, ty] of [[-140, 448], [140, 448], [-142, 38], [142, 38]]) {
        parts.push(cylZ(5.2, 2.8, tx, ty, -241.3, 18, 5.45));
        parts.push(cylZ(6.8, 1.0, tx, ty, -240.5, 20));
      }
      add(mergeGeometries(parts, false), matKnob, 'Vis_a_main_arriere', rear);
    }
    // Petites vis de tôle
    {
      const parts = [];
      for (const [sx, sy] of [[-146, 300], [-25, 180], [-25, 438], [96, 438], [144, 160], [144, 438], [-146, 150], [40, 38], [-146, 460]]) {
        parts.push(cylZ(2.3, 1.0, sx, sy, -240.55, 10));
      }
      add(mergeGeometries(parts, false), matScrew, 'Vis_tole', rear);
    }
    // Logo « O11 VISION » sur la traverse haute
    addPlane(56, 7, matLogo, 30, 447.5, -240.14, 0, Math.PI, 0, 'Logo_O11_VISION', rear);
  }

  /* ===================== 4. Rails hauts + vitres ===================== */
  add(rbox(298.5, 4.4, 4.6, 1.4, -1.4, 461.6, 237.8), matFrame, 'Rail_haut_avant');
  add(rbox(303, 4.4, 4.4, 1.4, 0, 461.6, -237.9), matFrame, 'Rail_haut_arriere');
  add(rbox(6, 4.4, 479, 1.4, -149.1, 462.3, 0), matFrame, 'Rail_haut_gauche');
  add(rbox(4.6, 4.4, 478, 1.4, 149.7, 461.6, -0.9), matFrame, 'Rail_haut_droit');

  // Vitres : profil arrondi + bords adoucis (biseau)
  const glassPanel = (w, h, t, r = 2.5, b = 0.7) => extrudeC(roundRectShape(0, 0, w - 2 * b, h - 2 * b, r), t - 2 * b, b, b, 2, 8);
  {
    const front = glassPanel(292, 425.5, 4);
    front.translate(0.5 * MM, 247.5 * MM, 238 * MM);
    add(front, [matGlass, matGlassEdge], 'Vitre_avant', root, false);

    const side = glassPanel(476, 425.5, 4);
    side.rotateY(Math.PI / 2);
    side.translate(150 * MM, 247.5 * MM, -1 * MM);
    add(side, [matGlass, matGlassEdge], 'Vitre_cote', root, false);

    const top = glassPanel(293.5, 474, 3, 2.5, 0.5);
    top.rotateX(Math.PI / 2);
    top.translate(0.75 * MM, 463 * MM, -1.5 * MM);
    add(top, [matGlass, matGlassEdge], 'Vitre_dessus', root, false);

    // sérigraphie dégradée du coin vitré (cache la clé magnétique)
    addPlane(44, 54, matSilk(1, 1), 123.5, 432, 235.85, 0, 0, 0, 'Serigraphie_coin_avant');
    addPlane(44, 50, matSilk(1, 0), 123.5, 461.35, 210, -Math.PI / 2, 0, 0, 'Serigraphie_coin_haut');
    addPlane(44, 50, matSilk(0, 1), 147.85, 434.5, 214, 0, Math.PI / 2, 0, 'Serigraphie_coin_cote');
  }

  /* --- Bandeau d'E/S façade (bas droite) --- */
  add(rbox(64, 9.6, 5.4, 2.2, 108, 31.1, 239.1), matGrip, 'Bandeau_IO');
  addPlane(60, 7, matIo, 108, 31.1, 241.86, 0, 0, 0, 'Bandeau_IO_decor');

  /* ===================== 5. Ventilateurs SL-INFINITY (berceau + arrière) ===================== */
  function addFan(pos, rot, theme, name) {
    const fan = createSlInfFan({ theme, name });
    fan.position.set(pos[0] * MM, pos[1] * MM, pos[2] * MM);
    if (rot === 'up') fan.rotation.x = -Math.PI / 2;
    // arrière : extraction, la face miroir regarde l'extérieur (−Z), le dos vers l'intérieur
    if (rot === 'rear') fan.rotation.y = Math.PI;
    root.add(fan);
    return fan;
  }
  // berceau du fond (face +Y) : 3 ventilateurs le long de la profondeur, posés sur les rails
  [-124, 0, 124].forEach((z, i) => addFan([40, 46.7, z], 'up', [3, 4, 0][i], `Case_Bas${i + 1}`));
  // panneau arrière (face −Z, extraction) : 2 ventilateurs superposés, côté vitré
  [250, 372.1].forEach((y, i) => addFan([70, y, -224.5], 'rear', [1, 2][i], `Case_Arriere${i + 1}`));

  /* ===================== 6. Watercooling Galahad II LCD 360 (support latéral) =====================
     Montage O11 Vision : radiateur vertical à l'avant, 3 SL-INFINITY face à la vitre (+X). */
  {
    const rad = await createCoolerRadiator();
    rad.name = 'Radiateur_360_lateral';
    // Support latéral du O11 Vision : radiateur contre le plateau carte mère, à l'avant
    // de la chambre principale, les 3 ventilateurs face à la vitre (+X).
    // local X (longueur) → +Y ; local Y (hauteur du radiateur) → +Z ; local Z (ventilateurs) → +X
    setBasis(rad, [0, 1, 0], [0, 0, 1], [1, 0, 0]);
    rad.position.set(-22.5 * MM, 260.5 * MM, 111.5 * MM);
    root.add(rad);
    // pattes du support latéral (haut et bas, entre le plateau et le radiateur)
    add(mergeGeometries([
      rbox(18, 8, 60, 1.4, -36, 63, 165),
      rbox(18, 8, 60, 1.4, -36, 456, 165),
    ], false), matFrame, 'Supports_radiateur_lateral');
  }

  /* ===================== 7. Cloison carte mère + carte mère ===================== */
  // Plateau carte mère percé de la découpe du support latéral (z 98..213,5 ; y 60,5..400)
  add(mergeGeometries([
    rbox(3, 374, 331.5, 1.2, -45, 217, -67.75),      // partie arrière (z −233,5..98)
    rbox(3, 374, 21.5, 1.2, -45, 217, 224.25),       // montant avant (z 213,5..235)
    rbox(3, 30.5, 115.5, 1.2, -45, 45.25, 155.75),   // traverse basse (y 30..60,5)
    rbox(3, 4, 115.5, 1.2, -45, 402, 155.75),        // traverse haute (y 400..404)
  ], false), matTray, 'Plateau_carte_mere');
  // passe-câbles caoutchouc du plateau : 2 horizontaux au-dessus de la carte mère
  {
    const grommets = [], holes = [];
    for (const zc of [-100, 15]) {
      const g = extrudeC(rrFrameShape(0, 0, 92, 30, 8, 84, 22, 5), 1.6, 0.6, 0.6, 2, 8);
      g.rotateY(Math.PI / 2);
      g.translate(-42.9 * MM, 376 * MM, zc * MM);
      grommets.push(g);
      holes.push(cbox(0.4, 24, 86, -43.15, 376, zc));
    }
    add(mergeGeometries(grommets, false), matRubber, 'Passe-cables');
    add(mergeGeometries(holes, false), matVoid, 'Passe-cables_fond');
  }
  // PCB + décor
  add(rbox(2, 251, 305, 0.7, -42.5, 213.5, -60), matPcb, 'Carte_mere_PCB');
  {
    const face = new THREE.Mesh(new THREE.PlaneGeometry(305 * MM, 251 * MM), matMobo);
    face.name = 'Carte_mere_decor';
    face.position.set(-41.42 * MM, 213.5 * MM, -60 * MM);
    face.rotation.y = Math.PI / 2;
    root.add(face);
  }
  // dissipateur VRM, cache E/S arrière, dissipateur chipset
  add(rbox(9, 26, 56, 1.6, -37.5, 322, -122), matFinsBlock, 'Dissipateur_VRM');
  add(rbox(42, 140, 28, 2.2, -20.5, 258, -197), matShroud, 'Cache_IO');
  add(rbox(42.8, 3.2, 28.8, 1.2, -20.5, 300, -197), matSteelMid, 'Cache_IO_lisere');
  add(rbox(7, 34, 44, 2.2, -38.2, 121, 3), matFinsBlock, 'Dissipateur_chipset');
  // fentes PCIe (plastique) — x16 sous la carte graphique
  add(cbox(4, 7, 90, -40.2, 128, -161), matGrip, 'Fente_PCIe_x16');
  add(cbox(4, 6, 30, -40.2, 103, -80), matGrip, 'Fente_PCIe_x1');
  // connecteurs 24-pin, 8-pin EPS et 2e prise CPU
  add(cbox(8, 62, 8, -37, 231, 67), matGrip, 'Connecteur_24pin');
  add(cbox(8, 10, 24, -37, 331, -166), matGrip, 'Connecteur_8pin');
  add(cbox(8, 30, 9, -37, 317, 77.5), matGrip, 'Connecteur_8pin_2');

  /* ===================== 8. SSD NVMe Samsung 990 PRO (M.2_1) ===================== */
  {
    const ssd = await createSsdModel();
    ssd.name = 'SSD_Samsung_990_PRO';
    // local X (longueur) → −Z ; local Y (épaisseur) → +X ; local Z (largeur) → −Y
    setBasis(ssd, [0, 0, -1], [1, 0, 0], [0, -1, 0]);
    ssd.position.set(-41.2 * MM, 172 * MM, -78 * MM);
    root.add(ssd);
  }

  /* ===================== 9. Bloc pompe Galahad II LCD (sur le socket) ===================== */
  {
    // l'écran est pivoté de −90° pour que « CPU 58 °C » soit droit vu de la vitre (+X)
    const pump = await createCoolerPump({ ecranRotation: -Math.PI / 2 });
    // local X (côté raccords) → +Y ; local Y → +Z ; local Z (écran) → +X (vers la vitre)
    setBasis(pump, [0, 1, 0], [0, 0, 1], [1, 0, 0]);
    pump.position.set(-16.1 * MM, 240 * MM, -140 * MM);
    root.add(pump);
  }

  /* ===================== 10. Tuyaux tressés pompe → radiateur latéral ===================== */
  function addCollar(from, to, r, len, name) {
    const a = new THREE.Vector3(...from).multiplyScalar(MM), b = new THREE.Vector3(...to).multiplyScalar(MM);
    const dir = b.clone().sub(a);
    const g = new THREE.CylinderGeometry(r * MM, r * MM, len * MM, 16);
    const m = new THREE.Mesh(g, matGrip);
    m.name = name;
    m.position.copy(a.clone().add(b).multiplyScalar(0.5));
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    m.castShadow = true;
    root.add(m);
    return m;
  }
  function addTube(points, name, r = 5.6, mat = matTube) {
    const curve = new THREE.CatmullRomCurve3(
      points.map((p) => new THREE.Vector3(p[0], p[1], p[2]).multiplyScalar(MM)), false, 'catmullrom', 0.35,
    );
    const g = new THREE.TubeGeometry(curve, 56, r * MM, 12, false);
    const m = new THREE.Mesh(g, mat);
    m.name = name;
    m.castShadow = true;
    root.add(m);
    return m;
  }
  // raccords en sortie de pompe (dessus du bloc)
  addCollar([-16.1, 275, -134.3], [-16.1, 289, -134.3], 8.0, 16, 'Raccord_pompe_A');
  addCollar([-16.1, 275, -153.7], [-16.1, 289, -153.7], 8.0, 16, 'Raccord_pompe_B');
  addTube([
    [-16.1, 284, -134.3], [-15, 316, -128], [-9, 356, -112], [-2, 396, -86],
    [2, 424, -46], [0, 440, 4], [-6, 444, 44], [-11, 444, 78], [-12.9, 448, 96], [-12.9, 452, 104],
  ], 'Tuyau_A');
  addTube([
    [-16.1, 284, -153.7], [-18, 314, -152], [-14, 354, -142], [-6, 394, -118],
    [-2, 422, -82], [-4, 438, -34], [-10, 447, 16], [-20, 453, 54], [-30, 454, 82],
    [-32.1, 452, 98], [-32.1, 452, 104],
  ], 'Tuyau_B');
  // raccords sur la face arrière du réservoir haut du radiateur latéral (côté chambre)
  addCollar([-12.9, 452, 118], [-12.9, 452, 100], 8.2, 18, 'Raccord_radiateur_A');
  addCollar([-32.1, 452, 118], [-32.1, 452, 100], 8.2, 18, 'Raccord_radiateur_B');

  /* ===================== 11. Carte graphique ROG Astral RTX 5090 ===================== */
  {
    const gpu = await createGpuModel();
    gpu.name = 'GPU_ROG_Astral_RTX_5090';
    // Le boîtier est un montage « miroir » : la carte est reflétée sur X pour que
    // l'équerre I/O soit à l'arrière (comme sur un vrai PC) tout en gardant l'arête
    // ARGB vers la vitre ; les textures sont retournées pour que les inscriptions
    // restent lisibles.
    gpu.traverse((o) => {
      if (!o.isMesh || !o.material) return;
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of ms) {
        for (const k of ['map', 'emissiveMap']) {
          const t = m[k];
          if (!t || t.userData.miroir) continue;
          t.userData.miroir = true;
          t.repeat.x = -1;
          t.offset.x = 1;
          t.needsUpdate = true;
        }
      }
    });
    gpu.scale.x = -1;
    // local X (longueur) → +Z ; local Y (arête ARGB) → +X (vers la vitre) ; local Z (ventilos) → −Y
    setBasis(gpu, [0, 0, -1], [1, 0, 0], [0, -1, 0]);
    // doigts dorés dans la fente x16 : la carte est enfoncée dans son connecteur
    gpu.position.set(20 * MM, 120 * MM, -57 * MM);
    root.add(gpu);
  }

  /* ===================== 12. Mémoire Corsair Vengeance RGB ===================== */
  {
    const ram = await createRamKit();
    ram.name = 'RAM_Corsair_Vengeance_RGB';
    // local X (longueur) → +Y ; local Y (hauteur) → +X ; local Z (épaisseur) → −Z
    setBasis(ram, [0, 1, 0], [1, 0, 0], [0, 0, -1]);
    ram.position.set(-41 * MM, 244 * MM, -72 * MM);
    root.add(ram);
  }

  /* ===================== 13. Alimentation ROG Thor 1000W (2ᵉ chambre) ===================== */
  {
    const psu = await createPsuModel();
    psu.name = 'PSU_ROG_Thor_1000W';
    // PSU debout dans la 2ᵉ chambre : face AC (local +Z) vers l'arrière, panneau
    // d'affichage (local +X) vers le haut, grille du ventilateur (local +Y) contre la cloison.
    setBasis(psu, [0, 1, 0], [1, 0, 0], [0, 0, -1]);
    psu.position.set(-136 * MM, 107 * MM, -139 * MM);
    root.add(psu);
  }

  /* ===================== 14. Cage disques + faisceaux de câbles (2ᵉ chambre) ===================== */
  {
    // cage HDD/SSD au-dessus de l'alimentation, dans la 2ᵉ chambre
    add(rbox(86, 86, 116, 3, -96, 276, -148), matSteel, 'Cage_disques');
    add(mergeGeometries([
      rbox(80, 32, 3, 1.2, -96, 256, -88.5),
      rbox(80, 32, 3, 1.2, -96, 294, -88.5),
    ], false), matSteelMid, 'Tiroirs_disques');
    add(mergeGeometries([
      rbox(10, 18, 6, 1.2, -96, 256, -84.5),
      rbox(10, 18, 6, 1.2, -96, 294, -84.5),
    ], false), matGrip, 'Poignees_disques');
    // câbles d'alimentation qui remontent du panneau modulaire du PSU vers le passe-câble haut
    const cables = [
      [[-122, 58, -41.5], [-122, 84, -24], [-114, 190, 30], [-96, 290, 90], [-66, 348, 44], [-46.8, 372, 22]],
      [[-108, 95, -41.5], [-106, 126, -20], [-98, 216, 50], [-82, 306, 104], [-60, 358, 34], [-46.8, 378, 18]],
      [[-92, 132, -41.5], [-88, 166, -16], [-80, 250, 72], [-68, 322, 100], [-56, 364, 26], [-46.8, 380, 12]],
      [[-76, 166, -41.5], [-70, 196, -12], [-62, 272, 86], [-58, 330, 84], [-52, 360, 18], [-46.8, 376, 8]],
    ];
    cables.forEach((pts, i) => addTube(pts, `Faisceau_${i + 1}`, 5.0));
  }

  /* ===================== 15. Faisceaux 24-pin, 8-pin EPS et 12V-2x6 ===================== */
  // 24-pin : connecteur de la carte mère → passe-câble horizontal du haut (z 15)
  addCollar([-32.5, 231, 67], [-26.5, 231, 67], 5.8, 12, 'Raccord_24pin');
  addTube([
    [-25, 231, 68], [-20, 240, 74], [-17, 268, 78], [-16, 306, 74],
    [-20, 344, 54], [-30, 368, 30], [-43, 374, 22],
  ], 'Cable_24pin', 5.4);
  // 8-pin EPS : coin haut de la carte mère → passe-câble horizontal du haut
  addCollar([-32.5, 331, -166], [-26.5, 331, -166], 5.2, 10, 'Raccord_8pin');
  addTube([
    [-26, 331, -167], [-20, 342, -172], [-14, 362, -160], [-16, 374, -134],
    [-30, 377, -112], [-44, 377, -102],
  ], 'Cable_8pin_EPS', 4.2);
  // 12V-2x6 : connecteur de la carte graphique → passe-câble horizontal du haut (z 15)
  addCollar([91.5, 128, 39], [99.5, 128, 39], 7.2, 16, 'Raccord_12V2x6');
  addTube([
    [98.5, 128, 39], [103, 138, 40], [101, 160, 46], [92, 186, 50],
    [76, 222, 50], [58, 262, 44], [38, 304, 34], [14, 342, 24], [-14, 364, 16], [-43, 380, 8],
  ], 'Cable_12V2x6', 5.0);

  return root;
}
