import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Store } from '../../core/services/store.service';
import { MoneyService, kindOf } from '../../core/services/money.service';
import { MONEY_KINDS, MoneyKind } from '../../core/data/constants';
import { fDM, fMonth, shiftMonth, today } from '../../core/util/dates';
import { rs } from '../../core/util/format';
import { HeroComponent } from '../../shared/ui.components';
import { MoneyAddComponent } from '../../shared/money-add.component';
import { BarChartComponent, Bar } from '../../shared/bar-chart.component';
import { SPROUT_FOR } from '../../shared/sprout/sprout-art';

/** Money: this month's sheet, categories and a year of bar charts. */
@Component({
  selector: 'app-money',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeroComponent, MoneyAddComponent, BarChartComponent],
  template: `
    <app-hero title="Money" sub="Everything you note in the Diary shows here too." [pose]="sp[0]" [say]="sp[1]" />

    <div class="mnav">
      <button type="button" class="sm" (click)="shift(-1)" aria-label="Previous month">‹</button>
      <input type="month" [value]="month()" (change)="pick($event)" aria-label="Choose month">
      <button type="button" class="sm" (click)="shift(1)" aria-label="Next month">›</button>
      <b>{{ fMonth(month()) }}</b>
    </div>

    <div class="tiles">
      <div class="tile" style="--k:var(--t2)"><span>Income</span><b>{{ rs(totals().income) }}</b></div>
      <div class="tile" style="--k:var(--t4)"><span>Spent</span><b>{{ rs(totals().spend) }}</b></div>
      <div class="tile" style="--k:var(--t4)"><span>Saved</span><b>{{ rs(totals().save) }}</b></div>
      <div class="tile" [style.--k]="totals().balance >= 0 ? 'var(--t2)' : 'var(--t3)'"><span>Left over</span><b>{{ rs(totals().balance) }}</b></div>
    </div>

    <div class="grid c2">
      <section class="card">
        <h3>Add an entry</h3>
        <app-money-add [showDate]="true" [date]="month() === today.slice(0, 7) ? today : month() + '-01'" />
      </section>
      <section class="card">
        <h3>Where it went</h3>
        @for (c of cats(); track c.cat) {
          <div class="cbar"><span>{{ c.cat }}</span><i><b [style.width.%]="c.pct"></b></i><em>{{ rs(c.amt) }}</em></div>
        } @empty { <p class="empty">No spending this month.</p> }
        @if (needWant().need || needWant().want) {
          <p class="muted small mt">Needs {{ rs(needWant().need) }} · Wants {{ rs(needWant().want) }}</p>
        }
      </section>
    </div>

    <section class="card">
      <div class="ch"><h3>{{ fMonth(month()) }} sheet</h3>
        <div class="seg sm" role="group" aria-label="Show">
          @for (f of filters; track f[0]) { <button type="button" [class.on]="filt() === f[0]" (click)="filt.set(f[0])">{{ f[1] }}</button> }
        </div>
      </div>
      @if (rows().length) {
        <div class="scroll">
          <table class="msheet">
            <thead><tr><th>Date</th><th>What</th><th>Category</th><th>Kind</th><th class="r">Amount</th><th></th></tr></thead>
            <tbody>
              @for (x of rows(); track x.id) {
                <tr><td>{{ fDM(x.date) }}</td><td>{{ x.label }}@if (x.need) { <small class="muted"> · {{ x.need }}</small> }</td><td>{{ x.cat }}</td>
                  <td><span class="chip" [style.--k]="kind(x).color"><i class="dot" [style.background]="kind(x).color"></i>{{ kind(x).label }}</span></td>
                  <td class="r"><b>{{ rs(x.amt) }}</b></td>
                  <td><button type="button" class="x" (click)="store.del(x.id)" [attr.aria-label]="'Delete ' + x.label">×</button></td></tr>
              }
            </tbody>
          </table>
        </div>
      } @else { <p class="empty">Nothing noted for this month.</p> }
    </section>

    <section class="card">
      <div class="ch"><h3>{{ year() }} by month</h3>
        <div class="row"><button type="button" class="sm" (click)="year.set(+year() - 1 + '')" aria-label="Previous year">‹</button><b>{{ year() }}</b><button type="button" class="sm" (click)="year.set(+year() + 1 + '')" aria-label="Next year">›</button></div>
      </div>
      <div class="charts">
        @for (k of kinds; track k.key) {
          <app-bar-chart [data]="bars(k.key)" [title]="k.label" [note]="rs(yearTot()[k.key]) + ' in ' + year()" [color]="k.color" fmt="rs" [height]="170" />
        }
      </div>
      <div class="scroll mt">
        <table class="msheet">
          <thead><tr><th>Month</th><th class="r">Income</th><th class="r">Spent</th><th class="r">Saved</th><th class="r">Left over</th></tr></thead>
          <tbody>
            @for (m of months(); track m.k) {
              <tr [class.tdy]="m.k === today.slice(0, 7)">
                <td>{{ m.full }}</td>
                @for (k of ['income', 'spend', 'save']; track k) {
                  <td class="r">{{ cell(m, k) ? rs(cell(m, k)) : '–' }}
                    @if (mark(k, m.k) === 'hi') { <span class="chip" [class.bad]="k === 'spend'" [class.ok]="k !== 'spend'">Most</span> }
                    @if (mark(k, m.k) === 'lo') { <span class="chip" [class.ok]="k === 'spend'" [class.soon]="k !== 'spend'">Least</span> }
                  </td>
                }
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
  sp = SPROUT_FOR['money'];
  today = today();
  month = signal(this.today.slice(0, 7));
  year = signal(this.today.slice(0, 4));
  filt = signal<'' | MoneyKind>('');
  filters: ['' | MoneyKind, string][] = [['', 'All'], ['spend', 'Spent'], ['income', 'Income'], ['save', 'Saved']];
  kinds = MONEY_KINDS;
  rs = rs; fDM = fDM; fMonth = fMonth;

  list = computed(() => this.money.on(this.month()));
  totals = computed(() => this.money.totals(this.list()));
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
  months = computed(() => this.money.months(this.year()));
  yearTot = computed(() => this.money.totals(this.money.on(this.year())));

  cell(m: any, k: string): number { return m[k]; }
  kind(x: any) { return MONEY_KINDS.find(k => k.key === kindOf(x))!; }
  bars(k: MoneyKind): Bar[] {
    return this.months().map(m => ({ label: m.short.slice(0, 1), value: m[k], tip: `${m.full}: ${rs(m[k])}`, hi: m.k === this.month() }));
  }
  /** Highest and lowest month (only months with entries; none when all are equal). */
  mark(k: string, mk: string): 'hi' | 'lo' | '' {
    const vals = this.months().filter(m => (m as any)[k] > 0);
    if (vals.length < 2) return '';
    const hi = vals.reduce((a, b) => ((b as any)[k] > (a as any)[k] ? b : a)), lo = vals.reduce((a, b) => ((b as any)[k] < (a as any)[k] ? b : a));
    if ((hi as any)[k] === (lo as any)[k]) return '';
    return hi.k === mk ? 'hi' : lo.k === mk ? 'lo' : '';
  }
  shift(n: number) { this.month.set(shiftMonth(this.month(), n)); this.year.set(this.month().slice(0, 4)); }
  pick(e: Event) { const v = (e.target as HTMLInputElement).value; if (v) { this.month.set(v); this.year.set(v.slice(0, 4)); } }
}
