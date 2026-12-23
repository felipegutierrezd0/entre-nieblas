SET local check_function_bodies = off;

CREATE TABLE "public"."admin_account" (
  "id"             boolean                  NOT NULL DEFAULT true,
  "username"       text                     NOT NULL,
  "salt"           text                     NOT NULL,
  "password_hash"  text                     NOT NULL,
  "session_secret" text                     NOT NULL,
  "created_at"     timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at"     timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "admin_account_id_check" CHECK (id),
  CONSTRAINT "admin_account_pkey" PRIMARY KEY (id),
  CONSTRAINT "admin_account_username_check" CHECK ((length(username) >= 3))
);

ALTER TABLE "public"."admin_account"
  ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "public"."admin_account" FROM "anon", "authenticated";

CREATE TABLE "public"."clients" (
  "id"         text                     NOT NULL DEFAULT replace((gen_random_uuid())::text, '-'::text, ''::text),
  "name"       text                     NOT NULL,
  "id_type"    text                     NOT NULL DEFAULT 'CC'::text,
  "id_number"  text                     NOT NULL DEFAULT ''::text,
  "kind"       text                     NOT NULL DEFAULT 'persona'::text,
  "email"      text                     NOT NULL DEFAULT ''::text,
  "phone"      text                     NOT NULL DEFAULT ''::text,
  "address"    text                     NOT NULL DEFAULT ''::text,
  "notes"      text                     NOT NULL DEFAULT ''::text,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "clients_kind_check" CHECK ((kind = ANY (ARRAY['persona'::text, 'empresa'::text]))),
  CONSTRAINT "clients_name_check" CHECK ((btrim(name) <> ''::text)),
  CONSTRAINT "clients_pkey" PRIMARY KEY (id)
);

ALTER TABLE "public"."clients"
  ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "public"."clients" FROM "anon", "authenticated";

CREATE TABLE "public"."company_settings" (
  "id"         boolean                  NOT NULL DEFAULT true,
  "data"       jsonb                    NOT NULL DEFAULT '{}'::jsonb,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "company_settings_data_check" CHECK ((jsonb_typeof(data) = 'object'::text)),
  CONSTRAINT "company_settings_id_check" CHECK (id),
  CONSTRAINT "company_settings_pkey" PRIMARY KEY (id)
);

ALTER TABLE "public"."company_settings"
  ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "public"."company_settings" FROM "anon", "authenticated";

CREATE TABLE "public"."document_counters" (
  "type"        text    NOT NULL,
  "last_number" integer NOT NULL DEFAULT 0,
  CONSTRAINT "document_counters_last_number_check" CHECK ((last_number >= 0)),
  CONSTRAINT "document_counters_pkey" PRIMARY KEY (TYPE),
  CONSTRAINT "document_counters_type_check" CHECK ((type = ANY (ARRAY['cotizacion'::text, 'cobro'::text, 'pago'::text, 'itinerario'::text])))
);

ALTER TABLE "public"."document_counters"
  ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "public"."document_counters" FROM "anon", "authenticated";

CREATE TABLE "public"."documents" (
  "id"         text                     NOT NULL DEFAULT replace((gen_random_uuid())::text, '-'::text, ''::text),
  "type"       text                     NOT NULL,
  "number"     text                     NOT NULL,
  "status"     text                     NOT NULL DEFAULT 'borrador'::text,
  "date"       date,
  "lang"       text                     NOT NULL DEFAULT 'es'::text,
  "client_id"  text,
  "client"     jsonb                    NOT NULL DEFAULT '{}'::jsonb,
  "title"      text                     NOT NULL DEFAULT ''::text,
  "notes"      text                     NOT NULL DEFAULT ''::text,
  "terms"      text                     NOT NULL DEFAULT ''::text,
  "data"       jsonb                    NOT NULL DEFAULT '{}'::jsonb,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "documents_lang_check" CHECK ((lang = ANY (ARRAY['es'::text, 'en'::text]))),
  CONSTRAINT "documents_number_key" UNIQUE (number),
  CONSTRAINT "documents_pkey" PRIMARY KEY (id),
  CONSTRAINT "documents_type_status_check"
    CHECK
    ((((type = 'cotizacion'::text) AND (status = ANY (ARRAY['borrador'::text, 'enviada'::text, 'aceptada'::text, 'rechazada'::text]))) OR ((type = 'cobro'::text) AND (status = ANY
    (ARRAY['borrador'::text, 'enviada'::text, 'pagada'::text, 'anulada'::text]))) OR
    ((type = 'pago'::text) AND (status = ANY (ARRAY['borrador'::text, 'programado'::text, 'pagado'::text, 'anulado'::text]))) OR
    ((type = 'itinerario'::text) AND (status = ANY (ARRAY['borrador'::text, 'confirmado'::text, 'realizado'::text, 'cancelado'::text])))))
);

ALTER TABLE "public"."documents"
  ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "public"."documents" FROM "anon", "authenticated";

CREATE TABLE "public"."requests" (
  "id"         text                     NOT NULL DEFAULT replace((gen_random_uuid())::text, '-'::text, ''::text),
  "name"       text                     NOT NULL,
  "contact"    text                     NOT NULL,
  "trip_date"  date,
  "people"     integer                  NOT NULL DEFAULT 0,
  "who"        text                     NOT NULL DEFAULT ''::text,
  "days"       text                     NOT NULL DEFAULT ''::text,
  "mood"       text[]                   NOT NULL DEFAULT '{}'::text[],
  "notes"      text                     NOT NULL DEFAULT ''::text,
  "message"    text                     NOT NULL DEFAULT ''::text,
  "trip"       text[]                   NOT NULL DEFAULT '{}'::text[],
  "lang"       text                     NOT NULL DEFAULT 'es'::text,
  "status"     text                     NOT NULL DEFAULT 'nueva'::text,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "requests_contact_check" CHECK ((btrim(contact) <> ''::text)),
  CONSTRAINT "requests_lang_check" CHECK ((lang = ANY (ARRAY['es'::text, 'en'::text]))),
  CONSTRAINT "requests_name_check" CHECK ((btrim(name) <> ''::text)),
  CONSTRAINT "requests_people_check" CHECK (((people >= 0) AND (people <= 500))),
  CONSTRAINT "requests_pkey" PRIMARY KEY (id),
  CONSTRAINT "requests_status_check" CHECK ((status = ANY (ARRAY['nueva'::text, 'atendida'::text, 'archivada'::text])))
);

ALTER TABLE "public"."requests"
  ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "public"."requests" FROM "anon", "authenticated";

CREATE TABLE "public"."site_content" (
  "key"        text                     NOT NULL,
  "base"       json                     NOT NULL,
  "override"   json,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "site_content_key_check"
    CHECK
    ((key = ANY (ARRAY['EN_T'::text, 'EN_CONFIG'::text, 'EN_ALT'::text, 'EN_CASAO'::text, 'EN_PROPS'::text, 'EN_COMMIT'::text, 'EN_VALUES'::text, 'EN_FAQ'::text,
    'EN_STORY'::text]))),
  CONSTRAINT "site_content_pkey" PRIMARY KEY (key)
);

ALTER TABLE "public"."site_content"
  ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "public"."site_content" FROM "anon", "authenticated";

CREATE OR REPLACE FUNCTION public.assign_document_number()
  RETURNS TRIGGER
  LANGUAGE plpgsql
  SET search_path TO ''
  AS $function$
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
end $function$;

REVOKE ALL ON FUNCTION "public"."assign_document_number"() FROM PUBLIC, "anon", "authenticated";

CREATE OR REPLACE FUNCTION public.save_site_content (
  p json
)
  RETURNS void
  LANGUAGE plpgsql
  SET search_path TO ''
  AS $function$
begin
  if exists (select 1 from json_object_keys(p) k where not exists (select 1 from public.site_content c where c.key = k)) then
    raise exception 'site_content no tiene el contenido base: ejecuta npm run db:seed';
  end if;
  update public.site_content c
     set override = case when json_typeof(p -> c.key) = 'null' then null else p -> c.key end
   where (p -> c.key)::text is distinct from c.override::text;
end $function$;

REVOKE ALL ON FUNCTION "public"."save_site_content"(json) FROM PUBLIC, "anon", "authenticated";

CREATE OR REPLACE FUNCTION public.touch_updated_at()
  RETURNS TRIGGER
  LANGUAGE plpgsql
  SET search_path TO ''
  AS $function$
begin
  new.created_at := old.created_at;
  new.updated_at := now();
  return new;
end $function$;

REVOKE ALL ON FUNCTION "public"."touch_updated_at"() FROM PUBLIC, "anon", "authenticated";

ALTER TABLE "public"."documents"
  ADD CONSTRAINT "documents_client_id_fkey" FOREIGN KEY (client_id) REFERENCES public.clients(id) ON DELETE SET NULL;

CREATE INDEX documents_client_id_idx ON public.documents USING btree (client_id);

CREATE INDEX documents_type_status_idx ON public.documents USING btree (TYPE, status);

CREATE INDEX requests_status_created_idx ON public.requests USING btree (status, created_at DESC);

CREATE TRIGGER admin_account_touch
  BEFORE UPDATE ON public.admin_account
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_updated_at();

CREATE TRIGGER clients_touch
  BEFORE UPDATE ON public.clients
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_updated_at();

CREATE TRIGGER company_settings_touch
  BEFORE UPDATE ON public.company_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_updated_at();

CREATE TRIGGER documents_number
  BEFORE INSERT OR UPDATE ON public.documents
  FOR EACH ROW
  EXECUTE FUNCTION public.assign_document_number();

CREATE TRIGGER documents_touch
  BEFORE UPDATE ON public.documents
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_updated_at();

CREATE TRIGGER requests_touch
  BEFORE UPDATE ON public.requests
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_updated_at();

CREATE TRIGGER site_content_touch
  BEFORE UPDATE ON public.site_content
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_updated_at();

REVOKE ALL ON FUNCTION "public"."assign_document_number"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."assign_document_number"() TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."assign_document_number"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."save_site_content"(json) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."save_site_content"(json) TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."save_site_content"(json) TO "service_role";

REVOKE ALL ON FUNCTION "public"."touch_updated_at"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."touch_updated_at"() TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."touch_updated_at"() TO "service_role";

REVOKE ALL ON TABLE "public"."admin_account" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."admin_account" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."admin_account" TO "service_role";

REVOKE ALL ON TABLE "public"."clients" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."clients" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."clients" TO "service_role";

REVOKE ALL ON TABLE "public"."company_settings" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."company_settings" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."company_settings" TO "service_role";

REVOKE ALL ON TABLE "public"."document_counters" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."document_counters" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."document_counters" TO "service_role";

REVOKE ALL ON TABLE "public"."documents" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."documents" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."documents" TO "service_role";

REVOKE ALL ON TABLE "public"."requests" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."requests" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."requests" TO "service_role";

REVOKE ALL ON TABLE "public"."site_content" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."site_content" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."site_content" TO "service_role";
