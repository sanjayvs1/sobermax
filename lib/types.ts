export type Status = 'Ongoing' | 'Stopped' | 'Future';

/** 0 = high, 1 = medium, 2 = low (matches the Android app's ordinal). */
export type Priority = 0 | 1 | 2;

/** One sober attempt. `end === 0` means the attempt is still running (or hasn't started yet). */
export type Attempt = { start: number; end: number };

export type MilestoneUnit = 'hour' | 'day' | 'week' | 'month' | 'year';

export type Milestone = { amount: number; unit: MilestoneUnit };

export type Saving = { name: string; amount: number; unit: string };

export type Addiction = {
  id: string;
  name: string;
  status: Status;
  history: Attempt[];
  priority: Priority;
  /** Keyed by local date, YYYY-MM-DD. */
  dailyNotes: Record<string, string>;
  /** Time saved per day, in minutes. */
  timeSavingMinutes: number;
  savings: Saving[];
  milestones: Milestone[];
};

export type SortOrder = 'asc' | 'desc' | 'none';
export type ThemePref = 'system' | 'light' | 'dark';
export type DateFormat = 'MMMM dd yyyy' | 'dd MMMM yyyy' | 'MMM dd yyyy' | 'dd MMM yyyy';

export type Settings = {
  theme: ThemePref;
  dateFormat: DateFormat;
  addNoteAfterRelapse: boolean;
  /** How many recent attempts the "recent average" uses. 0 hides it. */
  averageWindow: number;
  sortNotes: SortOrder;
  sortMilestones: SortOrder;
  hideCompletedMilestones: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  dateFormat: 'MMMM dd yyyy',
  addNoteAfterRelapse: true,
  averageWindow: 3,
  sortNotes: 'asc',
  sortMilestones: 'asc',
  hideCompletedMilestones: false,
};

export const PRIORITY_LABELS = ['High', 'Medium', 'Low'] as const;
