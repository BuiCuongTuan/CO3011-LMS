import { useEffect } from "react";
import { AppProvider, useApp, TITLES } from "./context/AppContext";
import { ChartTipHost } from "./components/ui";
import { Shell } from "./components/Shell";
import Login from "./pages/Login";
import StudentHome from "./pages/student/StudentHome";
import StudentCourses from "./pages/student/StudentCourses";
import StudentCourse from "./pages/student/StudentCourse";
import StudentAssign from "./pages/student/StudentAssign";
import StudentDetail from "./pages/student/StudentDetail";
import Quiz from "./pages/student/Quiz";
import StudentGrades from "./pages/student/StudentGrades";
import Notifs from "./pages/Notifs";
import LecturerHome from "./pages/lecturer/LecturerHome";
import LecturerCourses from "./pages/lecturer/LecturerCourses";
import LecturerCourse from "./pages/lecturer/LecturerCourse";
import Grade from "./pages/lecturer/Grade";
import Gradebook from "./pages/lecturer/Gradebook";
import AdminHome from "./pages/admin/AdminHome";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminPerms from "./pages/admin/AdminPerms";

const VIEWS = {
  "s-home": <StudentHome />,
  "s-courses": <StudentCourses />,
  "s-course": <StudentCourse />,
  "s-assign": <StudentAssign />,
  "s-detail": <StudentDetail />,
  "s-quiz": <Quiz />,
  "s-grades": <StudentGrades />,
  "s-notifs": <Notifs />,
  "l-home": <LecturerHome />,
  "l-courses": <LecturerCourses />,
  "l-course": <LecturerCourse />,
  "l-grade": <Grade />,
  "l-book": <Gradebook />,
  "a-home": <AdminHome />,
  "a-users": <AdminUsers />,
  "a-perms": <AdminPerms />,
};

function Main() {
  const { screen, view } = useApp();

  useEffect(() => {
    const t = TITLES[view];
    document.title = screen === "app" && t ? t[0] + " · HCMUT Learn" : "HCMUT Learn — Hệ thống quản lý học tập";
    window.scrollTo(0, 0);
  }, [view, screen]);

  if (screen === "login") {
    return (
      <>
        <Login />
        <ChartTipHost />
        <div className="grain" />
      </>
    );
  }
  return (
    <>
      <Shell>{VIEWS[view] || VIEWS["s-home"]}</Shell>
      <ChartTipHost />
      <div className="grain" />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Main />
    </AppProvider>
  );
}
