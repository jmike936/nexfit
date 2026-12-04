-- Add descriptive protocol labels and athlete-authored assessment notes.
-- Both fields remain protected by the parent assessment RLS policies.
BEGIN;
ALTER TABLE public.athlete_assessments
  ADD COLUMN IF NOT EXISTS protocol_label text,
  ADD COLUMN IF NOT EXISTS notes text;
DO $$
BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='athlete_assessments_protocol_label_length') THEN
  ALTER TABLE public.athlete_assessments ADD CONSTRAINT athlete_assessments_protocol_label_length
   CHECK (protocol_label IS NULL OR char_length(protocol_label)<=80);
 END IF;
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='athlete_assessments_notes_length') THEN
  ALTER TABLE public.athlete_assessments ADD CONSTRAINT athlete_assessments_notes_length
   CHECK (notes IS NULL OR char_length(notes)<=2000);
 END IF;
END $$;
COMMIT;
