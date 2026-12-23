-- Entre Nieblas: esquema de la base de datos.
-- Solo el servidor (server/, con la llave secreta) lee y escribe. RLS queda activo y sin políticas:
-- con la llave publicable no se puede leer ni escribir ninguna tabla.

-- ---------- utilidades ----------
create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.created_at := old.created_at;
  new.updated_at := now();
  return new;
end $$;

-- ---------- contenido del sitio ----------
-- base = contenido original (sembrado desde js/i18n.js); override = lo editado en /admin (null = sin cambios).
-- Es json y no jsonb a propósito: conserva el orden de las claves, que el panel usa para listar.
create table public.site_content (
  key text primary key check (key in ('EN_T','EN_CONFIG','EN_ALT','EN_CASAO','EN_PROPS','EN_COMMIT','EN_VALUES','EN_FAQ','EN_STORY')),
  base json not null,
  override json,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger site_content_touch before update on public.site_content for each row execute function public.touch_updated_at();

-- Guarda de una sola vez todos los cambios del panel: lo que no venga en p vuelve al original.
create function public.save_site_content(p json) returns void
language plpgsql set search_path = '' as $$
begin
  if exists (select 1 from json_object_keys(p) k where not exists (select 1 from public.site_content c where c.key = k)) then
    raise exception 'site_content no tiene el contenido base: ejecuta npm run db:seed';
  end if;
  update public.site_content c
     set override = case when json_typeof(p -> c.key) = 'null' then null else p -> c.key end
   where (p -> c.key)::text is distinct from c.override::text;
end $$;

-- ---------- datos de la empresa y cuenta de administración (una sola fila cada una) ----------
create table public.company_settings (
  id boolean primary key default true check (id),
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger company_settings_touch before update on public.company_settings for each row execute function public.touch_updated_at();

create table public.admin_account (
  id boolean primary key default true check (id),
  username text not null check (length(username) >= 3),
  salt text not null,
  password_hash text not null,
  session_secret text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger admin_account_touch before update on public.admin_account for each row execute function public.touch_updated_at();

-- ---------- clientes ----------
create table public.clients (
  id text primary key default replace(gen_random_uuid()::text, '-', ''),
  name text not null check (btrim(name) <> ''),
  id_type text not null default 'CC',
  id_number text not null default '',
  kind text not null default 'persona' check (kind in ('persona','empresa')),
  email text not null default '',
  phone text not null default '',
  address text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger clients_touch before update on public.clients for each row execute function public.touch_updated_at();

-- ---------- solicitudes de «Arma tu viaje» ----------
create table public.requests (
  id text primary key default replace(gen_random_uuid()::text, '-', ''),
  name text not null check (btrim(name) <> ''),
  contact text not null check (btrim(contact) <> ''),
  trip_date date,
  people integer not null default 0 check (people between 0 and 500),
  who text not null default '',
  days text not null default '',
  mood text[] not null default '{}',
  notes text not null default '',
  message text not null default '',
  trip text[] not null default '{}',
  lang text not null default 'es' check (lang in ('es','en')),
  status text not null default 'nueva' check (status in ('nueva','atendida','archivada')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index requests_status_created_idx on public.requests (status, created_at desc);
create trigger requests_touch before update on public.requests for each row execute function public.touch_updated_at();

-- ---------- documentos: cotización, cuenta de cobro, cuenta de pago, itinerario ----------
create table public.document_counters (
  type text primary key check (type in ('cotizacion','cobro','pago','itinerario')),
  last_number integer not null default 0 check (last_number >= 0)
);

create table public.documents (
  id text primary key default replace(gen_random_uuid()::text, '-', ''),
  type text not null,
  number text not null unique,
  status text not null default 'borrador',
  date date,
  lang text not null default 'es' check (lang in ('es','en')),
  client_id text references public.clients (id) on delete set null,
  client jsonb not null default '{}'::jsonb,   -- copia de los datos del cliente al hacer el documento
  title text not null default '',
  notes text not null default '',
  terms text not null default '',
  data jsonb not null default '{}'::jsonb,     -- campos propios de cada tipo: ítems, impuestos, días, beneficiario…
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint documents_type_status_check check (
    (type = 'cotizacion' and status in ('borrador','enviada','aceptada','rechazada')) or
    (type = 'cobro'      and status in ('borrador','enviada','pagada','anulada')) or
    (type = 'pago'       and status in ('borrador','programado','pagado','anulado')) or
    (type = 'itinerario' and status in ('borrador','confirmado','realizado','cancelado'))
  )
);
create index documents_type_status_idx on public.documents (type, status);
create index documents_client_id_idx on public.documents (client_id);
create trigger documents_touch before update on public.documents for each row execute function public.touch_updated_at();

-- El consecutivo se asigna dentro de la misma inserción: no se repite, y si la inserción falla no se gasta.
create function public.assign_document_number() returns trigger
language plpgsql set search_path = '' as $$
declare n integer;
begin
  if tg_op = 'UPDATE' then
    new.number := old.number; new.type := old.type;
    return new;
  end if;
  if new.number is null then
    insert into public.document_counters as c (type, last_number) values (new.type, 1)
      on conflict (type) do update set last_number = c.last_number + 1
      returning last_number into n;
    new.number := (case new.type when 'cotizacion' then 'COT' when 'cobro' then 'CC' when 'pago' then 'CP' else 'IT' end) || '-' || case when n < 10000 then lpad(n::text, 4, '0') else n::text end;
  end if;
  return new;
end $$;
create trigger documents_number before insert or update on public.documents for each row execute function public.assign_document_number();

-- ---------- permisos ----------
alter table public.site_content      enable row level security;
alter table public.company_settings  enable row level security;
alter table public.admin_account     enable row level security;
alter table public.clients           enable row level security;
alter table public.requests          enable row level security;
alter table public.document_counters enable row level security;
alter table public.documents         enable row level security;

revoke all on public.site_content, public.company_settings, public.admin_account, public.clients, public.requests, public.document_counters, public.documents from anon, authenticated;
grant select, insert, update, delete on public.site_content, public.company_settings, public.admin_account, public.clients, public.requests, public.document_counters, public.documents to service_role;

revoke execute on function public.save_site_content(json), public.touch_updated_at(), public.assign_document_number() from public, anon, authenticated;
grant execute on function public.save_site_content(json) to service_role;
