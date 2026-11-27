import type { ReactNode } from "react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { AppContextValue, ConfirmOptions, CourseTab, GoParams, Modal, NewNotification, Role, Toast, View } from "../types";
import { INITIAL_USERS } from "../data/mockData";
import type { Assignment, Course, MaterialsByCourse, Notification } from "../types";
import { getApiErrorMessage } from "../services/apiClient";
import { courseService } from "../services/course.service";
import { materialService } from "../services/material.service";
import { notificationService } from "../services/notification.service";
import { toAssignment, toCourse, toMaterial, toNotification } from "../data/apiMappers";
import { Icon } from "../components/Icon";
import { pathnameToView, resolveViewPath } from "../routes/navigation";
import { useAuth } from "./AuthContext";
import { assignmentService } from "../services/assignment.service";
import { submissionService } from "../services/submission.service";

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
  "s-quizzes": ["Trắc nghiệm", "Sinh viên · Trắc nghiệm"],
  "l-quizzes": ["Trắc nghiệm", "Giảng viên · Trắc nghiệm"],
  "l-quiz-editor": ["Soạn đề trắc nghiệm", "Giảng viên · Trắc nghiệm"],
  "s-grades": ["Điểm & phản hồi", "Sinh viên · Kết quả học tập"],
  "s-notifs": ["Thông báo", "Thông báo trong ứng dụng"],
  "l-home": ["Tổng quan giảng dạy", "Trang chủ · Giảng viên"],
  "l-courses": ["Môn học phụ trách", "Giảng viên · Môn học"],
  "l-course": ["Quản lý môn học", "Giảng viên · Môn học"],
  "l-grade": ["Chấm bài", "Giảng viên · Chấm điểm"],
  "l-book": ["Thống kê Báo cáo", "Giảng viên · Thống kê lớp"],
  "a-import": ["Import danh sách lớp", "Admin · Môn học"],
  "a-home": ["Tổng quan hệ thống", "Admin · Hệ thống"],
  "a-users": ["Quản lý tài khoản", "Admin · Người dùng"],
  "a-perms": ["Phân quyền vai trò", "Admin · Bảo mật"],
};

export const HOME_VIEW: Record<Role, View> = { student: "s-home", lecturer: "l-home", admin: "a-home" };

export function AppProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useAuth();

  const [view, setView] = useState<View>(() => {
    return pathnameToView(location.pathname) || HOME_VIEW[auth.role];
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

  const [courses, setCourses] = useState<Course[]>([]);
  const [myCourses, setMyCourses] = useState<string[]>([]); // môn giảng viên phụ trách (backend chỉ trả môn của họ)
  const [materials, setMaterials] = useState<MaterialsByCourse>({});
  const [allAssignments, setAssignments] = useState<Assignment[]>([]);
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);
  const [notifTotal, setNotifTotal] = useState(0);
  const [notifsLoading, setNotifsLoading] = useState(false);
  const [notifError, setNotifError] = useState("");
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [coursesError, setCoursesError] = useState("");
  const [users, setUsers] = useState(INITIAL_USERS);

  const [toasts, setToasts] = useState<Toast[]>([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [modal, setModal] = useState<Modal | null>(null);
  const [modalClosing, setModalClosing] = useState(false);
  const toastId = useRef(0);
  const notifId = useRef(100);
  const notifsRef = useRef<Notification[]>([]);
  notifsRef.current = notifs;

  const reloadMaterials = useCallback(async (id: string) => {
    const items = await materialService.getMaterials(id);
    setMaterials((m) => ({ ...m, [id]: items.map(toMaterial) }));
  }, []);

  // A8a: Tải danh sách bài tập thật từ Backend (một môn lỗi không làm mất bài tập của các môn khác)
  const reloadAssignments = useCallback(
    async (courseIds: string[]) => {
      const results = await Promise.allSettled(courseIds.map((id) => assignmentService.getAssignments(id)));
      const failed = results.filter((r) => r.status === "rejected") as PromiseRejectedResult[];
      failed.forEach((r) => console.error("[A8a] Không tải được bài tập của một môn:", r.reason));
      if (failed.length === results.length && results.length > 0) throw failed[0].reason;
      const items = results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
      const mapped = items.map(toAssignment);

      // Giảng viên giữ nguyên danh sách bài tập
      if (auth.role !== "student") {
        setAssignments(mapped);
        return;
      }

      // Sinh viên: đồng bộ lịch sử nộp FILE thật (không đụng vào QUIZ của nhóm A9b)
      const synced = await Promise.all(
        mapped.map(async (a) => {
          if (a.type !== "file") return a;
          try {
            const history = await submissionService.getMySubmissionHistory(a.id);
            const latest = [...history].sort((x, y) => y.attemptNo - x.attemptNo)[0];
            if (!latest) return { ...a, mine: { state: "todo" as const } };
            return {
              ...a,
              mine: {
                state: latest.gradedAt ? ("graded" as const) : ("submitted" as const),
                late: latest.isLate,
                when: new Date(latest.submittedAt).toLocaleString("vi-VN"),
                file: latest.file?.originalName,
                score: latest.score ?? undefined,
                feedback: latest.feedback ?? undefined,
              },
            };
          } catch (error) {
            console.error("[A9a] Không tải được lịch sử bài:", a.id, error);
            return a;
          }
        })
      );
      setAssignments(synced);
    },
    [auth.role]
  );


  const reloadCourses = useCallback(async () => {
    // 1. Tải danh sách môn học
    const items = await courseService.getCourses();

    const list = items.map(toCourse);

    setCourses(list);

    setMyCourses(
      list.map((c) => c.id)
    );

    // 2. Tải tài liệu của các môn
    await Promise.allSettled(
      list.map((c) =>
        reloadMaterials(c.id)
      )
    );

    // 3. A8a: Tải bài tập thật của các môn
    await reloadAssignments(
      list.map((c) => c.id)
    );

  }, [reloadMaterials, reloadAssignments]);


  const reloadNotifications = useCallback(
    async (opts?: { page?: number; pageSize?: number; append?: boolean; silent?: boolean }) => {
      const page = opts?.page ?? 1;
      const pageSize = opts?.pageSize ?? 50;
      const append = opts?.append ?? false;
      if (!opts?.silent) setNotifsLoading(true);
      try {
        const [listRes, countRes] = await Promise.all([
          notificationService.getNotifications({ page, pageSize }),
          notificationService.getUnreadCount(),
        ]);
        const mapped = listRes.items.map(toNotification);
        setNotifs((prev) => {
          if (!append) return mapped;
          const seen = new Set(prev.map((item) => item.id));
          return [...prev, ...mapped.filter((item) => !seen.has(item.id))];
        });
        setNotifTotal(listRes.total);
        setUnreadNotifCount(countRes.unreadCount);
        setNotifError("");
      } catch (error) {
        setNotifError(getApiErrorMessage(error, "Không thể tải thông báo."));
        throw error;
      } finally {
        if (!opts?.silent) setNotifsLoading(false);
      }
    },
    []
  );

  // Tải môn học + tài liệu từ backend sau khi đăng nhập
  useEffect(() => {
    if (!auth.isAuthenticated) {
      // Đăng xuất: xóa dữ liệu của người dùng trước để người sau không thấy
      setCourses([]);
      setMyCourses([]);
      setMaterials({});
      setAssignments([]);
      setNotifs([]);
      setUnreadNotifCount(0);
      setNotifTotal(0);
      setNotifsLoading(false);
      setNotifError("");
      setCoursesLoading(false);
      setCoursesError("");
      return;
    }
    setCoursesLoading(true);
    setCoursesError("");
    reloadCourses()
      .catch((error) => {
        console.error("Không tải được dữ liệu học tập:", error);
        setCoursesError(getApiErrorMessage(error, "Không thể tải danh sách môn học."));
      })
      .finally(() => setCoursesLoading(false));
  }, [auth.isAuthenticated, auth.role, reloadCourses]);

  // Đồng bộ thông báo in-app thật từ backend khi đăng nhập, khi focus cửa sổ và định kỳ
  useEffect(() => {
    if (!auth.isAuthenticated) return;
    let active = true;
    const refresh = (silent: boolean) => {
      reloadNotifications({ silent }).catch((error) => {
        if (active) console.error("[A11] Không tải được thông báo:", error);
      });
    };
    refresh(false);
    const onFocus = () => refresh(true);
    const timer = window.setInterval(() => refresh(true), 30000);
    window.addEventListener("focus", onFocus);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [auth.isAuthenticated, auth.role, reloadNotifications]);

  // Chỉ hiện bài tập thuộc các môn học đã tải được từ backend
  const assignments = useMemo(
    () => allAssignments.filter((a) => courses.some((c) => c.id === a.course)),
    [allAssignments, courses]
  );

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

  const pushNotif = useCallback((n: NewNotification) => {
    setNotifs((list) => [{ id: ++notifId.current, time: "Vừa xong", unread: true, ...n }, ...list]);
  }, []);

  const markNotifRead = useCallback(
    async (id: number) => {
      const target = notifsRef.current.find((n) => n.id === id);
      if (!target || !target.unread) return;

      setNotifs((list) => list.map((n) => (n.id === id ? { ...n, unread: false } : n)));
      setUnreadNotifCount((count) => Math.max(0, count - 1));

      try {
        const updated = await notificationService.markAsRead(id);
        const mapped = toNotification(updated);
        setNotifs((list) => list.map((n) => (n.id === id ? mapped : n)));
      } catch (error) {
        setNotifs((list) => list.map((n) => (n.id === id ? { ...n, unread: true } : n)));
        setUnreadNotifCount((count) => count + 1);
        toast(getApiErrorMessage(error, "Không thể đánh dấu thông báo đã đọc."), "alert");
      }
    },
    [toast]
  );

  const markAllNotifsRead = useCallback(async () => {
    const prevNotifs = notifsRef.current;
    const prevUnread = unreadNotifCount;
    if (!prevNotifs.some((n) => n.unread) && prevUnread === 0) return;

    setNotifs((list) => list.map((n) => ({ ...n, unread: false })));
    setUnreadNotifCount(0);

    try {
      await notificationService.markAllAsRead();
      toast("Đã đánh dấu tất cả thông báo là đã đọc.", "check");
    } catch (error) {
      setNotifs(prevNotifs);
      setUnreadNotifCount(prevUnread);
      toast(getApiErrorMessage(error, "Không thể đánh dấu tất cả thông báo là đã đọc."), "alert");
    }
  }, [unreadNotifCount, toast]);

  const updateAssignment = useCallback((id: string, patch: Partial<import("../types").Assignment>) => {
    setAssignments((list) => list.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  }, []);

  const updateMine = useCallback((id: string, minePatch: Partial<import("../types").MySubmission>) => {
    setAssignments((list) =>
      list.map((a) => (a.id === id ? { ...a, mine: { ...a.mine, ...minePatch } } : a))
    );
  }, []);

  const value: AppContextValue = {
    isAuthenticated: auth.isAuthenticated,
    role: auth.role,
    lastRole: auth.lastRole,
    screen: auth.screen,
    enterApp: auth.enterApp,
    logout: auth.logout,
    people: auth.people,
    view, courseId, assignId, courseTab, gradeSel, userFilter, setUserFilter,
    courses, assignments, notifs, unreadNotifCount, notifTotal, notifsLoading, notifError,
    coursesLoading, coursesError,
    users, materials, setMaterials, reloadCourses, reloadMaterials, reloadNotifications, myCourses, setMyCourses,
    setCourses, setAssignments, setNotifs, setUsers,
    go, toast, openModal, closeModal, openConfirm,
    settingsOpen, setSettingsOpen,
    pushNotif, markNotifRead, markAllNotifsRead, updateAssignment, updateMine,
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
