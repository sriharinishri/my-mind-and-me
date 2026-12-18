import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Store } from '../../core/services/store.service';
import { Bucket, DayStats, InsightsService, METRICS, Metric } from '../../core/services/insights.service';
import { addDays, fDM, fMonth, shiftMonth, today, weekKey } from '../../core/util/dates';
import { rs, signed } from '../../core/util/format';
import { HeroComponent } from '../../shared/ui.components';
import { BarChartComponent, Bar } from '../../shared/bar-chart.component';
import { SPROUT_FOR } from '../../shared/sprout/sprout-art';
import { MOODS } from '../../core/data/constants';

type Span = 'week' | 'month' | 'year';
const GROUPS: [string, string, (keyof DayStats)[]][] = [
  ['mind', 'Mind', ['mood', 'energy', 'stress', 'confidence']],
  ['body', 'Body', ['sleep', 'water', 'workout', 'moved', 'clean', 'steps', 'weight']],
  ['habits', 'Habits', ['tasks', 'habits', 'challenge', 'written']],
  ['money', 'Money', ['spend', 'income', 'save']],
];

/** Weekly, monthly and yearly insights: every diary answer compared with the period before. */
@Component({
  selector: 'app-analytics',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeroComponent, BarChartComponent],
  template: `
    <app-hero title="Insights" sub="Your answers, compared week by week, month by month and year by year." [pose]="sp[0]" [say]="sp[1]" />

    <div class="seg tabs" role="tablist" aria-label="Period">
      @for (s of spans; track s[0]) { <button type="button" role="tab" [attr.aria-selected]="span() === s[0]" [class.on]="span() === s[0]" (click)="span.set(s[0])">{{ s[1] }}</button> }
    </div>
    <div class="mnav">
      <button type="button" class="sm" (click)="step(-1)" aria-label="Earlier">‹</button>
      <b>{{ periodLabel() }}</b>
      <button type="button" class="sm" (click)="step(1)" aria-label="Later">›</button>
      @if (anchor() !== t) { <button type="button" class="sm p" (click)="anchor.set(t)">Now</button> }
    </div>

    <section class="card">
      <div class="ch"><h3>{{ cur().long }} vs {{ prev().long }}</h3></div>
      <div class="chips filter" role="group" aria-label="Topic">
        @for (g of groups; track g[0]) { <button type="button" class="chip-btn" [class.on]="group() === g[0]" (click)="group.set(g[0])">{{ g[1] }}</button> }
      </div>
      <div class="scroll">
        <table class="msheet cmp">
          <thead><tr><th>Measure</th><th class="r">{{ curShort() }}</th><th class="r">{{ prevShort() }}</th><th class="r">Change</th></tr></thead>
          <tbody>
            @for (r of compare(); track r.m.key) {
              <tr>
                <td><i class="dot" [style.background]="r.m.color"></i>{{ r.m.label }}<small class="muted"> · {{ aggName(r.m) }}</small></td>
                <td class="r"><b>{{ fmt(r.m, r.a) }}</b></td>
                <td class="r">{{ fmt(r.m, r.b) }}</td>
                <td class="r">@if (r.a || r.b) { <span class="chip" [class.ok]="r.tone === 'good'" [class.bad]="r.tone === 'bad'">{{ r.tone === 'same' ? 'Same' : signed(r.a - r.b) }}</span> } @else { – }</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <p class="muted small">Averages skip days with nothing logged. Green means better, red means worse.</p>
    </section>

    <section class="card">
      <h3>{{ trendTitle() }}</h3>
      <div class="charts">
        @for (m of metrics(); track m.key) {
          <app-bar-chart [data]="trend(m)" [title]="m.label" [note]="aggName(m)" [color]="m.color" [fmt]="m.fmt" [max]="m.fmt === '%' ? 100 : m.key === 'mood' || m.key === 'energy' || m.key === 'stress' || m.key === 'confidence' ? 5 : null" [height]="160" />
        }
      </div>
    </section>

    <section class="card">
      <h3>Inside {{ cur().long }}</h3>
      <div class="charts">
        @for (m of metrics(); track m.key) {
          <app-bar-chart [data]="inside(m)" [title]="m.label" [color]="m.color" [fmt]="m.fmt" [height]="150" />
        }
      </div>
    </section>

    <section class="card">
      <h3>Moods in {{ cur().long }}</h3>
      @for (m of moods(); track m.label) {
        <div class="cbar"><span><i class="dot" [style.background]="m.color"></i>{{ m.label }}</span><i><b [style.width.%]="m.pct" [style.background]="m.color"></b></i><em>{{ m.n }} day{{ m.n === 1 ? '' : 's' }}</em></div>
      } @empty { <p class="empty">Pick a mood in your diary to see it here.</p> }
    </section>
  `,
})
export class AnalyticsComponent {
  private store = inject(Store);
  private ins = inject(InsightsService);
  sp = SPROUT_FOR['analytics'];
  t = today();
  spans: [Span, string][] = [['week', 'Weekly'], ['month', 'Monthly'], ['year', 'Yearly']];
  groups = GROUPS;
  span = signal<Span>('week');
  anchor = signal(this.t);
  group = signal('mind');
  signed = signed;

  /** Day numbers are worked out once per change and reused. */
  private cache = computed(() => { this.store.docs(); return new Map<string, DayStats>(); });
  private day(d: string) { const c = this.cache(); let v = c.get(d); if (!v) { v = this.ins.day(d); c.set(d, v); } return v; }
  private stats(b: Bucket) { return b.days.filter(d => d <= this.t).map(d => this.day(d)); }

  /** The periods shown in the trend chart; the last one is the current period. */
  buckets = computed<Bucket[]>(() => {
    const a = this.anchor();
    if (this.span() === 'week') return this.ins.weeks(a, 8);
    if (this.span() === 'month') { const m = a.slice(0, 7); return Array.from({ length: 12 }, (_, i) => this.ins.months(shiftMonth(m, i - 11).slice(0, 4)).find(b => b.key === shiftMonth(m, i - 11))!); }
    return this.ins.years(a.slice(0, 4), 4);
  });
  cur = computed(() => this.buckets()[this.buckets().length - 1]);
  prev = computed(() => this.buckets()[this.buckets().length - 2]);
  curShort = computed(() => ({ week: 'This week', month: 'This month', year: 'This year' })[this.span()]);
  prevShort = computed(() => ({ week: 'Week before', month: 'Month before', year: 'Year before' })[this.span()]);
  periodLabel = computed(() => this.span() === 'week' ? 'Week of ' + fDM(weekKey(this.anchor())) : this.span() === 'month' ? fMonth(this.anchor().slice(0, 7)) : this.anchor().slice(0, 4));
  trendTitle = computed(() => ({ week: 'Last 8 weeks', month: 'Last 12 months', year: 'Last 4 years' })[this.span()]);

  metrics = computed(() => { const keys = GROUPS.find(g => g[0] === this.group())![2]; return METRICS.filter(m => keys.includes(m.key)); });
  compare = computed(() => {
    const a = this.stats(this.cur()), b = this.stats(this.prev());
    return this.metrics().map(m => {
      const va = this.ins.summary(a, m), vb = this.ins.summary(b, m), d = va - vb;
      const tone = !d ? 'same' : !m.better ? '' : (d > 0) === (m.better === 'up') ? 'good' : 'bad';
      return { m, a: va, b: vb, tone };
    });
  });
  trend(m: Metric): Bar[] {
    return this.buckets().map((b, i, all) => { const v = this.ins.summary(this.stats(b), m); return { label: this.span() === 'week' ? b.label.split(' ')[0] : b.label, value: v, tip: `${b.long}: ${this.fmt(m, v)}`, hi: i === all.length - 1 }; });
  }
  inside(m: Metric): Bar[] {
    const c = this.cur(), sub = this.span() === 'week' ? this.ins.weekDays(c.key) : this.span() === 'month' ? this.ins.monthDays(c.key) : this.ins.months(c.key);
    return sub.map(b => { const v = this.ins.summary(this.stats(b), m); return { label: b.label, value: v, tip: `${b.long}: ${this.fmt(m, v)}` }; });
  }
  moods = computed(() => {
    const days = this.cur().days.filter(d => d <= this.t), counts: Record<string, number> = {};
    for (const d of days) { const k = this.store.doc('d-' + d).mood; if (k) counts[k] = (counts[k] || 0) + 1; }
    const top = Math.max(1, ...Object.values(counts));
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([k, n]) => {
      const mm = METRIC_MOODS[k] || { label: k, color: '#999' };
      return { label: mm.label, color: mm.color, n, pct: (n / top) * 100 };
    });
  });

  aggName(m: Metric) { return { avg: 'average', sum: 'total', days: 'days', last: 'latest' }[m.agg]; }
  fmt(m: Metric, v: number) {
    if (!v) return '–';
    return m.fmt === 'rs' ? rs(v) : m.fmt === 'h' ? v + ' h' : m.fmt === '%' ? v + '%' : v + (m.unit ? ' ' + m.unit : '');
  }
  step(n: number) {
    const a = this.anchor();
    this.anchor.set(this.span() === 'week' ? addDays(a, 7 * n) : this.span() === 'month' ? shiftMonth(a.slice(0, 7), n) + '-15' : +a.slice(0, 4) + n + '-06-15');
  }
}

const METRIC_MOODS: Record<string, { label: string; color: string }> = Object.fromEntries(MOODS.map(m => [m.key, { label: m.label, color: m.color }]));
