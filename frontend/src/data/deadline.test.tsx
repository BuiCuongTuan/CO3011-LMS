import { afterEach, expect, it, vi } from "vitest";
import { countdownLabel, demoNow, parseDeadline, remainingInfo } from "./helpers";
import { toAssignment } from "./apiMappers";
afterEach(() => vi.useRealTimers());
it("uses the real clock outside October and preserves midnight", () => {
  vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-24T12:00:00Z"));
  expect(demoNow().getTime()).toBe(Date.now());
  const date = parseDeadline("25/11/2026, 00:00")!;
  expect(date.getHours()).toBe(0); expect(date.getMinutes()).toBe(0);
});
it("counts from the exact API timestamp, including seconds and timezone", () => {
  const a = toAssignment({ id: "1", courseId: "1", title: "FILE", type: "FILE", deadlineAt: "2026-11-24T19:00:30+07:00", allowLate: false, maxScore: 10, isPublished: true });
  expect(remainingInfo(a, new Date("2026-11-24T12:00:00Z")).ms).toBe(30000);
  expect(countdownLabel(a, new Date("2026-11-24T12:00:31Z"))).toBe("Đã quá hạn");
});
