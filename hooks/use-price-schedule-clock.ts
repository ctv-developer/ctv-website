"use client";

import { useEffect, useState } from "react";
import { getPriceTimestamp } from "@/lib/price-date";

const MAX_TIMEOUT_MS = 2_147_000_000;

export function usePriceScheduleClock(values: Array<string | Date | null | undefined>) {
  const [currentTime, setCurrentTime] = useState(() => Date.now());
  const scheduleKey = values
    .map((value) => getPriceTimestamp(value))
    .filter(Number.isFinite)
    .sort((a, b) => a - b)
    .join("|");

  useEffect(() => {
    const now = Date.now();
    const nextActivation = scheduleKey
      .split("|")
      .map(Number)
      .find((timestamp) => timestamp > now);

    if (!nextActivation) return;

    // Cộng một khoảng rất nhỏ để điều kiện now >= lịch áp dụng chắc chắn đúng.
    const delay = Math.min(Math.max(nextActivation - now + 25, 25), MAX_TIMEOUT_MS);
    const timer = window.setTimeout(() => setCurrentTime(Date.now()), delay);
    return () => window.clearTimeout(timer);
  }, [scheduleKey, currentTime]);

  return currentTime;
}
