import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MoodService } from '../../core/services/mood.service';
import { Store } from '../../core/services/store.service';
import { TasksService } from '../../core/services/tasks.service';
import { MoneyService } from '../../core/services/money.service';
import { FitnessService } from '../../core/services/fitness.service';
import { CycleService } from '../../core/services/cycle.service';
import { EventsService, evType } from '../../core/services/events.service';
import { InsightsService, DayStats } from '../../core/services/insights.service';
import { EVENT_TYPES, QUOTES } from '../../core/data/constants';
import { Task } from '../../core/data/models';
import { addDays, diff, fDM, fLong, fWeekday, range, today } from '../../core/util/dates';
import { rs, round1 } from '../../core/util/format';
import { BindDirective } from '../../shared/bind.directive';
import { HeroComponent, MoodPickerComponent, QCardComponent } from '../../shared/ui.components';
import { TaskAddComponent } from '../../shared/task-add.component';
import { TaskRowComponent } from '../../shared/task-row.component';
import { MoneyAddComponent } from '../../shared/money-add.component';
import { BarChartComponent, Bar } from '../../shared/bar-chart.component';
import { TaskEditComponent } from '../todo/task-edit.component';
import { HomeWeekComponent } from './home-week.component';
import { StickerComponent } from '../../shared/stickers/sticker.component';
import { homePose } from '../../shared/sprout/sprout-art';

/** Home dashboard: today at a glance, quick add, and this week's charts. */
@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, BindDirective, HeroComponent, QCardComponent, MoodPickerComponent, TaskAddComponent, TaskRowComponent, MoneyAddComponent, BarChartComponent, TaskEditComponent, HomeWeekComponent, StickerComponent],
  templateUrl: './home.component.html',
})
export class HomeComponent {
  store = inject(Store);
  private moodSvc = inject(MoodService);
  tasks = inject(TasksService);
  private money = inject(MoneyService);
  fit = inject(FitnessService);
  private cycle = inject(CycleService);
  events = inject(EventsService);
  private insights = inject(InsightsService);

  t = today();
  id = 'd-' + this.t;
  o = computed(() => this.store.doc(this.id));
  pose = homePose();
  greeting = (() => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; })();
  name = computed(() => this.store.settings().name);
  dayNum = this.t.slice(8);
  monthYear = new Date(this.t + 'T00:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  weekday = fWeekday(this.t);
  quote = QUOTES[Math.floor(diff('2024-01-01', this.t)) % QUOTES.length];
  rs = rs; fDM = fDM;
  stories = [
    { to: '/diary', label: 'Diary', st: 'book' }, { to: '/todo', label: 'To-do', st: 'clipboard' },
    { to: '/cycle', label: 'Cycle', st: 'flower' }, { to: '/events', label: 'Events', st: 'calendar' },
    { to: '/money', label: 'Money', st: 'piggy' }, { to: '/fitness', label: 'Fitness', st: 'dumbbell' },
    { to: '/board', label: 'Vision', st: 'sparkles' }, { to: '/analytics', label: 'Insights', st: 'target' },
  ];

  /* to-do */
  todayTasks = computed(() => this.tasks.forDay(this.t));
  openTasks = computed(() => this.todayTasks().filter(x => !this.tasks.isDone(x)));
  doneCount = computed(() => this.todayTasks().length - this.openTasks().length);
  editing = signal<Task | null>(null);

  /* today tiles */
  mood = computed(() => this.moodSvc.of(this.o().mood));
  monthTotals = computed(() => this.money.totals(this.money.on(this.t.slice(0, 7))));
  todayTotals = computed(() => this.money.totals(this.money.on(this.t)));
  waterGoal = 8;
  glassList = [1, 2, 3, 4, 5, 6, 7, 8];
  water = computed(() => +this.o().water || 0);
  waterLeft = computed(() => Math.max(0, this.waterGoal - this.water()));
  setWater(n: number) { this.store.patch(this.id, 'water', Math.max(0, Math.min(20, n))); }

  /* last 7 days, for the charts */
  week = computed<DayStats[]>(() => { this.store.docs(); return range(addDays(this.t, -6), 7).map(d => this.insights.day(d)); });
  bars(key: keyof DayStats): Bar[] {
    return this.week().map(d => ({ label: fWeekday(d.date, 'narrow'), value: +d[key] || 0, tip: `${fWeekday(d.date, 'short')} ${fDM(d.date)}: ${d[key]}`, hi: d.date === this.t }));
  }
  avg(key: keyof DayStats) { const v = this.week().map(d => +d[key]).filter(x => x > 0); return v.length ? round1(v.reduce((a, b) => a + b, 0) / v.length) : 0; }
  total(key: keyof DayStats) { return round1(this.week().reduce((a, d) => a + (+d[key] || 0), 0)); }
  charts = computed(() => [
    { key: 'tasks', title: 'Tasks done', color: 'var(--t2)', note: this.total('tasks') + ' this week', fmt: 'n' },
    { key: 'mood', title: 'Mood (1–5)', color: 'var(--t2)', note: 'avg ' + this.avg('mood'), fmt: 'n', max: 5 },
    { key: 'water', title: 'Water glasses', color: 'var(--t3)', note: 'avg ' + this.avg('water'), fmt: 'n' },
    { key: 'workout', title: 'Workout minutes', color: 'var(--t2)', note: this.total('workout') + ' min', fmt: 'n' },
    { key: 'spend', title: 'Spent', color: 'var(--t4)', note: rs(this.total('spend')) + ' this week', fmt: 'rs' },
    { key: 'habits', title: 'Habits done', color: 'var(--t3)', note: 'avg ' + this.avg('habits') + '%', fmt: '%', max: 100 },
  ] as { key: keyof DayStats; title: string; color: string; note: string; fmt: any; max?: number }[]);
  sleepBars = computed(() => this.bars('sleep'));
  sleepAvg = computed(() => this.avg('sleep'));

  /* weight goal */
  weights = computed(() => this.fit.weights());
  goal = computed(() => {
    const f = this.store.fit(), w = this.weights();
    const now = w.length ? w[w.length - 1].kg : 0, start = +(f.start || 0) || (w.length ? w[0].kg : 0), target = +(f.goal || 0);
    const lost = start && now ? round1(start - now) : 0, toGo = target && now ? round1(now - target) : 0;
    const pct = start && target && start !== target ? Math.max(0, Math.min(100, Math.round(((start - now) / (start - target)) * 100))) : 0;
    return { now, start, target, lost, toGo, pct, by: f.by, last: w.length ? w[w.length - 1].date : '' };
  });
  weightBars = computed<Bar[]>(() => this.weights().slice(-8).map(w => ({ label: fDM(w.date), value: w.kg, tip: `${fDM(w.date)}: ${w.kg} kg` })));
  kg = signal('');
  weighIn() { if (+this.kg() > 0) { this.fit.weighIn(this.t, +this.kg()); this.kg.set(''); } }

  /* cycle & events */
  cyc = computed(() => {
    const C = this.cycle.info();
    return { day: this.cycle.cycleDay(this.t, C), next: C.next, inDays: C.next ? diff(this.t, C.next) : null, has: C.ps.length > 0 };
  });
  upcoming = computed(() => this.events.upcoming(4).map(e => ({ ...e, color: EVENT_TYPES.find(x => x.key === evType(e))!.color, days: diff(this.t, e.n) })));

  /* habits */
  routine = computed(() => this.store.settings().routine);

  val(e: Event) { return (e.target as HTMLInputElement).value; }
}
