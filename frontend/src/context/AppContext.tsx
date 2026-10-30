import type { ReactNode } from "react";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { AppContextValue, ConfirmOptions, CourseTab, GoParams, Modal, NewNotification, Role, Screen, Toast, View } from "../types";
import { COURSES, INITIAL_ASSIGNMENTS, INITIAL_NOTIFS, INITIAL_USERS, MATERIALS, PEOPLE } from "../data/mockData";
import { Icon } from "../components/Icon";
import { HOME_ROUTES, pathnameToView, resolveViewPath } from "../routes/navigation";

const AppCtx = createContext<AppContextValue | null>(null);
export const useApp = (): AppContextValue => {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
};

export const TITLES: Record<View, [string, string]> = {
  "s-home": ["Tổng quan", "Trang chủ · Sinh viên"],
  "s-courses": ["Môn học của tôi", "Sinh viên · Môn học"],
  "s-course": ["Chi tiết môn học", "Sinh viên · Môn học"],
  "s-assign": ["Bài tập", "Sinh viên · Bài tập"],
  "s-detail": ["Chi tiết bài tập", "Sinh viên · Bài tập"],
  "s-quiz": ["Làm bài trắc nghiệm", "Sinh viên · Bài tập"],
  "s-grades": ["Điểm & phản hồi", "Sinh viên · Kết quả học tập"],
  "s-notifs": ["Thông báo", "Thông báo trong ứng dụng"],
  "l-home": ["Tổng quan giảng dạy", "Trang chủ · Giảng viên"],
  "l-courses": ["Môn học phụ trách", "Giảng viên · Môn học"],
  "l-course": ["Quản lý môn học", "Giảng viên · Môn học"],
  "l-grade": ["Chấm bài", "Giảng viên · Chấm điểm"],
  "l-book": ["Bảng điểm tổng hợp", "Giảng viên · Thống kê lớp"],
  "a-home": ["Tổng quan hệ thống", "Admin · Hệ thống"],
  "a-users": ["Quản lý tài khoản", "Admin · Người dùng"],
  "a-perms": ["Phân quyền vai trò", "Admin · Bảo mật"],
};

export const HOME_VIEW: Record<Role, View> = { student: "s-home", lecturer: "l-home", admin: "a-home" };

export function AppProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem("lms_auth") === "true";
  });
  const [role, setRole] = useState<Role>(() => {
    return (localStorage.getItem("lms_role") as Role) || "student";
  });
  const [lastRole, setLastRole] = useState<Role>(() => {
    return (localStorage.getItem("lms_last_role") as Role) || "student";
  });
  const [screen, setScreen] = useState<Screen>(() => {
    return localStorage.getItem("lms_auth") === "true" ? "app" : "login";
  });
  const [view, setView] = useState<View>(() => {
    return pathnameToView(window.location.pathname) || HOME_VIEW[role];
  });
  const [courseId, setCourseId] = useState<string | null>(null);
  const [assignId, setAssignId] = useState<string | null>(null);
  const [courseTab, setCourseTab] = useState<CourseTab>("overview");
  const [gradeSel, setGradeSel] = useState<string | null>(null); // assignment id selected on grading page
  const [userFilter, setUserFilter] = useState("Tất cả"); // admin accounts filter (set by stat cards)

  useEffect(() => {
    const v = pathnameToView(location.pathname);
    setView(v);
  }, [location.pathname]);

  // Lắng nghe sự kiện 401 Unauthorized từ axios apiClient để đăng xuất ngay lập tức
  useEffect(() => {
    const onUnauthorized = () => {
      setIsAuthenticated(false);
      setScreen("login");
      navigate("/login");
    };
    window.addEventListener("lms:unauthorized", onUnauthorized);
    return () => window.removeEventListener("lms:unauthorized", onUnauthorized);
  }, [navigate]);

  const [courses, setCourses] = useState(COURSES);
  const [myCourses, setMyCourses] = useState(["c1"]); // courses taught by the lecturer persona
  const [materials, setMaterials] = useState(MATERIALS);
  const [assignments, setAssignments] = useState(INITIAL_ASSIGNMENTS);
  const [notifs, setNotifs] = useState(INITIAL_NOTIFS);
  const [users, setUsers] = useState(INITIAL_USERS);

  const [toasts, setToasts] = useState<Toast[]>([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [modal, setModal] = useState<Modal | null>(null);
  const [modalClosing, setModalClosing] = useState(false);
  const toastId = useRef(0);
  const notifId = useRef(100);

  const toast = useCallback((html: string, icon = "checkCircle") => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, html, icon }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3900);
  }, []);

  const closeModal = useCallback(() => {
    setModalClosing(true);
    setTimeout(() => {
      setModal(null);
      setModalClosing(false);
    }, 160);
  }, []);

  const openModal = useCallback((m: Modal) => {
    setModalClosing(false);
    setModal(m);
  }, []);

  const openConfirm = useCallback(
    ({ title, desc, body, confirmLabel = "Xác nhận", danger, onConfirm }: ConfirmOptions) => {
      openModal({
        icon: "alert",
        title,
        desc,
        body: body || null,
        footer: (
          <>
            <button className="btn ghost" onClick={closeModal}>Hủy</button>
            <button
              className={"btn" + (danger ? " danger" : "")}
              onClick={() => {
                closeModal();
                onConfirm && onConfirm();
              }}
            >
              {confirmLabel}
            </button>
          </>
        ),
      });
    },
    [openModal, closeModal]
  );

  const go = useCallback(
    (v: View, param: GoParams = {}) => {
      if (param.courseId !== undefined) setCourseId(param.courseId);
      if (param.assignId !== undefined) setAssignId(param.assignId);
      if (param.tab !== undefined) setCourseTab(param.tab);
      if (param.gradeSel !== undefined) setGradeSel(param.gradeSel);
      if (param.userFilter !== undefined) setUserFilter(param.userFilter);
      setView(v);
      const targetPath = resolveViewPath(v, param);
      navigate(targetPath);
    },
    [navigate]
  );

  const enterApp = useCallback(
    (r: Role) => {
      setIsAuthenticated(true);
      setRole(r);
      setLastRole(r);
      setScreen("app");
      setView(HOME_VIEW[r]);
      localStorage.setItem("lms_auth", "true");
      localStorage.setItem("lms_role", r);
      localStorage.setItem("lms_last_role", r);
      const from = (location.state as { from?: { pathname?: string } })?.from?.pathname;
      if (from && from !== "/login") {
        navigate(from);
      } else {
        navigate(HOME_ROUTES[r]);
      }
    },
    [location.state, navigate]
  );

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    setScreen("login");
    localStorage.removeItem("lms_auth");
    navigate("/login");
  }, [navigate]);

  const pushNotif = useCallback((n: NewNotification) => {
    setNotifs((list) => [{ id: ++notifId.current, time: "Vừa xong", unread: true, ...n }, ...list]);
  }, []);

  const markNotifRead = useCallback((id: number) => {
    setNotifs((list) => list.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  }, []);

  const markAllNotifsRead = useCallback(() => {
    setNotifs((list) => list.map((n) => ({ ...n, unread: false })));
  }, []);

  const updateAssignment = useCallback((id: string, patch: Partial<import("../types").Assignment>) => {
    setAssignments((list) => list.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  }, []);

  const updateMine = useCallback((id: string, minePatch: Partial<import("../types").MySubmission>) => {
    setAssignments((list) =>
      list.map((a) => (a.id === id ? { ...a, mine: { ...a.mine, ...minePatch } } : a))
    );
  }, []);

  const value: AppContextValue = {
    isAuthenticated,
    screen, role, lastRole, view, courseId, assignId, courseTab, gradeSel, userFilter, setUserFilter,
    courses, assignments, notifs, users, materials, setMaterials, myCourses, setMyCourses,
    setCourses, setAssignments, setNotifs, setUsers,
    go, enterApp, logout, toast, openModal, closeModal, openConfirm,
    settingsOpen, setSettingsOpen,
    pushNotif, markNotifRead, markAllNotifsRead, updateAssignment, updateMine,
    people: PEOPLE[role],
  };

  return (
    <AppCtx.Provider value={value}>
      {children}
      {/* Toasts */}
      <div id="toasts">
        {toasts.map((t) => (
          <div className="toast" key={t.id}>
            <Icon name={t.icon} size={19} />
            <div dangerouslySetInnerHTML={{ __html: t.html }} />
          </div>
        ))}
      </div>
      {/* Modal */}
      {modal && (
        <div
          className={"modal-back on" + (modalClosing ? " closing" : "")}
          onPointerDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className={"modal" + (modal.wide ? " wide" : "")} role="dialog" aria-modal="true">
            <header>
              {modal.icon ? (
                <span className="m-ic"><Icon name={modal.icon} size={20} /></span>
              ) : null}
              <div className="m-head-tx">
                <h3>{modal.title}</h3>
                {modal.desc ? <p>{modal.desc}</p> : null}
              </div>
              <button className="x" onClick={closeModal} aria-label="Đóng">
                <Icon name="x" size={16} />
              </button>
            </header>
            <div className="body">
              {modal.body}
              {modal.footer ? <div className="modal-foot">{modal.footer}</div> : null}
            </div>
          </div>
        </div>
      )}
    </AppCtx.Provider>
  );
}
