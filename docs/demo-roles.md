# Chuyển ba vai trò khi demo deploy

## Bật cho Cường và thầy Tâm

1. Deploy phiên bản có chức năng chuyển vai trò.
2. Trong Supabase SQL Editor, chạy `database/deploy/demo-accounts.sql`.
   Script chỉ thêm email chưa có; tài khoản đã có giữ nguyên vai trò, trạng thái,
   môn học và bài nộp. Nếu tài khoản đang DISABLED, cần mở khóa bằng Admin.
3. Trong Environment của backend Render, thêm:

   ```env
   DEMO_ACCOUNT_EMAILS=cuong.bui789tuan@hcmut.edu.vn,tam.nguyen272@hcmut.edu.vn
   ```

   Giữ `ALLOWED_EMAIL_DOMAINS=hcmut.edu.vn` và cấu hình email OTP đang dùng.
   Không đưa biến này vào frontend. Lưu Environment để backend khởi động lại.
   Chạy local cũng đặt biến này trong `backend/.env`.
4. Đăng nhập bằng email thật và OTP, hoặc tải lại trang nếu đã đăng nhập.
   Phía trên nội dung có **Chuyển vai trò demo** với bốn lựa chọn:
   Tài khoản thật, Quản trị viên, Giảng viên, Sinh viên.

Không cần migration mới cho chức năng này. Database cần có schema/migration hiện
tại của ứng dụng, bao gồm ràng buộc `course_members` đúng kiểu `user_role`.

## Demo xuyên suốt

- Chọn **Giảng viên**: hệ thống tự tạo ba hồ sơ demo riêng cho người đăng nhập và
  môn **LMS-DEMO / DEMO** nếu chưa có. Hồ sơ giảng viên và sinh viên tự tham gia môn.
- Trong môn này, tạo và công bố bài tập FILE hoặc quiz; đặt hạn nộp trong tương lai.
- Lưu nội dung, chuyển **Sinh viên**, vào cùng môn để nộp file hoặc làm quiz.
- Chuyển **Giảng viên** để xem bài nộp/chấm điểm, rồi **Sinh viên** để xem kết quả.
- Chọn **Quản trị viên** để demo quản lý tài khoản/import lớp.
- Chọn **Tài khoản thật** để quay về hồ sơ và dữ liệu gốc.

Cường và thầy có bộ hồ sơ riêng, dùng chung môn demo. Sau khi cả hai từng chuyển
vai trò, môn có hai giảng viên và hai sinh viên demo. Bài nộp, điểm và lịch sử
được giữ lại khi chuyển vai trò hoặc đăng nhập lại. Hồ sơ demo có email nội bộ
`demo.<id-tài-khoản-thật>.<vai-trò>@demo.invalid`; không nhận OTP trực tiếp.

## Phiên đăng nhập và tắt demo

Backend kiểm tra email được phép, trạng thái tài khoản thật và hồ sơ demo ở mỗi
request. Token ký luôn giữ ID tài khoản đăng nhập gốc; client chỉ chọn vai trò,
không tự chọn ID người dùng. Chuyển vai trò không kéo dài thời hạn phiên OTP.
Trang tải lại sau khi chuyển để bỏ dữ liệu, form và request của hồ sơ trước;
cần lưu nội dung đang soạn trước khi chuyển.

Quyền Quản trị viên demo là quyền Admin thật trên bản deploy và có thể sửa dữ
liệu hệ thống. Chỉ khai báo các email được tin cậy trong danh sách cho phép.

Để tắt, xóa/để trống `DEMO_ACCOUNT_EMAILS` và khởi động lại backend. Phiên demo
cũ bị từ chối ngay; người dùng có thể đăng xuất rồi đăng nhập lại bằng OTP.
Khóa/đổi vai trò hồ sơ demo cũng chặn phiên tương ứng; tạo lại không tự mở khóa
hay ghi đè vai trò đã sửa. Có thể chọn Tài khoản thật hoặc đăng xuất để thoát.
Không tự xóa hồ sơ/bài nộp để bảo toàn dữ liệu demo.

## API

`POST /api/v1/auth/demo-role` nhận JSON
`{"role":"ADMIN"}`, `{"role":"LECTURER"}`, `{"role":"STUDENT"}` hoặc
`{"role":"ACCOUNT"}`. Cần cookie/Bearer token của tài khoản đã đăng nhập.
Thành công trả `{user}` và cookie `lms_token` mới; không trả JWT trong JSON.
`user.demo` trong kết quả đăng nhập, `/auth/me` và chuyển vai trò chứa
`accountEmail`, `activeRole` và `roles`. Tài khoản thường không có trường này.
API từ chối email ngoài danh sách (403), phiên hết hạn (401), hồ sơ bị khóa/đổi
vai trò (403) và payload không hợp lệ hoặc tự gửi ID đích (400).
