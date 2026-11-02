import { Fragment, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useAuth } from "../../context/AuthContext";
import type { Role } from "../../types";
import { quizApiClient } from "../../services/quizApiClient";
import { getApiErrorMessage } from "../../services/apiClient";

type QuizRole = Extract<Role, "student" | "lecturer">;
const accounts: Record<QuizRole | "outside", string> = {
  lecturer: "gv.tam@hcmut.edu.vn", student: "cuong.bui@hcmut.edu.vn",
  outside: "outsider@hcmut.edu.vn",
};

// Development-only bridge: keep the original App/Login/Shell and mock just the
// missing A5 session for real quiz HTTP calls. It never replaces the app routes.
export default function QuizTestSession({ children }: { children: ReactNode }) {
  const { isAuthenticated, role, enterApp, logout } = useAuth();
  const [outside, setOutside] = useState(false);
  const [readyKey, setReadyKey] = useState("");
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const quizActive = isAuthenticated && role !== "admin";
  const persona = outside && role === "student" ? "outside" : role === "lecturer" ? "lecturer" : "student";
  const email = accounts[persona];
  const requestKey = `${quizActive ? email : "inactive"}:${retry}`;
  const ready = readyKey === requestKey;
  useEffect(() => {
    let active = true;
    setError("");
    if (!quizActive) setOutside(false);
    // Serialize cookie writes, including StrictMode's initial effect replay.
    const request = queue.current.catch(() => undefined).then(() => quizActive
      ? quizApiClient.post("/auth/verify-otp", { email, code: "123456" })
      : quizApiClient.post("/auth/logout"));
    queue.current = request;
    request.then(() => { if (active) setReadyKey(requestKey); })
      .catch((err) => { if (active) setError(getApiErrorMessage(err)); });
    return () => { active = false; };
  }, [quizActive, email, retry, requestKey]);
  if (!quizActive) return <>{children}</>;
  return <>
    <aside className="quiz-test-tools" aria-label="Công cụ test quiz">
      <span>Test quiz · A5/A7/A8a giả lập</span>
      <select aria-label="Tài khoản test quiz" title={email} value={persona} disabled={!ready && !error}
        onChange={(event) => {
          const next = event.target.value as QuizRole | "outside";
          setOutside(next === "outside"); enterApp(next === "outside" ? "student" : next);
        }}>
        <option value="lecturer">Giảng viên</option><option value="student">Sinh viên</option>
        <option value="outside">Sinh viên ngoài môn</option>
      </select>
      {error && <><span role="alert">{error}</span><button type="button" className="link-btn" onClick={() => setRetry((n) => n + 1)}>Thử lại</button></>}
    </aside>
    {ready ? <Fragment key={email}>{children}</Fragment> : <div className="quiz-loading">
      {error ? <div><p role="alert">Không kết nối được backend test quiz. {error}</p><button className="btn ghost" onClick={logout}>Về đăng nhập</button></div>
        : <p role="status">Đang chuẩn bị phiên test quiz…</p>}
    </div>}
  </>;
}
