# Modèles 3D — section « Architecture PC » de l'accueil

Modèles à l'échelle réelle (1 unité = 1 m, Y vers le haut) construits avec Three.js d'après
les photos officielles des produits, puis exportés en `.glb` (glTF 2.0 binaire, textures incluses).

| Clé | Modèle | Fichier `.glb` | Taille réelle | Poids |
|---|---|---|---|---|
| `ram` | Corsair Vengeance RGB Pro (kit 2 barrettes) | `ram-corsair-vengeance-rgb.glb` | 133,5 × 50,8 × 19,0 mm | ~1,7 Mo |
| `gpu` | ASUS ROG Astral RTX 5090 | `gpu-rtx5090-rog-astral.glb` | 359 × 149 × 78 mm | ~2,6 Mo |
| `cpu` | AMD Ryzen 7 9800X3D | `cpu-ryzen-7-9800x3d.glb` | 40 × 40 × 3,1 mm | ~1,0 Mo |
| `ssd` | Samsung 990 PRO with Heatsink 2 To | `ssd-samsung-990-pro.glb` | 79,8 × 24,4 × 8,2 mm | ~1,1 Mo |
| `psu` | ASUS ROG Thor 1000W Platinum II | `psu-rog-thor-1000w.glb` | 152 × 86 × 193 mm | ~2,7 Mo |
| `cooler` | Lian Li Galahad II LCD 360 SL-INF | `cooler-lian-li-galahad-ii-lcd-360.glb` | radiateur 400 × 120 × 55 mm | ~2,0 Mo |
| `case` | Lian Li O11 Vision (vitrine du build) | `case-lian-li-o11-vision.glb` | 304 × 464,5 × 480 mm | ~12,2 Mo |

Chaque modèle a sa copie dans `public/modeles-3d/` (servie par le site : cartes de la section 3D
et boîtier central dans `src/components/landing/PC3DSection.tsx`).

## Fichiers

| Fichier | Rôle |
|---|---|
| `models.mjs` | Registre `MODELS` : clé, module, factory, fichier `.glb`, titres, cadrages (`views`) |
| `index.html` | Visionneuse générique : `?model=<clé>` (défaut `ram`) |
| `build.mjs` | Exporte les `.glb` (+ copie `public/`), rend les 6 aperçus, recharge chaque `.glb` pour contrôle |
| `ram-model.js` | Corsair Vengeance RGB Pro : dissipateur noir, bandeau CORSAIR, étiquettes peintes, barre RGB « guidon » |
| `gpu-model.js` | ROG Astral RTX 5090 : 3 ventilateurs avant + 1 dos (rotors `Rotor_GPU1..4`), cadre noir/platine argentée, anneau gravé, texte REPUBLIC OF GAMERS, ailettes, barre ARGB, 12V-2x6, équerre I/O, backplate |
| `cpu-model.js` | Ryzen 7 9800X3D : PCB bleu, IHS nickelé « pieuvre » AM5, inscriptions AMD / RYZEN / 9800X3D, pads dorés |
| `ssd-model.js` | Samsung 990 PRO : dissipateur facetté, barres RGB, marquages SAMSUNG, connecteur M.2 doré |
| `psu-model.js` | ROG Thor 1000W : grille à lamelles + rotor `Rotor_PSUFan`, panneau argent/OLED 1000 W/œil ROG, face modulaire, prise C14 |
| `sl-inf-fan.js` | Briques partagées **UNI FAN SL-INFINITY 120** (`createSlInfFan`) : cadre, bandeaux LED octogonaux, miroirs infinis latéraux, moyeu miroir infini (anneaux émissifs), médaillon LIAN LI au dos, groupe `Rotor_<nom>` (pales + moyeu) |
| `cooler-model.js` | Galahad II LCD 360 SL-INF : radiateur 400 mm (rails, caissons, ailettes), 3 SL-INF devant (rotors `Rotor_Cooler_Fan1..3`), bloc pompe chanfreiné avec écran LCD 2,88" « CPU 58 °C » et bandes ARGB, pattes de fixation, plaque cuivre, 2 tuyaux tressés noirs |
| `case-model.js` | O11 Vision : 3 vitres (avant +Z, côté +X, dessus +Y) sans montant, pieds 27 mm, 8 SL-INF (3 sur l'AIO du support latéral face vitre, 3 fond en admission, 2 arrière en extraction), radiateur 360 vertical monté contre le plateau carte mère dans la découpe du support latéral à l'avant de la chambre (`cooler-model.js`), carte mère ATX texturée, pompe Galahad II LCD + tuyaux vers le réservoir haut du radiateur, **GPU ROG Astral** en montage miroir (`gpu-model.js`) enfoncé dans la fente x16, **RAM Vengeance** (`ram-model.js`) et **SSD 990 PRO** (`ssd-model.js`) sur la carte mère, **PSU ROG Thor** (`psu-model.js`) debout dans la 2ᵉ chambre avec cage disques au-dessus et faisceaux de câbles, bandeau d'E/S façade, panneau arrière acier aligné sur le contenu (E/S, 6 équerres PCIe, alimentation) |
| `apercu/*.png` | Aperçus `hero`, `face`, `troisquarts`, `haut`, `macro`, `back` par modèle |

## Voir les modèles

```bash
node modeles-3d/build.mjs --serve --port 4173
# http://localhost:4173/modeles-3d/index.html?model=gpu
#   (&model=ram|cpu|ssd|psu|cooler|case — défaut : ram)
```

Il faut ce petit serveur (Three.js est chargé depuis `node_modules/three`).
Options d'URL : `?ui=0` masque les textes, `?glb=1` affiche le `.glb` exporté,
`?still=1` coupe la rotation, `?vue=hero|face|troisquarts|haut|macro|back` choisit le cadrage.

## Régénérer

```bash
node modeles-3d/build.mjs                     # tous les modèles : .glb + copie public/ + aperçus
node modeles-3d/build.mjs --model gpu         # un seul modèle
node modeles-3d/build.mjs --model cooler,case # plusieurs
node modeles-3d/build.mjs --no-apercu         # .glb uniquement (plus rapide)
```

Prérequis : `npm install` (three, playwright) et `npx playwright install chromium`.
Si Chromium manque des bibliothèques système, ajouter avant la commande :
`export LD_LIBRARY_PATH=/tmp/pwsys/usr/lib/x86_64-linux-gnu:/tmp/pwsys/lib/x86_64-linux-gnu FONTCONFIG_FILE=/tmp/fonts.conf`
(environnement de cet atelier).

## Notes pour le site

- `PC3DSection.tsx` charge les `.glb` avec `GLTFLoader` (via `useLoader`), recentre chaque modèle sur
  sa boîte englobante et l'ajuste au cadre ; rotation automatique autour de Y.
- Les groupes dont le nom commence par `Rotor_` (ventilateurs GPU, AIO, boîtier) tournent sur leur
  axe Z local (`rotation.z`).
- Le boîtier central remplace l'ancienne image `pc-aquarium.jpg` ; les 6 cartes composants
  (CPU, GPU, RAM, SSD, PSU, Cooler) utilisent chacune leur `.glb`.
- Les 7 canvas WebGL ne sont montés qu'à l'approche de la section (IntersectionObserver).
- Dans Blender : Fichier → Importer → glTF 2.0. Les émissions utilisent
  `KHR_materials_emissive_strength`, le verre du boîtier est un matériau transparent
  (`alphaMode: BLEND`, `KHR_materials_clearcoat`).

Les modèles sont des rendus stylisés faits à partir de photos des produits ; ce ne sont pas les
fichiers officiels des marques.
