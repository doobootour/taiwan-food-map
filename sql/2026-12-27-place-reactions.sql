-- taiwanbite.com 원클릭 방문객 반응 버튼 (가봤어요 / 가고싶어요 / 강추)
-- 2026-12-27

CREATE TABLE IF NOT EXISTS public.place_reactions (
  target_type text NOT NULL CHECK (target_type IN ('spot', 'activity', 'shopping')),
  target_id text NOT NULL CHECK (target_id ~ '^[0-9]{1,18}$'),
  reaction_type text NOT NULL CHECK (reaction_type IN ('visited', 'wishlist', 'recommended')),
  count integer NOT NULL DEFAULT 0 CHECK (count >= 0),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (target_type, target_id, reaction_type)
);

COMMENT ON TABLE public.place_reactions IS 'taiwanbite.com 방문객 원클릭 반응 수 (spot=맛집, activity=체험/액티비티, shopping=쇼핑; visited=가봤어요, wishlist=가고싶어요, recommended=강추). 공개 읽기만 허용, 변경은 toggle_place_reaction RPC로만.';

ALTER TABLE public.place_reactions ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.place_reactions FROM anon, authenticated;
GRANT SELECT ON TABLE public.place_reactions TO anon, authenticated;

DROP POLICY IF EXISTS place_reactions_public_select ON public.place_reactions;
CREATE POLICY place_reactions_public_select ON public.place_reactions
  FOR SELECT
  TO anon, authenticated
  USING (true);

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
  IF p_target_type IS NULL OR p_target_type NOT IN ('spot', 'activity', 'shopping') THEN
    RAISE EXCEPTION 'invalid target_type' USING ERRCODE = '22023';
  END IF;
  IF p_reaction_type IS NULL OR p_reaction_type NOT IN ('visited', 'wishlist', 'recommended') THEN
    RAISE EXCEPTION 'invalid reaction_type' USING ERRCODE = '22023';
  END IF;
  IF p_delta IS NULL OR p_delta NOT IN (-1, 1) THEN
    RAISE EXCEPTION 'invalid delta' USING ERRCODE = '22023';
  END IF;
  IF p_target_id IS NULL OR p_target_id !~ '^[0-9]{1,18}$' THEN
    RAISE EXCEPTION 'invalid target_id' USING ERRCODE = '22023';
  END IF;

  -- 실제로 공개된 대상에만 반응을 허용한다 (없는 id로 행이 무한히 쌓이는 것 방지).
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
