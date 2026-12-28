/* =====================================================================
   Modèle 3D — AMD Ryzen 7 9800X3D (Socket AM5), échelle réelle 1:1
   ---------------------------------------------------------------------
   Proportions relevées sur photos du produit :
   substrat PCB bleu-vert 40 × 40 mm (encoche semi-circulaire à l'avant,
   deux encoches rectangulaires à l'arrière, coin arrière droit chanfreiné,
   trois autres coins arrondis, bords supérieur et inférieur adoucis par
   un biseau) ; masque de soudure avec pistes, vias, pastilles de test
   dorées, triangle de repère et code substrat ;
   IHS en cuivre nickelé « pieuvre » : 4 lobes d'angle arrondis, 4 pattes
   centrales, 2 évidements par bord (8 au total) laissant voir les CMS ;
   inscriptions laser (logo AMD + RYZEN, référence, data-matrix, n° de lot) ;
   CMS : condensateurs céramiques aux arêtes arrondies et terminaisons
   nickelées, résistances sombres, plots de test dorés ;
   dessous : champ de 1718 contacts LGA dorés sur PCB bleu-vert.

   Repère : X = largeur, Y = hauteur (0 = dessous du PCB), Z = profondeur
   (+Z = avant du processeur, -Z = arrière).
   ===================================================================== */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const MM = 0.001;

/* ---------- Dimensions (mm) ---------- */
const SIZE = 40;              // substrat 40 × 40
const PCB_T = 1.05;           // épaisseur du PCB
const PCB_BEVEL = 0.1;        // biseau des bords haut / bas du PCB
const PCB_R = 0.75;           // rayon des coins arrondis du substrat
const IHS_DEPTH = 1.42;       // hauteur du IHS (hors biseau)
const IHS_BEVEL = 0.3;        // biseau du dessus / dessous
const IHS_H = IHS_DEPTH + 2 * IHS_BEVEL;

export const DIMENSIONS = {
  longueur: SIZE,
  largeur: SIZE,
  hauteur: +(PCB_T + IHS_H).toFixed(2),
  contacts: 1718,
};

/* ---------- Outils géométrie ---------- */
/** Extrude un contour donné en coordonnées « vue de dessus » (mm, +y = arrière)
 *  sur une hauteur donnée, posé sur y = 0. Le biseau agrandit le contour. */
function extrudeTop(pts, depth, bevelT = 0, bevelS = 0, seg = 2) {
  const shape = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? shape.lineTo(x * MM, y * MM) : shape.moveTo(x * MM, y * MM)));
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth * MM,
    steps: 1,
    bevelEnabled: bevelT > 0,
    bevelThickness: bevelT * MM,
    bevelSize: bevelS * MM,
    bevelSegments: seg,
    curveSegments: 6,
  });
  geo.rotateX(-Math.PI / 2); // plan XZ, extrusion vers +Y ; y (arrière) → -Z
  if (bevelT > 0) geo.translate(0, bevelT * MM, 0); // base à y = 0
  return geo;
}

function arcPts(cx, cy, r, a0, a1, n = 5) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * (i / n);
    out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return out;
}

/* ---------- Contour du PCB (vue de dessus, +y = arrière) ----------
   `inset` rentre le contour de cette distance (pour compenser le biseau). */
function pcbOutline(inset = 0) {
  const h = SIZE / 2 - inset;
  const r = Math.max(0.3, PCB_R - inset * 0.5); // coins avant droit, avant gauche, arrière gauche
  const ch = 2.2;                 // chanfrein du coin arrière droit
  const nx = 3.75, nw = 1.9, nd = 1.05; // encoches rectangulaires du bord arrière
  const nr = 1.05;                // encoche semi-circulaire du bord avant
  const pts = [];
  const add = (x, y) => pts.push([x, y]);
  const addArc = (cx, cy, rr, a0, a1) => {
    const a = arcPts(cx, cy, rr, a0, a1, 6);
    for (let i = 1; i < a.length; i++) pts.push(a[i]);
  };
  // bord droit, du haut (chanfrein) vers le coin avant droit arrondi
  add(h, h - ch);
  add(h, -h + r);
  addArc(h - r, -h + r, r, 0, -Math.PI / 2);
  // bord avant : de droite à gauche, encoche semi-circulaire au centre (vers l'intérieur)
  add(nr, -h);
  for (let i = 1; i < 10; i++) {
    const a = (Math.PI * i) / 10;
    add(Math.cos(a) * nr, -h + Math.sin(a) * nr);
  }
  add(-nr, -h);
  add(-h + r, -h);
  addArc(-h + r, -h + r, r, -Math.PI / 2, -Math.PI); // coin avant gauche arrondi
  // bord gauche puis coin arrière gauche arrondi
  add(-h, h - r);
  addArc(-h + r, h - r, r, Math.PI, Math.PI / 2);
  // bord arrière : de gauche à droite, deux encoches rectangulaires
  for (const s of [-1, 1]) {
    add(s * (nx + nw / 2), h);
    add(s * (nx + nw / 2), h - nd);
    add(s * (nx - nw / 2), h - nd);
    add(s * (nx - nw / 2), h);
  }
  add(h - ch, h); // puis chanfrein jusqu'au point de départ
  return pts;
}

/* ---------- Contour du IHS « pieuvre » (vue de dessus, +y = arrière) ----------
   Le biseau agrandit le contour de IHS_BEVEL : dimensions finales ≈ 36,8 × 36,2 mm. */
function ihsOutline() {
  const hx = 18.1, hy = 17.8; // demi-largeur / demi-profondeur avant biseau
  const c = 12.7;             // bord intérieur des lobes d'angle
  const w = 4.55;             // demi-largeur de la patte centrale
  const dFB = 3.35;           // profondeur des évidements avant / arrière
  const dLR = 2.95;           // profondeur des évidements latéraux
  const r = 2.1;              // rayon des coins extérieurs
  const pts = [];
  const add = (...p) => { for (const q of p) pts.push(q); };
  const addArc = (cx, cy, rr, a0, a1) => {
    const a = arcPts(cx, cy, rr, a0, a1, 5);
    for (let i = 1; i < a.length; i++) pts.push(a[i]);
  };
  // bord arrière (y = +hy), de gauche à droite
  add([-hx + r, hy], [-c, hy], [-c, hy - dFB], [-w, hy - dFB], [-w, hy], [w, hy], [w, hy - dFB], [c, hy - dFB], [c, hy], [hx - r, hy]);
  addArc(hx - r, hy - r, r, Math.PI / 2, 0); // coin arrière droit
  // bord droit (x = +hx), de haut en bas
  add([hx, c], [hx - dLR, c], [hx - dLR, w], [hx, w], [hx, -w], [hx - dLR, -w], [hx - dLR, -c], [hx, -c], [hx, -hy + r]);
  addArc(hx - r, -hy + r, r, 0, -Math.PI / 2); // coin avant droit
  // bord avant (y = -hy), de droite à gauche
  add([c, -hy], [c, -hy + dFB], [w, -hy + dFB], [w, -hy], [-w, -hy], [-w, -hy + dFB], [-c, -hy + dFB], [-c, -hy], [-hx + r, -hy]);
  addArc(-hx + r, -hy + r, r, -Math.PI / 2, -Math.PI); // coin avant gauche
  // bord gauche (x = -hx), de bas en haut
  add([-hx, -c], [-hx + dLR, -c], [-hx + dLR, -w], [-hx, -w], [-hx, w], [-hx + dLR, w], [-hx + dLR, c], [-hx, c], [-hx, hy - r]);
  addArc(-hx + r, hy - r, r, Math.PI, Math.PI / 2); // coin arrière gauche
  return pts;
}

/* ---------- Outils canvas ---------- */
function makeCanvas(w, h) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  return cv;
}

/** Texte ajusté dans une boîte (mm) : ancre haut-gauche. */
function drawTextFit(c, txt, x0mm, yTopmm, wmm, hmm, px, py, S, { weight = 700, family = 'Inter', italic = false, spacing = 0 } = {}) {
  const size = (hmm * S) / 0.72;
  const font = `${italic ? 'italic ' : ''}${weight} ${size}px "${family}", "Space Grotesk", sans-serif`;
  c.save();
  c.font = font;
  try { c.letterSpacing = `${spacing * size}px`; } catch { /* ancien navigateur */ }
  const meas = c.measureText(txt);
  const scaleX = (wmm * S) / Math.max(1e-6, meas.width);
  c.translate(px(x0mm), py(yTopmm));
  c.scale(scaleX, 1);
  c.font = font;
  try { c.letterSpacing = `${spacing * size}px`; } catch { /* idem */ }
  c.textBaseline = 'alphabetic';
  c.textAlign = 'left';
  c.fillText(txt, 0, hmm * S);
  c.restore();
}

/** Ligne de texte simple (mm) : ancre haut-gauche. */
function drawLine(c, txt, x0mm, yTopmm, hmm, px, py, S, { weight = 600, family = 'Inter', spacing = 0.05 } = {}) {
  const size = (hmm * S) / 0.72;
  c.save();
  c.font = `${weight} ${size}px "${family}", "Space Grotesk", sans-serif`;
  try { c.letterSpacing = `${spacing * size}px`; } catch { /* idem */ }
  c.textBaseline = 'alphabetic';
  c.textAlign = 'left';
  c.fillText(txt, px(x0mm), py(yTopmm) + hmm * S);
  c.restore();
}

/* ---------- Inscriptions laser sur l'IHS (canvas transparent) ---------- */
function makeMarkingsTexture() {
  const W = 1024, SPAN = 36, S = W / SPAN; // 36 mm couverts, ~28,4 px/mm
  const px = (mm) => (mm + SPAN / 2) * S;
  const py = (mm) => (SPAN / 2 - mm) * S;
  const cv = makeCanvas(W, W);
  const c = cv.getContext('2d');
  const INK = 'rgba(64, 68, 74, 0.96)';
  c.fillStyle = INK;
  c.strokeStyle = INK;

  // « AMD » + flèche encadrée
  drawTextFit(c, 'AMD', -11.2, 11.0, 9.0, 3.55, px, py, S, { weight: 900, family: 'Inter', spacing: 0.035 });
  {
    const x0 = 0.35, y1 = 11.0, s = 3.65; // carré du logo
    c.fillRect(px(x0), py(y1), s * S, s * S);
    // flèche en réserve (destination-out) : grande pointe vers le coin haut-droite
    c.save();
    c.globalCompositeOperation = 'destination-out';
    const d = Math.SQRT1_2;
    const tx = x0 + s - 0.16, ty = y1 - 0.16;             // pointe dans le coin
    const bx = tx - d * 1.95, by = ty - d * 1.95;         // base de la tête
    const nxp = -d * 0.95, nyp = d * 0.95;               // normale perpendiculaire (haut-gauche / bas-droite)
    c.beginPath();
    c.moveTo(px(tx), py(ty));
    c.lineTo(px(bx + nxp), py(by + nyp));
    c.lineTo(px(bx - nxp), py(by - nyp));
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(px(x0 + 0.82), py(y1 - s + 0.82));
    c.lineTo(px(bx), py(by));
    c.lineWidth = 0.84 * S;
    c.lineCap = 'butt';
    c.stroke();
    c.restore();
  }

  // « RYZEN »
  drawTextFit(c, 'RYZEN', -11.0, 6.15, 13.4, 3.2, px, py, S, { weight: 800, family: 'Inter', spacing: 0.05 });

  // « AMD Ryzen 7 9800X3D » (italique)
  drawTextFit(c, 'AMD Ryzen 7 9800X3D', -11.35, 1.05, 17.4, 1.5, px, py, S, { weight: 700, family: 'Inter', italic: true, spacing: 0.02 });

  // code data-matrix 2D (carré ~4,3 mm)
  {
    let seed = 0x9800;
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const N = 16, x0 = -11.0, yTop = -3.35, cell = 4.3 / N;
    for (let r = 0; r < N; r++) {
      for (let q = 0; q < N; q++) {
        let on;
        if (q === 0 || r === N - 1) on = true;                       // L plein (gauche + bas)
        else if (r === 0) on = q % 2 === 0;                          // bord haut alterné
        else if (q === N - 1) on = (r + 1) % 2 === 0;                // bord droit alterné
        else on = rnd() < 0.5;
        if (!on) continue;
        c.fillRect(px(x0 + q * cell), py(yTop - r * cell), cell * S * 0.94, cell * S * 0.94);
      }
    }
  }

  // lignes de gravure (référence, lot, origine)
  const lines = [
    '100-000001084',
    'CF 2434PGY',
    'F411202V40106',
    'MADE IN MALAYSIA',
    '© 2024 AMD',
  ];
  lines.forEach((txt, i) => {
    drawLine(c, txt, -4.6, -2.85 - i * 1.24, 1.1, px, py, S, { weight: 600, family: 'Space Grotesk', spacing: 0.085 });
  });

  return cv;
}

/* ---------- Dessus du substrat : masque bleu-vert, pistes, vias, repère ---------- */
function makePcbTexture() {
  const W = 640, SPAN = 40, S = W / SPAN; // 16 px/mm
  const px = (mm) => (mm + SPAN / 2) * S;
  const py = (mm) => (SPAN / 2 - mm) * S;
  const cv = makeCanvas(W, W);
  const c = cv.getContext('2d');

  // masque de soudure bleu-vert + facettes de reflet plates (PNG léger)
  c.fillStyle = '#1b678c';
  c.fillRect(0, 0, W, W);
  c.fillStyle = 'rgba(255,255,255,0.045)';
  c.beginPath();
  c.moveTo(0, 0); c.lineTo(W * 0.62, 0); c.lineTo(0, W * 0.62); c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,12,24,0.07)';
  c.beginPath();
  c.moveTo(W, W); c.lineTo(W * 0.4, W); c.lineTo(W, W * 0.4); c.closePath(); c.fill();
  // liseré périphérique (bord de plaque)
  c.strokeStyle = 'rgba(196, 232, 246, 0.10)';
  c.lineWidth = 0.08 * S;
  c.strokeRect(px(-19.4), py(19.4), 38.8 * S, 38.8 * S);

  // pistes cuivre sous masque (visibles dans les fenêtres et sur le pourtour)
  const trace = (pts, alpha = 0.24) => {
    c.strokeStyle = `rgba(160, 224, 242, ${alpha})`;
    c.lineWidth = 0.09 * S;
    c.lineJoin = 'miter';
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(px(x), py(y)) : c.moveTo(px(x), py(y))));
    c.stroke();
  };
  const via = (x, y, r = 0.2) => {
    c.beginPath();
    c.arc(px(x), py(y), r * S, 0, Math.PI * 2);
    c.fillStyle = 'rgba(208, 172, 94, 0.92)';
    c.fill();
    c.beginPath();
    c.arc(px(x), py(y), r * 0.42 * S, 0, Math.PI * 2);
    c.fillStyle = 'rgba(14, 42, 58, 0.92)';
    c.fill();
  };

  // fenêtres avant / arrière : sortie des condensateurs vers les bords + vias
  for (const sy of [-1, 1]) {
    for (const sx of [-1, 1]) {
      trace([[sx * 6.0, sy * 17.25], [sx * 6.0, sy * 18.95]]);
      trace([[sx * 9.15, sy * 17.25], [sx * 9.15, sy * 18.75], [sx * 10.15, sy * 18.75]]);
      trace([[sx * 7.35, sy * 15.7], [sx * 7.35, sy * 18.95]], 0.18);
      via(sx * 6.0, sy * 19.25);
      via(sx * 10.15, sy * 18.75);
      via(sx * 7.35, sy * 19.25, 0.17);
      trace([[sx * 11.3, sy * 16.85], [sx * 13.2, sy * 16.85]], 0.17);
    }
  }
  // fenêtres latérales : sortie des condensateurs vers les bords gauche / droit
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      trace([[sx * 17.2, sy * 6.2], [sx * 19.15, sy * 6.2]]);
      trace([[sx * 17.2, sy * 8.05], [sx * 18.65, sy * 8.05], [sx * 18.65, sy * 9.3]]);
      via(sx * 19.15, sy * 6.2);
      via(sx * 18.65, sy * 9.3);
      trace([[sx * 16.5, sy * 11.05], [sx * 16.5, sy * 12.2]], 0.17);
    }
  }

  // pastilles de test dorées sur le pourtour
  const goldPad = (x, y, w, h) => {
    c.fillStyle = 'rgba(214, 176, 92, 0.94)';
    c.fillRect(px(x - w / 2), py(y + h / 2), w * S, h * S);
  };
  goldPad(-19.2, 7.5, 0.42, 0.7);
  goldPad(-19.2, -7.5, 0.42, 0.7);
  goldPad(15.6, 19.15, 0.5, 0.36);
  goldPad(-15.2, 19.15, 0.5, 0.36);
  goldPad(19.2, 12.6, 0.42, 0.55);
  goldPad(19.2, -12.6, 0.42, 0.55);

  // triangle doré de repère (coin avant gauche, comme sur le vrai boîtier)
  c.beginPath();
  [
    [-19.3, -18.2],
    [-18.2, -19.3],
    [-19.3, -19.3],
  ].forEach(([x, y], i) => (i ? c.lineTo(px(x), py(y)) : c.moveTo(px(x), py(y))));
  c.closePath();
  c.fillStyle = '#d9ae52';
  c.fill();

  // code substrat (micro-sérigraphie près du bord avant)
  c.save();
  c.fillStyle = 'rgba(226, 238, 244, 0.62)';
  c.font = '600 6px "Space Grotesk", sans-serif';
  c.textBaseline = 'middle';
  c.textAlign = 'left';
  c.fillText('33050', px(-17.9), py(-19.3));
  c.restore();

  return cv;
}

/* ---------- Dessous : 1718 contacts LGA dorés sur PCB bleu-vert ---------- */
function makePadsTexture() {
  const W = 768, SPAN = 40, S = W / SPAN; // 19,2 px/mm
  const px = (mm) => (mm + SPAN / 2) * S;
  const py = (mm) => (SPAN / 2 - mm) * S;
  const cv = makeCanvas(W, W);
  const c = cv.getContext('2d');

  // fond PCB bleu-vert (léger dégradé + liseré)
  const g = c.createLinearGradient(0, 0, W, W);
  g.addColorStop(0, '#1c6c92');
  g.addColorStop(0.5, '#186288');
  g.addColorStop(1, '#145779');
  c.fillStyle = g;
  c.fillRect(0, 0, W, W);
  c.strokeStyle = 'rgba(8, 38, 58, 0.55)';
  c.lineWidth = 0.35 * S;
  c.strokeRect(0.35 * S, 0.35 * S, W - 0.7 * S, W - 0.7 * S);

  // grille : 44 colonnes × (20 + 20) rangées, pas de 0,8 mm, couloir central
  let seed = 0x1718;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const pad = 0.5;
  const golds = ['#e0bc60', '#d2a948', '#c69a3c', '#e8c66e'];
  let count = 0;
  const rrect = (cx, cy, s) => {
    const x = px(cx) - (s * S) / 2, y = py(cy) - (s * S) / 2, w = s * S, r = 0.11 * S;
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + w - r);
    c.quadraticCurveTo(x + w, y + w, x + w - r, y + w);
    c.lineTo(x + r, y + w);
    c.quadraticCurveTo(x, y + w, x, y + w - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
    c.fill();
  };
  for (let col = 0; col < 44; col++) {
    const x = (col - 21.5) * 0.8;
    for (let row = 0; row < 40; row++) {
      const half = row < 20 ? 1 : -1;
      const y = half * (0.8 + (row % 20) * 0.8);
      // coins dégarnis en escalier
      if (Math.abs(x) + Math.abs(y) > 31.35) continue;
      // quelques contacts isolés en moins (comme sur le vrai plan de masse)
      if ((Math.abs(x) > 15 && Math.abs(y) > 12 && rnd() < 0.35)) continue;
      // doré nuancé (teintes plates : texture PNG plus légère)
      c.fillStyle = golds[Math.floor(rnd() * golds.length)];
      rrect(x, y, pad);
      count++;
    }
  }

  // triangle doré de repère (coin)
  c.fillStyle = '#d9ae4e';
  c.beginPath();
  c.moveTo(px(17.5), py(18.6));
  c.lineTo(px(18.7), py(18.6));
  c.lineTo(px(18.7), py(17.4));
  c.closePath();
  c.fill();

  return { canvas: cv, count };
}

/* ---------- Matériaux ---------- */
function makeMaterials(markTex, padsTex, pcbTex) {
  return {
    pcbTop: new THREE.MeshStandardMaterial({ map: pcbTex, roughness: 0.4, metalness: 0.12 }),
    pcbEdge: new THREE.MeshStandardMaterial({ color: 0x175673, roughness: 0.62, metalness: 0.06 }),
    ihsTop: new THREE.MeshStandardMaterial({ color: 0xd9dcdf, roughness: 0.24, metalness: 0.96 }),
    ihsSide: new THREE.MeshStandardMaterial({ color: 0xa7acb2, roughness: 0.42, metalness: 0.86 }),
    marks: new THREE.MeshStandardMaterial({
      map: markTex,
      transparent: true,
      depthWrite: false,
      roughness: 0.55,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
    pads: new THREE.MeshStandardMaterial({ map: padsTex, roughness: 0.38, metalness: 0.35 }),
    smdBeige: new THREE.MeshStandardMaterial({ color: 0xb29b78, roughness: 0.44, metalness: 0.05 }),
    smdDark: new THREE.MeshStandardMaterial({ color: 0x3b3d42, roughness: 0.42, metalness: 0.25 }),
    smdTerm: new THREE.MeshStandardMaterial({ color: 0xcfd3d8, roughness: 0.26, metalness: 0.94 }),
    smdGold: new THREE.MeshStandardMaterial({ color: 0xd9b256, roughness: 0.28, metalness: 0.95 }),
  };
}

/* ---------- CMS dans les évidements du IHS ---------- */
const toNonIndexed = (g) => (g.index ? g.toNonIndexed() : g);

/** Composant CMS : corps céramique aux arêtes arrondies + 2 terminaisons nickelées.
 *  Les terminaisons se placent aux extrémités du côté le plus long. */
function chip(x, yRear, w, d, h, rot = 0) {
  const alongZ = d >= w;          // longueur du composant le long de Z ?
  const L = alongZ ? d : w;       // longueur hors tout
  const Wd = alongZ ? w : d;      // largeur
  const t = L * 0.21;             // longueur d'une terminaison
  const bodyL = L - 2 * t + 0.06; // léger recouvrement sous les terminaisons
  const rad = Math.min(bodyL, Wd, h) * 0.24;

  const body = new RoundedBoxGeometry(
    (alongZ ? Wd : bodyL) * MM,
    h * MM,
    (alongZ ? bodyL : Wd) * MM,
    1,
    rad * MM,
  );
  body.translate(0, (PCB_T + h / 2) * MM, 0);

  const caps = [];
  for (const s of [-1, 1]) {
    const off = (L / 2 - t / 2) * s;
    const g = new THREE.BoxGeometry(
      (alongZ ? Wd + 0.05 : t + 0.04) * MM,
      (h + 0.05) * MM,
      (alongZ ? t + 0.04 : Wd + 0.05) * MM,
    ).toNonIndexed();
    g.translate((alongZ ? 0 : off) * MM, (PCB_T + h / 2) * MM, (alongZ ? off : 0) * MM);
    caps.push(g);
  }

  const place = (g) => {
    const out = toNonIndexed(g);
    if (rot) out.rotateY(rot);
    out.translate(x * MM, 0, -yRear * MM);
    return out;
  };
  return { body: place(body), caps: caps.map(place) };
}

function goldPlot(x, yRear, w = 0.3, d = 0.52, h = 0.1) {
  return new THREE.BoxGeometry(w * MM, h * MM, d * MM).translate(x * MM, (PCB_T + h / 2) * MM, -yRear * MM);
}

function buildSmd(mats) {
  const beige = [];
  const dark = [];
  const caps = [];
  const gold = [];
  const addChip = (x, yRear, w, d, h, isDark = false) => {
    const c = chip(x, yRear, w, d, h);
    (isDark ? dark : beige).push(c.body);
    caps.push(...c.caps);
  };
  // groupes avant / arrière : rangée extérieure de 4 gros condensateurs,
  // rangée intérieure de 3 petites résistances
  for (const s of [-1, 1]) {
    for (const sx of [-1, 1]) {
      const yA = s * 16.7;
      const big = [
        [5.95, 0.9, 1.08, 0.46],
        [7.32, 0.86, 1.04, 0.42],
        [8.68, 0.9, 1.08, 0.46],
        [10.02, 0.84, 1.0, 0.4],
      ];
      for (const [x, w, d, h] of big) addChip(sx * x, yA, w, d, h, false);
      for (const x of [6.55, 8.0, 9.45]) addChip(sx * x, yA - s * 1.42, 0.66, 0.78, 0.3, true);
      // plots de test dorés de part et d'autre
      gold.push(goldPlot(sx * 4.72, yA));
      gold.push(goldPlot(sx * 11.55, yA));
    }
  }
  // fenêtres latérales : 2 condensateurs (le long de X) + 1 résistance, des deux côtés
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      addChip(sx * 16.45, sy * 6.2, 1.4, 1.02, 0.46, false);
      addChip(sx * 16.45, sy * 8.0, 1.36, 0.98, 0.42, false);
      addChip(sx * 16.45, sy * 9.75, 0.82, 0.78, 0.3, true);
    }
  }
  const group = new THREE.Group();
  group.name = 'Composants_CMS';
  const add = (geos, mat, name) => {
    if (!geos.length) return;
    const brut = mergeGeometries(geos);
    // fusion des sommets identiques : géométrie indexée, GLB beaucoup plus léger
    const geo = mergeVertices(brut, 1e-7);
    brut.dispose();
    const m = new THREE.Mesh(geo, mat);
    m.name = name;
    geos.forEach((g) => g.dispose());
    group.add(m);
  };
  add(beige, mats.smdBeige, 'CMS_condensateurs');
  add(dark, mats.smdDark, 'CMS_resistances');
  add(caps, mats.smdTerm, 'CMS_terminaisons');
  add(gold, mats.smdGold, 'CMS_plots_or');
  return group;
}

/* ---------- Construction ---------- */
export async function createCpuModel() {
  try {
    await Promise.all([
      document.fonts.load('900 120px "Inter"', 'AMD'),
      document.fonts.load('800 120px "Inter"', 'RYZEN'),
      document.fonts.load('italic 700 120px "Inter"', 'AMD Ryzen 7 9800X3D'),
      document.fonts.load('600 100px "Inter"', 'MADE IN MALAYSIA 100-000001084'),
      document.fonts.load('600 100px "Space Grotesk"', '100-000001084 CF 2434PGY MADE IN MALAYSIA 33050'),
    ]);
  } catch {
    /* polices système en secours */
  }

  const markCv = makeMarkingsTexture();
  const markTex = new THREE.CanvasTexture(markCv);
  markTex.colorSpace = THREE.SRGBColorSpace;
  markTex.anisotropy = 8;
  const { canvas: padsCv, count: padsCount } = makePadsTexture();
  const padsTex = new THREE.CanvasTexture(padsCv);
  padsTex.colorSpace = THREE.SRGBColorSpace;
  padsTex.anisotropy = 8;
  // dessus du PCB : la texture couvre exactement les 40 mm (UV d'extrusion en mètres)
  const pcbTex = new THREE.CanvasTexture(makePcbTexture());
  pcbTex.colorSpace = THREE.SRGBColorSpace;
  pcbTex.anisotropy = 8;
  pcbTex.wrapS = pcbTex.wrapT = THREE.ClampToEdgeWrapping;
  pcbTex.repeat.set(1 / (SIZE * MM), 1 / (SIZE * MM));
  pcbTex.offset.set(0.5, 0.5);

  const mats = makeMaterials(markTex, padsTex, pcbTex);

  const cpu = new THREE.Group();
  cpu.name = 'AMD_Ryzen_7_9800X3D';

  // ---- PCB bleu-vert (40 × 40 × 1,05 mm), coins arrondis et bords biseautés ----
  const pcbFinal = pcbOutline(0); // contour hors tout (pour le plan des contacts)
  const pcbOut = pcbOutline(PCB_BEVEL); // contour avant biseau (le biseau le ramène à 40 mm)
  const pcbGeo = extrudeTop(pcbOut, PCB_T - 2 * PCB_BEVEL, PCB_BEVEL, PCB_BEVEL, 2);
  const pcb = new THREE.Mesh(pcbGeo, [mats.pcbTop, mats.pcbEdge]);
  pcb.name = 'PCB';
  cpu.add(pcb);

  // ---- IHS nickelé « pieuvre » (dessus brillant, flancs satinés) ----
  const ihs = new THREE.Mesh(extrudeTop(ihsOutline(), IHS_DEPTH, IHS_BEVEL, IHS_BEVEL, 3), [mats.ihsTop, mats.ihsSide]);
  ihs.position.y = PCB_T * MM;
  ihs.name = 'IHS';
  cpu.add(ihs);
  const ihsTopY = PCB_T + IHS_H;

  // ---- inscriptions laser (plan transparent posé sur le dessus du IHS) ----
  const marks = new THREE.Mesh(new THREE.PlaneGeometry(36 * MM, 36 * MM), mats.marks);
  marks.rotation.x = -Math.PI / 2; // le haut du canvas regarde l'arrière (-Z)
  marks.position.y = (ihsTopY + 0.025) * MM;
  marks.name = 'Inscriptions_laser';
  marks.userData.noShadow = true;
  cpu.add(marks);

  // ---- contacts LGA dorés sous le PCB (même contour que le PCB) ----
  {
    const shape = new THREE.Shape();
    pcbFinal.forEach(([x, y], i) => {
      const sx = x * MM, sy = -y * MM;
      if (i) shape.lineTo(sx, sy);
      else shape.moveTo(sx, sy);
    });
    shape.closePath();
    const geo = new THREE.ShapeGeometry(shape, 12);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, pos.getX(i) / (SIZE * MM) + 0.5, pos.getY(i) / (SIZE * MM) + 0.5);
    }
    uv.needsUpdate = true;
    geo.rotateX(Math.PI / 2); // face vers le bas (-Y), aligné sur le contour du PCB
    geo.translate(0, -0.025 * MM, 0); // juste sous la face inférieure du PCB
    const contacts = new THREE.Mesh(geo, mats.pads);
    contacts.name = 'Contacts_LGA';
    contacts.userData.noShadow = true;
    cpu.add(contacts);
  }

  // ---- composants CMS dans les 8 évidements ----
  cpu.add(buildSmd(mats));

  cpu.userData.padsCount = padsCount;

  cpu.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = !o.userData.noShadow;
      o.receiveShadow = true;
    }
  });
  return cpu;
}
