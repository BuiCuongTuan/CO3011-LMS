import axios from "axios";
import { apiClient } from "./apiClient";
import type { ApiErrorResponse } from "./types";

const isQuizDemo = import.meta.env.DEV && import.meta.env.MODE === "quiz";
const demoPort = Number(import.meta.env.VITE_QUIZ_TEST_API_PORT || 3001);
if (isQuizDemo && (!Number.isInteger(demoPort) || demoPort < 1024 || demoPort > 65535)) throw new Error("Cổng backend test quiz không hợp lệ.");

// Normal integration uses the shared login owner's client. The isolated demo
// uses its own cookie session and never reads/writes the application's storage.
export const quizApiClient = isQuizDemo ? axios.create({
  baseURL: `http://127.0.0.1:${demoPort}/api/v1`,
  withCredentials: true,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
}) : apiClient;

if (isQuizDemo) {
  quizApiClient.interceptors.response.use((response) => response.data, (error) => {
    const body = error.response?.data as ApiErrorResponse | undefined;
    return Promise.reject(body?.error || { code: "NETWORK_ERROR", message: error.message || "Không thể kết nối backend test." });
  });
}
