/* =====================================================================
   Modèle 3D — Corsair Vengeance RGB Pro (DDR4, kit 2 × 8 Go), version 2
   ---------------------------------------------------------------------
   Proportions relevées sur photos du produit (échelle réelle, 1 unité = 1 m) :
   longueur 133,35 mm · hauteur ~51 mm · épaisseur ~7,8 mm par barrette.

   Repère : X = longueur, Y = hauteur (0 = bas du connecteur), Z = épaisseur.
   Le kit (2 barrettes) est centré en X ; les barrettes sont espacées en Z.

   Architecture d'une face (mm) :
   - PCB noir (1,4 mm), doigts dorés en bas, petits composants CMS visibles ;
   - coque dissipateur : large en haut (oreilles à 50,6), flancs qui se resserrent,
     bord bas à 9,0, fenêtre en haut au centre qui laisse voir la barre RGB ;
   - panneau central en relief (chanfreins) portant l'étiquette ;
   - oreilles aux extrémités (blocs pleine épaisseur) qui coiffent la barre ;
   - barre RGB givrée en « guidon » : haute aux extrémités (50,3), creusée au
     centre (48,2), 5 fentes sur le dessus, 10 zones LED en dégradé continu.
   ===================================================================== */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const MM = 0.001;

/* ---------- Dimensions (mm) ---------- */
const L = 133.35;          // longueur du PCB (DIMM)
const PCB_H = 31.25;       // hauteur du PCB
const PCB_T = 1.4;         // épaisseur du PCB
const MODULE_SPACING = 11.2; // entraxe des 2 barrettes (Z)
const FINGER_NOTCH_X = 4.8;  // décalage du cran du connecteur (DDR4)

export const DIMENSIONS = {
  longueur: L,
  hauteur: 50.7,
  epaisseur: 7.76,
  profondeur: MODULE_SPACING + 7.76,
  barrettes: 2,
};

/* ---------- Silhouettes (mm) ---------- */
// Dissipateur vu de face : oreilles en haut, fenêtre centrale pour la barre,
// flancs qui se resserrent vers le bas, bord inférieur plat à 9 mm.
// Chaque point peut porter un 3e nombre : le rayon d'arrondi du coin (mm).
const OUTLINE = [
  [-60.0, 50.45, 0.4], [-54.9, 50.45, 0.35], [-54.9, 48.1, 0.3], [-48.4, 48.1, 0.35], [-45.4, 45.0, 0.7],
  [45.4, 45.0, 0.7], [48.4, 48.1, 0.35], [54.9, 48.1, 0.3], [54.9, 50.45, 0.35], [60.0, 50.45, 0.55],
  [66.3, 43.9, 1.15], [66.3, 38.4, 0.95], [63.9, 32.4, 0.95], [61.9, 10.5, 1.5], [60.0, 9.0, 1.05],
  [-60.0, 9.0, 1.05], [-61.9, 10.5, 1.5], [-63.9, 32.4, 0.95], [-66.3, 38.4, 0.95], [-66.3, 43.9, 1.15],
];
// Panneau central en relief : contour de la face plate (le chanfrein l'élargit de 3,2 mm).
const PANEL_TOP = [
  [-57.5, 33.2, 0.8], [57.5, 33.2, 0.8], [57.5, 29.5, 0.45], [51.5, 21.0, 0.7],
  [48.0, 16.5, 1.0], [-48.0, 16.5, 1.0], [-51.5, 21.0, 0.7], [-57.5, 29.5, 0.45],
];
// Oreille droite (bloc pleine épaisseur qui coiffe l'extrémité de la barre).
const BLOCK_R = [
  [54.75, 49.7, 0.2], [59.75, 49.85, 0.55], [60.2, 50.2, 0.45], [66.3, 43.95, 1.05],
  [66.3, 38.75, 0.9], [63.55, 34.55, 0.75], [54.75, 34.55, 0.15],
];
// PCB : coins arrondis, bords chanfreinés, encoche du détrompeur DDR4 sur le bord bas.
const PCB_OUTLINE = [
  [-L / 2, 0, 0.5], [FINGER_NOTCH_X - 1.05, 0, 0.15], [FINGER_NOTCH_X - 1.05, 4.0, 0.2],
  [FINGER_NOTCH_X + 1.05, 4.0, 0.2], [FINGER_NOTCH_X + 1.05, 0, 0.15], [L / 2, 0, 0.5],
  [L / 2, PCB_H - 0.7, 0.35], [L / 2 - 0.7, PCB_H, 0.35],
  [-L / 2 + 0.7, PCB_H, 0.35], [-L / 2, PCB_H - 0.7, 0.35],
];
// Barre RGB : face plate avant chanfrein (le chanfrein de 1,2 mm donne le contour final :
// haut à 50,3 aux extrémités, 48,2 au centre, pointes à ±55,8).
const BAR_INNER = [
  [-54.6, 44.4], [-54.6, 48.2], [-53.2, 49.1], [-24.8, 49.1], [-20.8, 47.0],
  [20.8, 47.0], [24.8, 49.1], [53.2, 49.1], [54.6, 48.2], [54.6, 44.4],
];

/* ---------- Outils géométrie ---------- */
function extrude(points, depth, bevelT = 0, bevelS = 0, bevelSegments = 2) {
  const shape = new THREE.Shape();
  const n = points.length;
  let started = false;
  for (let i = 0; i < n; i++) {
    const [x, y, r = 0] = points[i];
    const [px, py] = points[(i - 1 + n) % n];
    const [nx, ny] = points[(i + 1) % n];
    if (r > 0) {
      const d1 = Math.hypot(px - x, py - y) || 1;
      const d2 = Math.hypot(nx - x, ny - y) || 1;
      const t1 = Math.min(r, d1 * 0.45) / d1;
      const t2 = Math.min(r, d2 * 0.45) / d2;
      const ax = x + (px - x) * t1, ay = y + (py - y) * t1;
      const bx = x + (nx - x) * t2, by = y + (ny - y) * t2;
      if (started) shape.lineTo(ax * MM, ay * MM);
      else { shape.moveTo(ax * MM, ay * MM); started = true; }
      shape.quadraticCurveTo(x * MM, y * MM, bx * MM, by * MM);
    } else if (started) {
      shape.lineTo(x * MM, y * MM);
    } else {
      shape.moveTo(x * MM, y * MM);
      started = true;
    }
  }
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, {
    depth: depth * MM,
    steps: 1,
    bevelEnabled: bevelT > 0,
    bevelThickness: bevelT * MM,
    bevelSize: bevelS * MM,
    bevelSegments,
    curveSegments: 3,
  });
}
function box(w, h, d, x = 0, y = 0, z = 0) {
  return new THREE.BoxGeometry(w * MM, h * MM, d * MM).translate(x * MM, y * MM, z * MM);
}
const mirrorX = (pts) => pts.map(([x, y]) => [-x, y]);

/* ---------- Couleurs / canvas ---------- */
function hsvToRgb(h, s, v) {
  const f = (n) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return [f(5), f(3), f(1)];
}

/* ---------- Barre RGB : une seule bande arc-en-ciel continue ---------- */
// Teintes de départ (rose-rouge) à l'arrivée (magenta), réparties sur toute la longueur.
const RAINBOW_STOPS = [
  [0.00, 338], [0.11, 6], [0.24, 36], [0.38, 74], [0.52, 128],
  [0.64, 176], [0.76, 208], [0.88, 244], [1.00, 290],
];

function rainbowColor(u) {
  let h0 = RAINBOW_STOPS[0][1], h1 = h0, f = 0;
  for (let i = 0; i < RAINBOW_STOPS.length - 1; i++) {
    const [u0, a] = RAINBOW_STOPS[i];
    const [u1, b] = RAINBOW_STOPS[i + 1];
    if (u >= u0 && u <= u1) {
      h0 = a; h1 = b; f = (u - u0) / (u1 - u0);
      break;
    }
  }
  return h0 + (h1 - h0) * f;
}

function makeLedTextures() {
  const W = 1536, H = 8;
  const cvBase = document.createElement('canvas');
  const cvEmis = document.createElement('canvas');
  cvBase.width = cvEmis.width = W;
  cvBase.height = cvEmis.height = H;
  const imgB = cvBase.getContext('2d').createImageData(W, H);
  const imgE = cvEmis.getContext('2d').createImageData(W, H);
  for (let x = 0; x < W; x++) {
    const u = x / (W - 1);
    const hue = rainbowColor(u);
    // 10 zones LED : simple ondulation très douce pour un rendu uni
    const ripple = 0.94 + 0.06 * Math.cos(2 * Math.PI * 10 * u);
    // même luminosité perçue pour toutes les teintes (le jaune paraît moins clair)
    const [r0, g0, b0] = hsvToRgb(hue, 1.0, 1.0);
    const lum = 0.299 * r0 + 0.587 * g0 + 0.114 * b0;
    const vAdj = ripple * (0.76 + 0.24 * (1 - lum));
    const [r, g, b] = hsvToRgb(hue, 1.0, vAdj);
    // base (diffuseur éteint) : couleur pleine et sombre, l'émission fait le reste
    const [rb, gb, bb] = hsvToRgb(hue, 1.0, 0.5);
    const bw = 0.0;
    const br = rb + (1 - rb) * bw;
    const bg = gb + (1 - gb) * bw;
    const bbl = bb + (1 - bb) * bw;
    for (let y = 0; y < H; y++) {
      const i = (y * W + x) * 4;
      imgE.data[i] = Math.round(Math.min(1, r) * 255);
      imgE.data[i + 1] = Math.round(Math.min(1, g) * 255);
      imgE.data[i + 2] = Math.round(Math.min(1, b) * 255);
      imgE.data[i + 3] = 255;
      imgB.data[i] = Math.round(Math.min(1, br) * 255);
      imgB.data[i + 1] = Math.round(Math.min(1, bg) * 255);
      imgB.data[i + 2] = Math.round(Math.min(1, bbl) * 255);
      imgB.data[i + 3] = 255;
    }
  }
  cvBase.getContext('2d').putImageData(imgB, 0, 0);
  cvEmis.getContext('2d').putImageData(imgE, 0, 0);
  return { base: cvBase, emissive: cvEmis };
}

/* ---------- Grain de la peinture (micro-texture) ---------- */
function makeGrainCanvas(size = 128) {
  let seed = 20261;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  let h = new Float32Array(size * size);
  for (let i = 0; i < h.length; i++) h[i] = rnd();
  for (let pass = 0; pass < 2; pass++) {
    const o = new Float32Array(size * size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        let s = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            s += h[((y + dy + size) % size) * size + ((x + dx + size) % size)];
          }
        }
        o[y * size + x] = s / 9;
      }
    }
    h = o;
  }
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const c = cv.getContext('2d');
  const img = c.createImageData(size, size);
  const at = (x, y) => h[((y + size) % size) * size + ((x + size) % size)];
  const k = 0.75;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = -(at(x + 1, y) - at(x - 1, y)) * k;
      const ny = -(at(x, y + 1) - at(x, y - 1)) * k;
      const len = Math.hypot(nx, ny, 1);
      const i = (y * size + x) * 4;
      img.data[i] = Math.round((nx / len * 0.5 + 0.5) * 255);
      img.data[i + 1] = Math.round((ny / len * 0.5 + 0.5) * 255);
      img.data[i + 2] = Math.round((1 / len * 0.5 + 0.5) * 255);
      img.data[i + 3] = 255;
    }
  }
  c.putImageData(img, 0, 0);
  return cv;
}

/* ---------- Étiquettes peintes (repère mm → px : 20 px/mm) ---------- */
const SCALE = 20;
// Bandeau haut (losanges + logo CORSAIR) : x ∈ [-54.5, 54.5] mm, y ∈ [36, 46] mm.
const BAND = { x0: -54.5, w: 109, yTop: 46, h: 10 };
// Panneau central (étiquette avant / sticker arrière) : x ∈ [-59, 59] mm, y ∈ [15, 34] mm.
const PANEL = { x0: -59, w: 118, yTop: 34, h: 19 };

// Losanges d'aération (côté gauche ; le côté droit est le miroir).
const DIAMONDS_LEFT = [
  [-53.4, 43.0], [-49.0, 42.5], [-45.5, 39.8], [-41.4, 42.6], [-38.5, 44.3],
  [-33.6, 42.6], [-33.9, 39.7], [-29.9, 39.5], [-27.5, 44.3], [-25.3, 42.5],
  [-20.8, 39.8], [-53.8, 39.9],
];

function diamond(c, cx, cy, w, h) {
  c.beginPath();
  c.moveTo(cx - w / 2, cy);
  c.lineTo(cx, cy - h / 2);
  c.lineTo(cx + w / 2, cy);
  c.lineTo(cx, cy + h / 2);
  c.closePath();
  c.fillStyle = '#060709';
  c.fill();
  c.lineWidth = 1.6;
  c.strokeStyle = 'rgba(84,90,100,0.85)';
  c.stroke();
}

/** Logo CORSAIR : 3 voiles + le nom. */
function drawCorsair(c, xEmblem, yBase, hPx, cxText, alpha = 1) {
  c.save();
  c.globalAlpha = alpha;
  c.fillStyle = '#c3c8cf';
  const sails = [
    [0.00, 0.00, 0.20, 0.50, 0.46, 1.00, 0.42, 0.45, 0.30, 0.00],
    [0.30, 0.00, 0.16, 0.40, 0.40, 0.78, 0.34, 0.35, 0.24, 0.00],
    [0.56, 0.00, 0.12, 0.28, 0.32, 0.55, 0.26, 0.24, 0.18, 0.00],
  ];
  for (const [x0, y0, cx1, cy1, ax, ay, cx2, cy2, x2, y2] of sails) {
    c.beginPath();
    c.moveTo(xEmblem + x0 * hPx, yBase - y0 * hPx);
    c.quadraticCurveTo(xEmblem + cx1 * hPx, yBase - cy1 * hPx, xEmblem + ax * hPx, yBase - ay * hPx);
    c.quadraticCurveTo(xEmblem + cx2 * hPx, yBase - cy2 * hPx, xEmblem + x2 * hPx, yBase - y2 * hPx);
    c.closePath();
    c.fill();
  }
  c.font = '500 46px "Space Grotesk", Arial, sans-serif';
  if ('letterSpacing' in c) c.letterSpacing = '6px';
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  c.fillStyle = '#c3c8cf';
  c.fillText('CORSAIR', cxText, yBase);
  c.restore();
  if ('letterSpacing' in c) c.letterSpacing = '0px';
}

function makeBandTexture() {
  const cv = document.createElement('canvas');
  cv.width = BAND.w * SCALE;
  cv.height = BAND.h * SCALE;
  const c = cv.getContext('2d');
  const X = (mm) => (mm - BAND.x0) * SCALE;
  const Y = (mm) => (BAND.yTop - mm) * SCALE;

  for (const [x, y] of DIAMONDS_LEFT) {
    diamond(c, X(x), Y(y), 3.0 * SCALE, 1.15 * SCALE);
    diamond(c, X(-x), Y(y), 3.0 * SCALE, 1.15 * SCALE);
  }

  // logo CORSAIR centré, posé juste au-dessus du chanfrein du panneau
  const hMm = 2.35;
  const hPx = hMm * SCALE;
  c.font = '500 46px "Space Grotesk", Arial, sans-serif';
  if ('letterSpacing' in c) c.letterSpacing = '6px';
  const wWord = c.measureText('CORSAIR').width;
  if ('letterSpacing' in c) c.letterSpacing = '0px';
  const emblemW = hPx * 0.9;
  const gap = hPx * 0.28;
  const total = emblemW + gap + wWord;
  const cx = X(0.8);
  drawCorsair(c, cx - total / 2, Y(38.7), hPx, cx - total / 2 + emblemW + gap, 1);
  return cv;
}

/** Texte avec contour sombre puis remplissage clair (effet lettrage bordé). */
function outlinedText(c, text, x, y, fill, strokeW = 5) {
  c.lineJoin = 'round';
  c.lineWidth = strokeW;
  c.strokeStyle = '#0c0e11';
  c.strokeText(text, x, y);
  c.fillStyle = fill;
  c.fillText(text, x, y);
}

function drawFrontLabel(c, X, Y) {
  const S = SCALE;
  // barre noire trapézoïdale (bord supérieur plus large), coins arrondis
  const top = 31.6, bot = 25.5;
  const tl = -34.2, tr = 34.6, bl = -29.9, br = 30.3;
  const r = 0.5;
  const path = () => {
    c.beginPath();
    c.moveTo(X(tl + r), Y(top));
    c.lineTo(X(tr - r), Y(top));
    c.quadraticCurveTo(X(tr), Y(top), X(tr - 0.12), Y(top - r));
    c.lineTo(X(br + 0.12), Y(bot + r));
    c.quadraticCurveTo(X(br), Y(bot), X(br - r), Y(bot));
    c.lineTo(X(bl + r), Y(bot));
    c.quadraticCurveTo(X(bl), Y(bot), X(bl + 0.12), Y(bot + r));
    c.lineTo(X(tl - 0.12), Y(top - r));
    c.quadraticCurveTo(X(tl), Y(top), X(tl + r), Y(top));
    c.closePath();
  };
  const g = c.createLinearGradient(0, Y(top), 0, Y(bot));
  g.addColorStop(0, '#191b20');
  g.addColorStop(0.35, '#101216');
  g.addColorStop(1, '#08090b');
  path();
  c.fillStyle = g;
  c.fill();
  c.lineWidth = 2.4;
  c.strokeStyle = 'rgba(200,206,215,0.9)';
  c.stroke();

  // textes
  const cy = Y(28.45);
  const F = '700 86px "Space Grotesk", Arial, sans-serif';
  const FS = '700 50px "Space Grotesk", Arial, sans-serif';
  const FP = '400 92px "Space Grotesk", Arial, sans-serif';
  c.textBaseline = 'alphabetic';
  c.textAlign = 'left';
  c.font = F;
  if ('letterSpacing' in c) c.letterSpacing = '2px';
  const wVen = c.measureText('VENGEANCE').width;
  c.font = FS;
  if ('letterSpacing' in c) c.letterSpacing = '0px';
  const wRgb = c.measureText('RGB').width;
  c.font = FP;
  if ('letterSpacing' in c) c.letterSpacing = '2px';
  const wPro = c.measureText('PRO').width;
  if ('letterSpacing' in c) c.letterSpacing = '0px';

  const padRgb = 11;
  const boxW = wRgb + padRgb * 2;
  const boxH = 66;
  const gap = 14, gap2 = 14;
  const total = wVen + gap + boxW + gap2 + wPro;
  let x = X(0.3) - total / 2;
  const base = cy + 30;

  // VENGEANCE : lettres blanches bordées, coupées par deux fentes (style pochoir)
  c.font = F;
  if ('letterSpacing' in c) c.letterSpacing = '2px';
  outlinedText(c, 'VENGEANCE', x, base, '#f3f4f6', 5);
  c.fillStyle = '#0f1114';
  c.fillRect(x - 2, cy - 16, wVen + 4, 4.5);
  c.fillRect(x - 2, cy + 4, wVen + 4, 4.5);
  if ('letterSpacing' in c) c.letterSpacing = '0px';

  // cartouche RGB : bordure dégradée arc-en-ciel
  const bx = x + wVen + gap;
  const by = cy - boxH / 2;
  const rr = 7;
  c.beginPath();
  c.moveTo(bx + rr, by);
  c.arcTo(bx + boxW, by, bx + boxW, by + boxH, rr);
  c.arcTo(bx + boxW, by + boxH, bx, by + boxH, rr);
  c.arcTo(bx, by + boxH, bx, by, rr);
  c.arcTo(bx, by, bx + boxW, by, rr);
  c.closePath();
  c.fillStyle = '#0d0f12';
  c.fill();
  const gr = c.createLinearGradient(bx, 0, bx + boxW, 0);
  gr.addColorStop(0, '#ff4f6d');
  gr.addColorStop(0.2, '#ff9d3c');
  gr.addColorStop(0.4, '#ffe04a');
  gr.addColorStop(0.6, '#4fd873');
  gr.addColorStop(0.78, '#38c6ee');
  gr.addColorStop(1, '#b45cff');
  c.lineWidth = 6.5;
  c.strokeStyle = gr;
  c.stroke();
  c.font = FS;
  c.textAlign = 'center';
  c.fillStyle = '#f6f7f9';
  c.fillText('RGB', bx + boxW / 2, cy + 16);
  c.textAlign = 'left';

  // PRO : lettres fines blanches
  c.font = FP;
  if ('letterSpacing' in c) c.letterSpacing = '2px';
  outlinedText(c, 'PRO', bx + boxW + gap2, cy + 31, '#f3f4f6', 4.5);
  if ('letterSpacing' in c) c.letterSpacing = '0px';
}

function makePanelFrontTexture() {
  const cv = document.createElement('canvas');
  cv.width = PANEL.w * SCALE;
  cv.height = PANEL.h * SCALE;
  const c = cv.getContext('2d');
  const X = (mm) => (mm - PANEL.x0) * SCALE;
  const Y = (mm) => (PANEL.yTop - mm) * SCALE;
  drawFrontLabel(c, X, Y);
  return cv;
}

function makePanelBackTexture() {
  const cv = document.createElement('canvas');
  cv.width = PANEL.w * SCALE;
  cv.height = PANEL.h * SCALE;
  const c = cv.getContext('2d');
  const X = (mm) => (mm - PANEL.x0) * SCALE;
  const Y = (mm) => (PANEL.yTop - mm) * SCALE;

  // sticker blanc trapézoïdal (bord supérieur plus large)
  const top = 29.4, bot = 22.0;
  const tl = -33.6, tr = 34.4, bl = -29.8, br = 30.6;
  const r = 0.6;
  c.beginPath();
  c.moveTo(X(tl + r), Y(top));
  c.lineTo(X(tr - r), Y(top));
  c.quadraticCurveTo(X(tr), Y(top), X(tr - 0.1), Y(top - r));
  c.lineTo(X(br + 0.1), Y(bot + r));
  c.quadraticCurveTo(X(br), Y(bot), X(br - r), Y(bot));
  c.lineTo(X(bl + r), Y(bot));
  c.quadraticCurveTo(X(bl), Y(bot), X(bl + 0.1), Y(bot + r));
  c.lineTo(X(tl - 0.1), Y(top - r));
  c.quadraticCurveTo(X(tl), Y(top), X(tl + r), Y(top));
  c.closePath();
  const g = c.createLinearGradient(0, Y(top), 0, Y(bot));
  g.addColorStop(0, '#f2f3f0');
  g.addColorStop(1, '#e4e6e2');
  c.fillStyle = g;
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = '#9da29b';
  c.stroke();

  c.fillStyle = '#111216';
  c.textBaseline = 'alphabetic';
  c.textAlign = 'left';
  c.font = '700 31px "Space Grotesk", Arial, sans-serif';
  c.fillText('CMW16GX4M2A2666C16W', X(-31.0), Y(27.4));
  c.font = '500 17px "Space Grotesk", Arial, sans-serif';
  c.fillText('DDR4 16GB(2x8GB) 2666MHz 16-18-18-35 1.20V ver 5.32 190903033429008', X(-31.0), Y(24.3));

  // code-barres
  let seed = 424242;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  c.fillStyle = '#0c0d10';
  let bx = X(-7.5);
  const bxEnd = X(19.5);
  const byTop = Y(28.8), byBot = Y(25.6);
  while (bx < bxEnd - 2) {
    const w = 2 + Math.floor(rnd() * 4);
    c.fillRect(bx, byTop, w, byBot - byTop);
    bx += w + 1 + Math.floor(rnd() * 3);
  }
  c.font = '500 15px "Space Grotesk", Arial, sans-serif';
  c.fillText('190903033429008', X(12.0), Y(24.3));

  c.fillStyle = '#111216';
  c.font = '500 15px "Space Grotesk", Arial, sans-serif';
  c.fillText('MADE IN TAIWAN', X(21.0), Y(28.6));
  c.font = '700 40px "Space Grotesk", Arial, sans-serif';
  c.fillText('CE', X(25.2), Y(25.0));
  return cv;
}

function canvasTexture(cv, anisotropy = 8, srgb = true) {
  const t = new THREE.CanvasTexture(cv);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  t.needsUpdate = true;
  return t;
}

/* ---------- Matériaux ---------- */
function makeMaterials() {
  const led = makeLedTextures();
  const texBase = canvasTexture(led.base);
  const texEmis = canvasTexture(led.emissive);
  texBase.wrapS = texBase.wrapT = THREE.ClampToEdgeWrapping;
  texEmis.wrapS = texEmis.wrapT = THREE.ClampToEdgeWrapping;

  const grain = new THREE.CanvasTexture(makeGrainCanvas(128));
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.repeat.set(64, 64);
  grain.needsUpdate = true;

  const matAlu = new THREE.MeshStandardMaterial({
    name: 'Aluminium noir mat',
    color: 0x15171b,
    metalness: 0.74,
    roughness: 0.54,
    normalMap: grain,
    normalScale: new THREE.Vector2(0.09, 0.09),
  });
  const matPanel = new THREE.MeshStandardMaterial({
    name: 'Aluminium noir panneau',
    color: 0x1a1c21,
    metalness: 0.76,
    roughness: 0.48,
    normalMap: grain,
    normalScale: new THREE.Vector2(0.08, 0.08),
  });
  const matDiffuser = new THREE.MeshStandardMaterial({
    name: 'Diffuseur RGB',
    color: 0xffffff,
    map: texBase,
    emissive: 0xffffff,
    emissiveMap: texEmis,
    emissiveIntensity: 1.35,
    metalness: 0.0,
    roughness: 0.38,
  });
  const matSlit = new THREE.MeshStandardMaterial({
    name: 'Fentes du diffuseur',
    color: 0x7c879c,
    map: texBase,
    emissive: 0xffffff,
    emissiveMap: texEmis,
    emissiveIntensity: 0.88,
    metalness: 0.0,
    roughness: 0.3,
  });

  const decal = (name, cv) =>
    new THREE.MeshStandardMaterial({
      name,
      map: canvasTexture(cv),
      transparent: true,
      metalness: 0.3,
      roughness: 0.42,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });

  const mats = {
    alu: matAlu,
    panel: matPanel,
    pcb: new THREE.MeshStandardMaterial({ name: 'PCB noir', color: 0x0b0c0e, metalness: 0.1, roughness: 0.55 }),
    gold: new THREE.MeshStandardMaterial({ name: 'Contact doré', color: 0xd7a23c, metalness: 1.0, roughness: 0.24 }),
    smd: new THREE.MeshStandardMaterial({ name: 'Composants CMS', color: 0x4c3f30, metalness: 0.2, roughness: 0.5 }),
    diffuser: matDiffuser,
    slit: matSlit,
    band: decal('Losanges et logo', makeBandTexture()),
    panelFront: decal('Etiquette VENGEANCE RGB PRO', makePanelFrontTexture()),
    panelBack: decal('Sticker arriere', makePanelBackTexture()),
  };
  return mats;
}

/* ---------- Construction ---------- */
function buildFace(side, mats) {
  const g = new THREE.Group();
  g.name = side === 'front' ? 'Face_avant' : 'Face_arriere';

  // coque (contour arrondi, chanfrein en 3 passes) : 0,70 → 2,90 mm
  const shell = new THREE.Mesh(extrude(OUTLINE, 1.2, 0.5, 0.2, 3), mats.alu);
  shell.position.z = 1.2 * MM;
  shell.name = 'Dissipateur';
  g.add(shell);

  // panneau central en relief (chanfrein de 3,2 mm, coins adoucis)
  const panel = new THREE.Mesh(extrude(PANEL_TOP, 0.25, 0.7, 3.2, 3), mats.panel);
  panel.position.z = 2.9 * MM; // occupe z = 2,20 → 3,85 mm
  panel.name = 'Panneau';
  g.add(panel);

  // bandeau haut : losanges + logo CORSAIR
  const band = new THREE.Mesh(new THREE.PlaneGeometry(BAND.w * MM, BAND.h * MM), mats.band);
  band.position.set(0, (BAND.yTop - BAND.h / 2) * MM, 2.93 * MM);
  band.name = 'Bandeau_logo';
  band.userData.noShadow = true;
  g.add(band);

  // étiquette du panneau (avant : VENGEANCE RGB PRO ; arrière : sticker)
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(PANEL.w * MM, PANEL.h * MM),
    side === 'front' ? mats.panelFront : mats.panelBack,
  );
  label.position.set(0, (PANEL.yTop - PANEL.h / 2) * MM, 3.88 * MM);
  label.name = side === 'front' ? 'Etiquette_avant' : 'Sticker_arriere';
  label.userData.noShadow = true;
  g.add(label);

  if (side === 'back') g.rotation.y = Math.PI;
  return g;
}

/** Redirige la coordonnée U de la texture arc-en-ciel selon la position X (mm). */
function mapRainbowU(geo) {
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const u = Math.min(1, Math.max(0, (pos.getX(i) / MM + 56.5) / 113));
    uv.setXY(i, u, 0.5);
  }
  uv.needsUpdate = true;
}

function buildModule(mats) {
  const mod = new THREE.Group();

  // PCB (coins arrondis, bords chanfreinés, encoche DDR4)
  const pcb = new THREE.Mesh(extrude(PCB_OUTLINE, PCB_T - 0.24, 0.12, 0.12, 2), mats.pcb);
  pcb.position.z = -(PCB_T / 2 - 0.12) * MM;
  pcb.name = 'PCB';
  mod.add(pcb);

  // doigts dorés (recto + verso) avec le cran DDR4
  const pads = [];
  for (let x = -65.85; x <= 65.86; x += 0.9) {
    if (Math.abs(x - FINGER_NOTCH_X) < 1.35) continue;
    pads.push(box(0.6, 3.55, 0.1, x, 2.0, 0.75));
    pads.push(box(0.6, 3.55, 0.1, x, 2.0, -0.75));
  }
  const fingers = new THREE.Mesh(mergeGeometries(pads), mats.gold);
  fingers.name = 'Connecteur_dore';
  mod.add(fingers);
  pads.forEach((p) => p.dispose());

  // petits composants CMS sur la bande de PCB visible entre le connecteur et le dissipateur
  const smds = [];
  let k = 0;
  for (let x = -53.2; x <= 53.21; x += 3.8, k++) {
    if (k % 7 === 3 || k % 7 === 4) continue; // petits groupes, comme sur le vrai PCB
    smds.push(box(1.7, 0.85, 0.6, x, 5.6, 1.0));
    smds.push(box(1.7, 0.85, 0.6, x, 5.6, -1.0));
  }
  for (const x of [-48, -36, -21.5, 21.5, 36, 48]) {
    smds.push(box(2.6, 1.0, 0.7, x, 7.5, 1.05));
    smds.push(box(2.6, 1.0, 0.7, x, 7.5, -1.05));
  }
  const smd = new THREE.Mesh(mergeGeometries(smds), mats.smd);
  smd.name = 'Composants_CMS';
  mod.add(smd);
  smds.forEach((p) => p.dispose());

  // faces avant / arrière (dissipateur + panneau + étiquettes)
  mod.add(buildFace('front', mats));
  mod.add(buildFace('back', mats));

  // oreilles aux extrémités (blocs pleine épaisseur qui coiffent la barre)
  for (const side of [1, -1]) {
    const pts = side === 1 ? BLOCK_R : mirrorX(BLOCK_R);
    const block = new THREE.Mesh(extrude(pts, 6.5, 0.55, 0.55, 3), mats.alu);
    block.position.z = -3.25 * MM; // occupe z = -3,80 → +3,80 mm
    block.name = side === 1 ? 'Oreille_droite' : 'Oreille_gauche';
    mod.add(block);
  }

  // barre RGB : diffuseur en « guidon » + 5 fentes sur le dessus
  const barGeo = extrude(BAR_INNER, 3.4, 1.2, 1.2, 3);
  barGeo.translate(0, 0, -1.7 * MM); // épaisseur 5,8 mm centrée (z = ±2,9 mm)
  mapRainbowU(barGeo);
  const bar = new THREE.Mesh(barGeo, mats.diffuser);
  bar.position.z = -0.1 * MM; // très légèrement en retrait du dissipateur
  bar.name = 'Barre_RGB';
  mod.add(bar);

  const slits = [];
  for (let i = -2; i <= 2; i++) {
    const z = i * 1.0;
    slits.push(box(25.6, 0.14, 0.45, 39.0, 50.31, z));
    slits.push(box(25.6, 0.14, 0.45, -39.0, 50.31, z));
    slits.push(box(38.4, 0.14, 0.45, 0, 48.21, z));
  }
  const slitGeo = mergeGeometries(slits);
  mapRainbowU(slitGeo);
  const slit = new THREE.Mesh(slitGeo, mats.slit);
  slit.position.z = -0.1 * MM;
  slit.name = 'Fentes_diffuseur';
  mod.add(slit);
  slits.forEach((p) => p.dispose());

  return mod;
}

/** Construit le kit complet (2 barrettes) et le retourne (groupe Three.js). */
export async function createRamKit() {
  try {
    await Promise.all([
      document.fonts.load('400 60px "Space Grotesk"', 'PRO'),
      document.fonts.load('500 60px "Space Grotesk"', 'CORSAIR'),
      document.fonts.load('700 60px "Space Grotesk"', 'VENGEANCE RGB'),
    ]);
  } catch {
    /* police système en secours */
  }

  const mats = makeMaterials();
  const kit = new THREE.Group();
  kit.name = 'RAM_Corsair_Vengeance_RGB_Pro';

  for (let i = 0; i < 2; i++) {
    const mod = buildModule(mats);
    mod.name = i === 0 ? 'Barrette_1' : 'Barrette_2';
    mod.position.z = (i === 0 ? 1 : -1) * (MODULE_SPACING / 2) * MM;
    kit.add(mod);
  }

  kit.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = !o.userData.noShadow;
      o.receiveShadow = true;
    }
  });
  return kit;
}
