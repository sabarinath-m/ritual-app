// A local list key, not a security-sensitive identifier — Math.random is
// entirely sufficient here, so there's no reason to pull in a UUID
// package for it (see Meridian's README for the fuller version of this
// same reasoning, applied there to a case where the ID crosses devices).
export function generateHabitId(): string {
  return `habit-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
