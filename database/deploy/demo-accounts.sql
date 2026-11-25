-- Run once in Supabase SQL Editor before enabling DEMO_ACCOUNT_EMAILS.
-- Existing accounts keep their role, status, memberships and submissions.
-- New accounts receive OTP normally and become ACTIVE after verification.
BEGIN;
INSERT INTO public.users (email, full_name, student_code, role, status)
VALUES
  ('cuong.bui789tuan@hcmut.edu.vn', 'Bùi Tuấn Cường', NULL, 'ADMIN', 'INVITED'),
  ('tam.nguyen272@hcmut.edu.vn', 'Nguyễn Minh Tâm', NULL, 'LECTURER', 'INVITED')
ON CONFLICT (email) DO NOTHING;
COMMIT;

SELECT email, full_name, role, status FROM public.users
WHERE email IN ('cuong.bui789tuan@hcmut.edu.vn', 'tam.nguyen272@hcmut.edu.vn');
