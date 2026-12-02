"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function ScheduleRefresh() {
  const router = useRouter();
  useEffect(() => {
    let lastChecked = Date.now();
    const refreshIfDue = () => {
      if (document.visibilityState !== "visible" || Date.now() - lastChecked < 60_000) return;
      lastChecked = Date.now();
      router.refresh();
    };
    const timer = window.setInterval(refreshIfDue, 60_000);
    document.addEventListener("visibilitychange", refreshIfDue);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refreshIfDue);
    };
  }, [router]);
  return null;
}
