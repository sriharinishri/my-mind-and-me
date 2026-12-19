import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export interface Bar { label: string; value: number; tip?: string; hi?: boolean }

/**
 * A single-series bar chart, one colour. Every bar has a hover tooltip;
 * the latest or chosen bar can be highlighted and labelled with its value.
 */
@Component({
  selector: 'app-bar-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <figure class="bc">
      @if (title()) { <figcaption><b>{{ title() }}</b>@if (note()) { <span>{{ note() }}</span> }</figcaption> }
      @if (empty()) {
        <p class="muted small bc-empty">{{ emptyText() }}</p>
      } @else {
        <svg [attr.viewBox]="'0 0 ' + W + ' ' + H" role="img" [attr.aria-label]="title() + ' bar chart'">
          @for (g of grid(); track g.y) {
            <line [attr.x1]="L" [attr.x2]="W - 4" [attr.y1]="g.y" [attr.y2]="g.y" class="bc-grid" />
            <text [attr.x]="L - 6" [attr.y]="g.y + 4" text-anchor="end" class="bc-ax">{{ g.t }}</text>
          }
          @for (b of bars(); track $index) {
            <g class="bc-bar">
              <title>{{ b.tip }}</title>
              <rect [attr.x]="b.x - b.slot / 2" [attr.y]="T" [attr.width]="b.slot" [attr.height]="B - T" fill="transparent" />
              <path [attr.d]="b.d" [style.fill]="color()" [attr.opacity]="b.dim ? 0.45 : 1" />
              @if (b.show) { <text [attr.x]="b.x" [attr.y]="b.y - 6" text-anchor="middle" class="bc-val">{{ b.vt }}</text> }
              @if (b.lab) { <text [attr.x]="b.x" [attr.y]="H - 6" text-anchor="middle" class="bc-ax">{{ b.label }}</text> }
            </g>
          }
          <line [attr.x1]="L" [attr.x2]="W - 4" [attr.y1]="B" [attr.y2]="B" class="bc-base" />
        </svg>
      }
    </figure>
  `,
})
export class BarChartComponent {
  data = input<Bar[]>([]);
  title = input('');
  note = input('');
  color = input('var(--t3)');
  unit = input('');
  /** Format for values: 'n' number, 'rs' rupees, 'h' hours, '%' percent. */
  fmt = input<'n' | 'rs' | 'h' | '%'>('n');
  max = input<number | null>(null);
  height = input(170);
  emptyText = input('Nothing logged yet.');
  /** Show the value above every bar (good for short series). */
  labels = input(false);

  readonly W = 340; readonly L = 34; readonly T = 18;
  get H() { return this.height(); }
  get B() { return this.H - 22; }

  empty = computed(() => !this.data().some(d => +d.value > 0));
  top = computed(() => {
    const m = this.max() ?? Math.max(...this.data().map(d => +d.value || 0), 0);
    if (m <= 0) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(m))), n = m / p;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
  });
  grid = computed(() => [0, 0.5, 1].map(f => ({ y: this.B - f * (this.B - this.T), t: this.short(this.top() * f) })));
  bars = computed(() => {
    const d = this.data(), n = d.length || 1, span = this.W - 4 - this.L, slot = span / n;
    const w = Math.max(4, Math.min(28, slot * 0.62)), r = Math.min(4, w / 2);
    const every = Math.ceil(n / 12), hiIdx = d.findIndex(x => x.hi);
    return d.map((x, i) => {
      const v = Math.max(0, +x.value || 0), h = (v / this.top()) * (this.B - this.T), cx = this.L + slot * (i + 0.5);
      const y = this.B - h, x0 = cx - w / 2, rr = Math.min(r, h);
      const dPath = h <= 0 ? '' : `M${x0},${this.B}V${y + rr}Q${x0},${y} ${x0 + rr},${y}H${x0 + w - rr}Q${x0 + w},${y} ${x0 + w},${y + rr}V${this.B}Z`;
      return {
        ...x, x: cx, y, slot, d: dPath, vt: this.fmtV(v),
        tip: x.tip || `${x.label}: ${this.fmtV(v)}${this.unit() ? ' ' + this.unit() : ''}`,
        dim: hiIdx >= 0 && i !== hiIdx,
        show: v > 0 && (this.labels() || i === hiIdx),
        lab: i % every === 0 || i === n - 1,
      };
    });
  });

  private fmtV(v: number) {
    const f = this.fmt();
    if (f === 'rs') return '₹' + (v >= 1e5 ? (v / 1e5).toFixed(1) + 'L' : v >= 1e3 ? (v / 1e3).toFixed(1).replace(/\.0$/, '') + 'k' : Math.round(v));
    if (f === 'h') return (Math.round(v * 10) / 10) + 'h';
    if (f === '%') return Math.round(v) + '%';
    return String(Math.round(v * 10) / 10);
  }
  private short(v: number) {
    if (this.fmt() === 'rs') return v >= 1e5 ? (v / 1e5) + 'L' : v >= 1e3 ? (v / 1e3) + 'k' : String(v);
    if (this.fmt() === '%') return v + '%';
    return String(Math.round(v * 10) / 10);
  }
}
