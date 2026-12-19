import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DayStats } from '../../core/services/insights.service';
import { fDM, fWeekday } from '../../core/util/dates';
import { rs, round1 } from '../../core/util/format';

interface Totals { spend: number; income: number; save: number }

/**
 * The picture-style "My week" panel on Home:
 * stat tiles with mini bars, a task ring, a mood curve, spending bars and money rings.
 * Every bar and point has a hover tooltip.
 */
@Component({
  selector: 'app-home-week',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section class="wk">
      <svg width="0" height="0" aria-hidden="true" style="position:absolute">
        <defs>
          <linearGradient id="wk-bar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c5cd6"/><stop offset="1" stop-color="#4fa8de"/></linearGradient>
          <linearGradient id="wk-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c5cd6" stop-opacity=".28"/><stop offset="1" stop-color="#7c5cd6" stop-opacity="0"/></linearGradient>
          <linearGradient id="wk-ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4fa8de"/><stop offset="1" stop-color="#7c5cd6"/></linearGradient>
        </defs>
      </svg>

      <div class="wk-head">
        <h3>My week at a glance</h3>
        <a routerLink="/analytics" class="link">More insights ›</a>
      </div>

      <!-- stat tiles with mini bars -->
      <div class="wk-stats">
        @for (s of stats(); track s.label) {
          <div class="wk-stat">
            <svg viewBox="0 0 34 26" class="mini" aria-hidden="true">
              @for (v of s.mini; track $index) {
                <rect [attr.x]="$index * 5" [attr.y]="26 - v" width="3" [attr.height]="v" rx="1.5" [attr.fill]="$index === 6 ? '#7c5cd6' : '#b9d9f2'"/>
              }
            </svg>
            <div><b>{{ s.value }}</b><span>{{ s.label }}</span></div>
          </div>
        }
      </div>

      <div class="wk-grid">
        <!-- task ring -->
        <div class="wk-card wk-ring">
          <svg viewBox="0 0 120 120" role="img" [attr.aria-label]="'Tasks done today: ' + taskPct() + ' percent'">
            <circle cx="60" cy="60" r="48" fill="none" stroke="var(--lav)" stroke-width="12"/>
            <circle cx="60" cy="60" r="48" fill="none" stroke="url(#wk-ring)" stroke-width="12" stroke-linecap="round"
              [attr.stroke-dasharray]="ringLen" [attr.stroke-dashoffset]="ringLen * (1 - taskPct() / 100)" transform="rotate(-90 60 60)"/>
            <text x="60" y="58" text-anchor="middle" class="r-big">{{ taskPct() }}%</text>
            <text x="60" y="76" text-anchor="middle" class="r-sm">tasks done</text>
          </svg>
          <ul class="wk-legend">
            <li><i style="background:#7c5cd6"></i>Done <b>{{ tasksDone() }}</b></li>
            <li><i style="background:var(--lav)"></i>Still open <b>{{ tasksTotal() - tasksDone() }}</b></li>
            <li class="muted">Today's to-do list</li>
          </ul>
        </div>

        <!-- mood curve -->
        <div class="wk-card">
          <div class="wk-ch"><h4>Mood this week</h4><span class="muted">{{ moodAvg() ? 'avg ' + moodAvg() + ' of 5' : 'No moods yet' }}</span></div>
          <svg viewBox="0 0 440 130" class="wk-line" role="img" aria-label="Mood for the last 7 days">
            @for (g of [1, 3, 5]; track g) { <line x1="0" x2="440" [attr.y1]="moodY(g)" [attr.y2]="moodY(g)" class="grid"/> }
            @if (moodPath()) {
              <path [attr.d]="moodPath() + ' L ' + lx(6) + ' 110 L ' + lx(0) + ' 110 Z'" fill="url(#wk-area)"/>
              <path [attr.d]="moodPath()" fill="none" stroke="#7c5cd6" stroke-width="2.5" stroke-linecap="round"/>
            }
            @for (d of week(); track d.date; let i = $index) {
              @if (d.mood) {
                <circle [attr.cx]="lx(i)" [attr.cy]="moodY(d.mood)" [attr.r]="d.date === today() ? 6 : 4" fill="#fff" stroke="#7c5cd6" stroke-width="2.5">
                  <title>{{ tip(d.date) }}: mood {{ d.mood }} of 5</title>
                </circle>
              }
              <rect [attr.x]="lx(i) - 32" y="0" width="64" height="112" fill="transparent"><title>{{ tip(d.date) }}: {{ d.mood ? 'mood ' + d.mood + ' of 5' : 'no mood' }}</title></rect>
              <text [attr.x]="lx(i)" y="126" text-anchor="middle" [class.on]="d.date === today()">{{ day(d.date) }}</text>
            }
          </svg>
        </div>

        <!-- spending bars -->
        <div class="wk-card">
          <div class="wk-ch"><h4>{{ rs(spendWeek()) }} <span class="muted">spent this week</span></h4></div>
          <svg viewBox="0 0 300 140" class="wk-bars" role="img" aria-label="Money spent each day this week">
            @for (d of week(); track d.date; let i = $index) {
              <rect [attr.x]="xAt(i) - 13" y="8" width="26" height="104" rx="13" fill="var(--lav)"/>
              <rect [attr.x]="xAt(i) - 13" [attr.y]="112 - barH(d.spend)" width="26" [attr.height]="barH(d.spend)" rx="13"
                fill="url(#wk-bar)" [attr.opacity]="d.date === today() ? 1 : .55"><title>{{ tip(d.date) }}: {{ rs(d.spend) }}</title></rect>
              <text [attr.x]="xAt(i)" y="132" text-anchor="middle" [class.on]="d.date === today()">{{ day(d.date) }}</text>
            }
          </svg>
        </div>

        <!-- money rings -->
        <div class="wk-card wk-money">
          <h4>This month</h4>
          @for (r of moneyRings(); track r.label) {
            <div class="wk-mr">
              <svg viewBox="0 0 44 44" aria-hidden="true">
                <circle cx="22" cy="22" r="17" fill="none" stroke="var(--lav)" stroke-width="5"/>
                <circle cx="22" cy="22" r="17" fill="none" [attr.stroke]="r.color" stroke-width="5" stroke-linecap="round"
                  [attr.stroke-dasharray]="smallLen" [attr.stroke-dashoffset]="smallLen * (1 - r.pct / 100)" transform="rotate(-90 22 22)"/>
                <text x="22" y="26" text-anchor="middle">{{ r.pct }}%</text>
              </svg>
              <div><b>{{ rs(r.amt) }}</b><span>{{ r.label }}</span></div>
            </div>
          }
          <p class="muted sm">{{ month().income ? 'Shares of your income: ' + rs(month().income) : 'Add income in the Diary to see shares.' }}</p>
        </div>
      </div>
    </section>
  `,
})
export class HomeWeekComponent {
  week = input.required<DayStats[]>();
  today = input.required<string>();
  tasksDone = input(0);
  tasksTotal = input(0);
  month = input.required<Totals>();

  rs = rs;
  ringLen = 2 * Math.PI * 48;
  smallLen = 2 * Math.PI * 17;

  xAt(i: number) { return 22 + i * 42.7; }      // spending bars (300 wide)
  lx(i: number) { return 26 + i * 64.6; }       // mood curve (440 wide)
  day(d: string) { return fWeekday(d, 'short'); }
  tip(d: string) { return `${fWeekday(d, 'short')} ${fDM(d)}`; }

  taskPct = computed(() => this.tasksTotal() ? Math.round((this.tasksDone() / this.tasksTotal()) * 100) : 0);

  stats = computed(() => {
    const w = this.week();
    const mini = (k: keyof DayStats) => { const v = w.map(d => +d[k] || 0), top = Math.max(1, ...v); return v.map(x => Math.max(3, Math.round((x / top) * 24))); };
    const total = (k: keyof DayStats) => round1(w.reduce((a, d) => a + (+d[k] || 0), 0));
    const days = (k: keyof DayStats) => w.filter(d => +d[k] > 0).length;
    const avg = (k: keyof DayStats) => { const v = w.map(d => +d[k]).filter(x => x > 0); return v.length ? round1(v.reduce((a, b) => a + b, 0) / v.length) : 0; };
    return [
      { label: 'Tasks done', value: total('tasks'), mini: mini('tasks') },
      { label: 'Workout days', value: days('moved') + '/7', mini: mini('workout') },
      { label: 'Avg sleep', value: avg('sleep') ? avg('sleep') + ' h' : '–', mini: mini('sleep') },
      { label: 'Water glasses', value: total('water'), mini: mini('water') },
      { label: 'Days written', value: days('written') + '/7', mini: mini('written') },
    ];
  });

  moodY(v: number) { return 108 - (v - 1) * 24; }
  moodAvg = computed(() => { const v = this.week().map(d => d.mood).filter(x => x > 0); return v.length ? round1(v.reduce((a, b) => a + b, 0) / v.length) : 0; });
  /** A smooth curve through the days that have a mood. */
  moodPath = computed(() => {
    const pts = this.week().map((d, i) => d.mood ? [this.lx(i), this.moodY(d.mood)] : null).filter(Boolean) as number[][];
    if (!pts.length) return '';
    let p = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], cx = (x0 + x1) / 2; p += ` C ${cx} ${y0} ${cx} ${y1} ${x1} ${y1}`; }
    return p;
  });

  spendWeek = computed(() => this.week().reduce((a, d) => a + d.spend, 0));
  barH(v: number) { const top = Math.max(1, ...this.week().map(d => d.spend)); return v ? Math.max(10, (v / top) * 104) : 0; }

  moneyRings = computed(() => {
    const m = this.month(), inc = m.income || 0, pct = (v: number) => inc ? Math.min(100, Math.round((v / inc) * 100)) : 0;
    return [
      { label: 'Spent', amt: m.spend, pct: pct(m.spend), color: '#7c5cd6' },
      { label: 'Saved', amt: m.save, pct: pct(m.save), color: '#4fa8de' },
    ];
  });
}
