CREATE OR REPLACE FUNCTION public.get_my_authority_institution()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT ur.institution
  FROM public.user_roles ur
  WHERE ur.user_id = auth.uid()
    AND ur.role = 'collector'::public.app_role
    AND ur.institution IS NOT NULL
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_my_authority_institution() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_authority_institution() TO authenticated;

CREATE OR REPLACE FUNCTION public.can_access_authority_report(_category text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT auth.uid() IS NOT NULL
    AND _category IS NOT NULL
    AND _category = public.get_my_authority_institution();
$$;

REVOKE ALL ON FUNCTION public.can_access_authority_report(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_access_authority_report(text) TO authenticated;

CREATE POLICY "authority_select_assigned_reports"
ON public.signalements
FOR SELECT
TO authenticated
USING (public.can_access_authority_report(category));

CREATE POLICY "authority_select_assigned_report_history"
ON public.signalement_status_history
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.signalements s
    WHERE s.id = signalement_status_history.signalement_id
      AND public.can_access_authority_report(s.category)
  )
);

CREATE OR REPLACE FUNCTION public.update_authority_signalement_status(
  _signalement_id uuid,
  _new_status text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_result jsonb;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentification requise';
  END IF;

  IF _new_status NOT IN ('PENDING', 'IN_PROGRESS', 'RESOLVED', 'REJECTED') THEN
    RAISE EXCEPTION 'Statut invalide';
  END IF;

  UPDATE public.signalements
  SET status = _new_status,
      updated_at = now()
  WHERE id = _signalement_id
    AND category = public.get_my_authority_institution()
  RETURNING jsonb_build_object(
    'id', id,
    'status', status,
    'updated_at', updated_at
  ) INTO v_result;

  IF v_result IS NULL THEN
    RAISE EXCEPTION 'Signalement inaccessible';
  END IF;

  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.update_authority_signalement_status(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_authority_signalement_status(uuid, text) TO authenticated;

CREATE POLICY "authority_read_assigned_report_media"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  (
    bucket_id = 'signalements-photos'
    AND EXISTS (
      SELECT 1
      FROM public.signalements s
      WHERE public.can_access_authority_report(s.category)
        AND (
          s.photo_url = storage.objects.name
          OR s.photos @> ARRAY[storage.objects.name]
        )
    )
  )
  OR
  (
    bucket_id = 'signalements-audio'
    AND EXISTS (
      SELECT 1
      FROM public.signalements s
      WHERE public.can_access_authority_report(s.category)
        AND (
          s.audio_url = storage.objects.name
          OR s.audio_urls @> ARRAY[storage.objects.name]
        )
    )
  )
);