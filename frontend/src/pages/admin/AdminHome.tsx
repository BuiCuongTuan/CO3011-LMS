import { Icon } from "../../components/Icon";
import { Journey } from "../../components/Journey";
import { Donut, StatCard, WeekChart } from "../../components/ui";
import { useApp } from "../../context/AppContext";
import { useCreateCourse } from "../lecturer/modals";
import type { AdminUser } from "../../types";

export function RoleDonut({ users }: { users: AdminUser[] }) {
  const cats = [
    { label: "Sinh viên", color: "#0b4f9e", n: users.filter((u) => u.role === "Sinh viên").length },
    { label: "Giảng viên", color: "#2b93e6", n: users.filter((u) => u.role === "Giảng viên").length },
    { label: "Admin", color: "#e8930c", n: users.filter((u) => u.role === "Admin").length },
  ];
  return <Donut cats={cats} total={users.length} centerLabel="tài khoản" />;
}

const GROWTH = [
  { l: "Tuần 6", s: "07/09", v: 1 },
  { l: "Tuần 7", s: "14/09", v: 2 },
  { l: "Tuần 8", s: "21/09", v: 1 },
  { l: "Tuần 9", s: "28/09", v: 3 },
  { l: "Tuần 10", s: "05/10", v: 2 },
  { l: "Tuần 11", s: "12/10", v: 1 },
];

export function GrowthChart() {
  return (
    <WeekChart
      weeks={GROWTH}
      renderVal={(w) => "+" + w.v}
      tipText={(w) => w.l + " (từ " + w.s + "): +" + w.v + " tài khoản mới"}
      note={
        <>
          Tổng cộng <b>+{GROWTH.reduce((n, w) => n + w.v, 0)} tài khoản mới</b> từ Tuần 6 đến Tuần 11 — chủ yếu là import danh sách sinh viên đầu học kỳ và cấp tài khoản giảng viên mới.
        </>
      }
    />
  );
}

export default function AdminHome() {
  const { users, courses, go } = useApp();
  const createCourse = useCreateCourse();
  const sv = users.filter((u) => u.role === "Sinh viên").length;
  const gv = users.filter((u) => u.role === "Giảng viên").length;
  const locked = users.filter((u) => !u.active).length;
  return (
    <>
      <Journey />
      <div className="page-head">
        <div>
          <h3>Tổng quan hệ thống</h3>
          <p>Quản lý tài khoản và phân quyền ở mức hệ thống cho 3 vai trò: Admin, Giảng viên, Sinh viên.</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn ghost" onClick={createCourse}>
            <Icon name="plus" size={16} /> Tạo môn học
          </button>
          <button className="btn" onClick={() => go("a-users")}>
            <Icon name="users" size={16} /> Quản lý tài khoản
          </button>
        </div>
      </div>
      <div className="bento">
        <div className="card pad b-span2 bento-tile">
          <span className="caption">Tổng số tài khoản</span>
          <span className="big-num">
            {users.length}
            <span style={{ fontSize: ".45em", color: "var(--muted)" }}> tài khoản</span>
          </span>
          <span style={{ fontSize: 13.5, color: "var(--muted)" }}>
            {users.length - locked} tài khoản đang hoạt động
            {locked ? (
              <> · <b style={{ color: "var(--red)" }}>{locked} tài khoản đang khóa</b> — cần xem xét mở lại khi có yêu cầu</>
            ) : (
              " · không có tài khoản nào bị khóa"
            )}
            .
          </span>
          <span style={{ marginTop: 10 }}>
            <button className="btn sm" onClick={() => go("a-users")}>
              <Icon name="users" size={14} /> Quản lý tài khoản
            </button>
          </span>
        </div>
        <StatCard icon="grad" tone="blue" num={sv} label="Tài khoản sinh viên" delta="Đăng nhập bằng email + OTP" onClick={() => go("a-users", { userFilter: "Sinh viên" })} />
        <StatCard icon="book" tone="" num={gv} label="Tài khoản giảng viên" delta="Phụ trách môn học & chấm bài" onClick={() => go("a-users", { userFilter: "Giảng viên" })} />
        <StatCard icon="checkCircle" tone="" num={users.length - locked} label="Tài khoản đang hoạt động" delta={"Trên tổng " + users.length + " tài khoản"} onClick={() => go("a-users")} />
        <StatCard icon="alert" tone="red" num={locked} label="Tài khoản đang khóa" delta={locked ? "hien.phamthu · chờ mở lại" : "Không có tài khoản bị khóa"} onClick={() => go("a-users", { userFilter: "locked" })} />
        <StatCard icon="layers" tone="blue" num={courses.length} label="Môn học đang mở" delta="Học kỳ 2026.1 · 4 khoa/bộ môn" onClick={() => go("a-users")} />
        <StatCard icon="users" tone="" num={users.length} label="Tổng tài khoản hệ thống" delta="+1 tài khoản trong Tuần 11" onClick={() => go("a-users")} />
        <div className="card pad b-span2 chart-card">
          <b className="chart-title">Phân bổ tài khoản theo vai trò</b>
          <div style={{ marginTop: 12 }}>
            <RoleDonut users={users} />
          </div>
          <p style={{ fontSize: 13, color: "var(--muted)", margin: "12px 0 0" }}>
            Mỗi tài khoản gắn với đúng 1 vai trò (theo xác nhận với giảng viên ngày 29/9/2026).
          </p>
        </div>
        <div className="card pad b-span2 chart-card">
          <b className="chart-title">Tài khoản mới theo tuần</b>
          <GrowthChart />
        </div>
        <div className="card pad b-span2">
          <b style={{ fontSize: 16 }}>Hoạt động quản trị gần đây</b>
          <div className="notif-item" style={{ padding: "11px 4px", cursor: "default" }}>
            <div className="ic"><Icon name="users" size={17} /></div>
            <div>
              <p>Import danh sách <b>48 sinh viên</b> lớp CO3011-L01 từ file của phòng đào tạo.</p>
              <time>17/10/2026, 10:22</time>
            </div>
          </div>
          <div className="notif-item" style={{ padding: "11px 4px", cursor: "default" }}>
            <div className="ic"><Icon name="key" size={17} /></div>
            <div>
              <p>Khóa tài khoản <b>hien.phamthu@hcmut.edu.vn</b> theo yêu cầu hỗ trợ (quên thiết bị xác thực OTP).</p>
              <time>16/10/2026, 15:40</time>
            </div>
          </div>
          <div className="notif-item" style={{ padding: "11px 4px", borderBottom: "none", cursor: "default" }}>
            <div className="ic"><Icon name="shield" size={17} /></div>
            <div>
              <p>Cấp quyền <b>Giảng viên</b> cho tài khoản GV0211 — Phạm Thu Hằng.</p>
              <time>15/10/2026, 09:18</time>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
