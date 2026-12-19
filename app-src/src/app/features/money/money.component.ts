import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Store } from '../../core/services/store.service';
import { MoneyService, Totals, kindOf } from '../../core/services/money.service';
import { MONEY_KINDS, MoneyKind } from '../../core/data/constants';
import { MoneyEntry } from '../../core/data/models';
import { daysInMonth, fDM, fLong, fMonth, fMonthName, pad, parse, shiftMonth, today } from '../../core/util/dates';
import { rs } from '../../core/util/format';
import { MoneyAddComponent } from '../../shared/money-add.component';
import { BarChartComponent, Bar } from '../../shared/bar-chart.component';

interface Cell { d: string; n: number; t: Totals; lvl: number; out: boolean }

/**
 * Money tracker: a header with year / month / day totals, a calendar of the month,
 * insights comparing months, the month's sheet and a year by month.
 */
@Component({
  selector: 'app-money',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MoneyAddComponent, BarChartComponent],
  template: `
    <!-- ===== header: totals for the year, the month and the chosen day ===== -->
    <header class="mh">
      <div class="mh-top">
        <div>
          <span class="mh-kicker">Money tracker</span>
          <h1>{{ fMonth(month()) }}</h1>
        </div>
        <div class="mh-nav">
          <button type="button" class="icon-btn" (click)="shift(-1)" aria-label="Previous month">‹</button>
          <input type="month" [value]="month()" (change)="pick($event)" aria-label="Choose month">
          <button type="button" class="icon-btn" (click)="shift(1)" aria-label="Next month">›</button>
          @if (month() !== today.slice(0, 7)) { <button type="button" class="sm" (click)="goToday()">Today</button> }
        </div>
      </div>

      <div class="mh-cols">
        @for (p of periods(); track p.key) {
          <section [class]="'mh-col pz-' + p.tone">
            <div class="mh-ph"><span class="mh-emo" aria-hidden="true">{{ p.emo }}</span><div><b>{{ p.title }}</b><small>{{ p.sub }}</small></div></div>
            <div class="mh-big"><small>Spent</small><b>{{ rs(p.t.spend) }}</b></div>
            <div class="mh-row">
              <div><small>Income</small><b>{{ rs(p.t.income) }}</b></div>
              <div><small>Saved</small><b>{{ rs(p.t.save) }}</b></div>
              <div><small>Left over</small><b [class.neg]="p.t.balance < 0">{{ rs(p.t.balance) }}</b></div>
            </div>
          </section>
        }
      </div>
    </header>

    <div class="mgrid">
      <!-- ===== calendar ===== -->
      <section class="card pz-sky">
        <div class="ch"><h3>📅 {{ fMonthName(month()) }} calendar</h3><span class="muted small">Tap a day to see it</span></div>
        <div class="mcal" role="grid" [attr.aria-label]="fMonth(month()) + ' money calendar'">
          @for (w of weekdays; track w) { <div class="mcal-wd" role="columnheader">{{ w }}</div> }
          @for (c of cells(); track c.d) {
            @if (c.out) { <div class="mcal-c out" aria-hidden="true"></div> }
            @else {
              <button type="button" role="gridcell" class="mcal-c" [attr.data-l]="c.lvl" [class.sel]="c.d === day()" [class.now]="c.d === today"
                (click)="day.set(c.d)" [attr.aria-label]="fLong(c.d) + ': spent ' + rs(c.t.spend) + ', saved ' + rs(c.t.save) + ', income ' + rs(c.t.income)">
                <span class="mcal-n">{{ c.n }}</span>
                @if (c.t.spend) { <span class="mcal-v sp">−{{ short(c.t.spend) }}</span> }
                @if (c.t.save) { <span class="mcal-v sv">+{{ short(c.t.save) }}</span> }
                @if (c.t.income) { <span class="mcal-v in">₹{{ short(c.t.income) }}</span> }
              </button>
            }
          }
        </div>
        <div class="mcal-key"><span><i class="sp"></i>Spent</span><span><i class="sv"></i>Saved</span><span><i class="in"></i>Income</span><span class="muted">Darker day = more spent</span></div>
      </section>

      <!-- ===== the chosen day ===== -->
      <section class="card pz-peach">
        <div class="ch"><h3>🧾 {{ fLong(day()) }}</h3></div>
        <ul class="mday">
          @for (x of dayList(); track x.id) {
            <li><i class="dot" [attr.data-k]="kindKey(x)"></i>
              <span class="mday-t">{{ x.label }}<small>{{ kind(x).label }}@if (x.cat) { · {{ x.cat }} }@if (x.need) { · {{ x.need }} }</small></span>
              <b [attr.data-k]="kindKey(x)">{{ kindKey(x) === 'spend' ? '−' : '+' }}{{ rs(x.amt) }}</b>
              <button type="button" class="x" (click)="store.del(x.id)" [attr.aria-label]="'Delete ' + x.label">×</button></li>
          } @empty { <li class="none">Nothing noted on this day.</li> }
        </ul>
        <h4 class="mt">Add an entry</h4>
        <app-money-add [showDate]="true" [date]="day()" />
      </section>
    </div>

    <!-- ===== insights: comparing months ===== -->
    <section class="card pz-lav">
      <div class="ch"><h3>✨ Insights · {{ fMonthName(month()) }} vs {{ fMonthName(prevMonth()) }}</h3></div>
      <div class="mins">
        @for (c of compare(); track c.k) {
          <div class="mins-c">
            <small>{{ c.label }}</small>
            <b>{{ rs(c.now) }}</b>
            <span class="mins-d" [attr.data-good]="c.good">{{ c.text }}</span>
          </div>
        }
        <div class="mins-c"><small>Saving rate</small><b>{{ rate() }}%</b><span class="mins-d">of income saved this month</span></div>
      </div>
      <ul class="mtips">
        @for (t of tips(); track t) { <li>{{ t }}</li> }
      </ul>

      <h4 class="mt">Every month of {{ year() }}</h4>
      <div class="mcmp" role="list">
        @for (m of months(); track m.k) {
          <button type="button" class="mcmp-r" role="listitem" [class.on]="m.k === month()" (click)="setMonth(m.k)" [attr.aria-label]="m.full + ': spent ' + rs(m.spend) + ', saved ' + rs(m.save)">
            <span class="mcmp-m">{{ m.short }}</span>
            <span class="mcmp-bars">
              <i class="sp" [style.width.%]="pct(m.spend)"></i>
              <i class="sv" [style.width.%]="pct(m.save)"></i>
            </span>
            <span class="mcmp-v">{{ m.spend ? rs(m.spend) : '–' }}</span>
          </button>
        }
      </div>
      <div class="mcal-key"><span><i class="sp"></i>Spent</span><span><i class="sv"></i>Saved</span></div>
    </section>

    <div class="mgrid">
      <section class="card pz-mint">
        <h3>🛍️ Where it went</h3>
        @for (c of cats(); track c.cat) {
          <div class="cbar"><span>{{ c.cat }}</span><i><b [style.width.%]="c.pct"></b></i><em>{{ rs(c.amt) }}</em></div>
        } @empty { <p class="empty">No spending this month.</p> }
        @if (needWant().need || needWant().want) {
          <div class="mnw mt">
            <div><small>Needs</small><b>{{ rs(needWant().need) }}</b></div>
            <div><small>Wants</small><b>{{ rs(needWant().want) }}</b></div>
          </div>
        }
      </section>

      <section class="card pz-sky">
        <div class="ch"><h3>📒 {{ fMonthName(month()) }} sheet</h3>
          <div class="seg sm" role="group" aria-label="Show">
            @for (f of filters; track f[0]) { <button type="button" [class.on]="filt() === f[0]" (click)="filt.set(f[0])">{{ f[1] }}</button> }
          </div>
        </div>
        @if (rows().length) {
          <div class="scroll">
            <table class="msheet">
              <thead><tr><th>Date</th><th>What</th><th>Kind</th><th class="r">Amount</th><th></th></tr></thead>
              <tbody>
                @for (x of rows(); track x.id) {
                  <tr><td>{{ fDM(x.date) }}</td><td>{{ x.label }}<small class="muted"> · {{ x.cat }}</small></td>
                    <td><span class="chip"><i class="dot" [attr.data-k]="kindKey(x)"></i>{{ kind(x).label }}</span></td>
                    <td class="r"><b>{{ rs(x.amt) }}</b></td>
                    <td><button type="button" class="x" (click)="store.del(x.id)" [attr.aria-label]="'Delete ' + x.label">×</button></td></tr>
                }
              </tbody>
            </table>
          </div>
        } @else { <p class="empty">Nothing noted for this month.</p> }
      </section>
    </div>

    <section class="card pz-peach">
      <div class="ch"><h3>📊 {{ year() }} by month</h3>
        <div class="row"><button type="button" class="icon-btn" (click)="year.set(+year() - 1 + '')" aria-label="Previous year">‹</button><b>{{ year() }}</b><button type="button" class="icon-btn" (click)="year.set(+year() + 1 + '')" aria-label="Next year">›</button></div>
      </div>
      <div class="charts">
        @for (k of kinds; track k.key) {
          <app-bar-chart [data]="bars(k.key)" [title]="k.label" [note]="rs(yearTot()[k.key]) + ' in ' + year()" [color]="k.color" fmt="rs" [height]="150" />
        }
      </div>
      <div class="scroll mt">
        <table class="msheet">
          <thead><tr><th>Month</th><th class="r">Income</th><th class="r">Spent</th><th class="r">Saved</th><th class="r">Left over</th></tr></thead>
          <tbody>
            @for (m of months(); track m.k) {
              <tr [class.tdy]="m.k === month()">
                <td>{{ m.full }}</td>
                <td class="r">{{ m.income ? rs(m.income) : '–' }}</td>
                <td class="r">{{ m.spend ? rs(m.spend) : '–' }}</td>
                <td class="r">{{ m.save ? rs(m.save) : '–' }}</td>
                <td class="r">{{ m.income || m.spend || m.save ? rs(m.balance) : '–' }}</td>
              </tr>
            }
          </tbody>
          <tfoot><tr><th>Total {{ year() }}</th><th class="r">{{ rs(yearTot().income) }}</th><th class="r">{{ rs(yearTot().spend) }}</th><th class="r">{{ rs(yearTot().save) }}</th><th class="r">{{ rs(yearTot().balance) }}</th></tr></tfoot>
        </table>
      </div>
    </section>
  `,
})
export class MoneyComponent {
  store = inject(Store);
  private money = inject(MoneyService);
  today = today();
  month = signal(this.today.slice(0, 7));
  year = signal(this.today.slice(0, 4));
  day = signal(this.today);
  filt = signal<'' | MoneyKind>('');
  filters: ['' | MoneyKind, string][] = [['', 'All'], ['spend', 'Spent'], ['income', 'Income'], ['save', 'Saved']];
  kinds = MONEY_KINDS;
  weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  rs = rs; fDM = fDM; fMonth = fMonth; fMonthName = fMonthName; fLong = fLong;

  list = computed(() => this.money.on(this.month()));
  totals = computed(() => this.money.totals(this.list()));
  dayList = computed(() => this.money.on(this.day()));
  yearTot = computed(() => this.money.totals(this.money.on(this.year())));
  months = computed(() => this.money.months(this.year()));
  prevMonth = computed(() => shiftMonth(this.month(), -1));

  periods = computed(() => [
    { key: 'y', title: 'This year', sub: this.month().slice(0, 4), emo: '🌸', tone: 'lav', t: this.money.totals(this.money.on(this.month().slice(0, 4))) },
    { key: 'm', title: 'This month', sub: fMonthName(this.month()), emo: '🍃', tone: 'mint', t: this.totals() },
    { key: 'd', title: this.day() === this.today ? 'Today' : 'Chosen day', sub: fDM(this.day()), emo: '🍑', tone: 'peach', t: this.money.totals(this.dayList()) },
  ]);

  /** The month as a Monday-first grid; darker days spent more. */
  cells = computed<Cell[]>(() => {
    const m = this.month(), n = daysInMonth(m), lead = (parse(m + '-01').getDay() + 6) % 7;
    const days: Cell[] = Array.from({ length: n }, (_, i) => { const d = `${m}-${pad(i + 1)}`; return { d, n: i + 1, t: this.money.totals(this.money.on(d)), lvl: 0, out: false }; });
    const top = Math.max(0, ...days.map(x => x.t.spend));
    days.forEach(x => x.lvl = !x.t.spend || !top ? 0 : Math.min(4, Math.ceil((x.t.spend / top) * 4)));
    const blank = (i: number): Cell => ({ d: 'b' + i, n: 0, t: { spend: 0, income: 0, save: 0, balance: 0 }, lvl: 0, out: true });
    const tail = (7 - ((lead + n) % 7)) % 7;
    return [...Array.from({ length: lead }, (_, i) => blank(i)), ...days, ...Array.from({ length: tail }, (_, i) => blank(100 + i))];
  });

  /** This month against last month: spent, income, saved. */
  compare = computed(() => {
    const now = this.totals(), was = this.money.totals(this.money.on(this.prevMonth()));
    return (['spend', 'income', 'save'] as MoneyKind[]).map(k => {
      const a = now[k], b = was[k], lbl = MONEY_KINDS.find(x => x.key === k)!.label;
      let text = 'Same as last month', good = 'same';
      if (!b && a) text = 'Nothing last month';
      else if (b && a !== b) {
        const pc = Math.round(Math.abs(a - b) / b * 100), up = a > b;
        text = `${up ? '▲' : '▼'} ${pc}% (${rs(Math.abs(a - b))}) ${up ? 'more' : 'less'}`;
        good = (k === 'spend' ? !up : up) ? 'yes' : 'no';
      }
      return { k, label: lbl, now: a, text, good };
    });
  });
  rate = computed(() => { const t = this.totals(); return t.income ? Math.round(t.save / t.income * 100) : 0; });

  /** Short sentences about the year so far. */
  tips = computed(() => {
    const ms = this.months().filter(m => m.spend || m.save || m.income), out: string[] = [];
    if (!ms.length) return ['Add a few entries and your month-by-month insights will show up here.'];
    const hi = ms.reduce((a, b) => (b.spend > a.spend ? b : a)), sv = ms.reduce((a, b) => (b.save > a.save ? b : a));
    const avg = ms.reduce((a, m) => a + m.spend, 0) / ms.length, cur = this.totals().spend;
    if (hi.spend) out.push(`💸 You spent the most in ${hi.full}: ${rs(hi.spend)}.`);
    if (sv.save) out.push(`🐷 Best saving month: ${sv.full}, with ${rs(sv.save)} saved.`);
    if (avg) out.push(`📏 On average you spend ${rs(Math.round(avg))} a month. ${fMonthName(this.month())} is ${cur > avg ? rs(Math.round(cur - avg)) + ' above' : rs(Math.round(avg - cur)) + ' below'} that.`);
    const top = this.cats()[0];
    if (top) out.push(`🛍️ Biggest spend this month: ${top.cat} (${rs(top.amt)}).`);
    return out;
  });
  private maxMonth = computed(() => Math.max(1, ...this.months().map(m => Math.max(m.spend, m.save))));
  pct(v: number) { return (v / this.maxMonth()) * 100; }

  rows = computed(() => this.list().filter(x => !this.filt() || kindOf(x) === this.filt()));
  cats = computed(() => {
    const sp = this.list().filter(x => kindOf(x) === 'spend'), map: Record<string, number> = {};
    sp.forEach(x => map[x.cat || 'Other'] = (map[x.cat || 'Other'] || 0) + +x.amt);
    const top = Math.max(1, ...Object.values(map));
    return Object.entries(map).sort((a, b) => b[1] - a[1]).map(([cat, amt]) => ({ cat, amt, pct: (amt / top) * 100 }));
  });
  needWant = computed(() => {
    const sp = this.list().filter(x => kindOf(x) === 'spend');
    return { need: sp.filter(x => x.need === 'need').reduce((a, x) => a + +x.amt, 0), want: sp.filter(x => x.need === 'want').reduce((a, x) => a + +x.amt, 0) };
  });

  kind(x: MoneyEntry) { return MONEY_KINDS.find(k => k.key === kindOf(x))!; }
  kindKey(x: MoneyEntry) { return kindOf(x); }
  /** 1250 → 1.3k, so amounts fit inside a calendar day. */
  short(v: number) { return v >= 1000 ? (v / 1000).toFixed(v >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(Math.round(v)); }
  bars(k: MoneyKind): Bar[] {
    return this.months().map(m => ({ label: m.short.slice(0, 1), value: m[k], tip: `${m.full}: ${rs(m[k])}`, hi: m.k === this.month() }));
  }
  setMonth(m: string) { this.month.set(m); this.year.set(m.slice(0, 4)); this.day.set(m === this.today.slice(0, 7) ? this.today : m + '-01'); }
  shift(n: number) { this.setMonth(shiftMonth(this.month(), n)); }
  pick(e: Event) { const v = (e.target as HTMLInputElement).value; if (v) this.setMonth(v); }
  goToday() { this.setMonth(this.today.slice(0, 7)); }
}
