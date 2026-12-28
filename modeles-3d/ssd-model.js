/* =====================================================================
   Modèle 3D — Samsung SSD 990 PRO with Heatsink (2 To), M.2 2280
   ---------------------------------------------------------------------
   Échelle réelle (1 unité = 1 m) d'après les visuels officiels Samsung :
   80,15 mm (longueur) × 24,3 mm (largeur) × 8,2 mm (hauteur).

   Repère : X = longueur (connecteur doré à +X, encoche de fixation à −X),
            Y = hauteur (0 = dessous, dessus vers +Y), Z = largeur
            (−Z = haut du visuel officiel, +Z = bas / face avant).

   Architecture (mm) :
   - plaque arrière et corps latéral anthracite chanfreinés, encoche de vis
     ouverte sur le bord gauche ; anneau doré autour du trou ;
   - couvercle rainuré ; grand panneau noir mat (logo SAMSUNG) et plateau
     haut-droite, ceinturés de chanfreins ;
   - deux fenêtres trapézoïdales en aluminium brossé portant 5 barres rouges
     chacune ; la 5e barre de la fenêtre haute porte la barre LED (zone
     rose-blanc lumineuse puis diffuseur indigo) ;
   - chevrons facettés aux deux extrémités (pointes vers le centre) et
     4 blocs d'angle surélevés à chanfreins ;
   - PCB noir M-key avec doigts dorés et composants CMS.
   ===================================================================== */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const MM = 0.001;

export const DIMENSIONS = { longueur: 80.15, largeur: 24.3, hauteur: 8.2 };

/* ---------- Outils géométrie ---------- */
/**
 * Extrude un contour (points en mm dans le plan XZ) verticalement (Y).
 * Rappel : avec un chanfrein, le solide va de yBase à yBase + height + 2 × bevelT
 * (le contour `points` est le contour maximal, au milieu de l'épaisseur).
 */
function extrudeY(points, yBase, height, { bevelT = 0, bevelS = 0, bevelSegments = 2, holes = [], curveSegments = 14 } = {}) {
  const shape = new THREE.Shape();
  points.forEach(([x, z], i) => (i ? shape.lineTo(x * MM, z * MM) : shape.moveTo(x * MM, z * MM)));
  shape.closePath();
  for (const h of holes) {
    if (Array.isArray(h)) {
      // contour en points mm → Path (trou polygonal)
      const p = new THREE.Path();
      h.forEach(([x, z], i) => (i ? p.lineTo(x * MM, z * MM) : p.moveTo(x * MM, z * MM)));
      p.closePath();
      shape.holes.push(p);
    } else {
      shape.holes.push(h);
    }
  }
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height * MM,
    steps: 1,
    curveSegments,
    bevelEnabled: bevelT > 0,
    bevelThickness: bevelT * MM,
    bevelSize: bevelS * MM,
    bevelSegments,
  });
  geo.rotateX(Math.PI / 2);
  // après rotateX(+90°) : y ∈ [−(height + bevelT) ; +bevelT]
  geo.translate(0, (yBase + height + bevelT) * MM, 0);
  return geo;
}

/** Plaque extrudée dont on fixe directement la cote du dessus (yTop). */
function plateau(points, yBase, yTop, bevelT, bevelS, opts = {}) {
  const height = yTop - yBase - 2 * bevelT;
  if (height < 0.01) throw new Error(`plateau : épaisseur négative (${height.toFixed(3)} mm)`);
  return extrudeY(points, yBase, height, { bevelT, bevelS, ...opts });
}

/** Contour de rectangle arrondi (points mm, sens anti-horaire). */
function roundRectPoints(x0, z0, x1, z1, r, seg = 5) {
  const pts = [[x0 + r, z0], [x1 - r, z0]];
  for (let i = 1; i <= seg; i++) {
    const a = -Math.PI / 2 + (i / seg) * (Math.PI / 2);
    pts.push([x1 - r + Math.cos(a) * r, z0 + r + Math.sin(a) * r]);
  }
  pts.push([x1, z1 - r]);
  for (let i = 1; i <= seg; i++) {
    const a = (i / seg) * (Math.PI / 2);
    pts.push([x1 - r + Math.cos(a) * r, z1 - r + Math.sin(a) * r]);
  }
  pts.push([x0 + r, z1]);
  for (let i = 1; i <= seg; i++) {
    const a = Math.PI / 2 + (i / seg) * (Math.PI / 2);
    pts.push([x0 + r + Math.cos(a) * r, z1 - r + Math.sin(a) * r]);
  }
  pts.push([x0, z0 + r]);
  for (let i = 1; i <= seg; i++) {
    const a = Math.PI + (i / seg) * (Math.PI / 2);
    pts.push([x0 + r + Math.cos(a) * r, z0 + r + Math.sin(a) * r]);
  }
  return pts;
}

/** Rectangle arrondi dont le bord gauche est échancré (fente + trou de vis). */
function contourWithNotch(x0, x1, z0, z1, r, hx, hz, slot) {
  const pts = [];
  pts.push([x0 + r, z0], [x1 - r, z0]);
  for (let i = 1; i <= 5; i++) {
    const a = -Math.PI / 2 + (i / 5) * (Math.PI / 2);
    pts.push([x1 - r + Math.cos(a) * r, z0 + r + Math.sin(a) * r]);
  }
  pts.push([x1, z1 - r]);
  for (let i = 1; i <= 5; i++) {
    const a = (i / 5) * (Math.PI / 2);
    pts.push([x1 - r + Math.cos(a) * r, z1 - r + Math.sin(a) * r]);
  }
  pts.push([x0 + r, z1]);
  for (let i = 1; i <= 5; i++) {
    const a = Math.PI / 2 + (i / 5) * (Math.PI / 2);
    pts.push([x0 + r + Math.cos(a) * r, z1 - r + Math.sin(a) * r]);
  }
  // bord gauche : descente jusqu'à l'encoche, demi-cercle droit du trou
  pts.push([x0, hz + slot], [hx, hz + slot]);
  const N = 18;
  for (let i = 1; i < N; i++) {
    const a = Math.PI / 2 - (i / N) * Math.PI;
    pts.push([hx + Math.cos(a) * slot, hz + Math.sin(a) * slot]);
  }
  pts.push([hx, hz - slot], [x0, hz - slot], [x0, z0 + r]);
  for (let i = 1; i < 5; i++) {
    const a = Math.PI + (i / 5) * (Math.PI / 2);
    pts.push([x0 + r + Math.cos(a) * r, z0 + r + Math.sin(a) * r]);
  }
  return pts;
}

function circleHole(cx, cz, r, clockwise = true) {
  const h = new THREE.Path();
  h.absarc(cx * MM, cz * MM, r * MM, 0, Math.PI * 2, clockwise);
  return h;
}

/** Disque (cx, cz, r) tronqué par le bord gauche x = xCut. */
function clippedDiscPoints(cx, cz, r, xCut) {
  const aOut = Math.acos(Math.max(-1, Math.min(1, (xCut - cx) / r)));
  const pts = [];
  const N = 26;
  for (let i = 0; i <= N; i++) {
    const a = aOut - (i / N) * 2 * aOut;
    pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
  }
  return pts;
}

/** Décale les arêtes d'un polygone convexe (d > 0 : vers l'extérieur). */
function offsetConvex(pts, d) {
  const poly = pts.map(([x, z]) => [x, z]);
  const area = poly.reduce((s, [x, z], i) => {
    const [x2, z2] = poly[(i + 1) % poly.length];
    return s + (x * z2 - x2 * z);
  }, 0);
  if (area < 0) poly.reverse();
  const n = poly.length;
  const lines = poly.map(([x, z], i) => {
    const [x2, z2] = poly[(i + 1) % n];
    const dx = x2 - x, dz = z2 - z;
    const len = Math.hypot(dx, dz) || 1;
    return { px: x + (dz / len) * d, pz: z + (-dx / len) * d, dx, dz };
  });
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = lines[(i + n - 1) % n], b = lines[i];
    const det = -a.dx * b.dz + b.dx * a.dz;
    const t = (-(b.px - a.px) * b.dz + (b.pz - a.pz) * b.dx) / det;
    out.push([a.px + t * a.dx, a.pz + t * a.dz]);
  }
  return out;
}

/** Contour d'une barre en « gélule » (extrémités arrondies). */
function capsulePoints(x0, x1, z, r, seg = 8) {
  const pts = [];
  for (let i = 0; i <= seg; i++) {
    const a = -Math.PI / 2 + (i / seg) * Math.PI;
    pts.push([x1 + Math.cos(a) * r, z + Math.sin(a) * r]);
  }
  for (let i = 0; i <= seg; i++) {
    const a = Math.PI / 2 + (i / seg) * Math.PI;
    pts.push([x0 + Math.cos(a) * r, z + Math.sin(a) * r]);
  }
  return pts;
}

function boxMm(w, h, d, x = 0, y = 0, z = 0) {
  return new THREE.BoxGeometry(w * MM, h * MM, d * MM).translate(x * MM, y * MM, z * MM);
}

function canvas(w, h) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  return cv;
}

function canvasTexture(cv, srgb = true) {
  const t = new THREE.CanvasTexture(cv);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/* ---------- Grain métal (micro-texture) ---------- */
function makeGrainCanvas(size = 128) {
  let seed = 99173;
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
  const cv = canvas(size, size);
  const c = cv.getContext('2d');
  const img = c.createImageData(size, size);
  const at = (x, y) => h[((y + size) % size) * size + ((x + size) % size)];
  const k = 0.7;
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

/* ---------- Texte « SAMSUNG » ---------- */
function drawSpaced(c, text, cx, cy, gap) {
  const widths = [...text].map((ch) => c.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + gap * (text.length - 1);
  let x = cx - total / 2;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  [...text].forEach((ch, i) => {
    c.fillText(ch, x, cy);
    x += widths[i] + gap;
  });
}

function makeSamsungCanvas() {
  const W = 1024, H = 168;
  const cv = canvas(W, H);
  const c = cv.getContext('2d');
  c.font = '800 112px "Inter", "Space Grotesk", Arial, sans-serif';
  const g = c.createLinearGradient(0, 26, 0, H - 18);
  g.addColorStop(0, '#eef1f4');
  g.addColorStop(0.5, '#cdd3da');
  g.addColorStop(1, '#a6aeb7');
  c.fillStyle = g;
  drawSpaced(c, 'SAMSUNG', W / 2, H / 2 + 6, 22);
  return cv;
}

/* ---------- Étiquette sous la plaque arrière ---------- */
function makeBottomLabelCanvas() {
  const W = 1024, H = 268;
  const cv = canvas(W, H);
  const c = cv.getContext('2d');
  c.fillStyle = '#0b0d0f';
  c.fillRect(0, 0, W, H);
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, 'rgba(255,255,255,0.07)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.015)');
  g.addColorStop(1, 'rgba(255,255,255,0.05)');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(255,255,255,0.10)';
  c.lineWidth = 2;
  c.strokeRect(4, 4, W - 8, H - 8);

  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  c.fillStyle = '#dfe4ea';
  c.font = '800 58px "Inter", Arial, sans-serif';
  drawSpaced(c, 'SAMSUNG', 128, 84, 8);
  c.font = '500 30px "Inter", Arial, sans-serif';
  c.fillStyle = '#aeb7c2';
  c.fillText('SSD 990 PRO with Heatsink', 48, 138);
  c.font = '700 32px "Inter", Arial, sans-serif';
  c.fillStyle = '#e8ecf1';
  c.fillText('2TB', 48, 184);
  c.font = '500 23px "Inter", Arial, sans-serif';
  c.fillStyle = '#8f99a5';
  c.fillText('PCIe Gen 4.0 x4 · NVMe 2.0 · M.2 2280', 108, 184);
  c.font = '500 22px "Inter", Arial, sans-serif';
  c.fillStyle = '#7d8792';
  c.fillText('Model: MZ-V9P2T0CW   Input: 3.3V ⎓ 2.9A   MADE IN KOREA', 48, 228);

  // code-barres
  c.fillStyle = '#d9dee4';
  let x = 730;
  let seed = 4211;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
  while (x < 972) {
    const w = 2 + Math.floor(rnd() * 5);
    c.fillRect(x, 46, w, 112);
    x += w + 2 + Math.floor(rnd() * 4);
  }
  c.font = '600 22px "Inter", Arial, sans-serif';
  c.fillStyle = '#9da7b2';
  c.textAlign = 'center';
  c.fillText('MZ-V9P2T0CW', 852, 184);
  return cv;
}

/* ---------- Matériaux ---------- */
function makeMaterials() {
  const grain = canvasTexture(makeGrainCanvas(), false);
  const metal = (name, color, metalness, roughness, ns) =>
    new THREE.MeshStandardMaterial({
      name,
      color,
      metalness,
      roughness,
      normalMap: grain,
      normalScale: new THREE.Vector2(ns, ns),
    });

  return {
    fond: metal('Plaque arriere', 0x141619, 0.7, 0.45, 0.08),
    corps: metal('Corps anthracite', 0x1f2126, 0.62, 0.46, 0.08),
    couvercle: metal('Couvercle', 0x2b2e33, 0.74, 0.37, 0.06),
    panneau: metal('Panneau noir mat', 0x1e2024, 0.5, 0.54, 0.09),
    alu: metal('Aluminium brosse', 0xa9afb7, 0.94, 0.28, 0.2),
    chanfrein: new THREE.MeshStandardMaterial({ name: 'Chanfrein clair', color: 0x9ba3ad, metalness: 0.92, roughness: 0.26 }),
    or: new THREE.MeshStandardMaterial({ name: 'Contact dore', color: 0xd0a046, metalness: 0.95, roughness: 0.3 }),
    pcb: new THREE.MeshStandardMaterial({ name: 'PCB noir', color: 0x0b0d0f, metalness: 0.15, roughness: 0.5 }),
    rouge: new THREE.MeshStandardMaterial({
      name: 'Barres rouges',
      color: 0xa60e15,
      emissive: 0x4a0508,
      emissiveIntensity: 0.22,
      metalness: 0.12,
      roughness: 0.24,
    }),
    led: new THREE.MeshStandardMaterial({
      name: 'Barre LED',
      color: 0x2b1d22,
      emissive: 0xffdbe6,
      emissiveIntensity: 1.35,
      metalness: 0.05,
      roughness: 0.3,
    }),
    ledDiffuseur: new THREE.MeshStandardMaterial({
      name: 'Diffuseur LED',
      color: 0x1a1c31,
      emissive: 0x2b2c78,
      emissiveIntensity: 0.35,
      metalness: 0.3,
      roughness: 0.16,
    }),
    cms: new THREE.MeshStandardMaterial({ name: 'Composants CMS', color: 0x4a4034, metalness: 0.2, roughness: 0.5 }),
    texte: new THREE.MeshStandardMaterial({
      name: 'Texte SAMSUNG',
      map: canvasTexture(makeSamsungCanvas()),
      transparent: true,
      depthWrite: false,
      metalness: 0.4,
      roughness: 0.4,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
    etiquette: new THREE.MeshStandardMaterial({
      name: 'Etiquette arriere',
      map: canvasTexture(makeBottomLabelCanvas()),
      metalness: 0.15,
      roughness: 0.55,
    }),
  };
}

/* ---------- Construction ---------- */
function buildSsd(mats) {
  const ssd = new THREE.Group();
  ssd.name = 'SSD_Samsung_990_PRO_Heatsink';

  const add = (name, geo, mat) => {
    const m = new THREE.Mesh(geo, mat);
    m.name = name;
    ssd.add(m);
    return m;
  };

  /* ---------- Repères (mm) ---------- */
  const X0 = -39.3, X1 = 38.4, Z0 = -11.9, Z1 = 11.9;
  const HX = -37.0, HZ = 0.4, R_HOLE = 2.15, R_RING = 3.05, R_CUT = 3.5;
  // fenêtres trapézoïdales (la pointe de la fenêtre haute regarde à droite, celle du bas à gauche)
  const W1 = [[-31.9, -10.8], [-2.2, -10.8], [10.3, -2.5], [-29.4, -2.5]];
  const W2 = [[9.0, 2.3], [25.6, 2.3], [31.0, 10.55], [-2.4, 10.55]];

  const contour = contourWithNotch(X0, X1, Z0, Z1, 1.7, HX, HZ, R_HOLE);

  /* ---------- Plaque arrière, corps, couvercle ---------- */
  add('Plaque_arriere', plateau(contour, 0, 1.05, 0.26, 0.26), mats.fond);
  add('Corps', plateau(contour, 1.0, 6.05, 0.26, 0.26), mats.corps);
  add('Couvercle', plateau(contour, 5.85, 6.62, 0.24, 0.24, { holes: [W1, W2] }), mats.couvercle);

  /* ---------- Trou de vis : fourreau sombre + anneau doré (tronqué par le bord) ---------- */
  const sleeve = add(
    'Fourreau',
    new THREE.CylinderGeometry((R_HOLE - 0.02) * MM, (R_HOLE - 0.02) * MM, 6.5 * MM, 28),
    mats.corps,
  );
  sleeve.position.set(HX * MM, 4.15 * MM, HZ * MM);

  add(
    'Anneau_dore',
    plateau(clippedDiscPoints(HX, HZ, R_RING, X0), 7.15, 7.55, 0.05, 0.04, {
      holes: [circleHole(HX, HZ, R_HOLE)],
    }),
    mats.or,
  );

  add(
    'Anneau_dore_dessous',
    extrudeY(clippedDiscPoints(HX, HZ, R_RING, X0), -0.04, 0.03, {
      holes: [circleHole(HX, HZ, R_HOLE, false)],
    }),
    mats.or,
  );

  /* ---------- Fenêtres : fond aluminium brossé, lamelles alu, barres rouges (gélules) ---------- */
  const Y_BAR_BASE = 6.3, Y_BAR_TOP = 6.95;
  const barGeo = (x0, x1, z) =>
    plateau(capsulePoints(x0, x1, z, 0.4), Y_BAR_BASE, Y_BAR_TOP, 0.26, 0.26, { bevelSegments: 3 });
  const slatGeo = (x0, x1, z) =>
    plateau(capsulePoints(x0, x1, z, 0.36), 6.45, 6.88, 0.16, 0.24, { bevelSegments: 2 });
  const barres = [];
  const lamelles = [];

  for (const W of [W1, W2]) {
    add(`Fenetre_alu_${W === W1 ? 1 : 2}`, plateau(offsetConvex(W, 0.55), 5.95, 6.55, 0.08, 0.06), mats.alu);
  }

  // Rangées de barres : fenêtre haute puis fenêtre basse
  const rowsW1 = [];
  for (let i = 0; i < 5; i++) rowsW1.push({ z: -9.8 + 1.72 * i, x0: -30.4 + 0.6 * i, x1: -2.0 + 2.55 * i });
  const rowsW2 = [];
  for (let j = 0; j < 5; j++) rowsW2.push({ z: 3.3 + 1.56 * j, x0: 8.4 - 2.0 * j, x1: 25.0 + 0.9 * j });

  // Lamelles d'aluminium entre les barres
  for (const rows of [rowsW1, rowsW2]) {
    for (let i = 0; i < rows.length - 1; i++) {
      const a = rows[i], b = rows[i + 1];
      lamelles.push(slatGeo((a.x0 + b.x0) / 2 + 0.2, (a.x1 + b.x1) / 2 - 0.2, (a.z + b.z) / 2));
    }
  }
  const mLamelles = add('Lamelles_alu', mergeGeometries(lamelles), mats.alu);
  mLamelles.userData.noShadow = true;
  lamelles.forEach((g) => g.dispose());

  // Barres rouges de la fenêtre haute ; la 5e (la plus basse) porte la barre LED
  for (let i = 0; i < 5; i++) {
    const { z, x0, x1 } = rowsW1[i];
    if (i < 4) {
      barres.push(barGeo(x0, x1, z));
    } else {
      barres.push(barGeo(x0, 1.8, z)); // partie rouge
      add('Barre_LED', barGeo(1.8, 5.4, z), mats.led);
      add('Diffuseur_LED', barGeo(5.4, x1, z), mats.ledDiffuseur);
    }
  }
  // Barres rouges de la fenêtre basse
  for (const { z, x0, x1 } of rowsW2) barres.push(barGeo(x0, x1, z));
  const mBarres = add('Barres_rouges', mergeGeometries(barres), mats.rouge);
  mBarres.userData.noShadow = true;
  barres.forEach((g) => g.dispose());

  /* ---------- Panneau principal (plateau noir mat) : coins chanfreinés, fenêtres en creux ---------- */
  const contourPanneau = roundRectPoints(-38.85, -11.6, 37.7, 11.6, 1.2);
  add(
    'Panneau_principal',
    plateau(contourPanneau, 6.55, 7.52, 0.32, 0.35, {
      holes: [offsetConvex(W1, 0.35), offsetConvex(W2, 0.35)],
    }),
    mats.panneau,
  );
  const Y_PAN = 7.52;

  /* ---------- Chevron gauche (pointe vers le centre, échancré autour du trou de vis) ---------- */
  const rCut = R_CUT, aCut = Math.acos((X0 + 0.15 - HX) / rCut);
  const chevronG = [[X0 + 0.15, -8.2], [-34.5, -8.2], [-32.7, -2.1], [-34.5, 8.55], [X0 + 0.15, 8.55]];
  for (let i = 0; i <= 20; i++) {
    const a = aCut - (i / 20) * 2 * aCut;
    chevronG.push([HX + Math.cos(a) * rCut, HZ + Math.sin(a) * rCut]);
  }
  add('Chevron_gauche', plateau(chevronG, 6.75, 7.85, 0.34, 0.4), mats.couvercle);

  /* ---------- Chevron droit (pointe vers le centre) ---------- */
  const R = X1 - 0.15;
  const chevronD = [
    [25.4, 2.6], [30.8, -8.0], [28.6, -11.55], [R, -11.55], [R, 11.55], [28.8, 11.55], [31.0, 8.8],
  ];
  add('Chevron_droit', plateau(chevronD, 6.75, 7.85, 0.34, 0.4), mats.couvercle);

  /* ---------- Quatre blocs d'angle surélevés (oreilles) ---------- */
  const ears = [
    ['Oreille_haut_gauche', [[X0 + 0.1, -11.75], [X0 + 0.1, -8.2], [-35.4, -8.2], [-33.5, -11.75]]],
    ['Oreille_bas_gauche', [[X0 + 0.1, 8.6], [-35.4, 8.6], [-33.5, 11.75], [X0 + 0.1, 11.75]]],
    ['Oreille_haut_droite', [[R, -11.75], [33.4, -11.75], [35.0, -8.3], [R, -8.3]]],
    ['Oreille_bas_droite', [[R, 8.7], [34.9, 8.7], [33.2, 11.75], [R, 11.75]]],
  ];
  for (const [nom, poly] of ears) add(nom, plateau(poly, 6.95, 8.15, 0.34, 0.34), mats.couvercle);

  /* ---------- Texte « SAMSUNG » sur le panneau noir ---------- */
  const samsungGeo = new THREE.PlaneGeometry(17.8 * MM, 2.7 * MM);
  samsungGeo.rotateX(-Math.PI / 2);
  const samsung = add('Texte_SAMSUNG', samsungGeo, mats.texte);
  samsung.position.set(-21.5 * MM, (Y_PAN + 0.012) * MM, 8.55 * MM);
  samsung.userData.noShadow = true;

  /* ---------- PCB + connecteur M.2 M-key doré ---------- */
  const X_PCB = 40.6;
  add(
    'PCB',
    plateau(
      [[-36, -11.0], [X_PCB, -11.0], [X_PCB, -7.35], [39.55, -7.35], [39.55, -4.55], [X_PCB, -4.55], [X_PCB, 11.0], [-36, 11.0]],
      1.1, 1.79, 0.07, 0.05,
    ),
    mats.pcb,
  );

  const fingers = [];
  for (let z = -10.55; z <= 10.56; z += 0.72) {
    if (z > -7.3 && z < -4.6) continue; // encoche M-key
    fingers.push(boxMm(2.2, 0.05, 0.4, 39.45, 1.815, z)); // dessus
    fingers.push(boxMm(2.2, 0.05, 0.4, 39.45, 1.075, z)); // dessous
  }
  add('Connecteur_dore', mergeGeometries(fingers), mats.or);
  fingers.forEach((g) => g.dispose());

  /* ---------- Composants CMS visibles près du connecteur ---------- */
  const cmsGeos = [
    boxMm(0.9, 0.26, 0.55, 38.95, 1.92, -10.25),
    boxMm(0.7, 0.2, 0.5, 38.9, 1.89, 10.3),
    boxMm(0.6, 0.18, 0.45, 39.05, 1.88, 9.0),
    boxMm(0.5, 0.16, 0.4, 38.85, 1.87, -9.15),
  ];
  add('Composants_CMS', mergeGeometries(cmsGeos), mats.cms);
  cmsGeos.forEach((g) => g.dispose());

  /* ---------- Étiquette sous la plaque arrière ---------- */
  const labelGeo = new THREE.PlaneGeometry(52 * MM, 13.6 * MM);
  labelGeo.rotateX(Math.PI / 2);
  const label = add('Etiquette_arriere', labelGeo, mats.etiquette);
  label.position.set(-3.0 * MM, -0.03 * MM, 0);
  label.userData.noShadow = true;

  return ssd;
}

/** Construit le SSD complet et le retourne (groupe Three.js). */
export async function createSsdModel() {
  try {
    await Promise.all([
      document.fonts.load('800 112px "Inter"', 'SAMSUNG'),
      document.fonts.load('700 32px "Inter"', '2TB'),
      document.fonts.load('500 30px "Inter"', 'SSD 990 PRO'),
    ]);
  } catch {
    /* police système en secours */
  }

  const mats = makeMaterials();
  const ssd = buildSsd(mats);
  ssd.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = !o.userData.noShadow;
      o.receiveShadow = true;
    }
  });
  return ssd;
}
