-- taiwanbite.com /activity & /shopping 2차 업그레이드: location_hint, image_url 컬럼 추가
-- 2026-12-26

ALTER TABLE public.activities
  ADD COLUMN IF NOT EXISTS location_hint text,
  ADD COLUMN IF NOT EXISTS image_url text;

ALTER TABLE public.shopping_spots
  ADD COLUMN IF NOT EXISTS location_hint text,
  ADD COLUMN IF NOT EXISTS image_url text;
