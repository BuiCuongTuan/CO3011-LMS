# HCMUT Learn — LMS UI (ReactJS + TypeScript)

Phiên bản TypeScript của giao diện hệ thống quản lý học tập **HCMUT Learn**
(đồ án CO3011), port 1:1 từ bản JavaScript `~/workspace/lms-react/`:
cùng design system BK blue, cùng dữ liệu mẫu, cùng luồng tương tác cho
3 vai trò Sinh viên / Giảng viên / Admin — không đổi thiết kế, không đổi
hành vi, không đổi nội dung tiếng Việt. Chỉ khác: mọi file nguồn đã được
chuyển sang TypeScript với kiểm tra kiểu nghiêm ngặt (`strict: true`).

## Chạy thử

```bash
npm install
npm run dev      # http://localhost:5173
```

Build production (chạy `tsc` trước rồi mới `vite build` — lỗi kiểu sẽ
làm build thất bại):

```bash
npm run build    # xuất ra dist/
npm run preview  # xem thử bản build
```

## Đăng nhập demo

- Nhập email trường bất kỳ (VD `nguyen@hcmut.edu.vn`), chọn vai trò ngay
  trên cùng màn hình.
- Mã OTP demo: **123456** (nhập sai sẽ báo lỗi; có đếm ngược gửi lại mã 60s).
- Đăng xuất quay lại màn hình đăng nhập và giữ vai trò đã chọn lần trước.

## Cấu trúc thư mục

```
src/
  types.ts                — tầng kiểu dùng chung: Role, View, Screen, User,
                            Course, Material, Assignment, Submission,
                            QuizQuestion, Notification, Toast, Modal,
                            GradeEntry (qua Submission/avg), AppContextValue…
  App.tsx                 — gốc ứng dụng, chọn màn hình theo state
  main.tsx                — điểm vào, gắn vào #root
  context/AppContext.tsx  — state toàn cục (vai trò, view, dữ liệu, toast, modal)
  data/
    mockData.ts           — PEOPLE, COURSES, MATERIALS, bài tập, thông báo, tài khoản
    helpers.ts            — format điểm/ngày, trạng thái nộp bài, hạn nộp…
    iconsData.ts          — đường path Iconoir (regular + solid)
    artData.ts            — 8 illustration nền môn học + empty-state + 3D solids
    loginArt.ts           — minh họa màn hình đăng nhập
  components/
    Shell.tsx             — sidebar thu gọn + topbar (tìm kiếm trực tiếp, chuông thông báo)
    Icon.tsx, ui.tsx      — icon, dropdown BK, switch, chip trạng thái, biểu đồ SVG (donut/bar) + tooltip
    cards.tsx, course.tsx, materials.tsx, art.tsx, Journey.tsx, NotifItem.tsx, SettingsModal.tsx
    hooks.ts              — useNow (đồng hồ đếm ngược trực tiếp)
  pages/
    Login.tsx, Notifs.tsx
    student/   — StudentHome, StudentCourses, StudentCourse, StudentAssign, StudentDetail, Quiz, StudentGrades
    lecturer/  — LecturerHome, LecturerCourses, LecturerCourse, Grade, Gradebook, modals
    admin/     — AdminHome, AdminUsers, AdminPerms
  styles/
    app.css    — toàn bộ CSS gốc của bản HTML (không đổi)
    react.css  — bổ sung riêng cho bản React (không đổi)
public/bk-logo.png — logo BK chính thức
```

## Ghi chú về bản port TypeScript

- Điều hướng bằng React state/context (không dùng router), dữ liệu mẫu nằm
  trong state nên mọi thao tác (nộp bài, chấm điểm, tạo bài tập/môn học,
  khóa/mở tài khoản, phân quyền) hoạt động như bản JavaScript.
- Các kiểu được suy ra từ đúng shape dữ liệu mẫu: bài nộp phía giảng viên
  là tuple `[tên, mã số, thời gian, trạng thái, điểm]`; `mine` (bài nộp của
  sinh viên) chỉ bắt buộc `state`, các trường `when/score/feedback…` là
  tùy chọn; quiz chỉ có ở bài `type: "quiz"` nên `questions`/`duration`
  là tùy chọn và được xử lý bằng giá trị mặc định an toàn ở những nơi
  truy cập (`?? []`, `?? 15`) — với dữ liệu thật các giá trị này luôn có
  nên kết quả hiển thị không đổi.
- Một vài chỗ thực sự động (tuple bài nộp được dựng lại khi chấm/nộp bài,
  ma trận phân quyền) dùng phép ép kiểu có chú thích tại chỗ thay vì `any`;
  không có `any` nào cho domain model hay props.
- `tsconfig.json` bật `strict`, `noUnusedLocals` và `noUnusedParameters`
  (tham số thực sự không dùng được đổi tên với tiền tố `_`, ví dụ
  `course` trong `MatPreviewBody`/`Roster`, đúng quy ước của TypeScript).
- CSS, SVG icon (Iconoir) và logo được copy nguyên vẹn, không sửa.
