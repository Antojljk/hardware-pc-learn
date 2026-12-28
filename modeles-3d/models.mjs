/* =====================================================================
   HardwarePC — Registre des modèles 3D de la section « Architecture PC »
   ---------------------------------------------------------------------
   Utilisé par la visionneuse (index.html) et par build.mjs.
   Chaque modèle vit dans son fichier <clé>-model.js et exporte une
   fonction asynchrone (createXxxModel) qui renvoie un THREE.Group
   à l'échelle réelle (1 unité = 1 m), posé sur y = 0.
   ===================================================================== */

export const MODELS = {
  ram: {
    module: '/modeles-3d/ram-model.js',
    factory: 'createRamKit',
    glb: 'ram-corsair-vengeance-rgb.glb',
    apercu: 'ram-vengeance-rgb',
    titre: 'Corsair Vengeance RGB Pro',
    sous: 'Modèle 3D · kit 2 × 8 Go DDR4 · échelle réelle 1:1 (133,35 × 51 mm)',
    aide: 'Glisse pour tourner · molette pour zoomer',
    note: '10 zones RGB · 2 × 144 contacts',
    // cadrages d'origine de la RAM (mètres)
    views: {
      hero: { pos: [0.118, 0.098, 0.232], target: [0, 0.027, 0] },
      face: { pos: [0.0, 0.030, 0.272], target: [0, 0.0255, 0] },
      troisquarts: { pos: [-0.135, 0.075, 0.2], target: [0, 0.026, 0] },
      back: { pos: [-0.1, 0.09, -0.225], target: [0, 0.027, 0] },
      haut: { pos: [0.02, 0.252, 0.105], target: [0, 0.031, 0] },
      macro: { pos: [0.046, 0.088, 0.126], target: [0.012, 0.036, 0] },
    },
  },
  gpu: {
    module: '/modeles-3d/gpu-model.js',
    factory: 'createGpuModel',
    glb: 'gpu-rtx5090-rog-astral.glb',
    titre: 'ASUS ROG Astral RTX 5090',
    sous: 'Modèle 3D · carte graphique 32 Go GDDR7 · échelle réelle 1:1 (357,6 × 149,3 × 76 mm)',
    aide: 'Glisse pour tourner · molette pour zoomer',
    note: '4 ventilateurs (3 + 1) · 12V-2x6 · Aura Sync',
  },
  cpu: {
    module: '/modeles-3d/cpu-model.js',
    factory: 'createCpuModel',
    glb: 'cpu-ryzen-7-9800x3d.glb',
    titre: 'AMD Ryzen 7 9800X3D',
    sous: 'Modèle 3D · processeur 8 cœurs Socket AM5 · échelle réelle 1:1 (40 × 40 mm)',
    aide: 'Glisse pour tourner · molette pour zoomer',
    note: 'IHS nickelé · 3D V-Cache 2ᵉ gén. · 1718 contacts',
  },
  ssd: {
    module: '/modeles-3d/ssd-model.js',
    factory: 'createSsdModel',
    glb: 'ssd-samsung-990-pro.glb',
    titre: 'Samsung 990 PRO with Heatsink',
    sous: 'Modèle 3D · SSD NVMe PCIe 4.0 M.2 2280 2 To · échelle réelle 1:1 (80 × 24,3 × 8,2 mm)',
    aide: 'Glisse pour tourner · molette pour zoomer',
    note: 'Dissipateur fin · éclairage RGB · 7450 Mo/s',
  },
  psu: {
    module: '/modeles-3d/psu-model.js',
    factory: 'createPsuModel',
    glb: 'psu-rog-thor-1000w.glb',
    titre: 'ASUS ROG Thor 1000W Platinum II',
    sous: 'Modèle 3D · alimentation ATX 3.0 modulaire · échelle réelle 1:1 (150 × 86 × 190 mm)',
    aide: 'Glisse pour tourner · molette pour zoomer',
    note: 'Écran OLED 1000 W · Aura Sync · 80 PLUS Platinum',
  },
  cooler: {
    module: '/modeles-3d/cooler-model.js',
    factory: 'createCoolerModel',
    glb: 'cooler-lian-li-galahad-ii-lcd-360.glb',
    titre: 'Lian Li Galahad II LCD 360 SL-INF',
    sous: 'Modèle 3D · watercooling AIO 360 mm · échelle réelle 1:1 (radiateur 399,5 × 120 × 55 mm)',
    aide: 'Glisse pour tourner · molette pour zoomer',
    note: 'Écran LCD 2,88" · 3 × UNI FAN SL-INFINITY 120',
  },
  case: {
    module: '/modeles-3d/case-model.js',
    factory: 'createCaseModel',
    glb: 'case-lian-li-o11-vision.glb',
    titre: 'Lian Li O11 Vision',
    sous: 'Modèle 3D · boîtier ATX 3 faces en verre trempé · échelle réelle 1:1 (304 × 464,5 × 480 mm)',
    aide: 'Glisse pour tourner · molette pour zoomer',
    note: '8 × UNI FAN SL-INFINITY · miroir infini · verre sans montant',
    // cadrage vitré (avant +Z, côté +X, dessus +Y)
    views: {
      hero: { pos: [0.95, 0.62, 1.05], target: [0, 0.225, 0] },
      face: { pos: [0.0, 0.24, 1.38], target: [0, 0.23, 0] },
      troisquarts: { pos: [1.08, 0.52, -0.85], target: [0, 0.225, 0] },
      back: { pos: [-0.75, 0.5, -1.05], target: [0, 0.225, 0] },
      haut: { pos: [0.42, 1.32, 0.62], target: [0, 0.23, 0] },
      macro: { pos: [0.52, 0.4, 0.62], target: [0.02, 0.25, 0.05] },
    },
  },
};

export const MODEL_KEYS = Object.keys(MODELS);
