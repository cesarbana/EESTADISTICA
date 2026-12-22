-- =====================================================================
--  Zona docente · esquema de Supabase
--  Cómo usarlo: Supabase → SQL Editor → New query → pegar TODO → Run.
--  Se puede volver a ejecutar sin perder datos (usa "if not exists").
-- =====================================================================

-- ---------- 1. Perfiles: un registro por persona que se inscribe ----------
create table if not exists public.perfiles (
  id               uuid primary key references auth.users (id) on delete cascade,
  email            text not null,
  nombre           text not null default '',
  documento        text not null default '',
  institucion      text not null default '',
  municipio        text not null default '',
  departamento     text not null default '',
  cargo            text not null default '',
  areas            text not null default '',
  grados           text not null default '',
  telefono         text not null default '',
  mensaje          text not null default '',
  rol              text not null default 'docente' check (rol in ('docente', 'admin')),
  estado           text not null default 'pendiente' check (estado in ('pendiente', 'aprobado', 'rechazado', 'suspendido')),
  acepto_datos     boolean not null default false,
  acepto_datos_en  timestamptz,
  nota_admin       text not null default '',
  creado_en        timestamptz not null default now(),
  revisado_en      timestamptz,
  revisado_por     uuid references auth.users (id) on delete set null
);
create index if not exists perfiles_estado_idx on public.perfiles (estado);

-- ---------- 2. Funciones de rol (security definer: evitan recursión en RLS) ----------
create or replace function public.es_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.perfiles
                 where id = auth.uid() and rol = 'admin' and estado = 'aprobado');
$$;

create or replace function public.es_docente_aprobado() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.perfiles
                 where id = auth.uid() and estado = 'aprobado' and rol in ('docente', 'admin'));
$$;

-- ---------- 3. Al registrarse, se crea el perfil en estado «pendiente» ----------
-- Los datos del formulario llegan en raw_user_meta_data. El rol y el estado NUNCA se toman de ahí.
create or replace function public.crear_perfil() returns trigger
language plpgsql security definer set search_path = public as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.perfiles (id, email, nombre, documento, institucion, municipio, departamento,
                               cargo, areas, grados, telefono, mensaje, acepto_datos, acepto_datos_en)
  values (new.id, coalesce(new.email, ''),
          left(coalesce(m->>'nombre', ''), 120),      left(coalesce(m->>'documento', ''), 30),
          left(coalesce(m->>'institucion', ''), 160), left(coalesce(m->>'municipio', ''), 80),
          left(coalesce(m->>'departamento', ''), 80), left(coalesce(m->>'cargo', ''), 80),
          left(coalesce(m->>'areas', ''), 160),       left(coalesce(m->>'grados', ''), 60),
          left(coalesce(m->>'telefono', ''), 30),     left(coalesce(m->>'mensaje', ''), 600),
          coalesce((m->>'acepto_datos')::boolean, false),
          case when coalesce((m->>'acepto_datos')::boolean, false) then now() end)
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists al_crear_usuario on auth.users;
create trigger al_crear_usuario after insert on auth.users
  for each row execute function public.crear_perfil();

-- Si la persona cambia su correo, el perfil se actualiza.
create or replace function public.sincronizar_email() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.perfiles set email = coalesce(new.email, email) where id = new.id;
  return new;
end $$;
drop trigger if exists al_cambiar_email on auth.users;
create trigger al_cambiar_email after update of email on auth.users
  for each row execute function public.sincronizar_email();

-- ---------- 4. Seguridad de perfiles ----------
alter table public.perfiles enable row level security;
revoke insert, update, delete on public.perfiles from anon, authenticated;
grant select on public.perfiles to authenticated;

drop policy if exists "perfil: ver el propio o admin" on public.perfiles;
create policy "perfil: ver el propio o admin" on public.perfiles
  for select to authenticated using (id = auth.uid() or public.es_admin());

-- Cada persona puede corregir sus datos (no su rol ni su estado).
create or replace function public.actualizar_mi_perfil(
  p_nombre text, p_institucion text, p_municipio text, p_departamento text,
  p_cargo text, p_areas text, p_grados text, p_telefono text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Debes iniciar sesión'; end if;
  update public.perfiles set
    nombre = left(coalesce(p_nombre, ''), 120), institucion = left(coalesce(p_institucion, ''), 160),
    municipio = left(coalesce(p_municipio, ''), 80), departamento = left(coalesce(p_departamento, ''), 80),
    cargo = left(coalesce(p_cargo, ''), 80), areas = left(coalesce(p_areas, ''), 160),
    grados = left(coalesce(p_grados, ''), 60), telefono = left(coalesce(p_telefono, ''), 30)
  where id = auth.uid();
end $$;

-- ---------- 5. Acciones del administrador ----------
create or replace function public.admin_cambiar_estado(p_id uuid, p_estado text, p_nota text default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.es_admin() then raise exception 'Solo el administrador puede hacer esto'; end if;
  if p_id = auth.uid() then raise exception 'No puedes cambiar tu propio estado'; end if;
  if p_estado not in ('pendiente', 'aprobado', 'rechazado', 'suspendido') then raise exception 'Estado no válido'; end if;
  update public.perfiles
     set estado = p_estado, nota_admin = coalesce(p_nota, nota_admin),
         revisado_en = now(), revisado_por = auth.uid()
   where id = p_id;
end $$;

create or replace function public.admin_cambiar_rol(p_id uuid, p_rol text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.es_admin() then raise exception 'Solo el administrador puede hacer esto'; end if;
  if p_id = auth.uid() then raise exception 'No puedes cambiar tu propio rol'; end if;
  if p_rol not in ('docente', 'admin') then raise exception 'Rol no válido'; end if;
  update public.perfiles set rol = p_rol, revisado_en = now(), revisado_por = auth.uid() where id = p_id;
end $$;

-- Lista para el panel: incluye si confirmó el correo y su último ingreso.
create or replace function public.admin_usuarios()
returns table (id uuid, email text, nombre text, documento text, institucion text, municipio text,
               departamento text, cargo text, areas text, grados text, telefono text, mensaje text,
               rol text, estado text, nota_admin text, creado_en timestamptz, revisado_en timestamptz,
               correo_confirmado boolean, ultimo_ingreso timestamptz, descargas bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.es_admin() then raise exception 'Solo el administrador puede hacer esto'; end if;
  return query
    select p.id, p.email, p.nombre, p.documento, p.institucion, p.municipio, p.departamento, p.cargo,
           p.areas, p.grados, p.telefono, p.mensaje, p.rol, p.estado, p.nota_admin, p.creado_en, p.revisado_en,
           (u.email_confirmed_at is not null), u.last_sign_in_at,
           (select count(*) from public.descargas d where d.usuario = p.id)
      from public.perfiles p join auth.users u on u.id = p.id
     order by (p.estado = 'pendiente') desc, p.creado_en desc;
end $$;

-- ---------- 6. Recursos docentes (catálogo que solo ven los aprobados) ----------
create table if not exists public.recursos (
  id            bigint generated always as identity primary key,
  coleccion     text not null default 'estadistica',      -- estadistica · matematicas · geometria · otra
  grupo         text not null default '',                 -- «Tomo 1», «Grado 9.°»
  unidad        text not null default '',                 -- «U7», «P2», «Tomo completo»
  titulo        text not null,
  tipo          text not null default 'libro',            -- libro · presentacion · solucionario · banco · otro
  formato       text not null default 'pdf',
  storage_path  text,                                     -- archivo en el almacenamiento privado (lo más seguro)
  drive_id      text,                                     -- o archivo de Drive (se abre con permisos de Drive)
  url           text,                                     -- o enlace externo
  archivo_sugerido text not null default '',              -- nombre de archivo esperado (para subir en lote)
  orden         int not null default 0,
  visible       boolean not null default true,
  creado_en     timestamptz not null default now()
);
create unique index if not exists recursos_unico_idx on public.recursos (coleccion, grupo, unidad, tipo, formato);
alter table public.recursos enable row level security;
grant select on public.recursos to authenticated;
grant insert, update, delete on public.recursos to authenticated;

drop policy if exists "recursos: ver si aprobado" on public.recursos;
create policy "recursos: ver si aprobado" on public.recursos
  for select to authenticated using ((visible and public.es_docente_aprobado()) or public.es_admin());
drop policy if exists "recursos: admin crea" on public.recursos;
create policy "recursos: admin crea" on public.recursos for insert to authenticated with check (public.es_admin());
drop policy if exists "recursos: admin edita" on public.recursos;
create policy "recursos: admin edita" on public.recursos for update to authenticated using (public.es_admin()) with check (public.es_admin());
drop policy if exists "recursos: admin borra" on public.recursos;
create policy "recursos: admin borra" on public.recursos for delete to authenticated using (public.es_admin());

-- ---------- 7. Registro de descargas ----------
create table if not exists public.descargas (
  id        bigint generated always as identity primary key,
  usuario   uuid not null references auth.users (id) on delete cascade default auth.uid(),
  recurso   bigint references public.recursos (id) on delete set null,
  en        timestamptz not null default now()
);
alter table public.descargas enable row level security;
grant select, insert on public.descargas to authenticated;
drop policy if exists "descargas: registra el aprobado" on public.descargas;
create policy "descargas: registra el aprobado" on public.descargas
  for insert to authenticated with check (usuario = auth.uid() and public.es_docente_aprobado());
drop policy if exists "descargas: ve el admin" on public.descargas;
create policy "descargas: ve el admin" on public.descargas
  for select to authenticated using (public.es_admin() or usuario = auth.uid());

-- ---------- 8. Almacenamiento privado para los archivos del docente ----------
insert into storage.buckets (id, name, public, file_size_limit)
values ('docente', 'docente', false, 52428800)          -- 50 MB por archivo (límite del plan gratis)
on conflict (id) do update set public = false;

drop policy if exists "docente: leen los aprobados" on storage.objects;
create policy "docente: leen los aprobados" on storage.objects
  for select to authenticated using (bucket_id = 'docente' and public.es_docente_aprobado());
drop policy if exists "docente: sube el admin" on storage.objects;
create policy "docente: sube el admin" on storage.objects
  for insert to authenticated with check (bucket_id = 'docente' and public.es_admin());
drop policy if exists "docente: cambia el admin" on storage.objects;
create policy "docente: cambia el admin" on storage.objects
  for update to authenticated using (bucket_id = 'docente' and public.es_admin());
drop policy if exists "docente: borra el admin" on storage.objects;
create policy "docente: borra el admin" on storage.objects
  for delete to authenticated using (bucket_id = 'docente' and public.es_admin());

-- ---------- 9. Permisos de las funciones ----------
revoke all on function public.crear_perfil() from public, anon, authenticated;
revoke all on function public.sincronizar_email() from public, anon, authenticated;
revoke all on function public.admin_cambiar_estado(uuid, text, text) from public, anon;
revoke all on function public.admin_cambiar_rol(uuid, text) from public, anon;
revoke all on function public.admin_usuarios() from public, anon;
revoke all on function public.actualizar_mi_perfil(text, text, text, text, text, text, text, text) from public, anon;
revoke all on function public.es_admin() from public, anon;
revoke all on function public.es_docente_aprobado() from public, anon;
grant execute on function public.admin_cambiar_estado(uuid, text, text) to authenticated;
grant execute on function public.admin_cambiar_rol(uuid, text) to authenticated;
grant execute on function public.admin_usuarios() to authenticated;
grant execute on function public.actualizar_mi_perfil(text, text, text, text, text, text, text, text) to authenticated;
grant execute on function public.es_admin() to authenticated;
grant execute on function public.es_docente_aprobado() to authenticated;

-- Nota: el revisor de seguridad de Supabase avisa que los usuarios con sesión pueden llamar funciones
-- «security definer». Es intencional: cada función de administrador comprueba es_admin() por dentro.

-- =====================================================================
--  PASO FINAL (una sola vez): después de registrarte en la página con tu correo,
--  ejecuta esta línea para convertirte en administrador:
--
--    update public.perfiles set rol = 'admin', estado = 'aprobado' where email = 'TU-CORREO@gmail.com';
-- =====================================================================
