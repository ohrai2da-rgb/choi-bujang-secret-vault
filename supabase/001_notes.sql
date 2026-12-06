BEGIN;
CREATE TABLE public.notes (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 title text NOT NULL,
 content text NOT NULL,
 owner_id uuid,
 created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.notes FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.notes TO service_role;
-- Seed data is entered separately in the SQL Editor.
COMMIT;
