// Écrit dans le jeu les réglages exportés par le mode édition.
//   node outils/appliquer-reglages.mjs mes-reglages.json
// Les changements s'ajoutent à ceux déjà publiés : on peut appliquer
// l'un après l'autre les fichiers de plusieurs personnes.
// Les images ajoutées deviennent des fichiers dans assets/perso/.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const racine = path.join(import.meta.dirname, '..');
const brut = fs.readFileSync(process.argv[2], 'utf8');
const recu = JSON.parse(brut.slice(brut.indexOf('{'), brut.lastIndexOf('}') + 1));
if (recu.format !== 1) throw new Error('Format de réglages inconnu : ' + recu.format);

// Charge les données du jeu pour vérifier que chaque réglage existe encore
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
const html = fs.readFileSync(path.join(racine, 'index.html'), 'utf8');
for (const [, f] of html.matchAll(/<script src="((?:data\/|src\/reglages)[^"]+)"/g)) {
  vm.runInContext(fs.readFileSync(path.join(racine, f), 'utf8'), ctx);
}

const { r, conflits } = ctx.G.reglages.fusionner(recu.depart || {}, recu, ctx.G.REGLAGES);
for (const c of conflits) console.warn('À vérifier, changé aussi par quelqu\'un d\'autre :', c);

for (const nom in r.images) {
  if (!/^(perso|objet)-[a-z0-9]+$/.test(nom)) throw new Error("Nom d'image inattendu : " + nom);
  const m = r.images[nom].match(/^data:image\/(webp|png|jpeg);base64,([\w+/=]+)$/);
  if (!m) {
    if (!/^assets\/perso\/[\w.-]+$/.test(r.images[nom])) throw new Error('Image illisible : ' + nom);
    continue;
  }
  const f = `assets/perso/${nom}.${m[1]}`;
  fs.mkdirSync(path.join(racine, 'assets/perso'), { recursive: true });
  fs.writeFileSync(path.join(racine, f), Buffer.from(m[2], 'base64'));
  r.images[nom] = f;
}

ctx.G.reglages.appliquer(r); // signale les réglages qui ne correspondent à rien
const cible = path.join(racine, 'data/reglages.js');
const tete = fs.readFileSync(cible, 'utf8').split('G.REGLAGES =')[0];
const { persos, textes, images } = r;
fs.writeFileSync(cible, `${tete}G.REGLAGES = ${JSON.stringify({ format: 1, persos, textes, images }, null, 2)};\n`);
console.log(`${Object.keys(persos).length} personnages, ${Object.keys(textes).length} textes, ${Object.keys(images).length} images.`);
