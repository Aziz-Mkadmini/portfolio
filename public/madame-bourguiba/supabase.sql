-- PERLÉ — base des réservations (à coller dans Supabase > SQL Editor > New query, puis « Run »)

create extension if not exists btree_gist;

create table if not exists public.reservations (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  dress_id    text not null,                 -- 01, 02… (voir catalogue.js)
  dress_name  text not null,
  start_date  date not null,
  end_date    date not null,                 -- inclus
  size        text,
  client_name text,
  phone       text,
  note        text,
  status      text not null default 'en_attente'
              check (status in ('en_attente', 'confirmee', 'annulee', 'bloquee')),
  check (end_date >= start_date),
  -- une même robe ne peut pas être louée deux fois sur des dates qui se chevauchent
  constraint pas_de_chevauchement exclude using gist (
    dress_id with =,
    daterange(start_date, end_date, '[]') with &&
  ) where (status <> 'annulee')
);

alter table public.reservations enable row level security;

-- Clientes (visiteuses du site, non connectées) : peuvent SEULEMENT envoyer une demande « en attente »,
-- pour des dates futures, avec un nom et un téléphone. Elles ne peuvent rien lire ni modifier.
drop policy if exists "clientes envoient une demande" on public.reservations;
create policy "clientes envoient une demande" on public.reservations
  for insert to anon
  with check (
    status = 'en_attente'
    and start_date >= current_date
    and end_date - start_date <= 14
    and char_length(coalesce(client_name, '')) between 2 and 80
    and char_length(coalesce(phone, '')) between 8 and 20
    and char_length(coalesce(note, '')) <= 300
  );

-- Admin (compte connecté sur admin.html) : accès complet.
drop policy if exists "admin lit"      on public.reservations;
drop policy if exists "admin ajoute"   on public.reservations;
drop policy if exists "admin modifie"  on public.reservations;
drop policy if exists "admin supprime" on public.reservations;
create policy "admin lit"      on public.reservations for select to authenticated using (true);
create policy "admin ajoute"   on public.reservations for insert to authenticated with check (true);
create policy "admin modifie"  on public.reservations for update to authenticated using (true) with check (true);
create policy "admin supprime" on public.reservations for delete to authenticated using (true);

-- Dates occupées, SANS nom ni téléphone : c'est tout ce que le calendrier du site peut voir.
create or replace function public.dates_reservees()
returns table (dress_id text, start_date date, end_date date)
language sql stable security definer set search_path = public as $$
  select dress_id, start_date, end_date
  from public.reservations
  where status <> 'annulee' and end_date >= current_date;
$$;
revoke all on function public.dates_reservees() from public;
grant execute on function public.dates_reservees() to anon, authenticated;

-- Accessoires choisis avec la robe (texte libre, ex. « Couronne, Voile ») et total (robe + accessoires)
alter table public.reservations add column if not exists accessoires text;
alter table public.reservations add column if not exists total integer;

-- ================= Rendez-vous d'essayage =================
create table if not exists public.rendez_vous (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  day         date not null,
  slot        text not null,                  -- '10:00', '11:00'…
  client_name text,
  phone       text,
  robes       text,                           -- robes à essayer (noms)
  note        text,
  status      text not null default 'en_attente' check (status in ('en_attente', 'confirme', 'annule'))
);
-- un seul rendez-vous par créneau (sauf annulé)
create unique index if not exists un_rdv_par_creneau on public.rendez_vous (day, slot) where status <> 'annule';
alter table public.rendez_vous enable row level security;
drop policy if exists "clientes demandent un essayage" on public.rendez_vous;
create policy "clientes demandent un essayage" on public.rendez_vous
  for insert to anon
  with check (status = 'en_attente' and day >= current_date
              and char_length(coalesce(client_name, '')) between 2 and 80
              and char_length(coalesce(phone, '')) between 8 and 20
              and char_length(coalesce(note, '')) <= 300);
drop policy if exists "admin rdv" on public.rendez_vous;
create policy "admin rdv" on public.rendez_vous for all to authenticated using (true) with check (true);

create or replace function public.creneaux_pris()
returns table (day date, slot text)
language sql stable security definer set search_path = public as $$
  select day, slot from public.rendez_vous where status <> 'annule' and day >= current_date;
$$;
revoke all on function public.creneaux_pris() from public;
grant execute on function public.creneaux_pris() to anon, authenticated;

create or replace function public.statut_rendez_vous(p_day date, p_slot text, p_phone text)
returns text
language sql stable security definer set search_path = public as $$
  select status from public.rendez_vous where day = p_day and slot = p_slot and phone = p_phone
  order by created_at desc limit 1;
$$;
revoke all on function public.statut_rendez_vous(date, text, text) from public;
grant execute on function public.statut_rendez_vous(date, text, text) to anon, authenticated;

-- Statut d'UNE demande, pour que la cliente voie la réponse de la boutique.
-- Il faut connaître la robe, le jour ET le téléphone : on ne peut pas lire les demandes des autres.
create or replace function public.statut_demande(p_dress text, p_date date, p_phone text)
returns text
language sql stable security definer set search_path = public as $$
  select status from public.reservations
  where dress_id = p_dress and start_date = p_date and phone = p_phone
  order by created_at desc limit 1;
$$;
revoke all on function public.statut_demande(text, date, text) from public;
grant execute on function public.statut_demande(text, date, text) to anon, authenticated;
