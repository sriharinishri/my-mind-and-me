import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Store } from '../../core/services/store.service';
import { FitnessService } from '../../core/services/fitness.service';
import { DOW, SIZES } from '../../core/data/constants';
import { addDays, fDM, fShort, today, weekKey } from '../../core/util/dates';
import { BindDirective } from '../../shared/bind.directive';
import { QCardComponent } from '../../shared/ui.components';
import { BarChartComponent, Bar } from '../../shared/bar-chart.component';

/** Weekly body sizes: this week's form, the change since you started, and every week in a table. */
@Component({
  selector: 'app-sizes-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BindDirective, QCardComponent, BarChartComponent],
  template: `
    <app-qcard pose="tape" title="Body sizes" q="Time to measure?">
      <span qc-action class="chip" [class.ok]="filled()" [class.soon]="!filled()">{{ filled() ? 'Saved' : 'Pending' }}</span>
      <div class="dnav left">
        <button type="button" class="sm" (click)="week.set(addDays(week(), -7))" aria-label="Previous week">‹</button>
        <b>Week of {{ fShort(week()) }}</b>
        <button type="button" class="sm" (click)="week.set(addDays(week(), 7))" aria-label="Next week">›</button>
        @if (week() !== thisWeek) { <button type="button" class="sm p" (click)="week.set(thisWeek)">This week</button> }
      </div>
      <div class="sizes">
        @for (s of sizes; track s[0]) {
          <div><label class="f" [for]="'sz' + s[0]">{{ s[1] }} <small>{{ s[0] === 'weight' ? 'kg' : 'cm' }}</small></label>
            <input [id]="'sz' + s[0]" type="number" step="0.1" min="0" inputmode="decimal" [appBind]="'ms-' + week()" [path]="s[0]"></div>
        }
      </div>
      <p class="muted small">Measure once a week, same day and time, tape snug but not tight.</p>
      <div class="row add">
        <label class="f" for="sz-day" style="margin:0">Remind me every</label>
        <select id="sz-day" appBind="settings" path="msDay">@for (d of dow; track $index) { <option [value]="$index">{{ d }}</option> }</select>
      </div>

      @if (since().length) {
        <label class="f">Change since {{ fShort(all()[0].id.slice(3)) }}</label>
        <div class="mini-stats">
          @for (c of since(); track c.k) { <div [style.--k]="c.v < 0 ? 'var(--t2)' : c.v > 0 ? 'var(--t3)' : 'var(--t3)'"><span>{{ c.l }}</span><b>{{ c.v > 0 ? '+' : '' }}{{ c.v }}</b></div> }
        </div>
      }

      @if (all().length) {
        <div class="seg sm mt" role="group" aria-label="Chart measure">
          @for (s of sizes; track s[0]) { <button type="button" [class.on]="chartKey() === s[0]" (click)="chartKey.set(s[0])">{{ s[1] }}</button> }
        </div>
        <app-bar-chart [data]="bars()" [title]="chartLabel() + ' by week'" color="var(--t3)" [height]="150" [labels]="bars().length <= 8" />
        <div class="scroll mt">
          <table class="msheet">
            <thead><tr><th>Week of</th>@for (s of sizes; track s[0]) { <th class="r">{{ s[1] }}</th> }</tr></thead>
            <tbody>
              @for (r of table(); track r.id) {
                <tr [class.tdy]="r.id === 'ms-' + week()">
                  <td><button type="button" class="link" (click)="week.set(r.id.slice(3))">{{ fDM(r.id.slice(3)) }}</button></td>
                  @for (c of r.cells; track $index) { <td class="r">{{ c.v || '–' }}@if (c.ch) { <span class="chip" [class.ok]="c.ch < 0" [class.soon]="c.ch > 0">{{ c.ch > 0 ? '+' : '' }}{{ c.ch }}</span> }</td> }
                </tr>
              }
            </tbody>
          </table>
        </div>
        <p class="muted small">Green means smaller than the week before.</p>
      } @else { <p class="empty">Your weekly sizes will build a table here.</p> }
    </app-qcard>
  `,
})
export class SizesPanelComponent {
  private store = inject(Store);
  private fit = inject(FitnessService);
  sizes = SIZES; dow = DOW;
  thisWeek = weekKey(today());
  week = signal(this.thisWeek);
  chartKey = signal('waist');
  fShort = fShort; fDM = fDM; addDays = addDays;

  all = computed(() => this.fit.sizes());
  filled = computed(() => this.fit.filled(this.store.get('ms-' + this.week())));
  since = computed(() => {
    const a = this.all();
    if (a.length < 2) return [];
    const f = a[0], l = a[a.length - 1];
    return SIZES.filter(([k]) => +f[k] && +l[k]).map(([k, lb]) => ({ k, l: lb, v: +(l[k] - f[k]).toFixed(1) }));
  });
  table = computed(() => {
    const a = this.all();
    return a.map((r, i) => ({
      id: r.id,
      cells: SIZES.map(([k]) => { const pv = a[i - 1]; const ch = pv && +pv[k] && +r[k] ? +(r[k] - pv[k]).toFixed(1) : 0; return { v: +r[k] || 0, ch }; }),
    })).reverse();
  });
  chartLabel = computed(() => SIZES.find(s => s[0] === this.chartKey())![1]);
  bars = computed<Bar[]>(() => this.all().slice(-12).map(r => ({ label: fDM(r.id.slice(3)), value: +r[this.chartKey()] || 0 })));
}
