export interface Habit {
  id: string;
  name: string;
  createdAt: number;
  /** ISO date strings ("YYYY-MM-DD"), one per day checked in. */
  checkIns: string[];
}
