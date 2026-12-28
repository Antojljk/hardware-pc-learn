/* =====================================================================
   Ventilateur Lian Li UNI FAN SL-INFINITY 120 (120 × 122,1 × 25 mm)
   ---------------------------------------------------------------------
   Briques partagées par le boîtier O11 Vision (case-model.js) et le
   watercooling Galahad II LCD 360 (cooler-model.js).

   Repère local : ventilateur dans le plan XY, face « miroir infini »
   vers +Z, dos vers −Z, centré sur l'origine.
   - Le groupe « Rotor_<nom> » contient les pales + le moyeu : il tourne
     autour de son axe Z local (rotation.z) dans la visionneuse et le site.
   - Miroir infini central : anneaux concentriques émissifs sur fond noir
     brillant ; bandeaux LED angulaires sur le cadre (face avant + dos) ;
     miroirs infinis latéraux sur les deux flancs du cadre.
   ===================================================================== */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const MM = 0.001;
const W = 120;
const H = 122.1;
const T = 25;
const OPEN_R = 54.2;

export const SL_INF_DIMENSIONS = { largeur: W, hauteur: H, profondeur: T };

/* ---------- Matériaux / géométries partagés ---------- */
let GEO = null;
const THEMES = new Map();
const STATIC_MATS = {};

function hslToCss(h, s, l) {
  return `hsl(${((h % 360) + 360) % 360} ${s}% ${l}%)`;
}

function makeStripTexture(shift = 0) {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 8;
  const c = cv.getContext('2d');
  const stops = [212, 268, 318, 355, 38, 212];
  const g = c.createLinearGradient(0, 0, 256, 0);
  stops.forEach((h, i) => {
    g.addColorStop(i / (stops.length - 1), hslToCss(h + shift, 100, 62));
  });
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 8);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Bandeaux lumineux des flancs : bandes symétriques (effet miroir sans fin). */
function makeSideMirrorTexture(shift = 0) {
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 8;
  const c = cv.getContext('2d');
  c.fillStyle = '#000000';
  c.fillRect(0, 0, 128, 8);
  c.globalCompositeOperation = 'lighter';
  const bands = [
    [0.03, 0.13, hslToCss(262 + shift, 95, 66)],
    [0.20, 0.30, hslToCss(38 + shift, 95, 66)],
    [0.43, 0.57, '#fff0d8'],
    [0.70, 0.80, hslToCss(38 + shift, 95, 66)],
    [0.87, 0.97, hslToCss(262 + shift, 95, 66)],
  ];
  for (const [a, b, col] of bands) {
    const g = c.createLinearGradient(a * 128, 0, b * 128, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.5, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(a * 128, 0, (b - a) * 128, 8);
  }
  c.globalCompositeOperation = 'source-over';
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBackLogoTexture() {
  const S = 256;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const c = cv.getContext('2d');
  c.clearRect(0, 0, S, S);
  // médaillon argenté
  const g = c.createRadialGradient(S * 0.38, S * 0.34, 8, S / 2, S / 2, S * 0.5);
  g.addColorStop(0, '#e6eaf0');
  g.addColorStop(0.55, '#aeb5bf');
  g.addColorStop(1, '#7d848e');
  c.fillStyle = g;
  c.beginPath(); c.arc(S / 2, S / 2, S * 0.48, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(40,44,52,0.55)';
  c.lineWidth = 6;
  c.beginPath(); c.arc(S / 2, S / 2, S * 0.40, 0, Math.PI * 2); c.stroke();
  c.fillStyle = '#23262c';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '800 50px "Inter", "Space Grotesk", sans-serif';
  c.fillText('LIAN', S / 2, S * 0.42);
  c.fillText('LI', S / 2, S * 0.60);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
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

function buildBladesGeometry() {
  const n = 7;
  const lead = [], trail = [];
  const steps = 5;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = 19.6 + (52.2 - 19.6) * t;
    const theta = ((-28 + 58 * t) * Math.PI) / 180;
    const halfChord = (5.6 + (11.6 - 5.6) * t) / 2;
    const dTheta = halfChord / r;
    lead.push([r * Math.cos(theta + dTheta), r * Math.sin(theta + dTheta)]);
    trail.push([r * Math.cos(theta - dTheta), r * Math.sin(theta - dTheta)]);
  }
  const pts = [...lead, ...trail.reverse()];
  const shape = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  shape.closePath();
  const single = new THREE.ExtrudeGeometry(shape, {
    depth: 1.5,
    steps: 1,
    bevelEnabled: true,
    bevelThickness: 0.18,
    bevelSize: 0.18,
    bevelSegments: 1,
    curveSegments: 2,
  });
  single.translate(0, 0, 4.35); // pales centrées autour de z ≈ +5,1 mm
  const parts = [];
  for (let i = 0; i < n; i++) {
    const g = single.clone();
    g.rotateZ((i * Math.PI * 2) / n);
    parts.push(g);
  }
  const merged = mergeGeometries(parts, false);
  merged.scale(MM, MM, MM);
  return merged;
}

function stripSegments(z) {
  // 8 segments : haut, bas, gauche, droite + 4 diagonales (plan XY, mm)
  const segs = [
    [[-21, 57.5], [21, 57.5]],
    [[-21, -57.5], [21, -57.5]],
    [[-56.6, -21], [-56.6, 21]],
    [[56.6, -21], [56.6, 21]],
    [[-21, 57.5], [-56.6, 21.8]],
    [[21, 57.5], [56.6, 21.8]],
    [[-21, -57.5], [-56.6, -21.8]],
    [[21, -57.5], [56.6, -21.8]],
  ];
  const parts = [];
  for (const [[x1, y1], [x2, y2]] of segs) {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx);
    const g = new THREE.BoxGeometry(len * MM, 2.0 * MM, 1.1 * MM);
    g.rotateZ(ang);
    g.translate(((x1 + x2) / 2) * MM, ((y1 + y2) / 2) * MM, z * MM);
    parts.push(g);
  }
  return mergeGeometries(parts, false);
}

function getGeo() {
  if (GEO) return GEO;
  // Cadre : rectangle arrondi 119,2 × 121,3 mm (biseau 0,4 → 120 × 122,1) percé en Ø 108,4
  const shape = roundedRect(W - 0.8, H - 0.8, 6.2);
  shape.holes.push(new THREE.Path().absarc(0, 0, OPEN_R, 0, Math.PI * 2, true));
  const frame = new THREE.ExtrudeGeometry(shape, {
    depth: 23.6,
    steps: 1,
    bevelEnabled: true,
    bevelThickness: 0.7,
    bevelSize: 0.4,
    bevelSegments: 2,
    curveSegments: 20,
  });
  frame.translate(0, 0, -11.8); // de −12,5 à +12,5 mm
  frame.scale(MM, MM, MM);

  const hub = new THREE.CylinderGeometry(20.2 * MM, 20.2 * MM, 13 * MM, 24, 1, false);
  hub.rotateX(Math.PI / 2);
  hub.translate(0, 0, 4.8 * MM);

  const backHub = new THREE.CylinderGeometry(20.6 * MM, 20.6 * MM, 2.0 * MM, 24, 1, false);
  backHub.rotateX(Math.PI / 2);
  backHub.translate(0, 0, -11.5 * MM);

  const chromeRing = new THREE.CylinderGeometry(21.8 * MM, 21.8 * MM, 2.3 * MM, 28, 1, false);
  chromeRing.rotateX(Math.PI / 2);
  chromeRing.translate(0, 0, 11.35 * MM);

  const struts = [];
  for (const ang of [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4]) {
    const g = new THREE.BoxGeometry(36 * MM, 2.6 * MM, 1.6 * MM);
    g.translate(38 * MM, 0, 0);
    g.rotateZ(ang);
    g.translate(0, 0, -11.0 * MM);
    struts.push(g);
  }

  const screws = [];
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const g = new THREE.CylinderGeometry(2.4 * MM, 2.4 * MM, 1.2 * MM, 10);
      g.rotateX(Math.PI / 2);
      g.translate(sx * 54.2 * MM, sy * 55.6 * MM, 12.4 * MM);
      screws.push(g);
    }
  }

  // Bandes latérales (miroirs infinis) : plans à x = ±60,06 mm
  const sideL = new THREE.PlaneGeometry(11 * MM, 86 * MM);
  sideL.rotateY(-Math.PI / 2);
  sideL.translate(-60.06 * MM, 0, 0);
  const sideR = new THREE.PlaneGeometry(11 * MM, 86 * MM);
  sideR.rotateY(Math.PI / 2);
  sideR.translate(60.06 * MM, 0, 0);

  GEO = {
    frame,
    blades: buildBladesGeometry(),
    hub,
    backHub,
    chromeRing,
    struts: mergeGeometries(struts, false),
    screws: mergeGeometries(screws, false),
    stripsFront: stripSegments(12.55),
    stripsBack: stripSegments(-12.55),
    sideMirrors: mergeGeometries([sideL, sideR], false),
    glassDisc: new THREE.CircleGeometry(19.5 * MM, 28),
    ringGold: new THREE.TorusGeometry(15.2 * MM, 0.95 * MM, 10, 44),
    ringWhite: new THREE.TorusGeometry(10.8 * MM, 0.8 * MM, 8, 36),
    ringGold2: new THREE.TorusGeometry(6.8 * MM, 0.62 * MM, 6, 30),
    dot: new THREE.CircleGeometry(2.3 * MM, 16),
    backTorus: new THREE.TorusGeometry(18.6 * MM, 0.55 * MM, 6, 40),
    backDisc: new THREE.CircleGeometry(15.6 * MM, 32),
  };
  return GEO;
}

function getStaticMats() {
  if (STATIC_MATS.frame) return STATIC_MATS;
  STATIC_MATS.frame = new THREE.MeshStandardMaterial({ color: 0x0b0c0f, metalness: 0.45, roughness: 0.48 });
  STATIC_MATS.hub = new THREE.MeshStandardMaterial({ color: 0x0d0e12, metalness: 0.5, roughness: 0.38 });
  STATIC_MATS.chrome = new THREE.MeshStandardMaterial({ color: 0xc6ccd5, metalness: 1.0, roughness: 0.17 });
  STATIC_MATS.glass = new THREE.MeshStandardMaterial({ color: 0x050507, metalness: 0.92, roughness: 0.06 });
  STATIC_MATS.ringGold = new THREE.MeshStandardMaterial({
    color: 0x2c1c08, metalness: 0.3, roughness: 0.35,
    emissive: new THREE.Color('#ffc56e'), emissiveIntensity: 3.1,
  });
  STATIC_MATS.ringWhite = new THREE.MeshStandardMaterial({
    color: 0x2c2a26, metalness: 0.3, roughness: 0.35,
    emissive: new THREE.Color('#fff1da'), emissiveIntensity: 3.6,
  });
  STATIC_MATS.dot = new THREE.MeshStandardMaterial({
    color: 0xffffff, metalness: 0.0, roughness: 0.4,
    emissive: new THREE.Color('#fff7ea'), emissiveIntensity: 4.2,
  });
  STATIC_MATS.backTorus = new THREE.MeshStandardMaterial({
    color: 0x26081c, metalness: 0.3, roughness: 0.4,
    emissive: new THREE.Color('#ff5fc8'), emissiveIntensity: 2.4,
  });
  STATIC_MATS.backLogo = new THREE.MeshStandardMaterial({
    map: makeBackLogoTexture(), metalness: 0.75, roughness: 0.3,
  });
  STATIC_MATS.screw = new THREE.MeshStandardMaterial({ color: 0x8d939c, metalness: 0.95, roughness: 0.3 });
  return STATIC_MATS;
}

function getTheme(theme) {
  const idx = ((theme % 5) + 5) % 5;
  if (THEMES.has(idx)) return THEMES.get(idx);
  const shift = idx * 72;
  const stripTex = makeStripTexture(shift);
  const sideTex = makeSideMirrorTexture(shift);
  const bladeTints = ['#4a58c8', '#7a4ad0', '#c84a9a', '#c8803a', '#3a9ac8'];
  const t = {
    strips: new THREE.MeshStandardMaterial({
      color: 0x08080d, metalness: 0.1, roughness: 0.4,
      emissive: new THREE.Color('#ffffff'), emissiveMap: stripTex, emissiveIntensity: 2.7,
    }),
    stripsBack: new THREE.MeshStandardMaterial({
      color: 0x08080d, metalness: 0.1, roughness: 0.4,
      emissive: new THREE.Color('#ffffff'), emissiveMap: stripTex, emissiveIntensity: 1.6,
    }),
    sideMirror: new THREE.MeshStandardMaterial({
      color: 0x06060a, metalness: 0.2, roughness: 0.3, side: THREE.DoubleSide,
      emissive: new THREE.Color('#ffffff'), emissiveMap: sideTex, emissiveIntensity: 2.5,
    }),
    blades: new THREE.MeshStandardMaterial({
      color: 0xd9e0ec, metalness: 0.05, roughness: 0.32, transparent: true, opacity: 0.74,
      emissive: new THREE.Color(bladeTints[idx]), emissiveIntensity: 0.42,
      depthWrite: false,
    }),
  };
  THEMES.set(idx, t);
  return t;
}

function mesh(geo, mat, name) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  if (name) m.name = name;
  return m;
}

/**
 * Construit un ventilateur UNI FAN SL-INFINITY 120 (groupe centré, face +Z).
 * @param {{ theme?: number, name?: string }} opts
 */
export function createSlInfFan({ theme = 0, name = 'SLInf' } = {}) {
  const g = getGeo();
  const S = getStaticMats();
  const M = getTheme(theme);
  const fan = new THREE.Group();
  fan.name = name;

  // Cadre
  fan.add(mesh(g.frame, S.frame, `${name}_Cadre`));
  // Bandes LED avant / arrière + miroirs latéraux
  fan.add(mesh(g.stripsFront, M.strips, `${name}_Bandeaux`));
  fan.add(mesh(g.stripsBack, M.stripsBack, `${name}_Bandeaux_dos`));
  fan.add(mesh(g.sideMirrors, M.sideMirror, `${name}_Miroirs_lateraux`));
  // Vis de coins
  fan.add(mesh(g.screws, S.screw, `${name}_Vis`));

  // Rotor (pales + moyeu) : tourne autour de Z local
  const rotor = new THREE.Group();
  rotor.name = `Rotor_${name}`;
  const hub = mesh(g.hub, S.hub, `${name}_Moyeu`);
  hub.castShadow = false;
  rotor.add(hub);
  const blades = mesh(g.blades, M.blades, `${name}_Pales`);
  blades.castShadow = false;
  rotor.add(blades);
  fan.add(rotor);

  // Miroir infini central (face avant)
  const chrome = mesh(g.chromeRing, S.chrome, `${name}_Cerclage`);
  fan.add(chrome);
  const glass = mesh(g.glassDisc, S.glass, `${name}_Miroir_noir`);
  glass.position.z = 12.56 * MM;
  fan.add(glass);
  const r1 = mesh(g.ringGold, S.ringGold, `${name}_Anneau1`);
  r1.position.z = 12.62 * MM;
  fan.add(r1);
  const r2 = mesh(g.ringWhite, S.ringWhite, `${name}_Anneau2`);
  r2.position.z = 12.70 * MM;
  fan.add(r2);
  const r3 = mesh(g.ringGold2, S.ringGold, `${name}_Anneau3`);
  r3.position.z = 12.78 * MM;
  fan.add(r3);
  const dot = mesh(g.dot, S.dot, `${name}_Centre`);
  dot.position.z = 12.86 * MM;
  fan.add(dot);

  // Dos : capot, médaillon LIAN LI, anneau lumineux, entretoises
  const backHub = mesh(g.backHub, S.hub, `${name}_Moyeu_dos`);
  fan.add(backHub);
  const backT = mesh(g.backTorus, S.backTorus, `${name}_Anneau_dos`);
  backT.position.z = -12.56 * MM;
  fan.add(backT);
  const backDisc = mesh(g.backDisc, S.backLogo, `${name}_Medaillon`);
  backDisc.position.z = -12.58 * MM;
  backDisc.rotation.y = Math.PI;
  fan.add(backDisc);
  fan.add(mesh(g.struts, S.frame, `${name}_Entretoises`));

  return fan;
}
