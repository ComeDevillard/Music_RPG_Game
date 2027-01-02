// Ce que l'atelier a le droit de publier : des positions, des textes, et les
// adresses de ses images et de ses sons. Tout le reste est refusé.
const MEDIA = /^https:\/\/zzqzyvenvjnnxydtizim\.supabase\.co\/storage\/v1\/object\/public\/medias\/[0-9a-f]{40}\.(webp|png|jpg|mp3|wav)$/;
const texte = (max) => (v) => typeof v === 'string' && v.length <= max;
const nombre = (min, max) => (v) => typeof v === 'number' && v >= min && v <= max;
const booleen = (v) => typeof v === 'boolean';
const nomImage = (v) => typeof v === 'string' && /^[\w-]{1,80}$/.test(v);
const nomSon = (v) => typeof v === 'string' && /^[a-z0-9-]{0,80}$/.test(v);

const PERSO = {
  x: nombre(0, 10000), y: nombre(0, 10000), taille: nombre(0.1, 5), flip: booleen,
  nom: texte(200), role: texte(200), texte: texte(10000), sprite: nomImage, portrait: nomImage, son: nomSon,
  ajoute: booleen, supprime: booleen, musicien: booleen, fixe: booleen, ombre: booleen,
};
const SON = {
  nom: texte(200), volume: nombre(0, 3), ajoute: booleen,
  fichier: (v) => typeof v === 'string' && (/^assets\/(sounds|music)\/[\w-]+(\/[\w-]+)*\.(mp3|wav)$/.test(v) || MEDIA.test(v)),
};

const objet = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const interdit = (k) => k.split('.').some((m) => ['__proto__', 'constructor', 'prototype'].includes(m));

function table(o, cle, valeur, ou) {
  if (o === undefined) return {};
  if (!objet(o) || Object.keys(o).length > 1000) throw new Error(ou);
  for (const k in o) if (!cle.test(k) || interdit(k) || !valeur(o[k])) throw new Error(`${ou} « ${k.slice(0, 80)} »`);
  return o;
}
const fiche = (regles) => (v) => objet(v) && Object.keys(v).every((k) => Object.hasOwn(regles, k) && regles[k](v[k]));

function partie(r) {
  if (!objet(r)) throw new Error('réglages');
  return {
    format: 1,
    persos: table(r.persos, /^\w+\.[\w-]+$/, fiche(PERSO), 'personnage'),
    textes: table(r.textes, /^[\w-]+(\.[\w-]+)+$/, texte(10000), 'texte'),
    images: table(r.images, /^(perso|objet|decor)-[a-z0-9]+$/, (v) => typeof v === 'string' && (/^assets\/perso\/[\w-]+\.(webp|png|jpeg)$/.test(v) || MEDIA.test(v)), 'image'),
    sons: table(r.sons, /^[a-z0-9-]+$/, fiche(SON), 'son'),
  };
}

// « depot » : les réglages du dépôt au moment de la publication (voir G.reglages.recevoir)
export function verifier(r) {
  return { ...partie(r), depot: partie(r.depot) };
}

// Reconnaît un fichier à ses premiers octets, pas au nom annoncé
export function typeDe(o) {
  const t = String.fromCharCode(...o.subarray(0, 12));
  if (t.startsWith('RIFF') && t.slice(8) === 'WEBP') return ['webp', 'image/webp'];
  if (t.startsWith('RIFF') && t.slice(8) === 'WAVE') return ['wav', 'audio/wav'];
  if (t.startsWith('\x89PNG')) return ['png', 'image/png'];
  if (t.startsWith('\xff\xd8\xff')) return ['jpg', 'image/jpeg'];
  if (t.startsWith('ID3') || (o[0] === 0xff && (o[1] & 0xe0) === 0xe0)) return ['mp3', 'audio/mpeg'];
  return null;
}
