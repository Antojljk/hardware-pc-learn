'use client';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// Le chargeur de three lit ses fichiers dans THREE.Cache (clé = « file: » + URL) :
// le préchauffage y dépose les GLB téléchargés d'avance, les canvas n'attendent plus le réseau.
THREE.Cache.enabled = true;

// ─── Modèles 3D (GLB exportés par modeles-3d/build.mjs, échelle réelle 1:1) ──

type ModelKey = 'cpu' | 'gpu' | 'ram' | 'ssd' | 'psu' | 'cooler' | 'case';

const GLB_MODELS: Record<ModelKey, { url: string; elev: number; speed: number; phase: number; rotor: number }> = {
  cpu:    { url: '/modeles-3d/cpu-ryzen-7-9800x3d.glb',              elev: 36, speed: 0.42, phase: 0.4,  rotor: 0 },
  gpu:    { url: '/modeles-3d/gpu-rtx5090-rog-astral.glb',           elev: 16, speed: 0.40, phase: -0.35, rotor: 3.2 },
  ram:    { url: '/modeles-3d/ram-corsair-vengeance-rgb.glb',        elev: 10, speed: 0.48, phase: 0.3,  rotor: 0 },
  ssd:    { url: '/modeles-3d/ssd-samsung-990-pro.glb',              elev: 32, speed: 0.44, phase: 0.5,  rotor: 0 },
  psu:    { url: '/modeles-3d/psu-rog-thor-1000w.glb',               elev: 20, speed: 0.42, phase: 0.5,  rotor: 3.0 },
  cooler: { url: '/modeles-3d/cooler-lian-li-galahad-ii-lcd-360.glb', elev: 13, speed: 0.38, phase: -0.3, rotor: 3.6 },
  case:   { url: '/modeles-3d/case-lian-li-o11-vision.glb',          elev: 14, speed: 0.2,  phase: -0.6, rotor: 3.8 },
};

const CAM_FOV = 24;
const CAM_DIST = 4.94; // demi-hauteur visible = 1,05 unité à l'origine

// Un seul décor studio, partagé par les 7 canvas ; chaque contexte WebGL en tire
// ensuite sa propre carte d'environnement (PMREM), réduite pour aller plus vite.
let studioRoom: THREE.Scene | null = null;

/** Environnement studio (réflexions métal) + caméra vers le centre. */
function StudioEnv({ intensity = 1, size = 64 }: { intensity?: number; size?: number }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  useEffect(() => {
    camera.lookAt(0, 0, 0);
  }, [camera]);
  useEffect(() => {
    if (!studioRoom) studioRoom = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(gl);
    // carte de 64 ou 128 au lieu de 256 : bien assez pour des objets de quelques
    // centaines de pixels, et bien plus rapide à calculer
    const env = pmrem.fromScene(studioRoom, 0.04, 0.1, 100, { size }).texture;
    scene.environment = env;
    scene.environmentIntensity = intensity;
    pmrem.dispose();
    return () => {
      scene.environment = null;
      scene.environmentIntensity = 1;
      env.dispose();
    };
  }, [gl, scene, intensity, size]);
  return null;
}

/**
 * Charge un GLB, le recentre sur la boîte englobante, l'ajuste au cadre
 * (192 × 128 pour les cartes) puis le fait tourner sur lui-même ; les groupes
 * « Rotor_* » tournent sur leur axe Z local.
 */
function GlbModel({ model, fillX, fillY }: { model: ModelKey; fillX: number; fillY: number }) {
  const def = GLB_MODELS[model];
  const spin = useRef<THREE.Group>(null!);
  const { scene } = useLoader(GLTFLoader, def.url);

  const { kit, center, scale, rotors } = useMemo(() => {
    const cloned = scene.clone(true);
    const box = new THREE.Box3().setFromObject(cloned);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    const diag = Math.hypot(size.x, size.z); // empreinte horizontale max pendant la rotation
    const s = Math.min(fillX / Math.max(diag, 1e-6), fillY / Math.max(size.y, 1e-6));
    const r: THREE.Object3D[] = [];
    cloned.traverse((o) => { if (o.name.startsWith('Rotor_')) r.push(o); });
    return { kit: cloned, center: c, scale: s, rotors: r };
  }, [scene, fillX, fillY]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    spin.current.rotation.y = def.phase + t * def.speed;
    if (def.rotor > 0) {
      for (let i = 0; i < rotors.length; i++) {
        rotors[i].rotation.z = t * def.rotor * (0.88 + (i % 5) * 0.05);
      }
    }
  });

  return (
    <group ref={spin}>
      <group scale={scale}>
        <group position={[-center.x, -center.y, -center.z]}>
          <primitive object={kit} />
        </group>
      </group>
    </group>
  );
}

function camPos(elevDeg: number): [number, number, number] {
  const e = (elevDeg * Math.PI) / 180;
  return [0, CAM_DIST * Math.sin(e), CAM_DIST * Math.cos(e)];
}

// ─── Assemblage du boîtier : les pièces s'emboîtent au scroll ────────────────

type PieceKey = 'psu' | 'cpu' | 'ram' | 'ssd' | 'gpu' | 'cooler';

/** Ordre d'assemblage et fenêtre de scroll [start, end] de chaque pièce (0 → 1). */
const STEPS: Record<PieceKey, { start: number; end: number }> = {
  psu:    { start: 0.05, end: 0.19 },
  cpu:    { start: 0.19, end: 0.33 },
  ram:    { start: 0.33, end: 0.47 },
  ssd:    { start: 0.47, end: 0.61 },
  gpu:    { start: 0.61, end: 0.77 },
  cooler: { start: 0.75, end: 0.92 },
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Progression douce (départ et arrivée sans à-coup), sans dépassement : la pièce se cale pile à sa place. */
function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/** Rampe lissée : 0 avant a, 1 après b. */
function smoothstep(a: number, b: number, x: number): number {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

/** Durée du glissement d'une pièce dans son logement (en fraction de scroll). */
const SLIDE = 0.1;

function findNode(root: THREE.Object3D, name: string): THREE.Object3D | null {
  let found: THREE.Object3D | null = null;
  root.traverse((o) => { if (!found && o.name === name) found = o; });
  return found;
}

interface Flight {
  carrier: THREE.Group;
  offset: THREE.Vector3;
  tilt: THREE.Euler;
}

/**
 * Boîtier + montage piloté par le scroll. Le GLB du boîtier contient chaque pièce
 * à sa place exacte ; on glisse chaque pièce (avec ses câbles) dans un groupe
 * « porte-pièce » que l'on décale hors cadre, puis on ramène le décalage à zéro
 * quand la pièce doit s'emboîter.
 */
function CaseAssembly({ progress }: { progress: MotionValue<number> }) {
  const def = GLB_MODELS.case;
  const spin = useRef<THREE.Group>(null!);
  const caseGltf = useLoader(GLTFLoader, def.url);
  const cpuGltf = useLoader(GLTFLoader, GLB_MODELS.cpu.url);

  const { kit, center, scale, rotors, flights, glassMats, glassNodes } = useMemo(() => {
    const cloned = caseGltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(cloned);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    const diag = Math.hypot(size.x, size.z);
    const s = Math.min(1.64 / Math.max(diag, 1e-6), 1.74 / Math.max(size.y, 1e-6));

    const flights: Partial<Record<PieceKey, Flight>> = {};
    const caseRoot = findNode(cloned, 'Boitier_LianLi_O11_Vision') ?? cloned;

    const wrap = (
      key: PieceKey,
      names: string[],
      offset: [number, number, number],
      tilt: [number, number, number],
    ) => {
      const nodes = names.map((n) => findNode(cloned, n)).filter((n): n is THREE.Object3D => !!n);
      if (!nodes.length) return;
      const carrier = new THREE.Group();
      carrier.name = `Porte_piece_${key}`;
      carrier.visible = false;
      nodes[0].parent!.add(carrier);
      // add() conserve la transformée locale : à décalage nul, la pièce est exactement à sa place
      for (const n of nodes) carrier.add(n);
      flights[key] = { carrier, offset: new THREE.Vector3(...offset), tilt: new THREE.Euler(...tilt) };
    };

    // Chaque pièce glisse droit dans son logement depuis le côté vitré (+X), sauf
    // l'alimentation qui entre par la façade (+Z) dans la 2ᵉ chambre. Aucune inclinaison :
    // la pièce reste orientée comme dans le PC fini et se cale exactement à sa place.
    wrap('psu', ['PSU_ROG_Thor_1000W', 'Faisceau_1', 'Faisceau_2', 'Faisceau_3', 'Faisceau_4'],
      [0, 0, 0.5], [0, 0, 0]);
    wrap('ram', ['RAM_Corsair_Vengeance_RGB'], [0.28, 0, 0], [0, 0, 0]);
    wrap('ssd', ['SSD_Samsung_990_PRO'], [0.28, 0, 0], [0, 0, 0]);
    wrap('gpu', ['GPU_ROG_Astral_RTX_5090', 'Raccord_12V2x6', 'Cable_12V2x6'], [0.3, 0, 0], [0, 0, 0]);
    wrap('cooler', ['Radiateur_360_lateral', 'Pompe_Galahad_II_LCD', 'Tuyau_A', 'Tuyau_B',
      'Raccord_pompe_A', 'Raccord_pompe_B', 'Raccord_radiateur_A', 'Raccord_radiateur_B'],
      [0.3, 0, 0], [0, 0, 0]);

    // processeur : GLB à part, posé sur le socket (dos sur la carte mère, IHS vers la vitre +X)
    {
      const carrier = new THREE.Group();
      carrier.name = 'Porte_piece_cpu';
      carrier.visible = false;
      const pose = new THREE.Group();
      pose.applyMatrix4(new THREE.Matrix4()
        .makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0))
        .setPosition(-0.04145, 0.24, -0.14));
      pose.add(cpuGltf.scene.clone(true));
      carrier.add(pose);
      caseRoot.add(carrier);
      flights.cpu = { carrier, offset: new THREE.Vector3(0.3, 0, 0), tilt: new THREE.Euler(0, 0, 0) };
    }

    // La vitre latérale (côté vitrine) et sa sérigraphie de coin sont dupliquées pour
    // pouvoir s'effacer pendant l'assemblage : les pièces entrent par le côté ouvert.
    // Les autres vitres gardent les matériaux d'origine.
    const glassMats: { m: THREE.Material; base: number }[] = [];
    const glassNodes: THREE.Object3D[] = [];
    for (const name of ['Vitre_cote', 'Serigraphie_coin_cote']) {
      const node = findNode(cloned, name);
      if (!node) continue;
      node.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const dup = (mat: THREE.Material) => {
          const copy = mat.clone();
          glassMats.push({ m: copy, base: mat.opacity });
          return copy;
        };
        mesh.material = Array.isArray(mesh.material) ? mesh.material.map(dup) : dup(mesh.material);
      });
      glassNodes.push(node);
    }

    const r: THREE.Object3D[] = [];
    cloned.traverse((o) => { if (o.name.startsWith('Rotor_')) r.push(o); });
    return { kit: cloned, center: c, scale: s, rotors: r, flights, glassMats, glassNodes };
  }, [caseGltf, cpuGltf]);

  // dernière opacité appliquée à la vitre latérale (1 = en place, 0 = effacée)
  const glassVis = useRef(1);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    for (let i = 0; i < rotors.length; i++) {
      rotors[i].rotation.z = t * def.rotor * (0.88 + (i % 5) * 0.05);
    }
    // rotation pilotée par le scroll (et non par le temps) : la face vitrée du côté +X
    // fait face à la caméra pendant que les pièces arrivent, quelle que soit la durée
    const p = progress.get();
    spin.current.rotation.y = def.phase + 0.45 - p * 0.62;
    for (const key of Object.keys(flights) as PieceKey[]) {
      const fl = flights[key];
      if (!fl) continue;
      const st = STEPS[key];
      // la pièce part quand sa carte quitte sa place et se cale dans son logement
      // (décalage exactement nul) juste au moment où la carte se fond dans le boîtier
      const f = 1 - easeInOutCubic(clamp01((p - st.start - 0.01) / SLIDE));
      fl.carrier.visible = p > st.start + 0.005;
      fl.carrier.position.copy(fl.offset).multiplyScalar(f);
      fl.carrier.rotation.set(fl.tilt.x * f, fl.tilt.y * f, fl.tilt.z * f);
    }

    // Vitre latérale : effacée dès le début de l'assemblage (côté ouvert), remise à la fin
    const vis = 1 - smoothstep(0.008, 0.05, p) * (1 - smoothstep(0.93, 0.985, p));
    if (vis !== glassVis.current) {
      glassVis.current = vis;
      for (const g of glassMats) g.m.opacity = g.base * vis;
      for (const n of glassNodes) n.visible = vis > 0.004;
    }
  });

  return (
    <group ref={spin}>
      <group scale={scale}>
        <group position={[-center.x, -center.y, -center.z]}>
          <primitive object={kit} />
        </group>
      </group>
    </group>
  );
}

// ─── Rendu à la demande : rien n'est calculé quand une scène n'est pas utile ─

/**
 * Canvas « demand » : ne redessine qu'à `fps` images par seconde tant qu'il est actif
 * (et seulement une fois invalidé, le reste du temps la boucle R3F dort).
 */
function FrameLimiter({ active, fps, delay = 0 }: { active: boolean; fps: number; delay?: number }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (!active) return;
    let id = 0;
    // `delay` retarde la première image : les canvas qui reprennent ne dessinent pas
    // tous leur première frame au même moment (pas de micro-freeze à l'arrivée)
    let last = performance.now() - 1000 / fps + delay;
    const tick = (now: number) => {
      id = requestAnimationFrame(tick);
      if (now - last >= 1000 / fps) {
        last = now;
        invalidate();
      }
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [active, fps, delay, invalidate]);
  return null;
}

/** Nombre d'images rendues hors écran avant de mettre un canvas préparé en pause. */
const WARM_FRAMES = 3;

/**
 * Compte les premières images du canvas (shaders compilés, environnement et
 * modèle prêts) puis prévient le préchauffage, qui peut passer au suivant.
 */
function WarmFrames({ onDone }: { onDone: () => void }) {
  const count = useRef(0);
  useFrame(() => {
    count.current += 1;
    if (count.current === WARM_FRAMES) onDone();
  });
  return null;
}

// ─── Carte composant : canvas 3D ─────────────────────────────────────────────

function ComponentCanvas({ model, accent, active, onWarm }: {
  model: Exclude<ModelKey, 'case'>;
  accent: string;
  active: boolean;
  onWarm: () => void;
}) {
  const def = GLB_MODELS[model];
  return (
    <Canvas
      frameloop={active ? 'demand' : 'never'}
      dpr={[1, 1.5]}
      camera={{ fov: CAM_FOV, position: camPos(def.elev) }}
      style={{ background: 'transparent' }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <FrameLimiter active={active} fps={30} delay={WARM_ORDER.indexOf(model) * 24} />
      <Suspense fallback={null}>
        <StudioEnv intensity={1} size={64} />
        <ambientLight intensity={0.2} />
        <directionalLight position={[3, 5, 5]} intensity={1.5} color="#ffffff" />
        <pointLight position={[2, -1, 3]} intensity={1.4} color={accent} />
        <pointLight position={[0, 1, -3]} intensity={0.6} color="#818CF8" />
        <GlbModel model={model} fillX={2.3} fillY={1.5} />
        <WarmFrames onDone={onWarm} />
      </Suspense>
    </Canvas>
  );
}

/** Boîtier Lian Li O11 Vision au centre (cadre vertical) + pièces qui s'emboîtent au scroll. */
function CaseCanvas({ progress, active, onWarm }: {
  progress: MotionValue<number>;
  active: boolean;
  onWarm: () => void;
}) {
  const def = GLB_MODELS.case;
  return (
    <Canvas
      frameloop={active ? 'demand' : 'never'}
      dpr={[1, 1.75]}
      camera={{ fov: CAM_FOV, position: camPos(def.elev) }}
      style={{ background: 'transparent' }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <FrameLimiter active={active} fps={30} />
      <Suspense fallback={null}>
        <StudioEnv intensity={1.05} size={128} />
        <ambientLight intensity={0.22} />
        <directionalLight position={[3, 5, 5]} intensity={1.5} color="#ffffff" />
        <directionalLight position={[-4, 2, -3]} intensity={0.5} color="#8ea2ff" />
        <CaseAssembly progress={progress} />
        <WarmFrames onDone={onWarm} />
      </Suspense>
    </Canvas>
  );
}

// ─── Cartes composants ───────────────────────────────────────────────────────

interface CompProps {
  label: string;
  sub: string;
  accent: string;
  model: Exclude<ModelKey, 'case'>;
  x: MotionValue<number>;
  y: MotionValue<number>;
  scale: MotionValue<number>;
  opacity: MotionValue<number>;
  ready: boolean;
  active: boolean;
  onWarm: () => void;
}

function Comp({ label, sub, accent, model, x, y, scale, opacity, ready, active, onWarm }: CompProps) {
  return (
    <motion.div
      className="l-xp-card"
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      style={{ x, y, scale, opacity, '--card-accent': accent } as any}
    >
      <div className="l-xp-card-img">
        {ready && <ComponentCanvas model={model} accent={accent} active={active} onWarm={onWarm} />}
      </div>
      <div className="l-xp-card-footer">
        <span className="l-xp-card-sub">{sub}</span>
        <span className="l-xp-card-name">{label}</span>
      </div>
    </motion.div>
  );
}

interface FlyingCompProps {
  label: string;
  sub: string;
  accent: string;
  model: Exclude<ModelKey, 'case'>;
  /** position de départ (autour du boîtier) et point d'absorption dans le boîtier (px) */
  from: [number, number];
  to: [number, number];
  start: number;
  progress: MotionValue<number>;
  ready: boolean;
  inView: boolean;
  /** canvas en cours de préchauffage hors écran */
  warming: boolean;
  onWarm: () => void;
}

/** Carte qui quitte sa place autour du boîtier et se fond dedans quand la pièce s'emboîte. */
function FlyingComp({ from, to, start, progress, ready, inView, warming, onWarm, ...rest }: FlyingCompProps) {
  const x = useTransform(progress, [start, start + 0.085], [from[0], to[0]]);
  const y = useTransform(progress, [start, start + 0.085], [from[1], to[1]]);
  const scale = useTransform(progress, [start + 0.015, start + 0.095], [1, 0.12]);
  const opacity = useTransform(progress, [start + 0.035, start + 0.09], [1, 0]);
  // une fois la carte absorbée (pièce posée), son canvas est mis en pause
  const [absorbed, setAbsorbed] = useState(() => progress.get() > start + 0.1);
  useEffect(() => {
    let last = progress.get() > start + 0.1;
    // ne prévient React que quand la carte passe le seuil (pas à chaque frame de scroll)
    return progress.on('change', (p) => {
      const next = p > start + 0.1;
      if (next !== last) {
        last = next;
        setAbsorbed(next);
      }
    });
  }, [progress, start]);
  return (
    <Comp
      {...rest}
      ready={ready}
      active={warming || (inView && !absorbed)}
      onWarm={onWarm}
      x={x} y={y} scale={scale} opacity={opacity}
    />
  );
}

// ─── Disposition responsive de la scène ──────────────────────────────────────

interface AssemblyLayout {
  pcW: number; // largeur du canvas du boîtier (px)
  cw: number; // largeur des cartes (px)
  from: Record<PieceKey, [number, number]>; // point de départ des cartes
  to: Record<PieceKey, [number, number]>; // point d'absorption dans le boîtier
}

const FROM_WIDE: Record<PieceKey, [number, number]> = {
  psu: [-295, 190], cpu: [-320, -165], ram: [-360, 15],
  ssd: [360, 15], gpu: [320, -165], cooler: [295, 190],
};
const TO_WIDE: Record<PieceKey, [number, number]> = {
  psu: [30, 30], cpu: [30, -20], ram: [30, 0],
  ssd: [-30, 0], gpu: [-30, -20], cooler: [-30, 30],
};

/**
 * Calcule la place de chaque carte et du boîtier pour que toute l'animation
 * reste visible dans la scène : une colonne de cartes de chaque côté sur grand
 * écran, deux rangées de 3 cartes (dessus / dessous le boîtier) sur téléphone.
 */
function computeLayout(w: number, h: number): AssemblyLayout {
  if (w <= 0 || h <= 0) return { pcW: 280, cw: 192, from: FROM_WIDE, to: TO_WIDE };

  if (w < 640) {
    // Téléphone : 3 cartes au-dessus, 3 en dessous — rien ne sort de l'écran
    const cw = Math.round(Math.max(84, Math.min(132, (w - 28) / 3)));
    const x = cw + 6;
    const cardH = (cw * 2) / 3 + 46; // image (2/3) + pied (2 lignes de texte possibles)
    const maxY = Math.max(0, h / 2 - cardH / 2 - 8);
    // hauteur dispo au-dessus/dessous pour le boîtier, une fois les cartes placées
    const room = Math.max(0, maxY - 8 - cardH / 2);
    const pcW = Math.round(Math.max(96, Math.min(170, w * 0.4, room * 2 * 0.85)));
    const y = Math.min(maxY, pcW / 0.85 / 2 + 8 + cardH / 2);
    return {
      pcW,
      cw,
      from: { psu: [-x, -y], cpu: [0, -y], ram: [x, -y], ssd: [-x, y], gpu: [0, y], cooler: [x, y] },
      to: { psu: [18, 12], cpu: [0, -8], ram: [-18, 12], ssd: [18, -12], gpu: [0, 8], cooler: [-18, -12] },
    };
  }

  // Tablette / ordinateur : on resserre les positions si la scène est plus petite que prévu
  const kx = Math.min(1, Math.max(0.35, (w / 2 - 104) / 360));
  const ky = Math.min(1, Math.max(0.2, (h / 2 - 94) / 190));
  const pcW = Math.round(Math.min(280, w * 0.3, h * 0.85));
  const from = {} as Record<PieceKey, [number, number]>;
  for (const key of Object.keys(FROM_WIDE) as PieceKey[]) {
    from[key] = [Math.round(FROM_WIDE[key][0] * kx), Math.round(FROM_WIDE[key][1] * ky)];
  }
  return { pcW, cw: 192, from, to: TO_WIDE };
}

/** Dimensions de la scène, mises à jour au redimensionnement. */
function useSceneSize(ref: { current: HTMLDivElement | null }) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

// ─── Section ─────────────────────────────────────────────────────────────────

/** Ordre de préparation des canvas : le boîtier (le plus lourd) d'abord, puis les pièces. */
const WARM_ORDER: ModelKey[] = ['case', 'psu', 'cpu', 'ram', 'ssd', 'gpu', 'cooler'];

/** Clé de THREE.Cache pour une URL (cf. FileLoader dans three). */
const cacheKey = (url: string) => `file:${url}`;

/** Exécute `fn` au prochain temps mort du navigateur (repli : setTimeout). */
function whenIdle(fn: () => void, timeout: number): () => void {
  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(() => fn(), { timeout });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(fn, Math.min(timeout, 250));
  return () => window.clearTimeout(id);
}

interface WarmControl {
  /** Un canvas préparé a fini ses premières images : on peut passer au suivant. */
  done: (key: ModelKey) => void;
  /** Arrêt demandé (la section arrive à l'écran ou le composant se démonte). */
  stop: () => void;
}

export function PC3DSection() {
  const ref = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [mounted, setMounted] = useState<Partial<Record<ModelKey, boolean>>>({});
  const [warming, setWarming] = useState<ModelKey | null>(null);
  const size = useSceneSize(sceneRef);
  const layout = useMemo(() => computeLayout(size.w, size.h), [size]);

  // Préparation anticipée : les 7 GLB sont téléchargés en parallèle dès que la page
  // est chargée, puis chaque canvas est monté, compilé et rendu hors écran l'un après
  // l'autre pendant les temps morts avant d'être mis en pause. Quand on arrive sur
  // la section, les 6 cartes et le boîtier sont déjà prêts : rien n'apparaît en retard.
  const warm = useRef<WarmControl | null>(null);
  const onWarm = useCallback((key: ModelKey) => warm.current?.done(key), []);

  useEffect(() => {
    let stopped = false;
    const downloaded: Partial<Record<ModelKey, boolean>> = {};
    let warmingKey: ModelKey | null = null;
    let next = 0;
    let scheduling = false;
    let cancelStart: (() => void) | null = null;
    let cancelIdle: (() => void) | null = null;
    let guard = 0;

    const mount = (key: ModelKey) => setMounted((m) => (m[key] ? m : { ...m, [key]: true }));

    const finish = (key: ModelKey) => {
      if (warmingKey !== key) return;
      window.clearTimeout(guard);
      warmingKey = null;
      THREE.Cache.remove(cacheKey(GLB_MODELS[key].url));
      setWarming(null);
      pump();
    };

    const pump = () => {
      if (stopped || warmingKey || scheduling || next >= WARM_ORDER.length) return;
      const key = WARM_ORDER[next];
      if (!downloaded[key]) return; // attend la fin du téléchargement de ce GLB
      scheduling = true;
      cancelIdle = whenIdle(() => {
        cancelIdle = null;
        scheduling = false;
        if (stopped || warmingKey) return;
        next += 1;
        warmingKey = key;
        mount(key);
        setWarming(key);
        // garde-fou : un GLB anormalement lent ne bloque pas les canvas suivants
        guard = window.setTimeout(() => finish(key), 4000);
      }, 300);
    };

    const stop = () => {
      stopped = true;
      if (cancelStart) cancelStart();
      if (cancelIdle) cancelIdle();
      window.clearTimeout(guard);
      setWarming(null);
    };
    warm.current = { done: finish, stop };

    // téléchargements en parallèle (réseau seulement, aucun calcul) au premier temps mort
    cancelStart = whenIdle(() => {
      cancelStart = null;
      if (stopped) return;
      for (const key of WARM_ORDER) {
        const url = GLB_MODELS[key].url;
        fetch(url)
          .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`HTTP ${r.status}`))))
          .then((buf) => {
            if (!stopped) THREE.Cache.add(cacheKey(url), buf);
          })
          .catch(() => {
            /* le chargeur three fera sa propre requête */
          })
          .finally(() => {
            if (stopped) return;
            downloaded[key] = true;
            pump();
          });
      }
    }, 1500);

    return () => {
      stop();
      warm.current = null;
    };
  }, []);

  // Les canvas ne se rendent que lorsque la scène est à l'écran ; le reste du temps ils sont en pause
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => setInView(entries.some((e) => e.isIntersecting)),
      { rootMargin: '240px 0px 240px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // À l'approche de la section, tout ce qui reste à préparer est monté sans attendre
  useEffect(() => {
    if (!inView) return;
    warm.current?.stop();
    warm.current = null;
    setMounted((m) => {
      if (WARM_ORDER.every((k) => m[k])) return m;
      const all = { ...m };
      for (const k of WARM_ORDER) all[k] = true;
      return all;
    });
  }, [inView]);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  });

  const hintOpacity = useTransform(scrollYProgress, [0, 0.03, 0.06], [1, 1, 0]);

  return (
    <div ref={ref} data-l-section="section-3d" className="l-xp-wrap">
      <div className="l-xp-sticky">

        <header className="l-xp-header">
          <p className="l-m-label l-xp-eyebrow">
            <span className="l-xp-eyebrow-dot" aria-hidden="true" />
            Architecture PC
          </p>
          <h2 className="l-xp-title">Assemble ton PC, pièce par pièce.</h2>
        </header>

        <div ref={sceneRef} className="l-xp-scene" style={{ '--xp-cw': `${layout.cw}px` } as CSSProperties}>

          {/* Boîtier Lian Li O11 Vision (vitrine 3D du build) — centre fixe */}
          <div className="l-xp-pc" style={{ width: layout.pcW }}>
            <div className="l-xp-pc-glow" aria-hidden="true" />
            <div className="l-xp-pc-model">
              {mounted.case && (
                <CaseCanvas progress={scrollYProgress} active={inView || warming === 'case'} onWarm={() => onWarm('case')} />
              )}
            </div>
          </div>

          {/* ASUS ROG Thor 1000W Platinum II */}
          <FlyingComp progress={scrollYProgress} ready={!!mounted.psu} inView={inView} warming={warming === 'psu'} onWarm={() => onWarm('psu')} start={STEPS.psu.start}
            from={layout.from.psu} to={layout.to.psu}
            label="Alimentation" sub="PSU · ASUS ROG Thor 1000W" accent="#F59E0B" model="psu" />
          {/* AMD Ryzen 7 9800X3D */}
          <FlyingComp progress={scrollYProgress} ready={!!mounted.cpu} inView={inView} warming={warming === 'cpu'} onWarm={() => onWarm('cpu')} start={STEPS.cpu.start}
            from={layout.from.cpu} to={layout.to.cpu}
            label="Processeur" sub="CPU · AMD Ryzen 7 9800X3D" accent="#818CF8" model="cpu" />
          {/* Corsair Vengeance RGB RAM */}
          <FlyingComp progress={scrollYProgress} ready={!!mounted.ram} inView={inView} warming={warming === 'ram'} onWarm={() => onWarm('ram')} start={STEPS.ram.start}
            from={layout.from.ram} to={layout.to.ram}
            label="Mémoire vive" sub="RAM · Corsair Vengeance RGB" accent="#818CF8" model="ram" />
          {/* Samsung 990 PRO with Heatsink */}
          <FlyingComp progress={scrollYProgress} ready={!!mounted.ssd} inView={inView} warming={warming === 'ssd'} onWarm={() => onWarm('ssd')} start={STEPS.ssd.start}
            from={layout.from.ssd} to={layout.to.ssd}
            label="Stockage NVMe" sub="SSD · Samsung 990 PRO 2TB" accent="#10B981" model="ssd" />
          {/* ASUS ROG Astral RTX 5090 */}
          <FlyingComp progress={scrollYProgress} ready={!!mounted.gpu} inView={inView} warming={warming === 'gpu'} onWarm={() => onWarm('gpu')} start={STEPS.gpu.start}
            from={layout.from.gpu} to={layout.to.gpu}
            label="Carte graphique" sub="GPU · ASUS ROG Astral RTX 5090" accent="#6366F1" model="gpu" />
          {/* Lian Li Galahad II LCD 360 SL-INF */}
          <FlyingComp progress={scrollYProgress} ready={!!mounted.cooler} inView={inView} warming={warming === 'cooler'} onWarm={() => onWarm('cooler')} start={STEPS.cooler.start}
            from={layout.from.cooler} to={layout.to.cooler}
            label="Refroidissement" sub="AIO · Lian Li Galahad II LCD 360" accent="#06B6D4" model="cooler" />

        </div>

        <motion.p className="l-xp-scroll-hint" style={{ opacity: hintOpacity }}>
          ↓ scroll pour assembler le PC
        </motion.p>

      </div>
    </div>
  );
}
