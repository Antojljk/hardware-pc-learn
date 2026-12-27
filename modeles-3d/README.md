# Modèle 3D — RAM Corsair Vengeance RGB Pro

Kit de 2 barrettes DDR4 (2 × 8 Go) Vengeance RGB Pro (version noire), modélisé à l'échelle réelle d'après photos du produit :
- dissipateur aluminium noir mat à micro-grain, large en haut et resserré vers le bas, avec panneau central en relief ;
- bandeau haut avec losanges d'aération et logo CORSAIR, étiquette trapézoïdale « VENGEANCE RGB PRO » (cartouche RGB arc-en-ciel) ;
- dos avec sticker blanc trapézoïdal (référence, code-barres, CE) ;
- oreilles aux extrémités qui coiffent la barre ;
- barre RGB givrée en « guidon » (haute aux extrémités, creusée au centre), 5 fentes sur le dessus,
  une seule bande arc-en-ciel continue (10 zones LED avec une très légère ondulation) ;
- PCB noir, 2 × 144 contacts dorés, petits composants CMS visibles.

| Fichier | Contenu |
|---|---|
| `ram-corsair-vengeance-rgb.glb` | Le modèle 3D (glTF 2.0 binaire, textures incluses) |
| `public/modeles-3d/ram-corsair-vengeance-rgb.glb` | Copie servie par le site : section 3D de l'accueil (`PC3DSection.tsx`, carte RAM) |
| `index.html` | Visionneuse 3D (tourne, zoome, bouton de téléchargement du .glb) |
| `ram-model.js` | Code qui construit le modèle (Three.js) : formes, matériaux, étiquettes peintes |
| `build.mjs` | Exporte le `.glb` et les aperçus PNG, puis recharge le `.glb` pour vérifier |
| `apercu/*.png` | Aperçus : `hero`, `face`, `troisquarts`, `haut`, `macro`, `back` |

Dimensions : 133,5 mm de long × 50,8 mm de haut × 19,0 mm de profondeur (les 2 barrettes).
30 maillages, ~10 400 triangles, 10 matériaux, 5 textures. Poids : ~1 Mo.

## Voir le modèle

```bash
node modeles-3d/build.mjs --serve        # http://localhost:4173/modeles-3d/index.html
```

La visionneuse charge Three.js depuis `node_modules/three` : il faut donc ce petit serveur
(ouvrir `index.html` par double-clic ne marche pas). Options d'URL : `?ui=0` masque les textes,
`?glb=1` affiche le fichier `.glb` exporté au lieu de la scène en direct, `?still=1` coupe la rotation.

## Ouvrir le .glb ailleurs

`ram-corsair-vengeance-rgb.glb` s'ouvre dans Blender (Fichier → Importer → glTF 2.0), Windows 3D Viewer,
macOS Aperçu/Quick Look, Sketchfab, `<model-viewer>`, etc. Unités : mètres, Y vers le haut,
origine au centre de la base (le modèle repose sur y = 0).

- La barre RGB utilise une émission (`KHR_materials_emissive_strength`). Selon le logiciel, elle brille plus ou moins.
- Les étiquettes sont des plans transparents posés sur le dissipateur (textures PNG intégrées au `.glb`).
- Les noms des objets sont en français dans l'arborescence : `RAM_Corsair_Vengeance_RGB_Pro` → `Barrette_1`, `Barrette_2`
  → `PCB`, `Dissipateur`, `Facette`, `Etiquette_avant`, `Barre_RGB` (`Diffuseur_RGB`, `Fentes_diffuseur`, `Griffe_droite`, `Griffe_gauche`), `Connecteur_dore`…

## Modifier / régénérer

```bash
node modeles-3d/build.mjs                 # .glb (+ copie public/) + les 6 aperçus
node modeles-3d/build.mjs --no-apercu     # .glb (+ copie public/) seulement
```

Prérequis : `npm install` (three, playwright) et `npx playwright install chromium`.
Si Chromium manque des bibliothèques système, ajouter avant la commande :
`export LD_LIBRARY_PATH=/tmp/pwsys/usr/lib/x86_64-linux-gnu:/tmp/pwsys/lib/x86_64-linux-gnu FONTCONFIG_FILE=/tmp/fonts.conf`
(environnement de cet atelier).

Points à modifier dans `ram-model.js` :

- `OUTLINE` / `PANEL_TOP` / `BLOCK_R` / `BAR_INNER` : silhouettes en mm (dissipateur, panneau en relief, oreilles, barre RGB).
- `RAINBOW_STOPS` : les teintes de la bande arc-en-ciel (0 = gauche, 1 = droite) ; `emissiveIntensity` du matériau `Diffuseur RGB` pour l'intensité.
- `DIAMONDS_LEFT` : positions des losanges ; `makeBandTexture`, `drawFrontLabel`, `makePanelBackTexture`, `drawCorsair` : contenu des étiquettes peint en canvas.
- `MODULE_SPACING` : écart entre les 2 barrettes (mettre un seul module : boucle `for` dans `createRamKit`).
- `VIEWS` dans `index.html` : cadrages des aperçus.

Le modèle est un rendu stylisé fait à partir de photos du produit ; ce n'est pas le fichier officiel de Corsair.
