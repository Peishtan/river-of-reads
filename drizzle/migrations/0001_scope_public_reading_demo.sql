ALTER POLICY "Anyone can read books for demo" ON public.books TO anon USING (user_id = '929036ef-bf68-47c3-8a96-0ed8381a6104'::uuid OR user_id IS NULL);
ALTER POLICY "Users can read own books" ON public.books TO authenticated USING (user_id = (select auth.uid()));
DROP POLICY "Anyone can read tributaries public" ON public.tributaries;
ALTER POLICY "Anyone can read tributaries" ON public.tributaries TO anon USING (user_id = '929036ef-bf68-47c3-8a96-0ed8381a6104'::uuid OR user_id IS NULL);
ALTER POLICY "Users can read own tributaries" ON public.tributaries TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX IF NOT EXISTS tributaries_user_created_idx ON public.tributaries (user_id, created_at DESC);