DROP POLICY IF EXISTS "Anyone can insert feedback" ON public.feedback;
CREATE POLICY "Visitors and users can submit feedback" ON public.feedback
FOR INSERT TO anon, authenticated
WITH CHECK (
  status = 'open'
  AND char_length(message) BETWEEN 1 AND 5000
  AND (user_id IS NULL OR user_id = (select auth.uid()))
);