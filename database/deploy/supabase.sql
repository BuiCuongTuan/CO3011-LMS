-- Run AFTER database/schema.sql on a NEW Supabase project.
-- No TRUNCATE, no demo passwords, no automatic ADMIN account creation.
BEGIN;

-- LMS uses its own HttpOnly session and server-side authorization, not Supabase Auth.
-- Prevent public PostgREST roles from bypassing the NestJS guards.
DO $$
DECLARE table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'users','otp_codes','courses','course_members','course_classes','class_members',
    'files','materials','assignments','assignment_attachments','quiz_questions',
    'quiz_options','submissions','quiz_answers','notifications'
  ] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', table_name);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM anon, authenticated', table_name);
  END LOOP;
END $$;
REVOKE ALL ON public.v_latest_submissions, public.v_assignment_student_status FROM anon, authenticated;
ALTER VIEW public.v_latest_submissions SET (security_invoker = true);
ALTER VIEW public.v_assignment_student_status SET (security_invoker = true);

-- Backend service_role accesses private objects; no anonymous Storage policies needed.
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('lms-files', 'lms-files', false, 52428800)
ON CONFLICT (id) DO UPDATE SET public = false, file_size_limit = EXCLUDED.file_size_limit;
COMMIT;
