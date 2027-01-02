// Écrit dans le jeu les réglages exportés par le mode édition.
//   node outils/appliquer-reglages.mjs mes-reglages.json
// Les changements s'ajoutent à ceux déjà publiés : on peut appliquer
// l'un après l'autre les fichiers de plusieurs personnes.
// Les images ajoutées deviennent des fichiers dans assets/perso/,
// et les sons dans assets/sounds/perso/.
import crypto from 'node:crypto';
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
  if (!/^(perso|objet|decor)-[a-z0-9]+$/.test(nom)) throw new Error("Nom d'image inattendu : " + nom);
  const m = r.images[nom].match(/^data:image\/(webp|png|jpeg);base64,([\w+/=]+)$/);
  if (!m) {
    if (!/^assets\/perso\/[\w.-]+$/.test(r.images[nom]) && !ctx.G.reglages.media.test(r.images[nom])) throw new Error('Image illisible : ' + nom);
    continue;
  }
  const f = `assets/perso/${nom}.${m[1]}`;
  fs.mkdirSync(path.join(racine, 'assets/perso'), { recursive: true });
  fs.writeFileSync(path.join(racine, f), Buffer.from(m[2], 'base64'));
  r.images[nom] = f;
}

for (const id in r.sons) {
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error('Nom de son inattendu : ' + id);
  const son = r.sons[id];
  if (!son.fichier || /^assets\/(sounds|music)\/[\w./-]+$/.test(son.fichier) || ctx.G.reglages.media.test(son.fichier)) continue;
  const m = son.fichier.match(/^data:audio\/(mpeg|wav);base64,([\w+/=]+)$/);
  if (!m) throw new Error('Son illisible : ' + id);
  const octets = Buffer.from(m[2], 'base64');
  // le nom change avec le contenu, pour que les navigateurs ne gardent pas l'ancien son
  const f = `assets/sounds/perso/${id}-${crypto.createHash('sha256').update(octets).digest('hex').slice(0, 8)}.${m[1] === 'wav' ? 'wav' : 'mp3'}`;
  fs.mkdirSync(path.join(racine, 'assets/sounds/perso'), { recursive: true });
  fs.writeFileSync(path.join(racine, f), octets);
  son.fichier = f;
}

ctx.G.reglages.appliquer(r); // signale les réglages qui ne correspondent à rien
const cible = path.join(racine, 'data/reglages.js');
const tete = fs.readFileSync(cible, 'utf8').split('G.REGLAGES =')[0];
const { persos, textes, images, sons } = r;
fs.writeFileSync(cible, `${tete}G.REGLAGES = ${JSON.stringify({ format: 1, persos, textes, images, sons }, null, 2)};\n`);
console.log(`${Object.keys(persos).length} personnages, ${Object.keys(textes).length} textes, ${Object.keys(images).length} images, ${Object.keys(sons).length} sons.`);
