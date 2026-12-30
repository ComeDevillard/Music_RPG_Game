-- Chaque publication de l'atelier est gardée : la plus récente est celle du jeu.
create table public.publications (
  id bigint generated always as identity primary key,
  cree_le timestamptz not null default now(),
  retour_a bigint references public.publications (id),
  reglages jsonb not null
);
-- Empreinte du code de l'atelier (une seule ligne). Le code lui-même n'est écrit nulle part.
create table public.acces (
  id boolean primary key default true check (id),
  sel text not null,
  empreinte text not null
);
-- Aucune règle d'accès : seule la fonction « atelier » (clé de service) lit et écrit ces tables.
alter table public.publications enable row level security;
alter table public.acces enable row level security;
revoke all on public.publications, public.acces from anon, authenticated;

-- Ce que le jeu lit : la dernière publication, et rien d'autre.
create function public.derniere_publication() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('id', id, 'reglages', reglages) from public.publications order by id desc limit 1
$$;
revoke execute on function public.derniere_publication() from public;
grant execute on function public.derniere_publication() to anon, authenticated, service_role;

-- Publie, sauf si quelqu'un d'autre a publié depuis « base » (renvoie alors null).
create function public.publier(base bigint, nouveaux jsonb, origine bigint default null) returns bigint
language plpgsql set search_path = '' as $$
declare n bigint;
begin
  lock table public.publications in exclusive mode;
  if coalesce((select max(id) from public.publications), 0) <> coalesce(base, 0) then return null; end if;
  insert into public.publications (reglages, retour_a) values (nouveaux, origine) returning id into n;
  return n;
end $$;
revoke execute on function public.publier(bigint, jsonb, bigint) from public, anon, authenticated;
grant execute on function public.publier(bigint, jsonb, bigint) to service_role;

-- Images et sons ajoutés dans l'atelier : lecture publique, écriture par la fonction seulement.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('medias', 'medias', true, 8388608, array['image/webp', 'image/png', 'image/jpeg', 'audio/mpeg', 'audio/wav']);
