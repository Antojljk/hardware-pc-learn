#!/usr/bin/env node
/* =====================================================================
   HardwarePC — Modèle 3D « RAM Corsair Vengeance RGB Pro »
   ---------------------------------------------------------------------
   Usage :
     node modeles-3d/build.mjs            exporte le .glb + les aperçus PNG
     node modeles-3d/build.mjs --no-apercu   exporte seulement le .glb
     node modeles-3d/build.mjs --serve      lance la visionneuse sur
                                            http://localhost:4173/modeles-3d/index.html
                                            (option --port 4173 pour changer)

   Sorties :
     modeles-3d/ram-corsair-vengeance-rgb.glb
     public/modeles-3d/ram-corsair-vengeance-rgb.glb  (copie servie par le site)
     modeles-3d/apercu/ram-vengeance-rgb-<vue>.png

   Prérequis : npm install (three + playwright), npx playwright install chromium.
   ===================================================================== */
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const OUT_GLB = path.join(HERE, 'ram-corsair-vengeance-rgb.glb');
const PUBLIC_GLB = path.join(ROOT, 'public', 'modeles-3d', 'ram-corsair-vengeance-rgb.glb');
const APERCU_DIR = path.join(HERE, 'apercu');

const argv = process.argv.slice(2);
const VUES = ['hero', 'face', 'troisquarts', 'haut', 'macro', 'back'];

/* ---------- Serveur statique (racine du projet) ---------- */
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.woff2': 'font/woff2',
};
function startServer(port = 0) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      const filePath = path.normalize(path.join(ROOT, urlPath === '/' ? '/modeles-3d/index.html' : urlPath));
      if (!filePath.startsWith(ROOT)) {
        res.writeHead(403).end();
        return;
      }
      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(404).end('Not found');
          return;
        }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream' });
        res.end(data);
      });
    });
    server.listen(port, '0.0.0.0', () => resolve(server));
  });
}

if (argv.includes('--serve')) {
  const i = argv.indexOf('--port');
  const port = i !== -1 && argv[i + 1] ? Number(argv[i + 1]) : 4173;
  await startServer(port);
  console.log(`Visionneuse : http://localhost:${port}/modeles-3d/index.html`);
  await new Promise(() => {});
}

/* ---------- Export GLB + aperçus ---------- */
const noApercu = argv.includes('--no-apercu');
const server = await startServer(0);
const port = server.address().port;
const base = `http://127.0.0.1:${port}/modeles-3d/index.html`;

const args = ['--force-color-profile=srgb', '--hide-scrollbars'];
let browser;
try {
  browser = await chromium.launch({ channel: 'chromium', headless: true, args });
} catch {
  browser = await chromium.launch({ headless: true, args });
}

async function openPage(query) {
  const context = await browser.newContext({
    viewport: { width: 1600, height: 1000 },
    deviceScaleFactor: 1.5,
  });
  const page = await context.newPage();
  page.on('pageerror', (e) => console.error('  erreur page :', e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') console.error(`  [${m.type()}]`, m.text());
  });
  await page.goto(`${base}?${query}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.RamModel, null, { timeout: 30000 });
  await page.evaluate(() => window.RamModel.ready);
  return page;
}

/* 1. Export du .glb */
const page = await openPage('ui=0&still=1');
const stats = await page.evaluate(() => window.RamModel.stats());
const b64 = await page.evaluate(() => window.RamModel.exportGLBBase64());
const glb = Buffer.from(b64, 'base64');
fs.mkdirSync(HERE, { recursive: true });
fs.writeFileSync(OUT_GLB, glb);
// copie servie par le site (section 3D de l'accueil)
fs.mkdirSync(path.dirname(PUBLIC_GLB), { recursive: true });
fs.copyFileSync(OUT_GLB, PUBLIC_GLB);

const magic = glb.subarray(0, 4).toString('ascii');
const version = glb.readUInt32LE(4);
const declared = glb.readUInt32LE(8);
if (magic !== 'glTF' || version !== 2 || declared !== glb.length) {
  throw new Error(`GLB invalide (magic=${magic}, version=${version}, taille=${declared}/${glb.length})`);
}
console.log(`GLB : ${path.relative(ROOT, OUT_GLB)} (${(glb.length / 1024).toFixed(0)} Ko)`);
console.log(`Copie site : ${path.relative(ROOT, PUBLIC_GLB)}`);
console.log(
  `  ${stats.meshes} maillages · ${stats.triangles} triangles · ${stats.materiaux} matériaux · ${stats.textures} textures`,
);
console.log(
  `  taille : ${stats.tailleMm.longueur} × ${stats.tailleMm.hauteur} × ${stats.tailleMm.profondeur} mm (L × H × P)`,
);

/* 2. Aperçus */
if (!noApercu) {
  fs.mkdirSync(APERCU_DIR, { recursive: true });
  for (const vue of VUES) {
    await page.evaluate((v) => window.RamModel.setView(v), vue);
    await page.waitForTimeout(120);
    const file = path.join(APERCU_DIR, `ram-vengeance-rgb-${vue}.png`);
    await page.screenshot({ path: file });
    console.log(`Aperçu : ${path.relative(ROOT, file)}`);
  }
}

/* 3. Vérification : le .glb se recharge dans la visionneuse */
const page2 = await openPage('ui=0&still=1&glb=1');
const statsGlb = await page2.evaluate(() => window.RamModel.stats());
console.log(
  `Rechargement GLB : ${statsGlb.meshes} maillages · ${statsGlb.triangles} triangles · ` +
    `${statsGlb.tailleMm.longueur} × ${statsGlb.tailleMm.hauteur} × ${statsGlb.tailleMm.profondeur} mm`,
);
if (statsGlb.meshes < stats.meshes / 2) throw new Error('Le GLB rechargé semble incomplet');

await browser.close();
server.close();
