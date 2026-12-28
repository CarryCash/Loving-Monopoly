-- Dos Reinos, Un Destino · salas en línea
-- Pega TODO este archivo en Supabase > SQL Editor y pulsa Run. Se puede ejecutar más de una vez.
--
-- Seguridad: nadie puede leer ni listar la tabla directamente. Todo pasa por estas
-- funciones, que exigen el código de la sala y la llave secreta de cada jugador.

create table if not exists public.salas (
  codigo         text primary key,
  estado         jsonb not null,
  version        integer not null default 0,
  token_princesa uuid,
  token_principe uuid,
  actualizada    timestamptz not null default now()
);

alter table public.salas enable row level security;
revoke all on public.salas from public, anon, authenticated;

create or replace function public.crear_sala(p_rol text, p_estado jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  letras constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_codigo text;
  v_token uuid := gen_random_uuid();
  v_bytes bytea;
begin
  if p_rol is null or p_rol not in ('princesa', 'principe') then raise exception 'ROL_INVALIDO'; end if;
  if p_estado is null or length(p_estado::text) > 100000 then raise exception 'ESTADO_INVALIDO'; end if;

  -- Las partidas sin actividad durante 30 días se borran solas.
  delete from public.salas where actualizada < now() - interval '30 days';

  loop
    v_bytes := uuid_send(gen_random_uuid());
    v_codigo := '';
    for i in 0..5 loop
      v_codigo := v_codigo || substr(letras, 1 + get_byte(v_bytes, i) % 32, 1);
    end loop;
    begin
      insert into public.salas (codigo, estado, token_princesa, token_principe)
      values (v_codigo, p_estado,
              case when p_rol = 'princesa' then v_token end,
              case when p_rol = 'principe' then v_token end);
      exit;
    exception when unique_violation then
      -- código repetido: se intenta con otro
    end;
  end loop;
  return jsonb_build_object('codigo', v_codigo, 'token', v_token, 'rol', p_rol, 'version', 0, 'estado', p_estado);
end $$;

create or replace function public.unirse_sala(p_codigo text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  s public.salas;
  v_token uuid := gen_random_uuid();
  v_rol text;
begin
  select * into s from public.salas where codigo = upper(trim(p_codigo)) for update;
  if not found then raise exception 'SALA_NO_EXISTE'; end if;
  if s.token_princesa is null then
    v_rol := 'princesa';
    update public.salas set token_princesa = v_token, actualizada = now() where codigo = s.codigo;
  elsif s.token_principe is null then
    v_rol := 'principe';
    update public.salas set token_principe = v_token, actualizada = now() where codigo = s.codigo;
  else
    raise exception 'SALA_LLENA';
  end if;
  return jsonb_build_object('codigo', s.codigo, 'token', v_token, 'rol', v_rol, 'version', s.version, 'estado', s.estado);
end $$;

create or replace function public.leer_sala(p_codigo text, p_token uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare s public.salas;
begin
  select * into s from public.salas
   where codigo = p_codigo and p_token in (token_princesa, token_principe);
  if not found then raise exception 'SIN_ACCESO'; end if;
  return jsonb_build_object('version', s.version, 'estado', s.estado);
end $$;

-- Solo guarda si nadie se adelantó; si no, devuelve la versión más reciente.
create or replace function public.guardar_sala(p_codigo text, p_token uuid, p_version integer, p_estado jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare s public.salas;
begin
  if p_estado is null or length(p_estado::text) > 100000 then raise exception 'ESTADO_INVALIDO'; end if;
  select * into s from public.salas
   where codigo = p_codigo and p_token in (token_princesa, token_principe) for update;
  if not found then raise exception 'SIN_ACCESO'; end if;
  if s.version <> p_version then
    return jsonb_build_object('ok', false, 'version', s.version, 'estado', s.estado);
  end if;
  update public.salas set estado = p_estado, version = version + 1, actualizada = now() where codigo = p_codigo;
  return jsonb_build_object('ok', true, 'version', p_version + 1);
end $$;

-- Si tu pareja cambia de celular o borra sus datos, libera su lugar para que entre otra vez.
create or replace function public.liberar_lugar(p_codigo text, p_token uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.salas
     set token_princesa = case when token_princesa = p_token then token_princesa end,
         token_principe = case when token_principe = p_token then token_principe end
   where codigo = p_codigo and p_token in (token_princesa, token_principe);
  if not found then raise exception 'SIN_ACCESO'; end if;
end $$;

revoke execute on function
  public.crear_sala(text, jsonb), public.unirse_sala(text), public.leer_sala(text, uuid),
  public.guardar_sala(text, uuid, integer, jsonb), public.liberar_lugar(text, uuid)
from public;
grant execute on function
  public.crear_sala(text, jsonb), public.unirse_sala(text), public.leer_sala(text, uuid),
  public.guardar_sala(text, uuid, integer, jsonb), public.liberar_lugar(text, uuid)
to anon, authenticated;
