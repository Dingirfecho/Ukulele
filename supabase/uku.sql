-- Tablas de la app de ukelele. Hoy viven en el proyecto "Ventas" de AI-Q con prefijo uku_.
-- Para migrar a un proyecto propio: correr este archivo allá, copiar auth.users y las dos tablas, y cambiar URL_BASE y CLAVE en apps/web/js/cuenta.js.
create table public.uku_perfiles (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  nombre text not null default '' check (char_length(nombre) <= 60),
  idioma text not null default 'en' check (idioma in ('en','es','pt','fr','el','hi')),
  zurdo boolean not null default false,
  afinacion text not null default 'alta' check (afinacion in ('alta','baja')),
  plan jsonb check (plan is null or (jsonb_typeof(plan) = 'object' and pg_column_size(plan) < 20000)),               -- para qué toca, gustos y la canción de cada día
  personaje jsonb check (personaje is null or (jsonb_typeof(personaje) = 'object' and pg_column_size(personaje) < 6000)),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create table public.uku_progreso (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  item text not null check (item ~ '^[a-z0-9-]{1,40}$'),
  hecho_en timestamptz not null default now(),
  puntaje smallint check (puntaje between 0 and 100),   -- sólo en las canciones: el mejor
  primary key (user_id, item)
);
alter table public.uku_perfiles enable row level security;
alter table public.uku_progreso enable row level security;
revoke all on public.uku_perfiles, public.uku_progreso from anon, authenticated;
grant select, insert, update on public.uku_perfiles to authenticated;
grant select, insert, update, delete on public.uku_progreso to authenticated;
create policy uku_perfiles_propio on public.uku_perfiles for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy uku_progreso_propio on public.uku_progreso for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- La persona borra su propia cuenta desde la app (lo exigen Apple y Google).
create function public.uku_borrar_cuenta() returns void
language sql security definer set search_path = '' as
$$ delete from auth.users where id = (select auth.uid()) $$;
revoke all on function public.uku_borrar_cuenta() from public, anon;
grant execute on function public.uku_borrar_cuenta() to authenticated;
