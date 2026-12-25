import { useEffect, useState } from 'react';

function formatTime(date: Date): string {
  return date.toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' });
}

/**
 * Single clock aligned precisely to minute boundaries to avoid
 * wasteful per-second DOM re-renders and battery drain on iPhone.
 */
export function useMinuteClock(): string {
  const [label, setLabel] = useState(() => formatTime(new Date()));

  useEffect(() => {
    let timerId: number | undefined;

    const scheduleNext = () => {
      const now = new Date();
      setLabel(formatTime(now));
      const msToNextMinute = (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 40;
      timerId = window.setTimeout(scheduleNext, Math.max(1000, msToNextMinute));
    };

    scheduleNext();
    return () => {
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, []);

  return label;
}
