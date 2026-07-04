/**
 * Streak calculation — the one piece of business logic in this app
 * actually worth getting right, per the project's own scope (the app
 * around it is deliberately simple; the process rigor is the point, see
 * README). Pure functions, no React/Recoil dependency, so they're
 * trivially callable from anywhere including a future test suite.
 *
 * All dates are "YYYY-MM-DD" strings — that format sorts and compares
 * correctly as plain strings, which is why it's used as the check-in key
 * instead of a timestamp. Day arithmetic still goes through Date.UTC so a
 * user's local DST transition never silently shifts a streak by a day.
 */

function toISO(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function parseISO(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function addDays(iso: string, delta: number): string {
  const date = parseISO(iso);
  date.setUTCDate(date.getUTCDate() + delta);
  return toISO(date);
}

export function todayISO(): string {
  return toISO(new Date());
}

/**
 * The streak "as of today": still counts as current if the most recent
 * check-in was yesterday (you haven't broken it yet, just haven't
 * logged today), but not if the gap is 2+ days.
 */
export function calculateCurrentStreak(checkIns: string[], today: string = todayISO()): number {
  const checkInSet = new Set(checkIns);

  let anchor: string;
  if (checkInSet.has(today)) {
    anchor = today;
  } else if (checkInSet.has(addDays(today, -1))) {
    anchor = addDays(today, -1);
  } else {
    return 0;
  }

  let streak = 0;
  let cursor = anchor;
  while (checkInSet.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function calculateLongestStreak(checkIns: string[]): number {
  if (checkIns.length === 0) {
    return 0;
  }

  const sorted = Array.from(new Set(checkIns)).sort();
  let longest = 1;
  let current = 1;

  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === addDays(sorted[i - 1], 1)) {
      current += 1;
    } else {
      current = 1;
    }
    longest = Math.max(longest, current);
  }

  return longest;
}

export function calculateCompletionRate(checkIns: string[], sinceISO: string): number {
  const start = parseISO(sinceISO);
  const end = parseISO(todayISO());
  const totalDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1);
  const uniqueCheckIns = new Set(checkIns).size;
  return Math.min(1, uniqueCheckIns / totalDays);
}
