import { Injectable, inject } from '@angular/core';
import { Store } from './store.service';
import { TasksService } from './tasks.service';
import { MoneyService } from './money.service';
import { FitnessService } from './fitness.service';
import { MoodService } from './mood.service';
import { addDays, daysInMonth, fDM, fMonthName, fWeekday, pad, range, weekKey } from '../util/dates';
import { mean, round1, sum } from '../util/format';

/** The numbers measured for every day. */
export interface DayStats {
  date: string;
  sleep: number; water: number; mood: number; energy: number; stress: number; confidence: number;
  tasks: number; workout: number; moved: number; clean: number; habits: number; steps: number;
  spend: number; income: number; save: number; weight: number; challenge: number; written: number;
}

/** How each metric is shown and how a period is summed up. */
export interface Metric { key: keyof DayStats; label: string; color: string; fmt: 'n' | 'rs' | 'h' | '%'; agg: 'avg' | 'sum' | 'days' | 'last'; unit?: string; better: 'up' | 'down' | '' }

export const METRICS: Metric[] = [
  { key: 'mood', label: 'Mood (1–5)', color: 'var(--t2)', fmt: 'n', agg: 'avg', better: 'up' },
  { key: 'energy', label: 'Energy (1–5)', color: 'var(--t3)', fmt: 'n', agg: 'avg', better: 'up' },
  { key: 'stress', label: 'Stress (1–5)', color: 'var(--t3)', fmt: 'n', agg: 'avg', better: 'down' },
  { key: 'confidence', label: 'Confidence (1–5)', color: 'var(--t3)', fmt: 'n', agg: 'avg', better: 'up' },
  { key: 'sleep', label: 'Sleep hours', color: 'var(--t3)', fmt: 'h', agg: 'avg', better: 'up' },
  { key: 'water', label: 'Water glasses', color: 'var(--t3)', fmt: 'n', agg: 'avg', better: 'up' },
  { key: 'tasks', label: 'Tasks done', color: 'var(--t2)', fmt: 'n', agg: 'sum', better: 'up' },
  { key: 'habits', label: 'Habits done', color: 'var(--t3)', fmt: '%', agg: 'avg', better: 'up' },
  { key: 'workout', label: 'Workout minutes', color: 'var(--t2)', fmt: 'n', agg: 'sum', unit: 'min', better: 'up' },
  { key: 'moved', label: 'Active days', color: 'var(--t2)', fmt: 'n', agg: 'days', better: 'up' },
  { key: 'clean', label: 'Clean-eating days', color: 'var(--t2)', fmt: 'n', agg: 'days', better: 'up' },
  { key: 'steps', label: 'Steps', color: 'var(--t2)', fmt: 'n', agg: 'avg', better: 'up' },
  { key: 'challenge', label: 'Challenges completed', color: 'var(--t3)', fmt: 'n', agg: 'sum', better: 'up' },
  { key: 'spend', label: 'Spent', color: 'var(--t4)', fmt: 'rs', agg: 'sum', better: 'down' },
  { key: 'income', label: 'Income', color: 'var(--t2)', fmt: 'rs', agg: 'sum', better: 'up' },
  { key: 'save', label: 'Saved', color: 'var(--t4)', fmt: 'rs', agg: 'sum', better: 'up' },
  { key: 'weight', label: 'Weight (kg)', color: 'var(--t2)', fmt: 'n', agg: 'last', unit: 'kg', better: '' },
  { key: 'written', label: 'Days written', color: 'var(--t4)', fmt: 'n', agg: 'days', better: 'up' },
];

export interface Bucket { key: string; label: string; long: string; days: string[] }

/** Daily numbers and period summaries for Home and Insights. */
@Injectable({ providedIn: 'root' })
export class InsightsService {
  private store = inject(Store);
  private moodSvc = inject(MoodService);
  private tasks = inject(TasksService);
  private money = inject(MoneyService);
  private fit = inject(FitnessService);

  day(d: string): DayStats {
    const o = this.store.doc('d-' + d), r = this.store.settings().routine;
    const m = this.money.totals(this.money.on(d));
    const filled = Object.keys(o).filter(k => k !== 'date' && o[k] !== '' && o[k] != null && o[k] !== false).length;
    return {
      date: d,
      sleep: +o.sleep || 0, water: +o.water || 0, mood: this.moodSvc.of(o.mood)?.score || 0,
      energy: +o.energy || 0, stress: +o.stress || 0, confidence: +o.confidence || 0,
      tasks: this.tasks.doneOn(d).length, workout: this.fit.minutes(d), moved: this.fit.moved(d) ? 1 : 0, clean: o.clean ? 1 : 0,
      habits: r.length ? Math.round((r.filter(x => o.routine?.[x.id]).length / r.length) * 100) : 0,
      steps: +o.steps || 0, spend: m.spend, income: m.income, save: m.save, weight: +o.weight || 0,
      challenge: o.challenge?.done ? 1 : 0, written: filled > 0 ? 1 : 0,
    };
  }

  /** Sum up one metric over some days, the way that metric should be read. */
  summary(days: DayStats[], m: Metric): number {
    const vals = days.map(d => +d[m.key] || 0);
    if (m.agg === 'sum' || m.agg === 'days') return round1(sum(vals));
    if (m.agg === 'last') { const v = vals.filter(x => x > 0); return v.length ? v[v.length - 1] : 0; }
    const v = vals.filter(x => x > 0);
    return v.length ? round1(mean(v)) : 0;
  }

  /* ---------- time buckets ---------- */
  /** Last n weeks (Monday to Sunday), oldest first. */
  weeks(endDay: string, n = 8): Bucket[] {
    const last = weekKey(endDay);
    return Array.from({ length: n }, (_, i) => {
      const s = addDays(last, -7 * (n - 1 - i));
      return { key: s, label: fDM(s), long: `${fDM(s)} – ${fDM(addDays(s, 6))}`, days: range(s, 7) };
    });
  }
  /** The 12 months of a year. */
  months(year: string): Bucket[] {
    return Array.from({ length: 12 }, (_, i) => {
      const k = `${year}-${pad(i + 1)}`;
      return { key: k, label: fMonthName(k, 'short'), long: fMonthName(k) + ' ' + year, days: range(k + '-01', daysInMonth(k)) };
    });
  }
  /** Each day of a week. */
  weekDays(monday: string): Bucket[] { return range(monday, 7).map(d => ({ key: d, label: fWeekday(d, 'short'), long: fWeekday(d) + ' ' + fDM(d), days: [d] })); }
  /** Each day of a month. */
  monthDays(month: string): Bucket[] { return range(month + '-01', daysInMonth(month)).map(d => ({ key: d, label: String(+d.slice(8)), long: fDM(d), days: [d] })); }
  /** The last few years. */
  years(endYear: string, n = 4): Bucket[] {
    return Array.from({ length: n }, (_, i) => {
      const y = String(+endYear - (n - 1 - i));
      return { key: y, label: y, long: y, days: range(y + '-01-01', +y % 4 === 0 ? 366 : 365) };
    });
  }
}
