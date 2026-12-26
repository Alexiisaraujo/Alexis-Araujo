-- Ejecutar una vez en Supabase > SQL Editor.
create table public.administradores (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table public.sitio (
  id int primary key check (id = 1),
  datos jsonb not null,
  actualizado timestamptz not null default now()
);
alter table public.administradores enable row level security;
alter table public.sitio enable row level security;

grant select on public.sitio to anon, authenticated;
grant insert, update on public.sitio to authenticated;
grant select on public.administradores to authenticated;

-- Cada usuario solo puede saber si él mismo es administrador
create policy "ver mi permiso" on public.administradores
  for select to authenticated using (user_id = auth.uid());
-- Todos leen el sitio; solo un administrador escribe
create policy "leer sitio" on public.sitio for select using (true);
create policy "crear sitio" on public.sitio for insert to authenticated
  with check (exists (select 1 from public.administradores a where a.user_id = auth.uid()));
create policy "editar sitio" on public.sitio for update to authenticated
  using (exists (select 1 from public.administradores a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.administradores a where a.user_id = auth.uid()));

-- DESPUÉS: cree su usuario en Authentication > Users > Add user, y ejecute
-- esto cambiando el correo:
-- insert into public.administradores (user_id)
--   select id from auth.users where email = 'SU_CORREO';
