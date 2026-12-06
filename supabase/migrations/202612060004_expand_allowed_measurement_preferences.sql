alter table public.athlete_measurement_preferences
  drop constraint if exists athlete_measurement_preferences_keys_allowed;

alter table public.athlete_measurement_preferences
  add constraint athlete_measurement_preferences_keys_allowed
  check (enabled_metric_keys <@ array['body_mass', 'body_fat_percent', 'skinfold_biceps', 'skinfold_iliac_crest', 'skinfold_supraspinale', 'skinfold_medial_calf', 'skinfold_triceps', 'skinfold_subscapular', 'skinfold_chest', 'skinfold_midaxillary', 'skinfold_suprailiac', 'skinfold_abdominal', 'skinfold_thigh', 'waist', 'abdomen', 'hip', 'chest', 'arm_left', 'arm_right', 'forearm_left', 'forearm_right', 'thigh_left', 'thigh_right', 'calf_left', 'calf_right']::text[]);
