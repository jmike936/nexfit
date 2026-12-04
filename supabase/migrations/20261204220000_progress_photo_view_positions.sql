-- NEXFIT: anatomical orientation metadata for progress photos.
-- Nullable by design: existing photos remain valid and are shown as "position not informed".
BEGIN;

ALTER TABLE public.athlete_assessment_photos
 ADD COLUMN IF NOT EXISTS view_position text;

DO $$
BEGIN
 IF NOT EXISTS (
  SELECT 1 FROM pg_catalog.pg_constraint
  WHERE conrelid='public.athlete_assessment_photos'::regclass
   AND conname='athlete_assessment_photos_view_position_check'
 ) THEN
  ALTER TABLE public.athlete_assessment_photos
   ADD CONSTRAINT athlete_assessment_photos_view_position_check
   CHECK (view_position IS NULL OR view_position IN ('front','side','back'));
 END IF;
END $$;

CREATE INDEX IF NOT EXISTS athlete_assessment_photos_position_lookup
 ON public.athlete_assessment_photos(athlete_id,view_position,captured_at DESC);

COMMENT ON COLUMN public.athlete_assessment_photos.view_position IS
 'Optional anatomical capture orientation: front, side or back. NULL preserves compatibility with legacy photos.';

COMMIT;
