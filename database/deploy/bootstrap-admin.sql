-- Edit both placeholders, then run ONCE in Supabase SQL Editor.
-- Deliberately rejects placeholders and never promotes an existing account.
DO $$
DECLARE
  admin_email text := 'REPLACE_WITH_REAL_EMAIL@hcmut.edu.vn';
  admin_name text := 'REPLACE_WITH_REAL_NAME';
BEGIN
  IF admin_email LIKE 'REPLACE_%' OR admin_name LIKE 'REPLACE_%' THEN
    RAISE EXCEPTION 'Replace bootstrap admin email and name first';
  END IF;
  INSERT INTO public.users (email, full_name, student_code, role, status)
  VALUES (lower(trim(admin_email)), admin_name, NULL, 'ADMIN', 'INVITED');
END $$;
