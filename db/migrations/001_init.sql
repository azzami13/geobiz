-- GeoBiz Radar: skema inti (Data Dictionary v0.1, bagian 3). BELUM dijalankan terhadap Postgres pada iterasi ini.
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE geo_level AS ENUM ('PROVINCE', 'REGENCY_CITY', 'DISTRICT', 'VILLAGE');
CREATE TYPE value_status AS ENUM ('VALID', 'ZERO', 'MISSING', 'NOT_APPLICABLE', 'STALE', 'INVALID');
CREATE TYPE audit_status AS ENUM ('PENDING', 'ACCEPTED', 'CONDITIONAL', 'NEEDS_FIX', 'REJECTED');
CREATE TYPE source_kind AS ENUM ('OFFICIAL_STAT', 'OFFICIAL_OPEN_DATA', 'OFFICIAL_GEOSPATIAL', 'PUBLIC_VERIFIED', 'DEMO');
CREATE TYPE license_redistribution AS ENUM ('ALLOWED', 'ALLOWED_WITH_ATTRIBUTION', 'RESTRICTED', 'UNKNOWN');
CREATE TYPE analysis_status AS ENUM ('SCORED', 'COMPARED_ONLY', 'CANNOT_ASSESS');

CREATE TABLE regions (
  code        text PRIMARY KEY,
  name        text NOT NULL,
  geo_level   geo_level NOT NULL,
  parent_code text REFERENCES regions(code),
  geom        geometry(MultiPolygon, 4326),
  valid_from  date,
  valid_to    date,
  is_active   boolean NOT NULL DEFAULT true
);
CREATE INDEX regions_geom_gix ON regions USING gist (geom);

CREATE TABLE region_code_map (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_system      text NOT NULL,
  source_code        text NOT NULL,
  region_code        text NOT NULL REFERENCES regions(code),
  mapping_confidence text NOT NULL CHECK (mapping_confidence IN ('EXACT', 'MANUAL_VERIFIED')),
  UNIQUE (source_system, source_code)
);

CREATE TABLE datasets (
  id                     uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code                   text NOT NULL UNIQUE,
  title                  text NOT NULL,
  publisher              text NOT NULL,
  source_kind            source_kind NOT NULL,
  catalog_url            text,
  file_url               text,
  theme                  text,
  geo_level              geo_level,
  license_name           text,
  license_url            text,
  license_redistribution license_redistribution NOT NULL DEFAULT 'UNKNOWN',
  attribution_text       text,
  update_frequency       text,
  notes                  text
);

CREATE TABLE dataset_versions (
  id                       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dataset_id               uuid NOT NULL REFERENCES datasets(id),
  version_label            text NOT NULL,
  reference_period_start   date,
  reference_period_end     date,
  published_at             date,
  accessed_at              timestamptz NOT NULL,
  file_checksum            text NOT NULL,
  raw_file_path            text,
  row_count                integer,
  is_active                boolean NOT NULL DEFAULT false,
  metadata_discrepancy_note text,
  UNIQUE (dataset_id, file_checksum)
);
-- Hanya satu versi aktif per dataset.
CREATE UNIQUE INDEX dataset_versions_one_active ON dataset_versions (dataset_id) WHERE is_active;

CREATE TABLE dataset_audits (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dataset_version_id uuid NOT NULL REFERENCES dataset_versions(id),
  audit_status       audit_status NOT NULL,
  reasons            text NOT NULL,
  limitations        text,
  checklist          jsonb NOT NULL DEFAULT '{}'::jsonb,
  audited_by         uuid,
  audited_at         timestamptz NOT NULL DEFAULT now(),
  CHECK (audit_status <> 'CONDITIONAL' OR limitations IS NOT NULL)
);

CREATE TABLE indicator_definitions (
  id                    text PRIMARY KEY,
  name_id               text NOT NULL,
  description           text NOT NULL,
  unit                  text NOT NULL,
  geo_levels            geo_level[] NOT NULL,
  kind                  text NOT NULL CHECK (kind IN ('RAW', 'DERIVED')),
  formula_ref           text,
  inputs                text[],
  completeness_rule     text NOT NULL,
  max_age_years         numeric,
  period_tolerance_years numeric,
  min_completeness      numeric CHECK (min_completeness IS NULL OR (min_completeness >= 0 AND min_completeness <= 1)),
  is_required_for_scoring boolean NOT NULL DEFAULT false,
  direction_note        text,
  limitations           text
);

CREATE TABLE indicator_values (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  region_code        text NOT NULL REFERENCES regions(code),
  indicator_id       text NOT NULL REFERENCES indicator_definitions(id),
  dataset_version_id uuid NOT NULL REFERENCES dataset_versions(id),
  reference_period   text NOT NULL,
  value              numeric,
  unit               text NOT NULL,
  status             value_status NOT NULL,
  status_note        text,
  source_row_ref     text,
  UNIQUE (region_code, indicator_id, dataset_version_id, reference_period),
  -- Nilai hanya boleh ada bila status VALID/ZERO, dan ZERO berarti tepat 0 (tidak pernah mengubah MISSING menjadi 0).
  CHECK ((status IN ('VALID', 'ZERO')) = (value IS NOT NULL)),
  CHECK (status <> 'ZERO' OR value = 0)
);

CREATE TABLE business_points (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dataset_version_id uuid NOT NULL REFERENCES dataset_versions(id),
  name               text NOT NULL,
  category           text,
  address            text,
  region_code        text REFERENCES regions(code),
  geom               geometry(Point, 4326),
  data_year          integer,
  coord_status       text NOT NULL CHECK (coord_status IN ('VALID', 'INVALID', 'MISSING', 'OUT_OF_RANGE', 'SWAPPED_CORRECTED')),
  dedup_key          text
);
CREATE INDEX business_points_geom_gix ON business_points USING gist (geom);

CREATE TABLE scoring_methods (
  id                text NOT NULL,
  version           text NOT NULL,
  status            text NOT NULL CHECK (status IN ('DRAFT', 'ACTIVE', 'RETIRED')),
  scenario          text NOT NULL,
  parameters        jsonb NOT NULL,
  documentation_url text,
  created_at        timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (id, version),
  -- Metode tanpa dokumentasi tidak boleh aktif (Data Dictionary 3.9).
  CHECK (status <> 'ACTIVE' OR documentation_url IS NOT NULL)
);

CREATE TABLE users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         text NOT NULL UNIQUE,
  password_hash text,
  display_name  text,
  role          text NOT NULL DEFAULT 'USER' CHECK (role IN ('USER', 'DATA_ADMIN')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  deleted_at    timestamptz
);

CREATE TABLE analyses (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scenario            text NOT NULL,
  geo_level           geo_level,
  mode                text NOT NULL DEFAULT 'STANDARD',
  status              analysis_status NOT NULL,
  method_id           text,
  method_version      text,
  dataset_version_ids uuid[] NOT NULL,
  eligibility         jsonb NOT NULL,
  result              jsonb NOT NULL,
  is_demo             boolean NOT NULL DEFAULT false,
  input_hash          text NOT NULL,
  owner_id            uuid REFERENCES users(id) ON DELETE CASCADE,
  session_key         text,
  created_at          timestamptz NOT NULL DEFAULT now(),
  -- Skor tidak boleh ada tanpa status SCORED.
  CHECK (status = 'SCORED' OR result->'scores' = 'null'::jsonb)
);

-- Analysis bersifat tak berubah (BR-13). Penghapusan hanya lewat penghapusan akun (ON DELETE CASCADE).
CREATE FUNCTION analyses_immutable() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'analyses bersifat immutable; buat analisis baru';
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER analyses_no_update BEFORE UPDATE ON analyses
  FOR EACH ROW EXECUTE FUNCTION analyses_immutable();

CREATE TABLE explanations (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_id      uuid NOT NULL REFERENCES analyses(id) ON DELETE CASCADE,
  audience         text NOT NULL CHECK (audience IN ('GENERAL', 'TECHNICAL')),
  provider         text NOT NULL,
  text             text NOT NULL,
  is_ai_generated  boolean NOT NULL,
  validation_result jsonb NOT NULL,
  created_at       timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE prospects (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  analysis_id uuid NOT NULL REFERENCES analyses(id),
  title       text NOT NULL,
  status      text NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'CONSIDERING', 'SURVEY', 'REJECTED_BY_USER', 'SELECTED')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE prospect_notes (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prospect_id uuid NOT NULL REFERENCES prospects(id) ON DELETE CASCADE,
  body        text NOT NULL CHECK (char_length(body) <= 4000),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE ingestion_runs (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dataset_id         uuid NOT NULL REFERENCES datasets(id),
  dataset_version_id uuid REFERENCES dataset_versions(id),
  adapter            text NOT NULL,
  started_at         timestamptz NOT NULL DEFAULT now(),
  finished_at        timestamptz,
  status             text NOT NULL CHECK (status IN ('SUCCESS', 'FAILED', 'ROLLED_BACK')),
  error_summary      text
);

CREATE TABLE quality_reports (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dataset_version_id   uuid NOT NULL REFERENCES dataset_versions(id),
  total_rows           integer NOT NULL,
  null_counts          jsonb NOT NULL DEFAULT '{}'::jsonb,
  duplicate_rows       integer NOT NULL DEFAULT 0,
  invalid_coordinates  integer NOT NULL DEFAULT 0,
  unmapped_region_rows integer NOT NULL DEFAULT 0,
  region_coverage      jsonb NOT NULL DEFAULT '{}'::jsonb,
  rejected_rows        jsonb NOT NULL DEFAULT '[]'::jsonb,
  generated_at         timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE audit_log (
  id        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id  uuid,
  action    text NOT NULL,
  entity    text NOT NULL,
  entity_id text,
  details   jsonb,
  at        timestamptz NOT NULL DEFAULT now()
);
