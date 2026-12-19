import { Injectable, computed, inject } from '@angular/core';
import { Store } from './store.service';
import { Kind, Task } from '../data/models';
import { addDays, today, weekKey } from '../util/dates';
import { uid } from '../util/format';

const PRANK: Record<string, number> = { high: 0, med: 1, low: 2 };
export const taskSort = (a: Task, b: Task) =>
  (PRANK[a.prio || ''] ?? 3) - (PRANK[b.prio || ''] ?? 3) || String(a.time || '99').localeCompare(String(b.time || '99')) || (a.created || 0) - (b.created || 0);

/** To-do lists: adding, ticking and moving unfinished tasks forward. */
@Injectable({ providedIn: 'root' })
export class TasksService {
  private store = inject(Store);
  readonly all = computed(() => this.store.rows<Task & { cat?: string }>('t-').map(x => (x.type || !x.cat ? x : { ...x, type: x.cat })));
  readonly types = computed(() => this.store.settings().taskTypes);

  constructor() {
    this.migrateLifeTasks();
    this.rollover();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.rollover(); });
  }

  isDone(x: Task, day = today()) { return x.repeat ? !!(x.doneDates || {})[day] : x.done; }

  /** Tasks for a day: carried-over + planned for that day + every-day tasks. */
  forDay(d: string) {
    const t = today();
    const daily = this.all().filter(x => x.kind === 'daily');
    return d === t
      ? daily.filter(x => x.repeat || (!x.done && (x.date || t) <= t) || x.doneOn === t).sort(taskSort)
      : daily.filter(x => !x.repeat && (x.date === d || x.doneOn === d)).sort(taskSort);
  }
  /** Everything from To-do that belongs on a diary day: that day's tasks, the week's tasks and open long-term goals. */
  forDiary(d: string) {
    const t = today(), wk = weekKey(d);
    const weekly = this.all().filter(x => x.kind === 'weekly' && (x.week === wk || x.doneOn === d) && (!x.done || x.doneOn === d || x.week === wk));
    const long = this.all().filter(x => x.kind === 'long' && (x.doneOn === d || (d === t && !x.done)));
    return [...this.forDay(d), ...weekly.sort(taskSort), ...long.sort(taskSort)];
  }
  /** Tasks that were not done on d and moved on. */
  movedFrom(d: string) { return this.all().filter(x => (x.moved || []).includes(d) && x.doneOn !== d); }
  doneOn(d: string) { return this.all().filter(x => x.doneOn === d || (x.doneDates || {})[d]); }

  add(kind: Kind, f: Partial<Task>) {
    const o: Task = { t: (f.t || '').trim(), kind, type: f.type || '', prio: f.prio || '', time: f.time || '', notes: f.notes || '', done: false, created: Date.now() };
    if (!o.t) return;
    if (kind === 'daily') { o.date = f.date || today(); if (f.repeat) { o.repeat = true; o.doneDates = {}; } }
    if (kind === 'weekly') o.week = weekKey(today());
    if (kind === 'long') o.by = f.by || '';
    this.store.put('t-' + uid(), o);
  }
  toggle(id: string) {
    const t = today();
    this.store.edit(id, (o: Task) => {
      if (o.repeat) { o.doneDates ||= {}; if (o.doneDates[t]) delete o.doneDates[t]; else o.doneDates[t] = true; }
      else { o.done = !o.done; o.doneOn = o.done ? t : ''; }
    });
  }
  moveToTomorrow(id: string) {
    this.store.edit(id, (o: Task) => { (o.moved ||= []).push(o.date || today()); o.date = addDays((o.date || '') > today() ? o.date! : today(), 1); });
  }
  addType(name: string) {
    const n = name.trim();
    if (n && !this.types().includes(n)) this.store.editSettings(s => s.taskTypes = [...s.taskTypes, n]);
  }
  removeType(name: string) { this.store.editSettings(s => s.taskTypes = s.taskTypes.filter(x => x !== name)); }

  /** Unfinished daily tasks move to today; unfinished weekly tasks move to this week. Each move is remembered. */
  rollover() {
    const t = today(), wk = weekKey(t);
    for (const x of this.all()) {
      if (x.done || x.repeat) continue;
      if (x.kind === 'daily' && x.date && x.date < t) this.store.edit(x.id!, (o: Task) => { (o.moved ||= []).push(o.date!); o.date = t; });
      else if (x.kind === 'weekly' && x.week && x.week < wk) this.store.edit(x.id!, (o: Task) => { (o.moved ||= []).push(o.week!); o.week = wk; });
    }
  }

  /** The old "Life tasks" table becomes long-term to-dos, once. */
  private migrateLifeTasks() {
    const s = this.store.settings();
    if (s.migTasks) return;
    this.store.rows('r-tasks-').forEach((x: any, i) => {
      if (x.task && x.status !== 'Done')
        this.store.put('t-' + uid() + i, { t: x.task, kind: 'long', by: x.due || '', type: 'Personal', notes: [x.cat, x.notes].filter(Boolean).join(' · '), prio: 'med', done: false, created: x.created || Date.now() });
    });
    this.store.editSettings(st => st.migTasks = true);
  }
}
