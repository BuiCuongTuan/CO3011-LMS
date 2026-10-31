import { useEffect, useState } from "react";

// Ticking clock for live countdowns (updates every `ms`, default 30s like the original).
export function useNow(ms = 30000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}
