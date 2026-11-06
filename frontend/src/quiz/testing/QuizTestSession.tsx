import { Fragment, useState } from "react";
import type { ReactNode } from "react";
import { useAuth } from "../../context/AuthContext";
import { authService } from "../../services/auth.service";
import { getApiErrorMessage } from "../../services/apiClient";

const accounts = {
  lecturer: "gv.tam@hcmut.edu.vn",
  student: "cuong.bui@hcmut.edu.vn",
  outside: "outsider@hcmut.edu.vn",
};

export default function QuizTestSession({ children }: { children: ReactNode }) {
  const { isAuthenticated, role, people, enterApp } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!isAuthenticated || role === "admin") return <>{children}</>;

  const persona = people.email === accounts.outside ? "outside" : role;
  const switchAccount = async (next: keyof typeof accounts) => {
    setBusy(true);
    setError("");
    try {
      const { user } = await authService.verifyOtp({ email: accounts[next], code: "123456" });
      enterApp(user);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return <>
    <aside className="quiz-test-tools" aria-label="Công cụ test quiz">
      <span>Test quiz · A5/A7/A8a giả lập</span>
      <select aria-label="Tài khoản test quiz" title={people.email} value={persona} disabled={busy}
        onChange={(event) => void switchAccount(event.target.value as keyof typeof accounts)}>
        <option value="lecturer">Giảng viên</option>
        <option value="student">Sinh viên</option>
        <option value="outside">Sinh viên ngoài môn</option>
      </select>
      {error && <span role="alert">{error}</span>}
    </aside>
    <Fragment key={people.email}>{children}</Fragment>
  </>;
}
