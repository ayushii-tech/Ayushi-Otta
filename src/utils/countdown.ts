export interface CountdownResult {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
  status: 'upcoming' | 'urgent' | 'today' | 'passed';
  statusLabel: string;
  formattedDate: string;
}

export function getDefaultExamDate(): string {
  const target = new Date();
  target.setDate(target.getDate() + 3);
  const year = target.getFullYear();
  const month = String(target.getMonth() + 1).padStart(2, '0');
  const day = String(target.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getOffsetDate(daysFromToday: number): string {
  const target = new Date();
  target.setDate(target.getDate() + daysFromToday);
  const year = target.getFullYear();
  const month = String(target.getMonth() + 1).padStart(2, '0');
  const day = String(target.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function calculateCountdown(dateStr: string, timeStr: string, nowMs: number = Date.now()): CountdownResult {
  const safeDate = dateStr || getDefaultExamDate();
  const safeTime = timeStr || '09:00';
  const [year, month, day] = safeDate.split('-').map(Number);
  const [hour, minute] = safeTime.split(':').map(Number);

  const targetDate = new Date(
    year || new Date().getFullYear(),
    (month || 1) - 1,
    day || 1,
    isNaN(hour) ? 9 : hour,
    isNaN(minute) ? 0 : minute,
    0,
    0
  );

  const diffMs = targetDate.getTime() - nowMs;

  const formattedDate = targetDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  if (diffMs <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMs: diffMs,
      status: 'passed',
      statusLabel: 'Exam window started or passed',
      formattedDate,
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const now = new Date(nowMs);
  const isSameDay =
    now.getFullYear() === targetDate.getFullYear() &&
    now.getMonth() === targetDate.getMonth() &&
    now.getDate() === targetDate.getDate();

  let status: CountdownResult['status'] = 'upcoming';
  let statusLabel = `${days} day${days === 1 ? '' : 's'} remaining`;

  if (isSameDay) {
    status = 'today';
    statusLabel = 'Today — Final hall check';
  } else if (diffMs < 24 * 60 * 60 * 1000) {
    status = 'urgent';
    statusLabel = 'Under 24 hours — Pack tonight';
  } else if (days === 1) {
    status = 'urgent';
    statusLabel = 'Tomorrow — Pack tonight';
  }

  return {
    days,
    hours,
    minutes,
    seconds,
    totalMs: diffMs,
    status,
    statusLabel,
    formattedDate,
  };
}
