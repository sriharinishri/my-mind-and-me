import { Injectable, computed, inject } from '@angular/core';
import { Store } from './store.service';
import { Workout } from '../data/models';
import { SIZES } from '../data/constants';
import { addDays, pad, parse, today, weekKey } from '../util/dates';
import { uid } from '../util/format';

export interface WeighIn { date: string; kg: number; waist: number }

/** Workouts, weight, diet rules and weekly body sizes. */
@Injectable({ providedIn: 'root' })
export class FitnessService {
  private store = inject(Store);
  readonly workouts = computed(() => this.store.rows<Workout>('w-').sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.created || 0) - (a.created || 0)));
  readonly weights = computed<WeighIn[]>(() => this.store.rows<any>('d-').filter(o => +o.weight > 0)
    .map(o => ({ date: o.date || o.id.slice(2), kg: +o.weight, waist: +o.waist || 0 })).sort((a, b) => a.date.localeCompare(b.date)));
  readonly sizes = computed(() => this.store.rows<any>('ms-').filter(r => this.filled(r)).sort((a, b) => a.id.localeCompare(b.id)));

  on(d: string) { return this.workouts().filter(w => w.date === d); }
  minutes(d: string) { return this.on(d).reduce((a, w) => a + (+(w.min || 0)), 0); }
  moved(d: string) { return this.on(d).length > 0 || !!this.store.doc('d-' + d).gym; }
  dietOk(d: string) { const o = this.store.doc('d-' + d); return this.store.fit().rules.filter(r => o?.fit?.rules?.[r.id]).length; }

  readonly stats = computed(() => {
    this.store.docs();
    const t = today(), f = this.store.fit();
    let streak = 0, d = this.moved(t) ? t : addDays(t, -1);
    while (streak < 3660 && this.moved(d)) { streak++; d = addDays(d, -1); }
    const wk = weekKey(t), ws = this.workouts().filter(w => w.date >= wk && w.date <= t);
    let dietDays = 0;
    if (f.rules.length) for (let i = 1; i <= +t.slice(8); i++) if (this.dietOk(t.slice(0, 8) + pad(i)) === f.rules.length) dietDays++;
    return { streak, wkDays: new Set(ws.map(w => w.date)).size, wkMin: ws.reduce((a, w) => a + (+(w.min || 0)), 0), dietDays };
  });

  addWorkout(w: { date: string; type: string; min?: any; kcal?: any; notes?: string }) {
    this.store.put('w-' + uid(), { date: w.date, type: w.type || 'Workout', min: w.min ? +w.min : '', kcal: w.kcal ? +w.kcal : '', notes: w.notes || '', created: Date.now() });
    this.store.patch('d-' + w.date, 'gym', true);
  }
  weighIn(date: string, kg: number, waist?: number) {
    this.store.edit('d-' + date, o => { o.weight = +kg; if (waist) o.waist = +waist; });
  }

  /* ---------- body sizes ---------- */
  filled(o: any) { return !!o && SIZES.some(([k]) => +o[k] > 0); }
  reminderDay() { const v = this.store.settings().msDay; return v === undefined || v === '' ? 0 : +v; }
  /** True when this week's sizes are missing and the reminder day has come. */
  sizesDue() {
    const t = today(), s = this.store.settings();
    if (this.filled(this.store.get('ms-' + weekKey(t))) || s.msSnooze === t) return false;
    return (parse(t).getDay() + 6) % 7 >= (this.reminderDay() + 6) % 7;
  }
  snoozeSizes() { this.store.editSettings(s => s.msSnooze = today()); }
}
