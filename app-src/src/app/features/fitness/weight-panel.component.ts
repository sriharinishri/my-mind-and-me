import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Store } from '../../core/services/store.service';
import { FitnessService } from '../../core/services/fitness.service';
import { fDM, fShort, today } from '../../core/util/dates';
import { round1 } from '../../core/util/format';
import { BindDirective } from '../../shared/bind.directive';
import { QCardComponent } from '../../shared/ui.components';
import { BarChartComponent, Bar } from '../../shared/bar-chart.component';

/** Weight-loss goal, weigh-ins and progress. Used in Fitness and Cycle. */
@Component({
  selector: 'app-weight-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BindDirective, QCardComponent, BarChartComponent],
  template: `
    <app-qcard pose="scale" title="Weight loss" [q]="g().target ? (g().toGo > 0 ? g().toGo + ' kg to go!' : 'Goal reached! 🎉') : 'What is your goal weight?'">
      <div class="wgoal">
        <div><span>Start</span><b>{{ g().start || '–' }}</b></div>
        <div class="now"><span>Now</span><b>{{ g().now || '–' }}</b></div>
        <div><span>Goal</span><b>{{ g().target || '–' }}</b></div>
        <div><span>BMI</span><b>{{ g().bmi || '–' }}</b></div>
      </div>
      @if (g().target && g().start) {
        <div class="gbar" role="progressbar" [attr.aria-valuenow]="g().pct" aria-valuemin="0" aria-valuemax="100" aria-label="Weight goal progress"><i [style.width.%]="g().pct"></i></div>
        <p class="muted small">{{ g().pct }}% of the way · {{ g().lost > 0 ? g().lost + ' kg lost' : 'Start logging to see progress' }}@if (g().by) { · goal by {{ fShort(g().by!) }} }</p>
      }
      <div class="three">
        <div><label class="f" for="wp-s">Start (kg)</label><input id="wp-s" type="number" step="0.1" min="0" inputmode="decimal" appBind="fit" path="start"></div>
        <div><label class="f" for="wp-g">Goal (kg)</label><input id="wp-g" type="number" step="0.1" min="0" inputmode="decimal" appBind="fit" path="goal"></div>
        <div><label class="f" for="wp-h">Height (cm)</label><input id="wp-h" type="number" min="0" inputmode="decimal" appBind="fit" path="height"></div>
      </div>
      <label class="f" for="wp-b">Goal date</label><input id="wp-b" type="date" appBind="fit" path="by">
      <label class="f">Weigh in</label>
      <div class="row add">
        <input type="date" [value]="day()" (change)="day.set($any($event.target).value)" aria-label="Weigh-in date">
        <input type="number" step="0.1" min="0" inputmode="decimal" [value]="kg()" (input)="kg.set($any($event.target).value)" (keydown.enter)="add()" placeholder="kg" aria-label="Weight in kg" class="w6">
        <button type="button" class="p" (click)="add()">Save</button>
      </div>
      <app-bar-chart [data]="bars()" title="Weigh-ins" color="var(--t2)" [height]="160" emptyText="Weigh in to see your progress." [labels]="bars().length <= 8" />
      @if (fit.weights().length) {
        <details><summary>All weigh-ins ({{ fit.weights().length }})</summary>
          <ul class="list">@for (w of recent(); track w.date) { <li><span>{{ fShort(w.date) }}</span><span><b>{{ w.kg }} kg</b><button type="button" class="x" (click)="remove(w.date)" [attr.aria-label]="'Delete weigh-in ' + w.date">×</button></span></li> }</ul>
        </details>
      }
    </app-qcard>
  `,
})
export class WeightPanelComponent {
  private store = inject(Store);
  fit = inject(FitnessService);
  day = signal(today());
  kg = signal('');
  fShort = fShort;

  g = computed(() => {
    const f = this.store.fit(), w = this.fit.weights();
    const now = w.length ? w[w.length - 1].kg : 0, start = +(f.start || 0) || (w.length ? w[0].kg : 0), target = +(f.goal || 0), h = +(f.height || 0) / 100;
    return {
      now, start, target, by: f.by,
      lost: start && now ? round1(start - now) : 0,
      toGo: target && now ? round1(now - target) : 0,
      pct: start && target && start !== target ? Math.max(0, Math.min(100, Math.round(((start - now) / (start - target)) * 100))) : 0,
      bmi: h && now ? round1(now / (h * h)) : 0,
    };
  });
  bars = computed<Bar[]>(() => this.fit.weights().slice(-12).map(w => ({ label: fDM(w.date), value: w.kg, tip: `${fDM(w.date)}: ${w.kg} kg` })));
  recent = computed(() => [...this.fit.weights()].reverse());
  add() { if (+this.kg() > 0) { this.fit.weighIn(this.day(), +this.kg()); this.kg.set(''); } }
  remove(d: string) { this.store.edit('d-' + d, o => { delete o.weight; delete o.waist; }); }
}
