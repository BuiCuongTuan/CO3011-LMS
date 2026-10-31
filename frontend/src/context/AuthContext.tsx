import type { ReactNode } from "react";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { Person, Role, Screen } from "../types";
import { PEOPLE } from "../data/mockData";
import { HOME_ROUTES } from "../routes/navigation";

export interface AuthContextValue {
  isAuthenticated: boolean;
  role: Role;
  lastRole: Role;
  screen: Screen;
  enterApp: (r: Role) => void;
  logout: () => void;
  people: Person;
}

const AuthCtx = createContext<AuthContextValue | null>(null);

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

export function AuthProvider({ children }: { children: ReactNode }) {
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

  // Lắng nghe sự kiện 401 Unauthorized từ axios apiClient để tự động đăng xuất
  useEffect(() => {
    const onUnauthorized = () => {
      setIsAuthenticated(false);
      setScreen("login");
      navigate("/login");
    };
    window.addEventListener("lms:unauthorized", onUnauthorized);
    return () => window.removeEventListener("lms:unauthorized", onUnauthorized);
  }, [navigate]);

  const enterApp = useCallback(
    (r: Role) => {
      setIsAuthenticated(true);
      setRole(r);
      setLastRole(r);
      setScreen("app");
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

  const value: AuthContextValue = {
    isAuthenticated,
    role,
    lastRole,
    screen,
    enterApp,
    logout,
    people: PEOPLE[role],
  };

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

