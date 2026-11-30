-- CanchaYa · Esquema inicial (sesión 2)
-- Ejecutar en Supabase → SQL Editor → New query → Run

create table if not exists public.reservas (
  id          uuid primary key default gen_random_uuid(),
  cancha_id   text        not null,
  fecha       date        not null,
  hora        smallint    not null check (hora between 0 and 23),
  nombre      text        not null,
  email       text        not null,
  telefono    text        not null,
  precio      numeric(8,2) not null,
  creada_en   timestamptz not null default now(),
  -- Evita la doble reserva del mismo turno, incluso con dos usuarios a la vez
  constraint reservas_turno_unico unique (cancha_id, fecha, hora)
);

create index if not exists reservas_email_idx on public.reservas (lower(email));
create index if not exists reservas_cancha_fecha_idx on public.reservas (cancha_id, fecha);

-- Por ahora la API usa la service role key desde el servidor.
-- En la sesión 5 activamos Row Level Security (ver 002_seguridad.sql).
