import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute";

// Import tạm các trang
import { LoginPage } from "./pages/LoginPage";
import { CourseListPage } from "./pages/CourseListPage";
import { CourseDetailPage } from "./pages/CourseDetailPage";
import { AdminUsersPage } from "./pages/AdminUsersPage";
import { AssignmentDetailPage } from "./pages/AssignmentDetailPage";
import { QuizAttemptPage } from "./pages/QuizAttemptPage";
import { GradebookPage } from "./pages/GradebookPage";

export const App: React.FC = () => {
  // Mock state người dùng (Sẽ thay bằng hook useAuth thật)
  const [currentUser] = useState<{
    role: "ADMIN" | "LECTURER" | "STUDENT";
  } | null>({
    role: "LECTURER",
  });

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        {/* Các Route yêu cầu đăng nhập */}
        <Route element={<ProtectedRoute user={currentUser} />}>
          <Route path="/courses" element={<CourseListPage />} />
          <Route path="/courses/:courseId" element={<CourseDetailPage />} />
          <Route
            path="/assignments/:assignmentId"
            element={<AssignmentDetailPage />}
          />
          <Route
            path="/assignments/:assignmentId/quiz"
            element={<QuizAttemptPage />}
          />
          <Route
            path="/courses/:courseId/gradebook"
            element={<GradebookPage />}
          />
        </Route>

        {/* Route chỉ dành riêng cho Admin */}
        <Route
          element={
            <ProtectedRoute user={currentUser} allowedRoles={["ADMIN"]} />
          }
        >
          <Route path="/admin/users" element={<AdminUsersPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/courses" replace />} />
      </Routes>
    </BrowserRouter>
  );
};
