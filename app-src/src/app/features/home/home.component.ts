import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MoodService } from '../../core/services/mood.service';
import { Store } from '../../core/services/store.service';
import { TasksService } from '../../core/services/tasks.service';
import { MoneyService } from '../../core/services/money.service';
import { InsightsService, DayStats } from '../../core/services/insights.service';
import { Task } from '../../core/data/models';
import { addDays, fDM, fWeekday, range, today } from '../../core/util/dates';
import { rs, round1 } from '../../core/util/format';
import { HeroComponent, QCardComponent } from '../../shared/ui.components';
import { TaskAddComponent } from '../../shared/task-add.component';
import { TaskRowComponent } from '../../shared/task-row.component';
import { BarChartComponent, Bar } from '../../shared/bar-chart.component';
import { TaskEditComponent } from '../todo/task-edit.component';
import { HomeWeekComponent } from './home-week.component';
import { StickerComponent } from '../../shared/stickers/sticker.component';
import { homePose } from '../../shared/sprout/sprout-art';

/** Home: quick to-do, water, and today's and this week's analytics. Everything else is filled in from the Diary. */
@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, HeroComponent, QCardComponent, TaskAddComponent, TaskRowComponent, BarChartComponent, TaskEditComponent, HomeWeekComponent, StickerComponent],
  templateUrl: './home.component.html',
})
export class HomeComponent {
  store = inject(Store);
  private moodSvc = inject(MoodService);
  tasks = inject(TasksService);
  private money = inject(MoneyService);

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

  /* habits */
  routine = computed(() => this.store.settings().routine);
  habitsDone = computed(() => { const r = this.o().routine || {}; return this.routine().filter(x => r[x.id]).length; });

}
