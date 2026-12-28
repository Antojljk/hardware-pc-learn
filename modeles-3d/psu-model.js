/* =====================================================================
   Modèle 3D — ASUS ROG Thor 1000W Platinum II (ATX 3.0, 1000 W)
   ---------------------------------------------------------------------
   Échelle réelle : 1 unité = 1 m. Repère : X = largeur 150 mm,
   Y = hauteur 86 mm (0 = dessous, grille comprise), Z = profondeur 190 mm.

   Disposition (d'après photos du produit) :
   - +Y (dessus) : grille aluminium à lamelles profilées (section
     chanfreinée), rails et traverses moulurés, ventilateur 135 mm
     dessous (groupe « Rotor_PSUFan », axe local Z + anneau de pales),
     plaque gravée ROG à l'avant ;
   - +X (face affichage) : panneau miroir noir épais aux bords chanfreinés,
     panneau argent brossé en relief (découpe diagonale), écran OLED sous
     lunette chanfreinée (vitre en creux), barre ARGB dans son support,
     œil ROG lumineux, badge THOR en prisme ;
   - −X (face show) : panneau miroir chanfreiné, grand œil ROG lumineux,
     traits diagonaux en relief, badge THOR en prisme ;
   - −Z (face modulaire) : plaque gunmetal chanfreinée, prises en relief
     (jupes chanfreinées + ergot de verrouillage + fond à picots), vis ;
   - +Z (face arrière) : cadre chanfreiné autour du nid d'abeille, prise
     C14 creusée (lunette, puits, 3 broches en laiton), interrupteur à
     bascule inclinée, bouton 0 dB FAN.
   ===================================================================== */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const MM = 0.001;

/* ---------- Dimensions (mm) ---------- */
const W = 150;   // largeur (X)
const H = 86;    // hauteur totale, grille comprise (Y)
const HB = 82.6; // hauteur du boîtier seul (la grille ajoute 3,4 mm)
const D = 190;   // profondeur (Z)
const BV = 2.0;  // chanfrein du boîtier (mm)

export const DIMENSIONS = { largeur: W, hauteur: H, profondeur: D };

/* ---------- Logo ROG « œil » (3 polygones tracés sur le visuel officiel) ---------- */
// Espace de tracé : 450 × 246 (x vers la droite, y vers le bas).
const ROG_EYE = [
  [[378, 48], [383, 49], [383, 52], [372, 69], [299, 99], [237, 129], [173, 165], [142, 187], [160, 195], [202, 205], [235, 207], [248, 204], [266, 192], [282, 174], [303, 139], [303, 134], [236, 153], [213, 162], [210, 162], [211, 159], [279, 126], [365, 89], [366, 93], [363, 95], [363, 100], [348, 132], [318, 182], [293, 212], [272, 228], [265, 231], [236, 231], [202, 225], [147, 210], [102, 191], [104, 186], [107, 186], [160, 148], [260, 87], [313, 63]],
  [[329, 10], [357, 10], [361, 13], [347, 16], [302, 33], [230, 72], [185, 102], [121, 152], [117, 153], [93, 174], [86, 185], [87, 195], [119, 234], [115, 234], [100, 225], [72, 201], [23, 128], [23, 125], [27, 126], [66, 146], [79, 150], [88, 150], [174, 67], [219, 33], [267, 18]],
  [[0, 145], [30, 171], [46, 181], [47, 184], [18, 176], [0, 168]],
];

/* ---------- Outils géométrie (mm → m) ---------- */
function boxGeo(w, h, d, x = 0, y = 0, z = 0) {
  return new THREE.BoxGeometry(w * MM, h * MM, d * MM).translate(x * MM, y * MM, z * MM);
}
function mkBox(w, h, d, mat, x = 0, y = 0, z = 0, name) {
  const m = new THREE.Mesh(boxGeo(w, h, d, x, y, z), mat);
  if (name) m.name = name;
  return m;
}
function mkPlane(w, h, mat, x, y, z, name) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * MM, h * MM), mat);
  m.position.set(x * MM, y * MM, z * MM);
  if (name) m.name = name;
  return m;
}
function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  s.closePath();
  return s;
}
/** Plaque arrondie extrudée : contour final w × h, épaisseur depth + 2·bevel, z ∈ [0, T]. */
function slabRound(w, h, r, depth, bevel, seg = 3) {
  const geo = new THREE.ExtrudeGeometry(roundedRectShape(w, h, r), {
    depth, steps: 1,
    bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: Math.min(seg, 2),
    curveSegments: 4,
  });
  geo.translate(0, 0, bevel);
  geo.scale(MM, MM, MM);
  return geo;
}
/** Cadre arrondi (contour w × h, ouverture w − 2t × h − 2t), z ∈ [0, T]. */
function slabRing(w, h, r, t, depth, bevel, seg = 3) {
  const shape = roundedRectShape(w, h, r);
  shape.holes.push(roundedRectShape(w - 2 * t, h - 2 * t, Math.max(0.2, r - t)));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth, steps: 1,
    bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: Math.min(seg, 1),
    curveSegments: 4,
  });
  geo.translate(0, 0, bevel);
  geo.scale(MM, MM, MM);
  return geo;
}
/** Polygone extrudé et chanfreiné : z ∈ [0, depth + 2·bevel]. */
function extrudePoly(points, depth, bevel = 0, bevelSegments = 2) {
  const shape = new THREE.Shape();
  points.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth, steps: 1,
    bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: Math.min(bevelSegments, 2),
    curveSegments: 4,
  });
  geo.translate(0, 0, bevel);
  geo.scale(MM, MM, MM);
  return geo;
}
/** Profil fermé (plan XY, mm) extrudé sur une longueur donnée le long de +Z (mm → m). */
function extrudeProfile(profile, length) {
  const shape = new THREE.Shape();
  profile.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, { depth: length, steps: 1, bevelEnabled: false, curveSegments: 4 });
}
/** Barre arrondie posée sur une face (plan local x, y) : z ∈ [zBack, zBack + T]. */
function mkRoundedBar(len, h, mat, x, y, zBack, angRad, name, { depth = 0.25, bevel = 0.2 } = {}) {
  const geo = slabRound(len, h, Math.min(h / 2 - 0.02, 2.5), depth, bevel, 3);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x * MM, y * MM, zBack * MM);
  m.rotation.z = angRad;
  if (name) m.name = name;
  return m;
}

/**
 * Groupe de face : repère local en mm, x = droite vu de l'extérieur,
 * y = haut, z = normale sortante. Le groupe est placé sur la face du boîtier
 * (la paroi du boîtier se trouve à z local = −4 mm).
 */
const FACE_INSET = 1.0; // plan de référence des faces (mm sous l'enveloppe 150 × 190)
const WB = W - 3.6;     // largeur du caisson (les panneaux latéraux dépassent de ~2,5 mm)
const DB = D - 3.6;     // profondeur du caisson
function faceGroup(kind) {
  const g = new THREE.Group();
  if (kind === '+x') { g.position.x = (W / 2 - FACE_INSET) * MM; g.rotation.y = Math.PI / 2; }
  else if (kind === '-x') { g.position.x = -(W / 2 - FACE_INSET) * MM; g.rotation.y = -Math.PI / 2; }
  else if (kind === '-z') { g.position.z = -(D / 2 - FACE_INSET) * MM; g.rotation.y = Math.PI; }
  else if (kind === '+z') { g.position.z = (D / 2 - FACE_INSET) * MM; }
  return g;
}
function addDecal(parent, mesh) {
  mesh.userData.noShadow = true;
  parent.add(mesh);
  return mesh;
}

/* ---------- Canvas / textures ---------- */
function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
function canvasTex(cv, { wrap = false } = {}) {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (wrap) { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; }
  return t;
}
function rr(c, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + rad, y);
  c.lineTo(x + w - rad, y); c.quadraticCurveTo(x + w, y, x + w, y + rad);
  c.lineTo(x + w, y + h - rad); c.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  c.lineTo(x + rad, y + h); c.quadraticCurveTo(x, y + h, x, y + h - rad);
  c.lineTo(x, y + rad); c.quadraticCurveTo(x, y, x + rad, y);
  c.closePath();
}
function ls(c, v) { if ('letterSpacing' in c) c.letterSpacing = v; }
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** Logo ROG « œil » : centré en (cx, cy) dans un cadre w × h (px). */
function drawRogEye(c, cx, cy, w, h, style = 'white') {
  const k = Math.min(w / 450, h / 246);
  const ox = cx - (450 * k) / 2;
  const oy = cy - (246 * k) / 2;
  let fill;
  if (style === 'glow') {
    const g = c.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
    g.addColorStop(0, '#ddf3ff');
    g.addColorStop(0.45, '#8ed2ff');
    g.addColorStop(1, '#3594ff');
    fill = g;
  } else if (style === 'dark') {
    fill = '#252a31';
  } else {
    fill = '#e9eef3';
  }
  c.save();
  if (style === 'glow') {
    c.shadowColor = 'rgba(84, 178, 255, 0.95)';
    c.shadowBlur = Math.max(6, 20 * k * (w / 80));
  }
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

function makeRogEyeCanvas(style) {
  const CW = 512, CH = 280;
  const cv = canvas(CW, CH);
  const c = cv.getContext('2d');
  drawRogEye(c, CW / 2, CH / 2, CW, CH, style);
  return cv;
}

/* ---------- Textures ---------- */
function makeBrushedCanvas() {
  const S = 256;
  const cv = canvas(S, S);
  const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, '#d8dbdf');
  g.addColorStop(0.5, '#c5c9ce');
  g.addColorStop(1, '#b3b8be');
  c.fillStyle = g; c.fillRect(0, 0, S, S);
  const rnd = rng(20261);
  for (let i = 0; i < 1000; i++) {
    const y = rnd() * S, x = rnd() * S - 40, len = 30 + rnd() * 130;
    c.strokeStyle = rnd() > 0.5 ? `rgba(255,255,255,${0.03 + rnd() * 0.06})` : `rgba(30,36,44,${0.02 + rnd() * 0.05})`;
    c.lineWidth = 0.5 + rnd() * 0.9;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + len, y); c.stroke();
  }
  return cv;
}

function makeGunmetalCanvas() {
  const CW = 512, CH = 276;
  const cv = canvas(CW, CH);
  const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, CW, CH);
  g.addColorStop(0, '#3b4149');
  g.addColorStop(0.5, '#2f343b');
  g.addColorStop(1, '#262b31');
  c.fillStyle = g; c.fillRect(0, 0, CW, CH);
  const rnd = rng(7719);
  for (let i = 0; i < 2800; i++) {
    const x = rnd() * CW, y = rnd() * CH, s = 0.6 + rnd() * 1.8;
    c.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${0.02 + rnd() * 0.05})` : `rgba(0,0,0,${0.03 + rnd() * 0.07})`;
    c.fillRect(x, y, s, s);
  }
  c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 3;
  c.strokeRect(4, 4, CW - 8, CH - 8);
  return cv;
}

/** Décalque de la face affichage : « REPUBLIC OF GAMERS » + « THOR » sur l'argent. */
function makeSilverDecalCanvas() {
  const S0 = -91.2, S1 = 35.8, Y0 = 3.2, Y1 = 79.6; // étendue du panneau argent (mm)
  const CW = 1024, CH = Math.round((CW * (Y1 - Y0)) / (S1 - S0));
  const cv = canvas(CW, CH);
  const c = cv.getContext('2d');
  const X = (s) => ((s - S0) / (S1 - S0)) * CW;
  const Y = (y) => ((Y1 - y) / (Y1 - Y0)) * CH;

  // REPUBLIC OF GAMERS
  c.fillStyle = '#252a31';
  c.font = '700 30px "Inter", "Space Grotesk", sans-serif';
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  ls(c, '1.4px');
  c.fillText('REPUBLIC OF GAMERS', X(-86.5), Y(21.9));
  ls(c, '0px');

  // THOR (large, style pochoir)
  c.save();
  c.translate(X(-87.5), Y(5.9));
  c.scale(1.28, 1);
  c.font = '900 100px "Inter", sans-serif';
  ls(c, '6px');
  const g = c.createLinearGradient(0, -74, 0, 4);
  g.addColorStop(0, '#4d545d');
  g.addColorStop(0.45, '#2b3037');
  g.addColorStop(1, '#191c21');
  c.fillStyle = g;
  c.fillText('THOR', 0, 0);
  c.restore();
  return cv;
}

/* Chiffres 7 segments pour l'écran OLED */
const SEGS = {
  '0': 'abcdef', '1': 'bc', '2': 'abdeg', '3': 'abcdg', '4': 'bcfg',
  '5': 'acdfg', '6': 'acdefg', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg',
};
function drawDigit(c, ch, x, y, w, h, t) {
  const on = SEGS[ch] || '';
  const g = t * 0.3;
  const horiz = (sx, sy, sw) => {
    c.beginPath();
    c.moveTo(sx + t / 2, sy); c.lineTo(sx + sw - t / 2, sy); c.lineTo(sx + sw, sy + t / 2);
    c.lineTo(sx + sw - t / 2, sy + t); c.lineTo(sx + t / 2, sy + t); c.lineTo(sx, sy + t / 2);
    c.closePath(); c.fill();
  };
  const vert = (sx, sy, sh) => {
    c.beginPath();
    c.moveTo(sx + t / 2, sy); c.lineTo(sx + t, sy + t / 2); c.lineTo(sx + t, sy + sh - t / 2);
    c.lineTo(sx + t / 2, sy + sh); c.lineTo(sx, sy + sh - t / 2); c.lineTo(sx, sy + t / 2);
    c.closePath(); c.fill();
  };
  const hh = (h - 3 * t) / 2 - g;
  const yA = y, yG = y + (h - t) / 2, yD = y + h - t;
  const yF = yA + t + g, yE = yG + t + g;
  if (on.includes('a')) horiz(x, yA, w);
  if (on.includes('g')) horiz(x, yG, w);
  if (on.includes('d')) horiz(x, yD, w);
  if (on.includes('f')) vert(x, yF, hh);
  if (on.includes('b')) vert(x + w - t, yF, hh);
  if (on.includes('e')) vert(x, yE, hh);
  if (on.includes('c')) vert(x + w - t, yE, hh);
}

/** Écran OLED : « 1000W » lumineux sur fond noir. */
function makeOledCanvas() {
  const CW = 512, CH = 280;
  const cv = canvas(CW, CH);
  const c = cv.getContext('2d');
  c.fillStyle = '#02050a'; c.fillRect(0, 0, CW, CH);
  const gl = c.createLinearGradient(0, 0, CW, CH);
  gl.addColorStop(0, 'rgba(90,150,210,0.18)');
  gl.addColorStop(0.45, 'rgba(40,80,120,0.03)');
  gl.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = gl; c.fillRect(0, 0, CW, CH);

  c.save();
  c.translate(CW * 0.5, CH * 0.5);
  c.transform(1, 0, -0.08, 1, 0, 0);
  const hh = 152, T = 14, dw = 60, gap = 18, wW = 96;
  const total = 4 * dw + 3 * gap + gap + wW;
  let x = -total / 2;
  const y = -hh / 2;
  c.shadowColor = 'rgba(110,195,255,0.9)';
  c.shadowBlur = 7;
  c.fillStyle = '#e2f3ff';
  c.strokeStyle = '#e2f3ff';
  c.lineJoin = 'miter';
  for (const ch of '1000') {
    drawDigit(c, ch, x, y, dw, hh, T);
    x += dw + gap;
  }
  c.lineWidth = T * 1.05;
  c.beginPath();
  c.moveTo(x + T * 0.45, y + hh * 0.03);
  c.lineTo(x + wW * 0.24, y + hh);
  c.lineTo(x + wW * 0.5, y + hh * 0.3);
  c.lineTo(x + wW * 0.76, y + hh);
  c.lineTo(x + wW - T * 0.45, y + hh * 0.03);
  c.stroke();
  c.restore();
  return cv;
}

/** Marquages de la face modulaire : en-tête, labels, cadres. */
function makeModularDecalCanvas() {
  const CW = 1024, CH = 564;
  const cv = canvas(CW, CH);
  const c = cv.getContext('2d');
  const KX = CW / 150, KY = CH / HB;
  const X = (s) => (s + 75) * KX;
  const Y = (y) => (HB - y) * KY;

  // en-tête : œil ROG + REPUBLIC OF GAMERS
  drawRogEye(c, X(-61.2), Y(75.2), 13.4 * KX, 7.3 * KY, 'white');
  c.fillStyle = '#eef2f6';
  c.font = '700 18px "Inter", "Space Grotesk", sans-serif';
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  ls(c, '0.8px');
  c.fillText('REPUBLIC OF', X(-52.3), Y(77.3));
  c.fillText('GAMERS', X(-52.3), Y(73.7));
  ls(c, '0px');

  // étiquettes des groupes
  c.textAlign = 'center';
  c.fillStyle = '#e9edf2';
  c.font = '700 14px "Inter", sans-serif';
  ls(c, '0.5px');
  c.fillText('CPU / VGA / PCIe', X(-38), Y(69.4));
  c.fillText('Peripheral / SATA / Molex', X(39), Y(69.4));
  c.font = '700 13px "Inter", sans-serif';
  c.fillText('MB', X(38), Y(4.8));

  // textes verticaux au bord gauche
  c.save();
  c.translate(X(-66.2), Y(42));
  c.rotate(-Math.PI / 2);
  c.font = '700 10.5px "Inter", sans-serif';
  ls(c, '0.4px');
  c.textAlign = 'center';
  c.fillText('Addressable', 0, -4);
  c.fillText('AURA RGB', 0, 8);
  c.restore();
  ls(c, '0px');

  // cadres des groupes
  c.strokeStyle = 'rgba(232,238,244,0.82)';
  c.lineWidth = 2.2;
  const rect = (s0, y0, s1, y1) => {
    rr(c, X(s0), Y(y1), (s1 - s0) * KX, (y1 - y0) * KY, 8);
    c.stroke();
  };
  rect(-55, 20.5, -21, 66.5);
  rect(15, 21.5, 63, 66.5);
  rect(-34, 7.4, 57, 20.6);
  return cv;
}

/**
 * Textures des prises (fond à picots, vu au fond de la jupe).
 * Le format de chaque toile suit celui de l'ouverture de la jupe.
 */
const SOCKET_DIMS = {
  cpu: { w: 260, h: 248, cols: 4, rows: 2 },
  sata: { w: 200, h: 150, cols: 3, rows: 2 },
  wide: { w: 300, h: 170, cols: 6, rows: 2, sense: true }, // 12VHPWR : 12 + 4 broches
  mb: { w: 520, h: 112, cols: 12, rows: 2 },
};
function makeSocketCanvas(kind) {
  const { w: CW, h: CH, cols, rows, sense } = SOCKET_DIMS[kind];
  const cv = canvas(CW, CH);
  const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, CH);
  g.addColorStop(0, '#191c20');
  g.addColorStop(0.5, '#0e1013');
  g.addColorStop(1, '#07090b');
  c.fillStyle = g; c.fillRect(0, 0, CW, CH);

  const padX = CW * 0.06, padTop = CH * 0.09, padBot = CH * (sense ? 0.3 : 0.09);
  const gw = CW - 2 * padX, gh = CH - padTop - padBot;
  const cw = gw / cols, ch = gh / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const x = padX + col * cw + cw * 0.14, y = padTop + r * ch + ch * 0.12;
      const w = cw * 0.72, h = ch * 0.74;
      c.fillStyle = '#000000';
      rr(c, x, y, w, h, w * 0.16); c.fill();
      c.strokeStyle = 'rgba(140,150,165,0.42)'; c.lineWidth = 1.6;
      rr(c, x, y, w, h, w * 0.16); c.stroke();
    }
  }
  if (sense) {
    // 4 broches de détection (12VHPWR)
    const sw = cw * 0.5, sh = ch * 0.4;
    const total = 4 * sw + 3 * sw * 0.4;
    let x = (CW - total) / 2;
    const y = CH - padBot + CH * 0.07;
    for (let i = 0; i < 4; i++) {
      c.fillStyle = '#000000'; rr(c, x, y, sw, sh, 2); c.fill();
      c.strokeStyle = 'rgba(140,150,165,0.42)'; c.lineWidth = 1.4; rr(c, x, y, sw, sh, 2); c.stroke();
      x += sw * 1.4;
    }
  }
  return cv;
}

/** Nid d'abeille de la face arrière. */
function makeHoneycombCanvas() {
  const CW = 1024, CH = 548;
  const cv = canvas(CW, CH);
  const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, CW, CH);
  g.addColorStop(0, '#2e333a');
  g.addColorStop(1, '#1a1d21');
  c.fillStyle = g; c.fillRect(0, 0, CW, CH);
  const rnd = rng(4242);
  for (let i = 0; i < 4500; i++) {
    c.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
    c.fillRect(rnd() * CW, rnd() * CH, 1.4, 1.4);
  }
  const r = 11, dx = r * Math.sqrt(3), dy = r * 1.5;
  c.save();
  rr(c, 30, 30, CW - 60, CH - 60, 22); c.clip();
  for (let row = 0; row * dy < CH + 30; row++) {
    for (let col = -1; col * dx < CW + 30; col++) {
      const cx = col * dx + (row % 2 ? dx / 2 : 0) + 30;
      const cy = row * dy + 20;
      c.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = Math.PI / 6 + (k * Math.PI) / 3;
        const px = cx + (r - 1.6) * Math.cos(a), py = cy + (r - 1.6) * Math.sin(a);
        if (k) c.lineTo(px, py); else c.moveTo(px, py);
      }
      c.closePath();
      c.fillStyle = rnd() > 0.05 ? '#05070a' : '#0c0f13';
      c.fill();
      c.strokeStyle = 'rgba(140,150,162,0.22)'; c.lineWidth = 1.1; c.stroke();
    }
  }
  c.restore();
  c.strokeStyle = 'rgba(185,195,205,0.28)'; c.lineWidth = 4;
  rr(c, 16, 16, CW - 32, CH - 32, 26); c.stroke();
  return cv;
}

/** Décalque face arrière : en-tête ROG, tension d'entrée, repère du bouton 0 dB. */
function makeRearDecalCanvas() {
  const CW = 1024, CH = 564;
  const cv = canvas(CW, CH);
  const c = cv.getContext('2d');
  const KX = CW / 150, KY = CH / HB;
  const X = (s) => (s + 75) * KX;
  const Y = (y) => (HB - y) * KY;
  drawRogEye(c, X(-62.2), Y(77.0), 11 * KX, 6.2 * KY, 'white');
  c.fillStyle = '#eef2f6';
  c.font = '700 15px "Inter", "Space Grotesk", sans-serif';
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  ls(c, '0.7px');
  c.fillText('REPUBLIC OF', X(-54.6), Y(78.4));
  c.fillText('GAMERS', X(-54.6), Y(76.0));
  ls(c, '0.5px');
  c.fillStyle = 'rgba(222,230,238,0.72)';
  c.font = '700 11.5px "Inter", sans-serif';
  c.textAlign = 'center';
  c.fillText('AC INPUT 100-240V~ 50/60Hz', X(-36), Y(6.4));
  c.font = '700 10px "Inter", sans-serif';
  c.fillStyle = 'rgba(232,238,244,0.82)';
  c.fillText('0 dB FAN', X(56.5), Y(19.2));
  ls(c, '0px');
  return cv;
}

/** Fond du puits de la prise secteur C14 (les 3 broches sont en relief). */
function makeC14CavityCanvas() {
  const CW = 256, CH = 180; // 27 × 19 mm
  const cv = canvas(CW, CH);
  const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, CH);
  g.addColorStop(0, '#020304');
  g.addColorStop(0.55, '#0b0d10');
  g.addColorStop(1, '#191c20');
  c.fillStyle = g; c.fillRect(0, 0, CW, CH);
  // liseré clair sur la paroi basse du puits
  c.strokeStyle = 'rgba(150,160,175,0.32)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(12, CH - 9); c.lineTo(CW - 12, CH - 9); c.stroke();
  const X = (mm) => CW / 2 + (mm * CW) / 27;
  const Y = (mm) => CH / 2 - (mm * CH) / 19;
  const slot = (mmX, mmY) => {
    c.fillStyle = '#010203';
    rr(c, X(mmX) - 9, Y(mmY) - 32, 18, 64, 5); c.fill();
    c.strokeStyle = 'rgba(120,130,145,0.26)'; c.lineWidth = 2;
    rr(c, X(mmX) - 9, Y(mmY) - 32, 18, 64, 5); c.stroke();
  };
  slot(-6.2, 1.2);
  slot(6.2, 1.2);
  slot(0, -5.0);
  return cv;
}

/** Marquage « I / O » de la bascule (fond transparent : la bascule est un volume). */
function makeSwitchCanvas() {
  const CW = 128, CH = 104;
  const cv = canvas(CW, CH);
  const c = cv.getContext('2d');
  c.clearRect(0, 0, CW, CH);
  c.fillStyle = 'rgba(232,238,244,0.92)';
  c.fillRect(CW / 2 - 7, 16, 14, 30);
  c.lineWidth = 8; c.strokeStyle = 'rgba(232,238,244,0.92)';
  c.beginPath(); c.arc(CW / 2, 76, 13, 0, Math.PI * 2); c.stroke();
  return cv;
}

/** texte « REPUBLIC OF GAMERS / THOR » pour la face show (−X). */
function makeSideTextCanvas() {
  const CW = 512, CH = 224;
  const cv = canvas(CW, CH);
  const c = cv.getContext('2d');
  c.fillStyle = '#cfd6de';
  c.font = '700 29px "Inter", sans-serif';
  ls(c, '1.2px');
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  c.fillText('REPUBLIC OF GAMERS', 10, 84);
  ls(c, '0px');
  c.save();
  c.translate(8, 190);
  c.scale(1.16, 1);
  c.font = '900 100px "Inter", sans-serif';
  ls(c, '5px');
  const g = c.createLinearGradient(0, -74, 0, 4);
  g.addColorStop(0, '#eef2f6');
  g.addColorStop(1, '#99a3ae');
  c.fillStyle = g;
  c.fillText('THOR', 0, 0);
  c.restore();
  return cv;
}

/** Texte « THOR » du badge prisme (fond transparent : le prisme est un volume). */
function makeTriangleBadgeCanvas() {
  const CW = 256, CH = 224;
  const cv = canvas(CW, CH);
  const c = cv.getContext('2d');
  c.clearRect(0, 0, CW, CH);
  c.fillStyle = '#262b32';
  c.font = '900 46px "Inter", sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  ls(c, '1.5px');
  c.fillText('THOR', CW / 2, 82);
  ls(c, '0px');
  return cv;
}

/** Marquage « ROG » + œil pour le dessus. */
function makeTopLogoCanvas() {
  const CW = 640, CH = 180;
  const cv = canvas(CW, CH);
  const c = cv.getContext('2d');
  drawRogEye(c, 104, CH / 2, 190, 104, 'white');
  c.save();
  c.translate(238, 140);
  c.transform(1, 0, -0.2, 1, 0, 0);
  c.font = '900 126px "Inter", sans-serif';
  ls(c, '4px');
  c.fillStyle = '#e9eef3';
  c.fillText('ROG', 0, 0);
  c.restore();
  return cv;
}

/* ---------- Matériaux ---------- */
function makeMaterials() {
  const brushed = canvasTex(makeBrushedCanvas(), { wrap: true });
  brushed.repeat.set(1 / 45, 1 / 45);

  const decal = (name, cv, extra = {}) => new THREE.MeshStandardMaterial({
    name,
    map: canvasTex(cv),
    transparent: true,
    metalness: 0.25,
    roughness: 0.42,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    ...extra,
  });

  const oledTex = canvasTex(makeOledCanvas());
  const eyeGlowTex = canvasTex(makeRogEyeCanvas('glow'));

  const sockets = {};
  for (const kind of Object.keys(SOCKET_DIMS)) {
    sockets[kind] = new THREE.MeshStandardMaterial({
      name: `Prise ${kind}`,
      map: canvasTex(makeSocketCanvas(kind)),
      metalness: 0.2,
      roughness: 0.5,
    });
  }

  return {
    acier: new THREE.MeshStandardMaterial({ name: 'Acier noir', color: 0x1d2024, metalness: 0.82, roughness: 0.34 }),
    acierClair: new THREE.MeshStandardMaterial({ name: 'Acier grille', color: 0x24282d, metalness: 0.88, roughness: 0.23 }),
    noirBrillant: new THREE.MeshStandardMaterial({ name: 'Noir brillant', color: 0x0a0c0f, metalness: 0.9, roughness: 0.08 }),
    noirMat: new THREE.MeshStandardMaterial({ name: 'Noir mat', color: 0x070809, metalness: 0.2, roughness: 0.78 }),
    argent: new THREE.MeshStandardMaterial({ name: 'Argent brosse', map: brushed, metalness: 0.86, roughness: 0.3 }),
    argentLisse: new THREE.MeshStandardMaterial({ name: 'Argent lisse', color: 0xb9c0c8, metalness: 0.95, roughness: 0.22 }),
    badge: new THREE.MeshStandardMaterial({ name: 'Badge aluminium', color: 0xd5d9de, metalness: 0.86, roughness: 0.3 }),
    panneau: new THREE.MeshStandardMaterial({ name: 'Panneau gunmetal', map: canvasTex(makeGunmetalCanvas()), metalness: 0.7, roughness: 0.42 }),
    plastique: new THREE.MeshStandardMaterial({ name: 'Plastique noir', color: 0x131518, metalness: 0.2, roughness: 0.55 }),
    pale: new THREE.MeshStandardMaterial({ name: 'Pales ventilateur', color: 0x15171b, metalness: 0.3, roughness: 0.5 }),
    anneau: new THREE.MeshStandardMaterial({ name: 'Anneau pales', color: 0x15171b, metalness: 0.35, roughness: 0.45, side: THREE.DoubleSide }),
    or: new THREE.MeshStandardMaterial({ name: 'Broche doree', color: 0xd4a544, metalness: 1.0, roughness: 0.25 }),
    lumiere: new THREE.MeshStandardMaterial({
      name: 'Barre lumineuse ARGB', color: 0x08202f, emissive: 0x4db6ff, emissiveIntensity: 1.5,
      metalness: 0.2, roughness: 0.3,
    }),
    oled: new THREE.MeshStandardMaterial({
      name: 'Ecran OLED', map: oledTex, emissive: 0xffffff, emissiveMap: oledTex, emissiveIntensity: 1.9,
      color: 0x161616, metalness: 0.2, roughness: 0.16,
    }),
    eyeGlow: decal('Logo ROG lumineux', makeRogEyeCanvas('glow'), {
      emissive: 0xffffff, emissiveMap: eyeGlowTex, emissiveIntensity: 1.65,
      color: 0x2a2a2a, metalness: 0.2, roughness: 0.35, depthWrite: false,
    }),
    decalArgent: decal('Texte face affichage', makeSilverDecalCanvas()),
    decalMod: decal('Marquages modulaires', makeModularDecalCanvas()),
    decalArriere: decal('Marquages arriere', makeRearDecalCanvas()),
    decalTexte: decal('Texte face show', makeSideTextCanvas()),
    triangle: decal('Texte badge THOR', makeTriangleBadgeCanvas()),
    logoTop: decal('Logo ROG dessus', makeTopLogoCanvas(), { metalness: 0.3, roughness: 0.4 }),
    nidAbeille: new THREE.MeshStandardMaterial({ name: 'Nid d abeille', map: canvasTex(makeHoneycombCanvas()), metalness: 0.65, roughness: 0.48 }),
    priseSecteur: new THREE.MeshStandardMaterial({ name: 'Prise secteur', map: canvasTex(makeC14CavityCanvas()), metalness: 0.3, roughness: 0.55 }),
    bascule: decal('Marquage interrupteur', makeSwitchCanvas()),
    sockets,
  };
}

/* ---------- Corps ---------- */
function buildBody(mat) {
  // caisson WB × DB (cornes arrondies r = 5 mm) : le chanfrein BV ajoute 2 × BV
  const shape = roundedRectShape(WB - 2 * BV, DB - 2 * BV, 5.0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: HB - 2 * BV, steps: 1,
    bevelEnabled: true, bevelThickness: BV, bevelSize: BV, bevelSegments: 4,
    curveSegments: 12,
  });
  geo.rotateX(-Math.PI / 2);   // extrusion → +Y ; y du profil → -Z
  geo.translate(0, BV, 0);      // y : 0 → HB
  geo.scale(MM, MM, MM);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'Boitier';
  return mesh;
}

/** Badge THOR : prisme triangulaire chanfreiné + texte peint sur la face avant. */
function addBadge(g, mats, x, y, zBack) {
  const geo = extrudePoly([[-12, 10.2], [12, 10.2], [0, -10.4]], 0.75, 0.45, 2);
  const prism = new THREE.Mesh(geo, mats.badge);
  prism.position.set(x * MM, y * MM, zBack * MM);
  prism.name = 'Badge_THOR';
  g.add(prism);
  addDecal(g, mkPlane(24, 21.2, mats.triangle, x, y, zBack + 1.67, 'Texte_badge'));
}

/* ---------- Face +X : affichage (argent + OLED + œil ROG) ---------- */
function buildDisplaySide(mats) {
  const g = faceGroup('+x');
  g.name = 'Face_affichage';

  // panneau miroir noir épais : ses flancs rentrent dans le boîtier (aucun jour)
  const mirror = new THREE.Mesh(slabRound(184, 78.6, 5, 4.45, 0.45, 3), mats.noirBrillant);
  mirror.position.set(0, 41.4 * MM, -4.3 * MM);  // avant à +1,05 mm
  mirror.name = 'Panneau_noir';
  g.add(mirror);

  // panneau argent brossé en relief (trapèze à découpe diagonale), bords chanfreinés
  const S0 = -91.2, S1 = 35.8, Y0 = 3.2, Y1 = 79.6;
  const silverPts = [[S0, Y0], [S0, Y1], [-37.5, Y1], [S1, Y0]];
  const silver = new THREE.Mesh(extrudePoly(silverPts, 0.55, 0.45, 3), mats.argent);
  silver.position.z = 0.15 * MM;  // avant à +1,60 mm
  silver.name = 'Panneau_argent';
  g.add(silver);

  // textes « REPUBLIC OF GAMERS » + « THOR »
  addDecal(g, mkPlane(S1 - S0, Y1 - Y0, mats.decalArgent, (S0 + S1) / 2, (Y0 + Y1) / 2, 1.63, 'Texte_THOR'));

  // écran OLED : lunette chanfreinée + vitre en creux
  const oledCx = -65.5, oledCy = 60.6;
  const bezel = new THREE.Mesh(slabRing(44, 27.5, 3.4, 2.4, 0.5, 0.35, 3), mats.noirBrillant);
  bezel.position.set(oledCx * MM, oledCy * MM, 1.30 * MM);  // avant à +2,50 mm
  bezel.name = 'Lunette_OLED';
  g.add(bezel);
  const screen = mkPlane(40.4, 23.9, mats.oled, oledCx, oledCy, 1.65, 'Ecran_OLED');
  screen.userData.noShadow = true;
  g.add(screen);

  // barre lumineuse ARGB dans son support chanfreiné, le long de la diagonale
  const A = { x: -37.5, y: Y1 }, B = { x: S1, y: Y0 };
  const dx = B.x - A.x, dy = B.y - A.y;
  const len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
  const nx = -dy / len, ny = dx / len; // normale vers le panneau noir
  const bx = (A.x + B.x) / 2 + nx * 2.0, by = (A.y + B.y) / 2 + ny * 2.0;
  g.add(mkRoundedBar(len + 2.4, 3.6, mats.noirBrillant, bx, by, 1.20, ang, 'Support_ARGB', { depth: 0.3, bevel: 0.28 }));
  g.add(mkRoundedBar(len - 0.6, 2.0, mats.lumiere, bx, by, 1.90, ang, 'Barre_ARGB', { depth: 0.15, bevel: 0.25 }));

  // œil ROG lumineux sur le panneau noir
  addDecal(g, mkPlane(66, 36, mats.eyeGlow, 52, 47, 1.08, 'Logo_ROG'));

  // trait diagonal en relief (coin haut du panneau noir)
  g.add(mkRoundedBar(18, 1.1, mats.acierClair, 44, 74, 1.05, ang, 'Trait_1', { depth: 0.15, bevel: 0.14 }));

  // badge THOR : prisme aluminium chanfreiné
  addBadge(g, mats, 78.8, 16.0, 0.4);

  return g;
}

/* ---------- Face −X : show (miroir noir + grand œil ROG) ---------- */
function buildShowSide(mats) {
  const g = faceGroup('-x');
  g.name = 'Face_show';

  const mirror = new THREE.Mesh(slabRound(184, 78.6, 5, 4.45, 0.45, 3), mats.noirBrillant);
  mirror.position.set(0, 41.4 * MM, -4.3 * MM);  // avant à +1,05 mm
  mirror.name = 'Panneau_miroir';
  g.add(mirror);

  // grand œil ROG lumineux
  addDecal(g, mkPlane(92, 50.3, mats.eyeGlow, 4, 47.5, 1.08, 'Logo_ROG'));

  // traits diagonaux en relief (coins hauts, hors logo)
  g.add(mkRoundedBar(32, 1.3, mats.acierClair, -67, 67, 1.05, -0.78, 'Trait_1', { depth: 0.15, bevel: 0.14 }));
  g.add(mkRoundedBar(30, 1.2, mats.acierClair, 71, 67, 1.05, -0.78, 'Trait_2', { depth: 0.15, bevel: 0.14 }));

  // textes + badge prisme
  addDecal(g, mkPlane(64, 28, mats.decalTexte, -59.5, 19, 1.08, 'Texte_THOR'));
  addBadge(g, mats, 78.8, 16.0, 0.4);

  return g;
}

/* ---------- Face −Z : modulaire (prises en relief) ---------- */
function addSocket(parent, mats, kind, w, h, s, y, latch = false) {
  const g = new THREE.Group();
  g.position.set(s * MM, y * MM, 0);
  g.name = `Prise_${kind}`;
  const t = kind === 'mb' ? 2.0 : 2.1;
  // jupe chanfreinée (le connecteur sort de la plaque)
  const shell = new THREE.Mesh(slabRing(w, h, Math.min(1.9, h * 0.24), t, 0.35, 0.3, 3), mats.plastique);
  shell.position.z = 0.85 * MM;  // avant à +1,8 mm
  shell.name = 'Jupe';
  g.add(shell);
  // fond à picots, au creux de la jupe
  const pin = mkPlane(w - 2 * t + 0.8, h - 2 * t + 0.8, mats.sockets[kind], 0, 0, 1.2, 'Broches');
  pin.userData.noShadow = true;
  g.add(pin);
  // ergot de verrouillage (connecteurs 8 broches CPU/PCIe)
  if (latch) {
    const tab = new THREE.Mesh(slabRound(6, 2.4, 1.1, 0.25, 0.25, 2), mats.plastique);
    tab.position.set(0, (h / 2 + 0.55) * MM, 0.85 * MM);
    tab.name = 'Ergot';
    g.add(tab);
  }
  parent.add(g);
}

function buildModularFace(mats) {
  const g = faceGroup('-z');
  g.name = 'Face_modulaire';

  // plaque gunmetal chanfreinée
  const plate = new THREE.Mesh(slabRound(144, 78, 5, 4.55, 0.45, 3), mats.panneau);
  plate.position.set(0, 41.4 * MM, -4.3 * MM);  // avant à +1,15 mm
  plate.name = 'Plaque_modulaire';
  g.add(plate);

  // marquages (labels, cadres, en-tête)
  addDecal(g, mkPlane(150, HB, mats.decalMod, 0, HB / 2, 1.18, 'Marquages_modulaires'));

  // groupe CPU / VGA / PCIe (2 × 3 prises 8 broches avec ergot)
  for (const y of [58.5, 43.5, 28.5]) {
    for (const s of [-45.5, -30.5]) addSocket(g, mats, 'cpu', 13, 12.4, s, y, true);
  }
  // groupe Peripheral / SATA / Molex (2 × 3 prises 6 broches)
  for (const y of [58.5, 44, 29.5]) {
    for (const s of [29, 49]) addSocket(g, mats, 'sata', 13.4, 11, s, y);
  }
  // rangée basse : 2 × 12VHPWR (12 + 4 broches) + MB 24 broches
  addSocket(g, mats, 'wide', 17, 11.4, -21.5, 14.2);
  addSocket(g, mats, 'wide', 17, 11.4, 1.5, 14.2);
  addSocket(g, mats, 'mb', 30, 9.6, 38, 14.2);

  // vis à empreinte six pans
  for (const [s, y] of [[-67.4, 76.6], [67.4, 76.6], [-67.4, 6.2], [67.4, 6.2]]) {
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(2.0 * MM, 2.0 * MM, 0.9 * MM, 22), mats.argentLisse);
    screw.rotation.x = Math.PI / 2;
    screw.position.set(s * MM, y * MM, 1.6 * MM);
    screw.name = 'Vis';
    g.add(screw);
    const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.75 * MM, 0.75 * MM, 0.08 * MM, 6), mats.noirMat);
    hex.rotation.x = Math.PI / 2;
    hex.position.set(s * MM, y * MM, 2.06 * MM);
    hex.name = 'Empreinte';
    g.add(hex);
  }

  return g;
}

/* ---------- Face +Z : arrière (grille, prise C14, interrupteur, bouton 0 dB) ---------- */
function buildRearFace(mats) {
  const g = faceGroup('+z');
  g.name = 'Face_arriere';

  // plaque gunmetal chanfreinée
  const plate = new THREE.Mesh(slabRound(144, 78, 5, 4.55, 0.45, 3), mats.panneau);
  plate.position.set(0, 41.4 * MM, -4.3 * MM);  // avant à +1,15 mm
  plate.name = 'Plaque_arriere';
  g.add(plate);

  // cadre chanfreiné autour de la grille nid d'abeille
  const frame = new THREE.Mesh(slabRing(128, 64, 4.5, 2.2, 0.35, 0.3, 3), mats.acierClair);
  frame.position.set(0, 41.6 * MM, 1.05 * MM);  // avant à +2,0 mm
  frame.name = 'Cadre_grille';
  g.add(frame);
  const honey = mkPlane(126, 61.5, mats.nidAbeille, 0, 41.6, 1.18, 'Nid_abeille');
  honey.userData.noShadow = true;
  g.add(honey);

  addDecal(g, mkPlane(150, HB, mats.decalArriere, 0, HB / 2, 1.2, 'Marquages_arriere'));

  // prise secteur C14 : lunette chanfreinée, puits creusé, 3 broches en laiton
  const ix = -35, iy = 26;
  const flange = new THREE.Mesh(slabRing(32, 24, 3.2, 3.6, 0.55, 0.35, 3), mats.plastique);
  flange.position.set(ix * MM, iy * MM, 1.1 * MM);  // avant à +2,35 mm
  flange.name = 'Prise_secteur';
  g.add(flange);
  const cav = mkPlane(27, 19, mats.priseSecteur, ix, iy, 1.2, 'Fond_prise');
  cav.userData.noShadow = true;
  g.add(cav);
  for (const [px, py] of [[-6.2, 1.2], [6.2, 1.2], [0, -5.0]]) {
    const prong = new THREE.Mesh(slabRound(1.9, 6.4, 0.45, 0.25, 0.2, 2), mats.or);
    prong.position.set((ix + px) * MM, (iy + py) * MM, 1.55 * MM);  // avant à +2,20 mm
    prong.name = 'Broche';
    g.add(prong);
  }

  // interrupteur : boîtier chanfreiné + bascule légèrement inclinée
  const sx = 36, sy = 26;
  const sh = new THREE.Mesh(slabRing(23.5, 17, 2.4, 2.2, 0.5, 0.35, 3), mats.plastique);
  sh.position.set(sx * MM, sy * MM, 1.1 * MM);  // avant à +2,30 mm
  sh.name = 'Interrupteur';
  g.add(sh);
  const rocker = new THREE.Group();
  rocker.position.set(sx * MM, sy * MM, 1.5 * MM);
  rocker.rotation.x = -0.06;
  const rk = new THREE.Mesh(slabRound(18.6, 12.2, 1.6, 0.35, 0.4, 3), mats.plastique);
  rk.position.z = -0.45 * MM;  // la bascule affleure le boîtier, un peu en saillie
  rk.name = 'Bascule';
  rocker.add(rk);
  addDecal(rocker, mkPlane(11.5, 9.6, mats.bascule, 0, 0, 0.72, 'Marquage_interrupteur'));
  g.add(rocker);

  // bouton poussoir 0 dB FAN
  const bx = 56.5, by = 26;
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(4.4 * MM, 4.4 * MM, 0.5 * MM, 30), mats.noirBrillant);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(bx * MM, by * MM, 1.42 * MM);
  ring.name = 'Bouton_0dB';
  g.add(ring);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(3.1 * MM, 3.8 * MM, 0.8 * MM, 30), mats.plastique);
  cap.rotation.x = Math.PI / 2;
  cap.position.set(bx * MM, by * MM, 2.0 * MM);
  cap.name = 'Bouton_0dB_chapeau';
  g.add(cap);

  return g;
}

/* ---------- Dessus : grille à lamelles profilées + ventilateur ---------- */
function buildTop(mats) {
  const g = new THREE.Group();
  g.name = 'Dessus';

  // fond sombre sous la grille
  g.add(mkBox(134, 0.4, 150, mats.noirMat, 0, HB + 0.2, 8, 'Fond_grille'));

  /* Lamelles / rails / traverses : profils chanfreinés fusionnés en un maillage. */
  const parts = [];
  const profSlat = [[-1.9, 0], [1.9, 0], [1.9, 1.1], [0.85, 1.9], [-0.85, 1.9], [-1.9, 1.1]];
  // lamelles le long de X (z de −66 à 82)
  for (let i = 0; i <= 20; i++) {
    const geo = extrudeProfile(profSlat, 135);
    geo.translate(0, 0, -67.5);
    geo.rotateY(Math.PI / 2);
    geo.translate(0, 84.1, -66 + i * 7.4);
    geo.scale(MM, MM, MM);
    parts.push(geo);
  }
  // rails latéraux (X = ±68,2), profil mouluré
  const profRail = [[-2.6, 0], [2.6, 0], [2.6, 1.2], [1.5, 2.4], [-1.5, 2.4], [-2.6, 1.2]];
  for (const sx of [-68.2, 68.2]) {
    const geo = extrudeProfile(profRail, 156);
    geo.translate(0, 0, -78);
    geo.translate(sx, 83.6, 8);
    geo.scale(MM, MM, MM);
    parts.push(geo);
  }
  // traverses avant / arrière
  const profBar = [[-2.2, 0], [2.2, 0], [2.2, 1.1], [0.95, 1.9], [-0.95, 1.9], [-2.2, 1.1]];
  for (const bz of [-69.2, 84.8]) {
    const geo = extrudeProfile(profBar, 136);
    geo.translate(0, 0, -68);
    geo.rotateY(Math.PI / 2);
    geo.translate(0, 84.1, bz);
    geo.scale(MM, MM, MM);
    parts.push(geo);
  }
  const grille = new THREE.Mesh(mergeGeometries(parts), mats.acierClair);
  grille.name = 'Grille_dessus';
  g.add(grille);
  parts.forEach((p) => p.dispose());

  // jupe du châssis sous la grille (ferme l'intervalle entre le boîtier et les rails)
  const jupeParts = [
    boxGeo(4.6, 1.1, 156, -68.2, 83.05, 8),
    boxGeo(4.6, 1.1, 156, 68.2, 83.05, 8),
    boxGeo(131.8, 1.1, 3.2, 0, 83.05, -69.2),
    boxGeo(131.8, 1.1, 3.2, 0, 83.05, 84.8),
  ];
  const jupe = new THREE.Mesh(mergeGeometries(jupeParts), mats.acier);
  jupe.name = 'Jupe_grille';
  g.add(jupe);
  jupeParts.forEach((p) => p.dispose());

  // plaque avant chanfreinée (marquage ROG)
  const plaque = new THREE.Mesh(slabRound(134, 20.5, 2.5, 0.45, 0.5, 3), mats.acierClair);
  plaque.rotation.x = -Math.PI / 2;
  plaque.position.set(0, 82.55 * MM, -80.2 * MM); // dessus à 84,0 mm
  plaque.name = 'Plaque_logo';
  g.add(plaque);
  const logo = mkPlane(44, 12.4, mats.logoTop, 0, 84.03, -80.2, 'Logo_ROG_dessus');
  logo.rotation.x = -Math.PI / 2;
  addDecal(g, logo);

  // ventilateur sous la grille (axe local Z → +Y du boîtier)
  const rotor = new THREE.Group();
  rotor.name = 'Rotor_PSUFan';
  rotor.position.set(0, 83.55 * MM, 8 * MM);
  rotor.rotation.x = -Math.PI / 2;

  const hubGeo = new THREE.CylinderGeometry(15 * MM, 15 * MM, 4 * MM, 36);
  hubGeo.rotateX(Math.PI / 2);
  const hub = new THREE.Mesh(hubGeo, mats.plastique);
  hub.name = 'Moyeu';
  rotor.add(hub);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(14.2 * MM, 0.7 * MM, 8, 40), mats.acierClair);
  ring.position.z = 0.75 * MM;  // discret sous les lamelles
  ring.name = 'Cerclage';
  rotor.add(ring);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(10 * MM, 10 * MM, 0.3 * MM, 28).rotateX(Math.PI / 2), mats.acierClair);
  cap.position.z = 2.05 * MM;
  cap.name = 'Cache_moyeu';
  rotor.add(cap);

  // pales (forme recourbée, 9 exemplaires) + anneau périphérique Axial-tech
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(14, -4.5);
  bladeShape.quadraticCurveTo(36, -12.5, 59, -12);
  bladeShape.quadraticCurveTo(63, -4, 61, 2);
  bladeShape.quadraticCurveTo(40, 4.5, 15, 6.5);
  bladeShape.closePath();
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.9, steps: 1, bevelEnabled: false, curveSegments: 6 });
  bladeGeo.translate(0, 0, -0.45);
  bladeGeo.scale(MM, MM, MM);
  for (let k = 0; k < 9; k++) {
    const b = new THREE.Mesh(bladeGeo, mats.pale);
    b.rotation.z = (k * Math.PI * 2) / 9;
    b.name = `Pale_${k + 1}`;
    rotor.add(b);
  }
  for (const [r, nm] of [[64.2, 'Anneau_ext'], [62.5, 'Anneau_int']]) {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r * MM, r * MM, 1.3 * MM, 64, 1, true), mats.anneau);
    cyl.rotation.x = Math.PI / 2;
    cyl.name = nm;
    rotor.add(cyl);
  }
  g.add(rotor);

  return g;
}

/* ---------- Assemblage ---------- */
export async function createPsuModel() {
  try {
    await Promise.all([
      document.fonts.load('700 40px "Inter"', 'REPUBLIC OF GAMERS'),
      document.fonts.load('900 100px "Inter"', 'THOR ROG'),
      document.fonts.load('700 40px "Space Grotesk"', 'GAMERS'),
    ]);
  } catch {
    /* polices système en secours */
  }

  const mats = makeMaterials();
  const psu = new THREE.Group();
  psu.name = 'Alim_ROG_Thor_1000W_Platinum_II';

  psu.add(buildBody(mats.acier));
  psu.add(buildDisplaySide(mats));
  psu.add(buildShowSide(mats));
  psu.add(buildModularFace(mats));
  psu.add(buildRearFace(mats));
  psu.add(buildTop(mats));

  psu.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = !o.userData.noShadow;
      o.receiveShadow = true;
    }
  });
  return psu;
}
