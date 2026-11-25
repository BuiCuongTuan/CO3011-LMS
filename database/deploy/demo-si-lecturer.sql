-- Chạy trong Supabase SQL Editor trước khi import course-import-si-demo.json.
-- Tài khoản đích: si.le2005@hcmut.edu.vn (theo team-members-import.json).
-- Đổi vai trò toàn hệ thống, không chỉ trong lớp demo.
-- Gỡ các membership STUDENT của Sĩ; class_members tương ứng tự xóa theo FK.
-- Không xóa tài khoản, bài nộp, điểm hay dữ liệu của người khác.
-- MSSV 2312949 được bỏ khỏi tài khoản vì giảng viên phải có student_code = NULL.
-- Có thể chạy lại; nếu lỗi, toàn bộ thay đổi trong transaction được hoàn tác.

BEGIN;

DO $$
DECLARE
    si_account users%ROWTYPE;
    removed_count INTEGER;
BEGIN
    -- Cùng khóa với chức năng sửa tài khoản và import lớp của ứng dụng.
    PERFORM pg_advisory_xact_lock(60610);
    PERFORM pg_advisory_xact_lock(60611);

    SELECT * INTO si_account
    FROM users
    WHERE email = 'si.le2005@hcmut.edu.vn'
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Chưa có tài khoản si.le2005@hcmut.edu.vn. Hãy tạo/import tài khoản Sĩ trước.';
    END IF;
    IF si_account.full_name <> 'Lê Nguyễn Văn Sĩ' THEN
        RAISE EXCEPTION 'Họ tên tài khoản Sĩ không khớp. Hãy kiểm tra trước khi đổi vai trò.';
    END IF;
    IF si_account.status = 'DISABLED' THEN
        RAISE EXCEPTION 'Tài khoản Sĩ đang bị khóa. Hãy kiểm tra và mở khóa qua Admin trước.';
    END IF;
    IF si_account.role NOT IN ('STUDENT', 'LECTURER') THEN
        RAISE EXCEPTION 'Chỉ chuyển tài khoản STUDENT sang LECTURER; vai trò hiện tại: %', si_account.role;
    END IF;
    IF si_account.role = 'STUDENT' AND si_account.student_code IS DISTINCT FROM '2312949' THEN
        RAISE EXCEPTION 'MSSV của Sĩ không khớp 2312949. Dừng để tránh đổi nhầm tài khoản.';
    END IF;

    -- FK (user_id, member_role) -> users(id, role) không cho đổi vai trò
    -- khi vẫn còn membership STUDENT. Không đổi membership cũ thành quyền giảng viên.
    DELETE FROM course_members
    WHERE user_id = si_account.id AND member_role = 'STUDENT';
    GET DIAGNOSTICS removed_count = ROW_COUNT;

    UPDATE users
    SET role = 'LECTURER', student_code = NULL
    WHERE id = si_account.id;

    RAISE NOTICE 'Đã chuyển Sĩ sang LECTURER; gỡ % membership STUDENT. Tiếp theo import JSON lớp demo bằng Admin.', removed_count;
END;
$$;

COMMIT;

SELECT id, email, full_name, role, student_code, status
FROM users
WHERE email = 'si.le2005@hcmut.edu.vn';
