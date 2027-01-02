"use client";

import { useSyncExternalStore } from "react";
import {
  formatOpenDaysLabel,
  getIstWeekdayKey,
  type WeekdayKey,
} from "@/lib/schedule";

const subscribeNoop = () => () => {};

function useClientIstWeekday(): WeekdayKey | null {
  return useSyncExternalStore(
    subscribeNoop,
    () => getIstWeekdayKey(),
    () => null
  );
}

export function OpenStatusPill({
  openDays,
  opdHours,
}: {
  openDays: WeekdayKey[];
  opdHours: string;
}) {
  const today = useClientIstWeekday();
  const scheduleLabel = formatOpenDaysLabel(openDays);

  // Neutral server fallback before client IST check
  if (!today) {
    return (
      <span className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-surface-low text-primary-deep">
        {scheduleLabel} &bull; {opdHours}
      </span>
    );
  }

  const isOpenToday = openDays.includes(today);

  if (isOpenToday) {
    return (
      <span className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary-fixed/60 text-primary-deep">
        <span className="w-2 h-2 rounded-full bg-primary inline-block" />
        Open Today &bull; {opdHours}
      </span>
    );
  }

  return (
    <span className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-secondary-fixed/70 text-secondary">
      <span className="w-2 h-2 rounded-full bg-secondary inline-block" />
      Closed Today &bull; {scheduleLabel} ({opdHours})
    </span>
  );
}
