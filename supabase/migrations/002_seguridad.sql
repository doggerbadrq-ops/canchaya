-- CanchaYa · Seguridad (sesión 5)
-- Row Level Security: si alguien obtiene la anon key (que es pública),
-- igual NO puede leer ni modificar la tabla. Solo la service role (servidor) puede.

alter table public.reservas enable row level security;

-- Sin políticas para "anon" ni "authenticated" = acceso denegado por defecto.
-- Cuando agreguemos login (Supabase Auth), una política típica sería:
--
-- create policy "cada usuario ve sus reservas"
--   on public.reservas for select
--   to authenticated
--   using (lower(email) = lower(auth.jwt() ->> 'email'));

-- Verificación: debe devolver rowsecurity = true
select tablename, rowsecurity from pg_tables where schemaname = 'public' and tablename = 'reservas';
