import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { AppProvider, useApp, TITLES } from "./context/AppContext";
import { ChartTipHost } from "./components/ui";
import { Shell } from "./components/Shell";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { HOME_ROUTES, pathnameToView } from "./routes/navigation";

import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import StudentHome from "./pages/student/StudentHome";
import StudentCourses from "./pages/student/StudentCourses";
import StudentCourse from "./pages/student/StudentCourse";
import StudentAssign from "./pages/student/StudentAssign";
import StudentDetail from "./pages/student/StudentDetail";
import Quiz from "./pages/student/Quiz";
import QuizList from "./pages/quiz/QuizList";
import QuizEditor from "./pages/lecturer/QuizEditor";
import StudentGrades from "./pages/student/StudentGrades";
import Notifs from "./pages/Notifs";
import LecturerHome from "./pages/lecturer/LecturerHome";
import LecturerCourses from "./pages/lecturer/LecturerCourses";
import LecturerCourse from "./pages/lecturer/LecturerCourse";
import Grade from "./pages/lecturer/Grade";
import QuizSubmissionDetail from "./pages/lecturer/QuizSubmissionDetail";
import Gradebook from "./pages/lecturer/Gradebook";
import AdminCourseImport from "./pages/admin/AdminCourseImport";
import AdminHome from "./pages/admin/AdminHome";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminPerms from "./pages/admin/AdminPerms";

const QuizTestSession = import.meta.env.DEV && import.meta.env.MODE === "quiz"
  ? lazy(() => import("./quiz/testing/QuizTestSession")) : null;

function Main() {
  const { isAuthenticated, role, screen } = useAuth();
  const { view } = useApp();
  const location = useLocation();

  useEffect(() => {
    const v = pathnameToView(location.pathname) || view;
    const t = TITLES[v];
    document.title = (isAuthenticated || screen === "app") && t ? t[0] + " · HCMUT Learn" : "HCMUT Learn — Hệ thống quản lý học tập";
    window.scrollTo(0, 0);
  }, [location.pathname, isAuthenticated, screen, view]);

  return (
    <>
      <Routes>
        {/* Root redirect */}
        <Route
          path="/"
          element={
            isAuthenticated ? (
              <Navigate to={HOME_ROUTES[role]} replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Login route */}
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to={HOME_ROUTES[role]} replace />
            ) : (
              <Login />
            )
          }
        />

        {/* Protected routes wrapped in Shell */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Shell />}>
            {/* Common Notification route */}
            <Route path="/notifications" element={<Notifs />} />

            {/* Student routes */}
            <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
              <Route path="/student/quizzes" element={<QuizList role="student" />} />
              <Route path="/student" element={<StudentHome />} />
              <Route path="/student/courses" element={<StudentCourses />} />
              <Route path="/student/courses/:courseId" element={<StudentCourse />} />
              <Route path="/student/assignments" element={<StudentAssign />} />
              <Route path="/student/assignments/:assignId" element={<StudentDetail />} />
              <Route path="/student/assignments/:assignId/quiz" element={<Quiz />} />
              <Route path="/student/grades" element={<StudentGrades />} />
            </Route>

            {/* Lecturer routes */}
            <Route element={<ProtectedRoute allowedRoles={["lecturer"]} />}>
              <Route path="/lecturer/quizzes" element={<QuizList role="lecturer" />} />
              <Route path="/lecturer/assignments/:assignId/quiz" element={<QuizEditor />} />
              <Route path="/lecturer" element={<LecturerHome />} />
              <Route path="/lecturer/courses" element={<LecturerCourses />} />
              <Route path="/lecturer/courses/:courseId" element={<LecturerCourse />} />
              <Route path="/lecturer/grading" element={<Grade />} />
              <Route path="/lecturer/grading/quiz/:submissionId" element={<QuizSubmissionDetail />} />
              <Route path="/lecturer/gradebook" element={<Gradebook />} />
            </Route>

            {/* Admin routes */}
            <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
              <Route path="/admin" element={<AdminHome />} />
              <Route path="/admin/import" element={<AdminCourseImport />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/permissions" element={<AdminPerms />} />
            </Route>
          </Route>
        </Route>

        {/* Fallback 404 route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      <ChartTipHost />
      <div className="grain" />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppProvider>
          {QuizTestSession ? <Suspense fallback={<p role="status">Đang tải…</p>}><QuizTestSession><Main /></QuizTestSession></Suspense> : <Main />}
        </AppProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
