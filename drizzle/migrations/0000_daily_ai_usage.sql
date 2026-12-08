CREATE TABLE public.ai_daily_usage (
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 usage_date date NOT NULL DEFAULT ((now() AT TIME ZONE 'UTC')::date),
 request_count integer NOT NULL DEFAULT 0 CHECK (request_count BETWEEN 0 AND 20),
 PRIMARY KEY (user_id, usage_date)
);
GRANT SELECT ON public.ai_daily_usage TO authenticated;
GRANT ALL ON public.ai_daily_usage TO service_role;
ALTER TABLE public.ai_daily_usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own AI usage" ON public.ai_daily_usage FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE FUNCTION public.reserve_bible_ai_request(p_user_id uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE reserved integer;
BEGIN
 INSERT INTO public.ai_daily_usage AS usage (user_id, usage_date, request_count)
 VALUES (p_user_id, (now() AT TIME ZONE 'UTC')::date, 1)
 ON CONFLICT (user_id, usage_date) DO UPDATE
 SET request_count = usage.request_count + 1
 WHERE usage.request_count < 20
 RETURNING request_count INTO reserved;
 RETURN reserved IS NOT NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.reserve_bible_ai_request(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_bible_ai_request(uuid) TO service_role;