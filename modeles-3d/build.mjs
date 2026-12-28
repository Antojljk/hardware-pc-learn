#!/usr/bin/env node
/* =====================================================================
   HardwarePC — Modèles 3D de la section « Architecture PC »
   ---------------------------------------------------------------------
   Usage :
     node modeles-3d/build.mjs                     exporte tous les .glb + aperçus
     node modeles-3d/build.mjs --model gpu         exporte seulement un modèle
     node modeles-3d/build.mjs --model gpu,cpu     exporte plusieurs modèles
     node modeles-3d/build.mjs --no-apercu         saute les aperçus PNG
     node modeles-3d/build.mjs --serve             lance la visionneuse sur
                                                   http://localhost:4173/modeles-3d/index.html
                                                   (option --port 4173 pour changer)

   Modèles (clés) : ram, gpu, cpu, ssd, psu, cooler, case
   Sorties :
     modeles-3d/<fichier>.glb
     public/modeles-3d/<fichier>.glb   (copie servie par le site)
     modeles-3d/apercu/<apercu>-<vue>.png

   Prérequis : npm install (three + playwright), npx playwright install chromium.
   ===================================================================== */
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MODELS, MODEL_KEYS } from './models.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const PUBLIC_DIR = path.join(ROOT, 'public', 'modeles-3d');
const APERCU_DIR = path.join(HERE, 'apercu');

const argv = process.argv.slice(2);
const optionValeur = (nom, defaut = null) => {
  const i = argv.indexOf(nom);
  return i !== -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : defaut;
};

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
  const port = Number(optionValeur('--port', '4173'));
  await startServer(port);
  console.log(`Visionneuse : http://localhost:${port}/modeles-3d/index.html?model=gpu`);
  await new Promise(() => {});
}

/* ---------- Sélection des modèles ---------- */
const demande = optionValeur('--model');
const cles = demande ? demande.split(',').map((s) => s.trim()).filter(Boolean) : MODEL_KEYS;
for (const c of cles) {
  if (!MODELS[c]) {
    console.error(`Modèle inconnu : ${c} (disponibles : ${MODEL_KEYS.join(', ')})`);
    process.exit(1);
  }
}
const noApercu = argv.includes('--no-apercu');

/* ---------- Navigateur ---------- */
const server = await startServer(0);
const port = server.address().port;

const args = ['--force-color-profile=srgb', '--hide-scrollbars'];
let browser;
try {
  browser = await chromium.launch({ channel: 'chromium', headless: true, args });
} catch {
  browser = await chromium.launch({ headless: true, args });
}

async function openPage(cle, query) {
  const context = await browser.newContext({
    viewport: { width: 1600, height: 1000 },
    deviceScaleFactor: 1.5,
  });
  const page = await context.newPage();
  page.on('pageerror', (e) => console.error(`  [${cle}] erreur page :`, e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') console.error(`  [${cle}] ${m.type()}]`, m.text());
  });
  await page.goto(`http://127.0.0.1:${port}/modeles-3d/index.html?model=${cle}&${query}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.ModelViewer, null, { timeout: 45000 });
  await page.evaluate(() => window.ModelViewer.ready);
  return page;
}

function verifierGLB(glb, cle) {
  const magic = glb.subarray(0, 4).toString('ascii');
  const version = glb.readUInt32LE(4);
  const declared = glb.readUInt32LE(8);
  if (magic !== 'glTF' || version !== 2 || declared !== glb.length) {
    throw new Error(`[${cle}] GLB invalide (magic=${magic}, version=${version}, taille=${declared}/${glb.length})`);
  }
}

let echec = false;
for (const cle of cles) {
  const def = MODELS[cle];
  const slug = def.glb.replace(/\.glb$/, '');
  const prefixeApercu = def.apercu || slug;
  console.log(`\n=== ${cle} — ${def.titre} ===`);
  try {
    /* 1. Export du .glb */
    const page = await openPage(cle, 'ui=0&still=1');
    const stats = await page.evaluate(() => window.ModelViewer.stats());
    const b64 = await page.evaluate(() => window.ModelViewer.exportGLBBase64());
    const glb = Buffer.from(b64, 'base64');
    verifierGLB(glb, cle);

    const outGlb = path.join(HERE, def.glb);
    const pubGlb = path.join(PUBLIC_DIR, def.glb);
    fs.writeFileSync(outGlb, glb);
    fs.mkdirSync(PUBLIC_DIR, { recursive: true });
    fs.copyFileSync(outGlb, pubGlb);

    console.log(`GLB : ${path.relative(ROOT, outGlb)} (${(glb.length / 1024).toFixed(0)} Ko)`);
    console.log(`Copie site : ${path.relative(ROOT, pubGlb)}`);
    console.log(
      `  ${stats.meshes} maillages · ${stats.triangles} triangles · ${stats.rotors} rotors · ` +
        `${stats.materiaux} matériaux · ${stats.textures} textures`,
    );
    console.log(
      `  taille : ${stats.tailleMm.x} × ${stats.tailleMm.y} × ${stats.tailleMm.z} mm (X × Y × Z)`,
    );

    /* 2. Aperçus */
    if (!noApercu) {
      const vues = await page.evaluate(() => window.ModelViewer.vues);
      fs.mkdirSync(APERCU_DIR, { recursive: true });
      for (const vue of vues) {
        await page.evaluate((v) => window.ModelViewer.setView(v), vue);
        await page.waitForTimeout(120);
        const file = path.join(APERCU_DIR, `${prefixeApercu}-${vue}.png`);
        await page.screenshot({ path: file });
        console.log(`Aperçu : ${path.relative(ROOT, file)}`);
      }
    }
    await page.context().close();

    /* 3. Vérification : le .glb se recharge dans la visionneuse */
    const page2 = await openPage(cle, 'ui=0&still=1&glb=1');
    const statsGlb = await page2.evaluate(() => window.ModelViewer.stats());
    console.log(
      `Rechargement GLB : ${statsGlb.meshes} maillages · ${statsGlb.triangles} triangles · ` +
        `${statsGlb.tailleMm.x} × ${statsGlb.tailleMm.y} × ${statsGlb.tailleMm.z} mm`,
    );
    if (statsGlb.meshes < stats.meshes / 2) throw new Error(`[${cle}] le GLB rechargé semble incomplet`);
    await page2.context().close();
  } catch (e) {
    echec = true;
    console.error(`ECHEC ${cle} : ${e && e.message ? e.message : e}`);
  }
}

await browser.close();
server.close();
process.exit(echec ? 1 : 0);
