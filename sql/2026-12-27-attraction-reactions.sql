-- taiwanbite.com 관광지(노란 별 마커, <region>-attractions 카드)에도 가봤어요/가고싶어요/강추 반응을 허용한다.
-- 2026-12-27
-- 관광지 id는 js/attractions.js의 슬러그(예: taipei-101)라서 숫자 id 제약을 관광지에 한해 슬러그로 넓힌다.
-- 관광지 목록은 DB에 없으므로 허용 목록 테이블 attraction_reaction_targets 로 없는 id가 쌓이는 것을 막는다.
-- 관광지를 추가하면 이 테이블에도 id를 넣어야 반응 수가 저장된다.

ALTER TABLE public.place_reactions DROP CONSTRAINT IF EXISTS place_reactions_target_type_check;
ALTER TABLE public.place_reactions ADD CONSTRAINT place_reactions_target_type_check
  CHECK (target_type IN ('spot', 'activity', 'shopping', 'attraction'));

ALTER TABLE public.place_reactions DROP CONSTRAINT IF EXISTS place_reactions_target_id_check;
ALTER TABLE public.place_reactions ADD CONSTRAINT place_reactions_target_id_check
  CHECK (
    (target_type <> 'attraction' AND target_id ~ '^[0-9]{1,18}$')
    OR (target_type = 'attraction' AND target_id ~ '^[a-z0-9][a-z0-9-]{0,79}$')
  );

CREATE TABLE IF NOT EXISTS public.attraction_reaction_targets (
  id text PRIMARY KEY CHECK (id ~ '^[a-z0-9][a-z0-9-]{0,79}$')
);
COMMENT ON TABLE public.attraction_reaction_targets IS 'taiwanbite.com 반응 버튼을 허용하는 관광지 슬러그(js/attractions.js items[].id).';
ALTER TABLE public.attraction_reaction_targets ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.attraction_reaction_targets FROM anon, authenticated;

INSERT INTO public.attraction_reaction_targets (id) VALUES
  ('taroko'),
  ('qingshui-cliff'),
  ('qixingtan'),
  ('liyu-lake'),
  ('dongdamen'),
  ('taipei-101'),
  ('palace-museum'),
  ('cks-memorial'),
  ('shilin-night-market'),
  ('xiangshan'),
  ('dihua-street'),
  ('dadaocheng-wharf'),
  ('huashan-1914'),
  ('songshan-cultural-park'),
  ('taipei-cinema-park'),
  ('taipei-zoo'),
  ('longshan-temple'),
  ('ntsec'),
  ('jiufen'),
  ('shifen'),
  ('yehliu'),
  ('tamsui'),
  ('jinguashi'),
  ('gaomei-wetland'),
  ('rainbow-village'),
  ('fengjia-night-market'),
  ('miyahara'),
  ('sun-moon-lake'),
  ('anping-fort'),
  ('chihkan-tower'),
  ('shennong-street'),
  ('chimei-museum'),
  ('garden-night-market'),
  ('pier2'),
  ('lotus-pond'),
  ('cijin'),
  ('liuhe-night-market'),
  ('fo-guang-shan'),
  ('shoushan'),
  ('luodong-night-market'),
  ('traditional-arts'),
  ('jiaoxi'),
  ('guishan-island'),
  ('taipingshan'),
  ('kenting'),
  ('eluanbi'),
  ('longpan'),
  ('baisha-bay'),
  ('nmmba')
ON CONFLICT (id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.toggle_place_reaction(
  p_target_type text,
  p_target_id text,
  p_reaction_type text,
  p_delta integer
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer;
BEGIN
  IF p_target_type IS NULL OR p_target_type NOT IN ('spot', 'activity', 'shopping', 'attraction') THEN
    RAISE EXCEPTION 'invalid target_type' USING ERRCODE = '22023';
  END IF;
  IF p_reaction_type IS NULL OR p_reaction_type NOT IN ('visited', 'wishlist', 'recommended') THEN
    RAISE EXCEPTION 'invalid reaction_type' USING ERRCODE = '22023';
  END IF;
  IF p_delta IS NULL OR p_delta NOT IN (-1, 1) THEN
    RAISE EXCEPTION 'invalid delta' USING ERRCODE = '22023';
  END IF;

  -- 실제로 공개된 대상에만 반응을 허용한다 (없는 id로 행이 무한히 쌓이는 것 방지).
  IF p_target_type = 'attraction' THEN
    IF p_target_id IS NULL OR p_target_id !~ '^[a-z0-9][a-z0-9-]{0,79}$' THEN
      RAISE EXCEPTION 'invalid target_id' USING ERRCODE = '22023';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.attraction_reaction_targets t WHERE t.id = p_target_id) THEN
      RAISE EXCEPTION 'unknown target' USING ERRCODE = '22023';
    END IF;
  ELSE
    IF p_target_id IS NULL OR p_target_id !~ '^[0-9]{1,18}$' THEN
      RAISE EXCEPTION 'invalid target_id' USING ERRCODE = '22023';
    END IF;
    IF p_target_type = 'spot' THEN
      IF NOT EXISTS (SELECT 1 FROM public.eats e WHERE e.id = p_target_id::bigint AND e.hidden = false) THEN
        RAISE EXCEPTION 'unknown target' USING ERRCODE = '22023';
      END IF;
    ELSIF p_target_type = 'activity' THEN
      IF NOT EXISTS (SELECT 1 FROM public.activities a WHERE a.id = p_target_id::bigint AND a.status = 'published') THEN
        RAISE EXCEPTION 'unknown target' USING ERRCODE = '22023';
      END IF;
    ELSE
      IF NOT EXISTS (SELECT 1 FROM public.shopping_spots s WHERE s.id = p_target_id::bigint AND s.status = 'published') THEN
        RAISE EXCEPTION 'unknown target' USING ERRCODE = '22023';
      END IF;
    END IF;
  END IF;

  INSERT INTO public.place_reactions AS pr (target_type, target_id, reaction_type, count, updated_at)
  VALUES (p_target_type, p_target_id, p_reaction_type, GREATEST(0, p_delta), now())
  ON CONFLICT (target_type, target_id, reaction_type)
  DO UPDATE SET count = GREATEST(0, pr.count + p_delta), updated_at = now()
  RETURNING pr.count INTO v_count;

  RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.toggle_place_reaction(text, text, text, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.toggle_place_reaction(text, text, text, integer) TO anon, authenticated;

NOTIFY pgrst, 'reload schema';
