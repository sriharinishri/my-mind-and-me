import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Store } from '../../core/services/store.service';
import { FitnessService } from '../../core/services/fitness.service';
import { DIETRULES, WDAYS, WTYPES } from '../../core/data/constants';
import { addDays, fShort, parse, today } from '../../core/util/dates';
import { uid } from '../../core/util/format';
import { BindDirective } from '../../shared/bind.directive';
import { DateNavComponent, HeroComponent, QCardComponent } from '../../shared/ui.components';
import { DataTableComponent } from '../../shared/data-table.component';
import { BarChartComponent, Bar } from '../../shared/bar-chart.component';
import { WeightPanelComponent } from './weight-panel.component';
import { SizesPanelComponent } from './sizes-panel.component';
import { SPROUT_FOR } from '../../shared/sprout/sprout-art';

type Tab = 'today' | 'sizes' | 'weight' | 'plan' | 'log' | 'health';

/** Fitness & health: today's workout and diet, sizes, weight, plan, log and health records. */
@Component({
  selector: 'app-fitness',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BindDirective, HeroComponent, QCardComponent, DateNavComponent, DataTableComponent, BarChartComponent, WeightPanelComponent, SizesPanelComponent],
  templateUrl: './fitness.component.html',
})
export class FitnessComponent {
  store = inject(Store);
  fit = inject(FitnessService);
  private router = inject(Router);
  sp = SPROUT_FOR['fitness'];
  tabs: [Tab, string][] = [['today', 'Today'], ['sizes', 'Body sizes'], ['weight', 'Weight loss'], ['plan', 'Diet & workout plan'], ['log', 'Workouts'], ['health', 'Health records']];
  tab = signal<Tab>('today');
  constructor() { inject(ActivatedRoute).queryParamMap.pipe(takeUntilDestroyed()).subscribe(p => this.tab.set((p.get('tab') as Tab) || 'today')); }
  date = signal(today());
  wtypes = WTYPES; wdays = WDAYS;
  planCols = [['w', 'Workout'], ['b', 'Breakfast'], ['l', 'Lunch'], ['d', 'Dinner'], ['s', 'Snacks']];
  fShort = fShort;
  Math = Math;

  id = computed(() => 'd-' + this.date());
  o = computed(() => this.store.doc(this.id()));
  f = computed(() => this.store.fit());
  dayKey = computed(() => WDAYS[(parse(this.date()).getDay() + 6) % 7]);
  todayKey = WDAYS[(parse(today()).getDay() + 6) % 7][0];
  plan = computed(() => this.f().plan[this.dayKey()[0]] || {});
  workouts = computed(() => this.fit.on(this.date()));
  rulesOk = computed(() => this.f().rules.filter(r => this.o().fit?.rules?.[r.id]).length);
  last = computed(() => { const w = this.fit.weights(); return w[w.length - 1]; });

  /* workout form */
  w = signal({ type: 'Gym', min: '', kcal: '', notes: '' });
  setW(k: string, e: Event) { const v = (e.target as HTMLInputElement).value; this.w.update(o => ({ ...o, [k]: v })); }
  logWorkout() { this.fit.addWorkout({ date: this.date(), ...this.w() }); this.w.set({ type: this.w().type, min: '', kcal: '', notes: '' }); }
  water(n: number) { this.store.patch(this.id(), 'water', Math.max(0, (+this.o().water || 0) + n)); }

  /* rules */
  rule = signal('');
  addRule() { const t = this.rule().trim(); if (!t) return; this.store.editFit(f => f.rules.push({ id: uid(), t })); this.rule.set(''); }
  addUsualRules() { this.store.editFit(f => DIETRULES.forEach((t, i) => f.rules.push({ id: uid() + i, t }))); }
  delRule(id: string) { this.store.editFit(f => f.rules = f.rules.filter(r => r.id !== id)); }

  /* log */
  all = computed(() => this.fit.workouts());
  byType = computed(() => { const m: Record<string, number> = {}; this.all().forEach(w => m[w.type] = (m[w.type] || 0) + 1); return Object.entries(m).sort((a, b) => b[1] - a[1]); });
  totalMin = computed(() => this.all().reduce((a, w) => a + (+(w.min || 0)), 0));
  minuteBars = computed<Bar[]>(() => Array.from({ length: 14 }, (_, i) => { const d = addDays(today(), i - 13); return { label: String(+d.slice(8)), value: this.fit.minutes(d), tip: `${fShort(d)}: ${this.fit.minutes(d)} min`, hi: d === today() }; }));

  setTab(t: Tab) { this.tab.set(t); this.router.navigate([], { queryParams: { tab: t === 'today' ? null : t }, replaceUrl: true }); }
  val(e: Event) { return (e.target as HTMLInputElement).value; }
}
