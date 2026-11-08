import type { ReactNode } from "react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { AppContextValue, ConfirmOptions, CourseTab, GoParams, Modal, NewNotification, Role, Toast, View } from "../types";
import { INITIAL_NOTIFS, INITIAL_USERS } from "../data/mockData";
import type { Assignment, Course, MaterialsByCourse } from "../types";
import { courseService } from "../services/course.service";
import { materialService } from "../services/material.service";
import { toAssignment, toCourse, toMaterial } from "../data/apiMappers";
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
  "l-book": ["Bảng điểm tổng hợp", "Giảng viên · Thống kê lớp"],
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
    return pathnameToView(window.location.pathname) || HOME_VIEW[auth.role];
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
  const [notifs, setNotifs] = useState(INITIAL_NOTIFS);
  const [users, setUsers] = useState(INITIAL_USERS);

  const [toasts, setToasts] = useState<Toast[]>([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [modal, setModal] = useState<Modal | null>(null);
  const [modalClosing, setModalClosing] = useState(false);
  const toastId = useRef(0);
  const notifId = useRef(100);

  const reloadMaterials = useCallback(async (id: string) => {
    const items = await materialService.getMaterials(id);
    setMaterials((m) => ({ ...m, [id]: items.map(toMaterial) }));
  }, []);

  // A8a: Tải danh sách bài tập thật từ Backend
  const reloadAssignments = useCallback(
    async (courseIds: string[]) => {
      try {
        const results = await Promise.all(
          courseIds.map((id) =>
            assignmentService.getAssignments(id)
          )
        );


const items = results.flat();
const mapped = items.map(toAssignment);

// Giảng viên giữ nguyên danh sách bài tập
if (auth.role !== "student") {
  setAssignments(mapped);
  return;
}

// Sinh viên: đồng bộ lịch sử nộp FILE thật
const synced = await Promise.all(
  mapped.map(async (a) => {
    // Không đụng vào QUIZ của nhóm A9b
    if (a.type !== "file") return a;

    try {
      const history =
        await submissionService.getMySubmissionHistory(a.id);

      const latest = [...history].sort(
        (x, y) => y.attemptNo - x.attemptNo
      )[0];

      if (!latest) {
        return {
          ...a,
          mine: { state: "todo" as const },
        };
      }

      return {
        ...a,
        mine: {
          state: latest.gradedAt
            ? ("graded" as const)
            : ("submitted" as const),
          late: latest.isLate,
          when: new Date(latest.submittedAt)
            .toLocaleString("vi-VN"),
          file: latest.file?.originalName,
          score: latest.score ?? undefined,
          feedback: latest.feedback ?? undefined,
        },
      };
    } catch (error) {
      console.error(
        "[A9a] Không tải được lịch sử bài:",
        a.id,
        error
      );
      return a;
    }
  })
);

setAssignments(synced);


        console.log(
          "[A8a] Đã tải bài tập từ Backend:",
          items.length
        );
      } catch (error) {
        console.error(
          "[A8a] Không tải được bài tập:",
          error
        );
        throw error;
      }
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


  // Tải môn học + tài liệu từ backend sau khi đăng nhập
  useEffect(() => {
    if (!auth.isAuthenticated) {
      // Đăng xuất: xóa dữ liệu của người dùng trước để người sau không thấy
      setCourses([]);
      setMyCourses([]);
      setMaterials({});
      setAssignments([]);
      return;
    }
    reloadCourses().catch((error) => {
  console.error("Không tải được dữ liệu học tập:", error);
});
  }, [auth.isAuthenticated, auth.role, reloadCourses]);

  // Bài tập vẫn là dữ liệu mẫu (chưa có API A8): chỉ hiện bài thuộc môn học có thật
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
    isAuthenticated: auth.isAuthenticated,
    role: auth.role,
    lastRole: auth.lastRole,
    screen: auth.screen,
    enterApp: auth.enterApp,
    logout: auth.logout,
    people: auth.people,
    view, courseId, assignId, courseTab, gradeSel, userFilter, setUserFilter,
    courses, assignments, notifs, users, materials, setMaterials, reloadCourses, reloadMaterials, myCourses, setMyCourses,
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
