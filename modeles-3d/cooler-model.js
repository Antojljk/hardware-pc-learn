/* =====================================================================
   Modèle 3D — Lian Li Galahad II LCD 360 SL-INF (AIO 360 mm)
   ---------------------------------------------------------------------
   Échelle réelle 1:1 (1 unité = 1 m). Repère : X = longueur du radiateur,
   Y = hauteur (radiateur posé en bas, pompe au-dessus), Z = épaisseur
   (ventilateurs vers +Z).

   Composition (d'après les photos du produit) :
   - radiateur aluminium 399,5 × 120 × 30 mm : caissons d'extrémité à
     coins arrondis et embouts fraisés, rails extrudés chanfreinés avec
     logo LIAN LI gravé, cœur à ailettes (160 ailettes fines + 12 tubes
     plats), bossage et 2 raccords coudés orientables sur le rail haut ;
   - 3 × UNI FAN SL-INFINITY 120 (sl-inf-fan.js) devant le radiateur,
     miroir infini vers +Z, pales qui tournent (groupes « Rotor_* ») ;
   - bloc pompe Galahad II LCD 72,15 × 73,05 mm en gradins (socle, corps
     chanfreiné, épaulement, capot noir brillant, vitre et écran LCD 2,88"
     « CPU 58 °C »), 2 bandes ARGB en capsule le long des flancs, pattes
     de fixation métalliques, plaque cuivre carrée (losange) avec pâte
     thermique et 8 vis ;
   - 2 tuyaux tressés noirs (Ø 11 mm) sur raccords à rotule orientables
     (pompe → radiateur).
   ===================================================================== */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createSlInfFan, SL_INF_DIMENSIONS } from './sl-inf-fan.js';

const MM = 0.001;

export const DIMENSIONS = {
  radiateur: { longueur: 399.5, hauteur: 120, epaisseur: 30 },
  ventilateurs: { nombre: 3, ...SL_INF_DIMENSIONS },
  pompe: { largeur: 72.15, hauteur: 73.05, profondeur: 62 },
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
/** Contour rectangulaire arrondi (mètres). */
function roundRectShape(cx, cy, w, h, r) {
  const rr = Math.max(0.0001, Math.min(r, w / 2, h / 2));
  const x = cx - w / 2, y = cy - h / 2;
  const s = new THREE.Shape();
  s.moveTo(x + rr, y);
  s.lineTo(x + w - rr, y);
  s.absarc(x + w - rr, y + rr, rr, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - rr);
  s.absarc(x + w - rr, y + h - rr, rr, 0, Math.PI / 2, false);
  s.lineTo(x + rr, y + h);
  s.absarc(x + rr, y + h - rr, rr, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + rr);
  s.absarc(x + rr, y + rr, rr, Math.PI, Math.PI * 1.5, false);
  return s;
}
/** Plaque arrondie centrée en (cx, cy) dans le plan XY, de z0 à z1 (mm), chanfrein `bevel` (mm). Dimensions FINALES : w × h, rayon r. */
function roundPlate(w, h, r, z0, z1, bevel = 0, cx = 0, cy = 0, bevelSegments = 2) {
  const b = Math.max(0, Math.min(bevel, (z1 - z0) / 2 - 0.02));
  const shape = roundRectShape(cx * MM, cy * MM, (w - 2 * b) * MM, (h - 2 * b) * MM, Math.max(0.1, r - b) * MM);
  const depth = (z1 - z0) - 2 * b;
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: depth * MM, steps: 1, bevelEnabled: b > 0,
    bevelThickness: b * MM, bevelSize: b * MM, bevelSegments: Math.min(bevelSegments, 2), curveSegments: 7,
  });
  g.translate(0, 0, ((z0 + z1) / 2 - depth / 2) * MM);
  return g;
}
/** Même plaque, extrudée le long de X (profil dans le plan ZY), de x0 à x1 (mm). */
function roundPlateX(wZ, hY, r, x0, x1, bevel = 0, cy = 0, bevelSegments = 2) {
  const b = Math.max(0, Math.min(bevel, (x1 - x0) / 2 - 0.02));
  const shape = roundRectShape(0, cy * MM, (wZ - 2 * b) * MM, (hY - 2 * b) * MM, Math.max(0.1, r - b) * MM);
  const depth = (x1 - x0) - 2 * b;
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: depth * MM, steps: 1, bevelEnabled: b > 0,
    bevelThickness: b * MM, bevelSize: b * MM, bevelSegments: Math.min(bevelSegments, 2), curveSegments: 7,
  });
  g.translate(0, 0, -depth * MM / 2);
  g.rotateY(Math.PI / 2);
  g.translate(((x0 + x1) / 2) * MM, 0, 0);
  return g;
}
/** Profil libre ((z, y) en mm) extrudé le long de X, de x0 à x1 (mm), avec chanfrein. */
function profileX(ptsZY, x0, x1, bevel = 0, bevelSegments = 2) {
  const b = Math.max(0, Math.min(bevel, (x1 - x0) / 2 - 0.02));
  const shape = new THREE.Shape();
  ptsZY.forEach(([z, y], i) => {
    const px = -z * MM, py = y * MM;
    if (i) shape.lineTo(px, py); else shape.moveTo(px, py);
  });
  shape.closePath();
  const depth = (x1 - x0) - 2 * b;
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: depth * MM, steps: 1, bevelEnabled: b > 0,
    bevelThickness: b * MM, bevelSize: b * MM, bevelSegments, curveSegments: 6,
  });
  g.translate(0, 0, -depth * MM / 2);
  g.rotateY(Math.PI / 2);
  g.translate(((x0 + x1) / 2) * MM, 0, 0);
  return g;
}
/** Plaque arrondie dans le plan XZ (w en X, d en Z), épaisseur y0..y1, centrée en (cx, cz). */
function plateXZ(w, d, r, y0, y1, bevel = 0, cx = 0, cz = 0, bevelSegments = 2) {
  const g = roundPlate(w, d, r, y0, y1, bevel, 0, 0, bevelSegments);
  g.rotateX(-Math.PI / 2);
  g.translate(cx * MM, 0, cz * MM);
  return g;
}

/* ---------- Textures ---------- */
function makeLcdTexture() {
  const S = 512;
  const cv = canvas(384, 384);
  const c = cv.getContext('2d');
  c.scale(0.75, 0.75); // même tracé qu'en 512 px, texture 384 px (GLB plus léger)
  // fond coloré façon rendu Lian Li (éventail de pales violet/magenta/bleu/vert)
  c.fillStyle = '#1b0d4a';
  c.fillRect(0, 0, S, S);
  c.save();
  c.translate(S * 0.52, S * 0.5);
  const blades = [
    [0.1, '#ff2d9a'], [0.62, '#7a2dff'], [1.2, '#2d6bff'], [1.78, '#1fe0a0'],
    [2.35, '#2d8bff'], [2.95, '#c22dff'], [3.55, '#ff2d7a'], [4.2, '#ff7a2d'],
    [4.85, '#7a2dff'], [5.5, '#2dd4ff'],
  ];
  for (const [a, col] of blades) {
    const g = c.createLinearGradient(0, 0, S * 0.6, 0);
    g.addColorStop(0, 'rgba(10,6,30,0.05)');
    g.addColorStop(0.45, col);
    g.addColorStop(1, 'rgba(10,6,30,0.9)');
    c.save();
    c.rotate(a);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(S * 0.34, -S * 0.2, S * 0.62, -S * 0.09);
    c.quadraticCurveTo(S * 0.42, S * 0.02, S * 0.3, S * 0.12);
    c.closePath();
    c.fill();
    c.restore();
  }
  const vig = c.createRadialGradient(0, 0, S * 0.1, 0, 0, S * 0.62);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(4,4,14,0.72)');
  c.fillStyle = vig;
  c.beginPath(); c.arc(0, 0, S * 0.72, 0, Math.PI * 2); c.fill();
  c.restore();
  // textes
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.shadowColor = 'rgba(0,0,0,0.55)';
  c.shadowBlur = 14;
  c.fillStyle = '#dff6ff';
  c.font = '600 36px "Inter", "Space Grotesk", sans-serif';
  c.fillText('CPU', S * 0.52, S * 0.34);
  c.fillStyle = '#ffffff';
  c.font = '800 150px "Inter", "Space Grotesk", sans-serif';
  c.fillText('58', S * 0.52, S * 0.52);
  c.fillStyle = '#a8ecff';
  c.font = '700 46px "Inter", "Space Grotesk", sans-serif';
  c.fillText('°C', S * 0.52, S * 0.72);
  return cv;
}

function makeArcTexture() {
  // dégradé arc-en-ciel vertical (haut = vert, bas = orange/jaune)
  const cv = canvas(16, 256);
  const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, '#5cff9a');
  g.addColorStop(0.22, '#2ee5ff');
  g.addColorStop(0.45, '#5a7bff');
  g.addColorStop(0.66, '#b04dff');
  g.addColorStop(0.84, '#ff4da6');
  g.addColorStop(1.0, '#ffb84d');
  c.fillStyle = g;
  c.fillRect(0, 0, 16, 256);
  return cv;
}

function makeBraidTexture() {
  // gaine tressée : deux familles de brins diagonaux (135° / 45°), les brins « / »
  // passent dessus en pointillés réguliers → motif de tresse sans couture.
  const S = 128;
  const cv = canvas(S, S);
  const c = cv.getContext('2d');
  c.fillStyle = '#070809';
  c.fillRect(0, 0, S, S);
  const n = 8;             // 8 brins par tuile
  const w = S / n;         // 16 px
  const dash = w * Math.SQRT1_2;
  const strand = (x0, y0, x1, y1, col, hi, dashes) => {
    c.setLineDash(dashes ? [dash, dash] : []);
    c.lineCap = 'butt';
    c.strokeStyle = '#040506';
    c.lineWidth = w * 0.74;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.strokeStyle = col;
    c.lineWidth = w * 0.58;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.strokeStyle = hi;
    c.lineWidth = w * 0.14;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  };
  // brins « montants » (\)
  for (let k = -n - 1; k <= n; k++) strand(k * w, 0, k * w + S, S, '#2b2f36', 'rgba(118,126,138,0.42)', false);
  // brins « descendants » (/) en pointillés, par-dessus
  for (let k = -n - 1; k <= n; k++) strand(k * w + S, 0, k * w, S, '#21242a', 'rgba(96,104,116,0.38)', true);
  c.setLineDash([]);
  const t = tex(cv);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(20, 2);
  return t;
}

/** Logo « LIAN LI » gravé en creux : arête claire + texte sombre, fond transparent. */
function makeLogoEmbossTexture() {
  const cv = canvas(512, 96);
  const c = cv.getContext('2d');
  c.clearRect(0, 0, 512, 96);
  c.font = '700 60px "Inter", "Space Grotesk", sans-serif';
  if ('letterSpacing' in c) c.letterSpacing = '14px';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = 'rgba(168,176,188,0.6)';
  c.fillText('LIAN LI', 256, 46);
  c.fillStyle = 'rgba(5,6,8,0.96)';
  c.fillText('LIAN LI', 256, 51);
  return cv;
}

/* ---------- Modèle ---------- */
const RY = 61.05; // axe des ventilateurs / milieu du radiateur
const FBx = 178.5; // demi-longueur du bloc d'ailettes (bossage des raccords)

function ajouter(parent, geo, mat, name) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  if (name) m.name = name;
  parent.add(m);
  return m;
}

/** Matériaux et textures du kit (récréés pour chaque modèle). */
function creerMateriaux() {
  const matRadRail = new THREE.MeshStandardMaterial({ color: 0x17191d, metalness: 0.55, roughness: 0.42 });
  const matFins = new THREE.MeshStandardMaterial({ color: 0x2b2f36, metalness: 0.82, roughness: 0.4 });
  const matFinTube = new THREE.MeshStandardMaterial({ color: 0x3c4149, metalness: 0.9, roughness: 0.32 });
  const matTank = new THREE.MeshStandardMaterial({ color: 0x15171b, metalness: 0.5, roughness: 0.44 });
  const matBlock = new THREE.MeshStandardMaterial({ color: 0x23262b, metalness: 0.62, roughness: 0.44 });
  const matBlockDark = new THREE.MeshStandardMaterial({ color: 0x17191d, metalness: 0.45, roughness: 0.52 });
  const matBezel = new THREE.MeshStandardMaterial({ color: 0x050608, metalness: 0.6, roughness: 0.1 });
  const matEar = new THREE.MeshStandardMaterial({ color: 0x101114, metalness: 0.55, roughness: 0.42 });
  const matFit = new THREE.MeshStandardMaterial({ color: 0x0d0e11, metalness: 0.35, roughness: 0.3 });
  const matGrip = new THREE.MeshStandardMaterial({ color: 0x0a0b0d, metalness: 0.2, roughness: 0.55 });
  const matCopper = new THREE.MeshStandardMaterial({ color: 0xd0995f, metalness: 0.98, roughness: 0.18 });
  const matPaste = new THREE.MeshStandardMaterial({ color: 0x969aa0, metalness: 0.0, roughness: 0.9 });
  const matScrew = new THREE.MeshStandardMaterial({ color: 0x9ba1a9, metalness: 0.95, roughness: 0.28 });
  const arcTex = tex(makeArcTexture());
  const matArc = new THREE.MeshStandardMaterial({
    color: 0x08080c, metalness: 0.1, roughness: 0.35,
    emissive: new THREE.Color('#ffffff'), emissiveMap: arcTex, emissiveIntensity: 2.6,
  });
  const lcdCv = makeLcdTexture();
  const lcdTex = tex(lcdCv);
  const matLcd = new THREE.MeshStandardMaterial({
    map: lcdTex, emissive: new THREE.Color('#ffffff'), emissiveMap: lcdTex,
    emissiveIntensity: 1.5, metalness: 0.0, roughness: 0.18,
  });
  const braid = makeBraidTexture();
  const matTube = new THREE.MeshStandardMaterial({ map: braid, color: 0xffffff, metalness: 0.18, roughness: 0.58 });
  const matLogo = new THREE.MeshStandardMaterial({
    map: tex(makeLogoEmbossTexture()), transparent: true, metalness: 0.5, roughness: 0.45,
    depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  });
  return {
    matRadRail, matFins, matFinTube, matTank, matBlock, matBlockDark, matBezel, matEar,
    matFit, matGrip, matCopper, matPaste, matScrew, matArc, matLcd, matTube, matLogo,
  };
}

/**
 * Radiateur 400 mm + 3 × UNI FAN SL-INFINITY 120, dans le repère du kit
 * (longueur en X, ventilateurs vers +Z, axe des ventilateurs à y = 0).
 */
function construireRadiateur(root, M) {
  const { matRadRail, matFins, matFinTube, matTank, matScrew, matGrip, matLogo } = M;
  const add = ajouter;
  const rad = new THREE.Group();
  rad.name = 'Radiateur';
  rad.position.y = RY * MM; // repère du radiateur : y = 0 sur l'axe des ventilateurs
  root.add(rad);

  // rails haut / bas : profil extrudé à chanfreins (z, y en mm, repère radiateur)
  const railPts = (sy) => [
    [-14.35, sy * 53.2], [-14.35, sy * 55.7], [-11.95, sy * 59.4], [11.95, sy * 59.4],
    [14.35, sy * 55.7], [14.35, sy * 53.2],
  ];
  add(rad, profileX(railPts(1), -188.2, 188.2, 0.45, 2), matRadRail, 'Rail_haut');
  add(rad, profileX(railPts(-1), -188.2, 188.2, 0.45, 2), matRadRail, 'Rail_bas');

  // caissons d'extrémité (profil 30 × 120 à coins arrondis) + embouts + vis
  for (const sx of [-1, 1]) {
    const xa = sx > 0 ? 188.2 : -199.55, xb = sx > 0 ? 199.55 : -188.2;
    add(rad, roundPlateX(30, 120, 3.4, xa, xb, 0.9, 0, 3), matTank, sx > 0 ? 'Caisson_droit' : 'Caisson_gauche');
    const ea = sx > 0 ? 199.3 : -200.5, eb = sx > 0 ? 200.5 : -199.3;
    add(rad, roundPlateX(27.6, 115.2, 3.8, ea, eb, 0.7, 0, 3), matRadRail, sx > 0 ? 'Embout_droit' : 'Embout_gauche');
    for (const yy of [-43, 43]) {
      const g = new THREE.CylinderGeometry(2.4 * MM, 2.4 * MM, 0.5 * MM, 18);
      g.rotateZ(Math.PI / 2);
      g.translate(sx * 200.68 * MM, yy * MM, 0);
      add(rad, g, matScrew);
      const hole = new THREE.CylinderGeometry(1.05 * MM, 1.05 * MM, 0.1 * MM, 6);
      hole.rotateZ(Math.PI / 2);
      hole.translate(sx * 200.96 * MM, yy * MM, 0);
      add(rad, hole, matGrip);
    }
  }

  // cœur : 160 ailettes fines + 12 tubes plats (ailettes « single wave », 20 FPI)
  {
    const fins = [];
    const NF = 120, pitch = 376 / NF;
    for (let i = 0; i < NF; i++) {
      const x = -188 + (i + 0.5) * pitch;
      fins.push(new THREE.BoxGeometry(0.42 * MM, 108.8 * MM, 27.6 * MM).translate(x * MM, 0, 0));
    }
    add(rad, mergeGeometries(fins, false), matFins, 'Coeur_ailettes');
    const tubes = [];
    for (let k = 0; k < 12; k++) {
      const y = -49.5 + k * 9;
      tubes.push(new THREE.BoxGeometry(376 * MM, 1.05 * MM, 28.15 * MM).translate(0, y * MM, 0));
    }
    add(rad, mergeGeometries(tubes, false), matFinTube, 'Tubes_ailette');
  }

  // logo LIAN LI gravé sur le dessus du rail haut
  {
    const lg = new THREE.Mesh(new THREE.PlaneGeometry(34 * MM, 6.2 * MM), matLogo);
    lg.name = 'Logo_LIAN_LI_radiateur';
    lg.rotation.x = -Math.PI / 2;
    lg.position.set(0, 59.89 * MM, 0);
    rad.add(lg);
  }

  // bossage des raccords sur le rail haut (entre le 3e ventilateur et le caisson droit)
  const FSy = 62.5;
  add(rad, plateXZ(20.5, 39.5, 5.5, 59.4, FSy, 0.9, FBx, 0), matRadRail, 'Bossage_raccords');

  /* ===================== 2. Ventilateurs SL-INFINITY ===================== */
  [-120, 0, 120].forEach((fx, i) => {
    const fan = createSlInfFan({ theme: i, name: `Cooler_Fan${i + 1}` });
    fan.position.set(fx * MM, RY * MM, 27.5 * MM); // cadre de 15 à 40 mm devant le radiateur
    root.add(fan);
  });

  return rad;
}

/** Bloc pompe Galahad II LCD centré sur l'origine (écran vers +Z, raccords côté +X).
    `opts.ecranRotation` (radians) fait pivoter l'écran autour de son axe Z (orientation du texte). */
function construirePompe(M, opts = {}) {
  const { matBlock, matBlockDark, matBezel, matEar, matCopper, matPaste, matScrew, matArc, matLcd, matLogo } = M;
  const add = ajouter;
  const pump = new THREE.Group();
  pump.name = 'Pompe_Galahad_II_LCD';

  // corps en gradins : socle arrière, corps chanfreiné 72,15 × 73,05, épaulement, capot brillant
  add(pump, roundPlate(66.5, 66.5, 12, -23.0, -15.6, 1.4, 0, 0, 3), matBlockDark, 'Socle_pompe');
  add(pump, roundPlate(72.15, 73.05, 13, -15.4, 11.2, 2.4, 0, 0, 3), matBlock, 'Bloc_pompe');
  add(pump, roundPlate(67.8, 68.6, 11.5, 10.4, 15.6, 1.2, 0, 0, 3), matBlock, 'Epaulement_pompe');
  add(pump, roundPlate(62.4, 63.2, 10.5, 14.8, 20.3, 1.7, 0, 0, 3), matBezel, 'Capot_LCD');

  // lunette + écran LCD 2,88" (480 × 480) affichant « CPU 58 °C »
  add(pump, roundPlate(57.6, 58.2, 7.5, 19.9, 21.3, 0.5, 0, 0, 2), matBezel, 'Lunette_LCD');
  {
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(54 * MM, 54 * MM), matLcd);
    screen.name = 'Ecran_LCD';
    screen.position.z = 21.42 * MM;
    if (opts.ecranRotation) screen.rotation.z = opts.ecranRotation;
    pump.add(screen);
  }

  // bandes ARGB en capsule : de chaque côté du capot (gradin) + retour sur les flancs
  {
    const strips = [];
    for (const sx of [-1, 1]) {
      strips.push(new THREE.CapsuleGeometry(1.15 * MM, 47.7 * MM, 5, 12).translate(sx * 32.25 * MM, 0, 16.6 * MM));
      strips.push(new THREE.CapsuleGeometry(1.15 * MM, 39.7 * MM, 5, 12).translate(sx * 35.75 * MM, -1 * MM, 2.0 * MM));
    }
    add(pump, mergeGeometries(strips, false), matArc, 'Bandes_ARGB');
  }

  // logo LIAN LI gravé sur le dessus du bloc
  {
    const lg = new THREE.Mesh(new THREE.PlaneGeometry(25 * MM, 5.4 * MM), matLogo);
    lg.name = 'Logo_LIAN_LI';
    lg.rotation.x = -Math.PI / 2;
    lg.position.set(0, 36.6 * MM, -2.1 * MM);
    pump.add(lg);
  }
  // pattes de fixation (4 oreilles noires à trou oval)
  {
    const earShape = new THREE.Shape();
    earShape.moveTo(0, -7.5);
    earShape.lineTo(11, -7.5);
    earShape.absarc(11, 0, 7.5, -Math.PI / 2, Math.PI / 2, false);
    earShape.lineTo(0, 7.5);
    earShape.closePath();
    const hole = new THREE.Path();
    hole.absellipse(12.6, 0, 5.2, 3.4, 0, Math.PI * 2, true);
    earShape.holes.push(hole);
    const earGeo = new THREE.ExtrudeGeometry(earShape, {
      depth: 2.4, steps: 1, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.5, bevelSegments: 1, curveSegments: 8,
    });
    earGeo.translate(0, 0, -1.2);
    earGeo.scale(MM, MM, MM);
    const ears = [];
    const corners = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    corners.forEach(([sx, sy], i) => {
      const g = earGeo.clone();
      g.rotateZ((Math.PI / 4) * (1 + i * 2)); // 45°, 135°, 225°, 315°
      g.translate(sx * 31.5 * MM, sy * 31.5 * MM, -12.6 * MM);
      ears.push(g);
    });
    add(pump, mergeGeometries(ears, false), matEar, 'Pattes_fixation');
  }
  // plaque cuivre carrée 48 × 48 (losange, coins vers les pattes) + pâte thermique + 8 vis
  {
    const cu = roundPlate(48, 48, 3.2, -25.2, -21.4, 1.0, 0, 0, 3);
    cu.rotateZ(Math.PI / 4);
    add(pump, cu, matCopper, 'Plaque_cuivre');
    add(pump, roundPlate(33, 33, 1.4, -25.36, -25.05, 0.12, 0, 0, 1), matPaste, 'Pate_thermique');
    const sc = [];
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        for (const [ax, ay] of [[19.8, 7.1], [7.1, 19.8]]) {
          const px = (ax * sx - ay * sy) * Math.SQRT1_2;
          const py = (ax * sy + ay * sx) * Math.SQRT1_2;
          sc.push(
            new THREE.CylinderGeometry(1.7 * MM, 1.7 * MM, 0.6 * MM, 14)
              .rotateX(Math.PI / 2)
              .translate(px * MM, py * MM, -25.35 * MM),
          );
        }
      }
    }
    add(pump, mergeGeometries(sc, false), matScrew, 'Vis_plaque');
  }

  return pump;
}

export async function createCoolerModel() {
  const M = creerMateriaux();
  const { matFit, matGrip, matTube } = M;
  const add = ajouter;
  const root = new THREE.Group();
  root.name = 'AIO_LianLi_Galahad_II_LCD_360';

  /* 1-2. Radiateur 400 mm + 3 ventilateurs */
  construireRadiateur(root, M);

  /* 3. Pompe Galahad II LCD */
  const P = new THREE.Vector3(-30, 197, 6); // centre du bloc (mm)
  const pump = construirePompe(M);
  pump.position.set(P.x * MM, P.y * MM, P.z * MM);
  root.add(pump);

  /* ===================== 4. Raccords orientables + tuyaux tressés ===================== */
  const UP = new THREE.Vector3(0, 1, 0);
  function cylBetween(parent, a, b, rA, rB, mat, name, seg = 16) {
    const A = a.clone().multiplyScalar(MM), B = b.clone().multiplyScalar(MM);
    const dir = B.clone().sub(A);
    const len = dir.length();
    const m = add(parent, new THREE.CylinderGeometry(rB * MM, rA * MM, len, seg), mat, name);
    m.position.copy(A.clone().add(B).multiplyScalar(0.5));
    m.quaternion.setFromUnitVectors(UP, dir.normalize());
    return m;
  }

  /** Raccord à rotule : embase ronde sur `base` (selon `inDir`), bague, col, rotule, coude vers `outDir`, écrou conique.
      Renvoie { p0, dir } : origine du col coudé et direction de sortie (mm, repère monde). */
  function swivelFitting(parent, baseArr, inArr, outArr, name, rFlange = 9.0) {
    const B = new THREE.Vector3(...baseArr);
    const n = new THREE.Vector3(...inArr).normalize();
    const d = new THREE.Vector3(...outArr).normalize();
    const at = (s) => B.clone().addScaledVector(n, s);
    cylBetween(parent, at(0), at(3.4), rFlange, rFlange - 0.8, matFit, `${name}_embase`);
    cylBetween(parent, at(3.0), at(4.1), 7.1, 7.1, matGrip, `${name}_bague`);
    cylBetween(parent, at(3.8), at(7.7), 6.25, 6.25, matFit, `${name}_col`);
    const p0 = at(7.9);
    const ball = add(parent, new THREE.SphereGeometry(7.0 * MM, 16, 12), matFit, `${name}_rotule`);
    ball.position.copy(p0.clone().multiplyScalar(MM));
    const dAt = (s) => p0.clone().addScaledVector(d, s);
    cylBetween(parent, p0, dAt(9.0), 5.9, 5.9, matFit, `${name}_coude`);
    cylBetween(parent, dAt(7.0), dAt(19.4), 6.5, 7.35, matGrip, `${name}_ecrou`);
    const ring = add(parent, new THREE.TorusGeometry(7.35 * MM, 0.7 * MM, 6, 18), matGrip, `${name}_bourrelet`);
    ring.position.copy(dAt(18.4).multiplyScalar(MM));
    ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d);
    return { p0, dir: d };
  }

  // raccords pompe (flanc droit du bloc, +X) : 2 ports superposés
  const PX = P.x + 36.07;
  const fitA = swivelFitting(root, [PX - 0.6, P.y + 5.7, P.z], [1, 0, 0], [0.58, 0.80, 0.10], 'Raccord_pompe_A', 8.8);
  const fitB = swivelFitting(root, [PX - 0.6, P.y - 13.7, P.z], [1, 0, 0], [0.70, 0.70, -0.10], 'Raccord_pompe_B', 8.8);

  // raccords radiateur (dessus du bossage, près du caisson droit)
  const fitRA = swivelFitting(root, [FBx, RY + 62.0, 9.6], [0, 1, 0], [-0.50, 0.866, 0.03], 'Raccord_radiateur_A', 9.2);
  const fitRB = swivelFitting(root, [FBx, RY + 62.0, -9.6], [0, 1, 0], [-0.50, 0.866, -0.03], 'Raccord_radiateur_B', 9.2);

  /** Tuyau tressé : sort de l'écrou de `fS`, passe par les points de contrôle, entre dans l'écrou de `fE`. */
  function addTube(fS, fE, ctrl, name, r = 5.5) {
    const pts = [
      fS.p0.clone().addScaledVector(fS.dir, 13),
      fS.p0.clone().addScaledVector(fS.dir, 30),
      ...ctrl.map((p) => new THREE.Vector3(...p)),
      fE.p0.clone().addScaledVector(fE.dir, 30),
      fE.p0.clone().addScaledVector(fE.dir, 13),
    ].map((p) => p.multiplyScalar(MM));
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.4);
    const g = new THREE.TubeGeometry(curve, 80, r * MM, 16, false);
    return add(root, g, matTube, name);
  }
  addTube(fitA, fitRA, [
    [56, 231.5, 11.2], [90, 233.0, 12.5], [124, 220.0, 12.4], [148, 195.0, 11.5],
  ], 'Tuyau_A');
  addTube(fitB, fitRB, [
    [60, 214.5, -1.6], [94, 217.5, -4.4], [126, 207.5, -6.6], [149, 190.0, -8.2],
  ], 'Tuyau_B');

  return root;
}

/** Bloc pompe seul (utilisé dans le boîtier) : centré sur l'origine, écran vers +Z, raccords côté +X. */
export async function createCoolerPump(opts = {}) {
  return construirePompe(creerMateriaux(), opts);
}

/** Radiateur + 3 UNI FAN SL-INFINITY seuls (utilisés dans le boîtier) : longueur en X, ventilateurs vers +Z. */
export async function createCoolerRadiator() {
  const root = new THREE.Group();
  root.name = 'AIO_Radiateur_et_ventilateurs';
  construireRadiateur(root, creerMateriaux());
  return root;
}
