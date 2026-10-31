import { useEffect, useRef, useState } from "react";
import type { ClipboardEvent, FormEvent, KeyboardEvent } from "react";
import type { Role } from "../types";
import { Icon } from "../components/Icon";
import { SvgHtml } from "../components/Icon";
import { LOGIN_ILLO_SVG, LOGIN_ILLO_M_SVG, LOGIN_FX_SVGS } from "../data/loginArt";
import { useApp } from "../context/AppContext";
import { ROLE_NAMES } from "../data/helpers";

const FEATS = [
  ["folder", "Tài liệu theo từng môn học", "Không còn thất lạc giữa email, chat và Drive."],
  ["clipboard", "Bài tập file & trắc nghiệm", "Chấm tự động cho trắc nghiệm, đánh dấu rõ bài nộp trễ."],
  ["bell", "Thông báo trong ứng dụng", "Biết ngay khi có bài tập mới hoặc có điểm."],
];
const ROLE_CARDS: [Role, string, string, string][] = [
  ["student", "grad", "Sinh viên", "Xem tài liệu, nộp bài và xem điểm của bạn"],
  ["lecturer", "book", "Giảng viên", "Quản lý môn học, bài tập và chấm điểm"],
  ["admin", "shield", "Quản trị viên", "Quản lý tài khoản và phân quyền hệ thống"],
];
const FX_SPANS = [
  { style: { right: "8%", top: "12%", width: 86 }, cls: "" },
  { style: { right: "19%", bottom: "15%", width: 64 }, cls: "d1" },
  { style: { right: "31%", top: "5%", width: 68 }, cls: "d2" },
  { style: { right: "12.5%", bottom: "36%", width: 40 }, cls: "d1" },
];

export default function Login() {
  const { lastRole, enterApp, toast } = useApp();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("nguyen@hcmut.edu.vn");
  const [emailErr, setEmailErr] = useState(false);
  const [loginRole, setLoginRole] = useState<Role>(lastRole || "student");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [otpErr, setOtpErr] = useState("");
  const [resendLeft, setResendLeft] = useState(0);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (resendLeft <= 0) return;
    const t = setInterval(() => setResendLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [resendLeft > 0]);

  const submitEmail = (e: FormEvent) => {
    e.preventDefault();
    const v = email.trim();
    if (!/^[^\s@]+@hcmut\.edu\.vn$/.test(v)) {
      setEmailErr(true);
      return;
    }
    setEmailErr(false);
    setOtp(["", "", "", "", "", ""]);
    setOtpErr("");
    setResendLeft(60);
    setStep(2);
    setTimeout(() => otpRefs.current[0]?.focus(), 60);
  };

  const setDigit = (i: number, val: string) => {
    const d = val.replace(/\D/g, "").slice(-1);
    const next = [...otp];
    next[i] = d;
    setOtp(next);
    setOtpErr("");
    if (d && i < 5) otpRefs.current[i + 1]?.focus();
  };

  const onOtpKey = (i: number, e: KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[i] && i > 0) otpRefs.current[i - 1]?.focus();
  };

  const onOtpPaste = (e: ClipboardEvent) => {
    const text = (e.clipboardData.getData("text") || "").replace(/\D/g, "").slice(0, 6);
    if (!text) return;
    e.preventDefault();
    const next = ["", "", "", "", "", ""];
    text.split("").forEach((ch, i) => (next[i] = ch));
    setOtp(next);
    otpRefs.current[Math.min(text.length, 5)]?.focus();
  };

  const verify = () => {
    const code = otp.join("");
    if (code !== "123456") {
      setOtpErr("Mã OTP chưa đúng. Vui lòng nhập mã mẫu 123456.");
      return;
    }
    enterApp(loginRole);
    toast(
      "Đăng nhập thành công với vai trò <b>" + ROLE_NAMES[loginRole] + "</b> — chào mừng bạn đến với HCMUT Learn.",
      "grad"
    );
  };

  return (
    <section id="login-screen">
      <div className="login-visual">
        <div className="login-fx" aria-hidden="true">
          {FX_SPANS.map((s, i) => (
            <span key={i} className={"lf-obj " + s.cls} style={s.style}>
              <SvgHtml html={LOGIN_FX_SVGS[i]} />
            </span>
          ))}
        </div>
        <div className="brand-row">
          <div className="brand-mark">
            <img src="/bk-logo.png" alt="Logo Trường Đại học Bách khoa – ĐHQG TP.HCM" />
          </div>
          <div>
            <div className="brand-name">HCMUT Learn</div>
            <div className="brand-sub">Hệ thống quản lý học tập</div>
          </div>
        </div>
        <div>
          <h1>Tài liệu, bài tập và điểm số — tất cả trong một nơi.</h1>
          <p className="lead">
            Giảng viên quản lý môn học và chấm bài tập trung; sinh viên theo dõi deadline, nộp bài và xem phản hồi ngay trên hệ thống.
          </p>
          <div className="login-illo">
            <SvgHtml html={LOGIN_ILLO_SVG} />
          </div>
          <div className="login-feats">
            {FEATS.map((f) => (
              <div className="login-feat" key={f[1]}>
                <div className="ic"><Icon name={f[0]} size={19} /></div>
                <div>
                  <b>{f[1]}</b>
                  <span>{f[2]}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="login-foot">Dự án môn CO3011 — Quản lý dự án phần mềm · Nhóm 1</div>
      </div>

      <div className="login-form-wrap">
        <div className="login-illo-m" aria-hidden="true">
          <SvgHtml html={LOGIN_ILLO_M_SVG} />
        </div>
        <div className="login-card">
          <img className="login-logo" src="/bk-logo.png" alt="Logo Trường Đại học Bách khoa – ĐHQG TP.HCM" />
          {step === 1 ? (
            <div>
              <h2>Đăng nhập</h2>
              <p className="sub">Dùng email trường của bạn. Hệ thống sẽ gửi mã OTP 6 số để xác thực — không cần mật khẩu, không dùng SSO.</p>
              <form onSubmit={submitEmail} noValidate>
                <div className="field">
                  <label htmlFor="login-email">Email trường</label>
                  <input
                    id="login-email"
                    type="email"
                    placeholder="ten@hcmut.edu.vn"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <div className="hint">Ví dụ: mssv@hcmut.edu.vn hoặc tengv@hcmut.edu.vn</div>
                  {emailErr && (
                    <div className="err" style={{ display: "block" }}>
                      Email chưa hợp lệ — hãy dùng email trường kết thúc bằng @hcmut.edu.vn.
                    </div>
                  )}
                </div>
                <div className="field">
                  <label>Đăng nhập với vai trò</label>
                  <div className="role-cards" role="radiogroup" aria-label="Chọn vai trò đăng nhập">
                    {ROLE_CARDS.map(([r, ic, name, desc]) => (
                      <button
                        key={r}
                        type="button"
                        className={"role-card pick" + (loginRole === r ? " selected" : "")}
                        role="radio"
                        aria-checked={loginRole === r}
                        onClick={() => setLoginRole(r)}
                      >
                        <span className="dot-ic"><Icon name={ic} size={19} /></span>
                        <span>
                          <b>{name}</b>
                          <span>{desc}</span>
                        </span>
                        {loginRole === r && (
                          <span className="tick"><Icon name="check" size={12} /></span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
                <button className="btn" type="submit" style={{ width: "100%", justifyContent: "center", padding: 11 }}>
                  Gửi mã OTP
                </button>
              </form>
              <div className="demo-note">
                Bản demo: mã xác thực mẫu là <b className="mono">123456</b> (bản thật sẽ gửi về hộp thư trường của bạn). Một tài khoản có thể trải nghiệm cả 3 vai trò — muốn đổi vai trò, đăng xuất rồi chọn lại ở trang này.
              </div>
            </div>
          ) : (
            <div>
              <button type="button" className="back-link" onClick={() => setStep(1)}>
                ← Đổi email
              </button>
              <h2>Nhập mã OTP</h2>
              <p className="sub">
                Mã 6 số đã được gửi tới <b>{email}</b>. Mã có hiệu lực trong 5 phút.
              </p>
              <div className="otp-row" onPaste={onOtpPaste}>
                {otp.map((d, i) => (
                  <input
                    key={i}
                    ref={(el) => (otpRefs.current[i] = el)}
                    inputMode="numeric"
                    maxLength={1}
                    aria-label={"Số " + (i + 1)}
                    value={d}
                    onChange={(e) => setDigit(i, e.target.value)}
                    onKeyDown={(e) => onOtpKey(i, e)}
                  />
                ))}
              </div>
              {otpErr && (
                <div className="err" style={{ display: "block", color: "var(--red)", fontSize: 13, marginTop: 8 }}>{otpErr}</div>
              )}
              <div className="otp-meta">
                <span>Chưa nhận được mã? {resendLeft > 0 ? <span>(gửi lại sau {resendLeft}s)</span> : null}</span>
                <button
                  type="button"
                  className="link-btn"
                  disabled={resendLeft > 0}
                  onClick={() => {
                    setResendLeft(60);
                    toast("Đã gửi lại mã OTP tới <b>" + email + "</b> (demo: 123456).", "send");
                  }}
                >
                  Gửi lại mã
                </button>
              </div>
              <button className="btn" style={{ width: "100%", justifyContent: "center", padding: 11 }} onClick={verify}>
                Xác thực &amp; đăng nhập
              </button>
              <div className="demo-note">
                Bản demo: nhập <b className="mono">123456</b> để xác thực — xác thực xong bạn vào thẳng trang của vai trò đã chọn ở bước trước.
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
