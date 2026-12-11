import { UNIT_MS } from './time';
import type { Addiction, Milestone, Priority, SortOrder } from './types';

export function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function createAddiction(name: string, start: number, priority: Priority): Addiction {
  return {
    id: makeId(),
    name: name.trim(),
    status: start > Date.now() ? 'Future' : 'Ongoing',
    history: [{ start, end: 0 }],
    priority,
    dailyNotes: {},
    timeSavingMinutes: 0,
    savings: [],
    milestones: [],
  };
}

export function lastAttempt(a: Addiction) {
  return a.history[a.history.length - 1];
}

/** A future tracker becomes ongoing once its start time passes. */
export function currentStatus(a: Addiction, now = Date.now()) {
  if (a.status === 'Future' && lastAttempt(a).start <= now) return 'Ongoing';
  return a.status;
}

/** Brings a stored addiction's status up to date. */
export function normalize(a: Addiction, now = Date.now()): Addiction {
  const status = currentStatus(a, now);
  return status === a.status ? a : { ...a, status };
}

/** Log a relapse (Ongoing) or start tracking now (Stopped / Future). */
export function relapse(input: Addiction, now = Date.now()): Addiction {
  const a = normalize(input, now);
  let history = [...a.history];
  if (a.status === 'Ongoing') {
    history[history.length - 1] = { ...history[history.length - 1], end: now };
  } else if (a.status === 'Future') {
    history = history.slice(0, -1);
  }
  history.push({ start: now, end: 0 });
  return { ...a, history, status: 'Ongoing' };
}

/** Stop tracking (the person no longer wants to abstain). */
export function stop(input: Addiction, now = Date.now()): Addiction {
  const a = normalize(input, now);
  let history = [...a.history];
  if (a.status === 'Ongoing') {
    history[history.length - 1] = { ...history[history.length - 1], end: now };
  } else if (a.status === 'Future') {
    history = history.slice(0, -1);
    if (history.length === 0) history = [{ start: now, end: now }];
  }
  return { ...a, history, status: 'Stopped' };
}

/** Indices of finished attempts (excludes the running or upcoming one). */
export function completedIndices(a: Addiction) {
  const count = currentStatus(a) === 'Stopped' ? a.history.length : a.history.length - 1;
  return Array.from({ length: Math.max(0, count) }, (_, i) => i);
}

export function averageDuration(a: Addiction, indices: number[]) {
  if (indices.length === 0) return null;
  const total = indices.reduce((sum, i) => sum + (a.history[i].end - a.history[i].start), 0);
  return total / indices.length;
}

/** Average length of the last `count` finished attempts, or null if there are none. */
export function recentAverage(a: Addiction, count: number) {
  if (count <= 0) return null;
  return averageDuration(a, completedIndices(a).slice(-count));
}

/** Current streak length in ms (0 when stopped or not started). */
export function currentStreak(a: Addiction, now = Date.now()) {
  if (currentStatus(a, now) !== 'Ongoing') return 0;
  return now - lastAttempt(a).start;
}

export function milestoneMs(m: Milestone) {
  return m.amount * UNIT_MS[m.unit];
}

export function milestoneProgress(a: Addiction, m: Milestone, now = Date.now()) {
  const start = lastAttempt(a).start;
  const goal = start + milestoneMs(m);
  const progress = currentStatus(a, now) === 'Ongoing' ? Math.min(1, Math.max(0, (now - start) / (goal - start))) : 0;
  return { goal, progress };
}

export function sortedMilestones(a: Addiction, sort: SortOrder, hideCompleted: boolean, now = Date.now()) {
  let list = a.milestones.map((m, index) => ({ ...m, index }));
  if (sort !== 'none') {
    list = [...list].sort((x, y) => (milestoneMs(x) - milestoneMs(y)) * (sort === 'asc' ? 1 : -1));
  }
  if (hideCompleted) {
    const start = lastAttempt(a).start;
    list = list.filter((m) => now < start + milestoneMs(m));
  }
  return list;
}

export function sortedNotes(a: Addiction, sort: SortOrder) {
  const list = Object.entries(a.dailyNotes);
  if (sort === 'none') return list;
  return list.sort(([x], [y]) => (sort === 'asc' ? x.localeCompare(y) : y.localeCompare(x)));
}

export function sortByPriority(list: Addiction[]) {
  return [...list].sort((a, b) => a.priority - b.priority);
}
