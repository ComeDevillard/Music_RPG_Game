// Reçoit les publications de l'atelier. Chaque demande doit porter le code
// de l'atelier : son empreinte est dans la table « acces », jamais ici.
import { createClient } from 'jsr:@supabase/supabase-js@2';
import { typeDe, verifier } from './verifier.js';

const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const ENTETES = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-code, x-action',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const MAX = 8 * 1024 * 1024;
const rep = (donnees: unknown, status = 200) => Response.json(donnees, { status, headers: ENTETES });
const hex = async (o: BufferSource, algo: string) => [...new Uint8Array(await crypto.subtle.digest(algo, o))].map((x) => x.toString(16).padStart(2, '0')).join('');

async function autorise(code: string) {
  const { data, error } = await sb.from('acces').select('sel, empreinte').single();
  if (error) throw error;
  const net = code.toLowerCase().replace(/[^a-z0-9]/g, '');
  const e = await hex(new TextEncoder().encode(data.sel + net), 'SHA-256');
  let diff = e.length ^ data.empreinte.length;
  for (let i = 0; i < e.length; i++) diff |= e.charCodeAt(i) ^ data.empreinte.charCodeAt(i);
  return diff === 0;
}

async function publier(base: unknown, reglages: unknown, origine: number | null = null) {
  const { data, error } = await sb.rpc('publier', { base, nouveaux: reglages, origine });
  if (error) throw error;
  return data === null ? rep({ erreur: 'depasse' }, 409) : rep({ id: data });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: ENTETES });
  if (req.method !== 'POST') return rep({ erreur: 'methode' }, 405);
  try {
    if (!(await autorise((req.headers.get('x-code') || '').slice(0, 200)))) return rep({ erreur: 'code' }, 401);
    if (Number(req.headers.get('content-length')) > MAX) return rep({ erreur: 'trop lourd' }, 413);
    const corps = new Uint8Array(await req.arrayBuffer());
    if (corps.length > MAX) return rep({ erreur: 'trop lourd' }, 413);

    const action = req.headers.get('x-action');
    if (action === 'fichier') {
      const type = typeDe(corps);
      if (!type) return rep({ erreur: 'fichier' }, 400);
      const nom = `${(await hex(corps, 'SHA-256')).slice(0, 40)}.${type[0]}`; // même fichier, même nom
      const { error } = await sb.storage.from('medias').upload(nom, corps, { contentType: type[1], cacheControl: '31536000', upsert: true });
      if (error) throw error;
      return rep({ adresse: sb.storage.from('medias').getPublicUrl(nom).data.publicUrl });
    }

    if (corps.length > 1e6) return rep({ erreur: 'trop lourd' }, 413);
    const d = JSON.parse(new TextDecoder().decode(corps) || '{}');
    if (action === 'versions') {
      const { data, error } = await sb.from('publications').select('id, cree_le, retour_a').order('id', { ascending: false }).limit(20);
      if (error) throw error;
      return rep(data);
    }
    const base = d.base ?? null;
    if (base !== null && !Number.isSafeInteger(base)) return rep({ erreur: 'base' }, 400);
    if (action === 'revenir') {
      if (!Number.isSafeInteger(d.id)) return rep({ erreur: 'version' }, 400);
      const { data, error } = await sb.from('publications').select('reglages').eq('id', d.id).maybeSingle();
      if (error) throw error;
      return data ? await publier(base, data.reglages, d.id) : rep({ erreur: 'version' }, 404);
    }
    if (action === 'publier') {
      let r;
      try { r = verifier(d.reglages); } catch (e) { return rep({ erreur: 'refuse', detail: (e as Error).message }, 400); }
      return await publier(base, r);
    }
    return rep({ erreur: 'action' }, 400);
  } catch (e) {
    console.error(e);
    return rep({ erreur: 'service' }, 500);
  }
});
