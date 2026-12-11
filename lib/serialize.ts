/**
 * Reads and writes the JSON format the Sobriety Android app uses for export,
 * so data can move between the two apps.
 */
import { makeId } from './addiction';
import type { Addiction, Attempt, Milestone, MilestoneUnit, Priority, Status } from './types';

const HOUR_NS = 3_600_000_000_000;

type ExternalUnit =
  | { type: string; nanoseconds: number }
  | { type: string; days: number }
  | { type: string; months: number };

function unitToExternal(unit: MilestoneUnit): ExternalUnit {
  switch (unit) {
    case 'hour': return { type: 'kotlinx.datetime.TimeBased', nanoseconds: HOUR_NS };
    case 'day': return { type: 'kotlinx.datetime.DayBased', days: 1 };
    case 'week': return { type: 'kotlinx.datetime.DayBased', days: 7 };
    case 'month': return { type: 'kotlinx.datetime.MonthBased', months: 1 };
    case 'year': return { type: 'kotlinx.datetime.MonthBased', months: 12 };
  }
}

/** Converts a kotlinx DateTimeUnit into our units, scaling the amount where needed. */
function unitFromExternal(raw: any, amount: number): Milestone | null {
  if (!raw || typeof raw !== 'object') return null;
  if (typeof raw.nanoseconds === 'number') {
    const hours = (raw.nanoseconds / HOUR_NS) * amount;
    return hours >= 1 ? { amount: Math.round(hours), unit: 'hour' } : null;
  }
  if (typeof raw.days === 'number') {
    const days = raw.days * amount;
    return days % 7 === 0 && raw.days === 7 ? { amount: days / 7, unit: 'week' } : { amount: days, unit: 'day' };
  }
  if (typeof raw.months === 'number') {
    const months = raw.months * amount;
    return raw.months === 12 ? { amount: months / 12, unit: 'year' } : { amount: months, unit: 'month' };
  }
  return null;
}

function pad(n: number) {
  return n.toString().padStart(2, '0');
}

export function toExternal(list: Addiction[]) {
  return list.map((a) => ({
    name: a.name,
    status: a.status,
    history: Object.fromEntries(a.history.map((h) => [String(h.start), h.end])),
    priority: a.priority,
    daily_notes: a.dailyNotes,
    time_saving: `${pad(Math.floor(a.timeSavingMinutes / 60))}:${pad(a.timeSavingMinutes % 60)}`,
    savings: Object.fromEntries(a.savings.map((s) => [s.name, { first: s.amount, second: s.unit }])),
    milestones: a.milestones.map((m) => ({ first: m.amount, second: unitToExternal(m.unit) })),
  }));
}

export function exportJson(list: Addiction[]) {
  return JSON.stringify(toExternal(list), null, 2);
}

function parseOne(raw: any): Addiction {
  if (!raw || typeof raw.name !== 'string' || !raw.name.trim()) {
    throw new Error('Every entry needs a name.');
  }
  const history: Attempt[] = Object.entries(raw.history ?? {})
    .map(([start, end]) => ({ start: Number(start), end: Number(end) || 0 }))
    .filter((h) => Number.isFinite(h.start))
    .sort((x, y) => x.start - y.start);

  let status: Status = ['Ongoing', 'Stopped', 'Future'].includes(raw.status) ? raw.status : 'Ongoing';

  // Very old exports used last_relapse / is_stopped instead of history.
  if (history.length === 0 && raw.last_relapse != null) {
    const ts = typeof raw.last_relapse === 'number'
      ? raw.last_relapse
      : Number(raw.last_relapse.epochSeconds ?? 0) * 1000 || Date.parse(raw.last_relapse);
    if (Number.isFinite(ts)) history.push({ start: ts, end: 0 });
  }
  if (raw.is_stopped === true) status = 'Stopped';
  if (history.length === 0) history.push({ start: Date.now(), end: 0 });

  const [h, m] = String(raw.time_saving ?? '00:00').split(':').map(Number);
  const priority = [0, 1, 2].includes(raw.priority) ? (raw.priority as Priority) : 1;

  return {
    id: makeId(),
    name: raw.name.trim(),
    status,
    history,
    priority,
    dailyNotes: typeof raw.daily_notes === 'object' && raw.daily_notes ? { ...raw.daily_notes } : {},
    timeSavingMinutes: (h || 0) * 60 + (m || 0),
    savings: Object.entries(raw.savings ?? {}).map(([name, v]: [string, any]) => ({
      name,
      amount: Number(v?.first) || 0,
      unit: String(v?.second ?? ''),
    })),
    milestones: (Array.isArray(raw.milestones) ? raw.milestones : [])
      .map((ms: any) => unitFromExternal(ms?.second, Number(ms?.first) || 0))
      .filter((ms: Milestone | null): ms is Milestone => ms !== null && ms.amount > 0),
  };
}

export function importJson(text: string): Addiction[] {
  const data = JSON.parse(text);
  if (!Array.isArray(data)) throw new Error('Expected a list of trackers.');
  return data.map(parseOne);
}
