import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CycleService } from '../../core/services/cycle.service';
import { DAYLINES } from '../../core/data/constants';
import { dayOfYear, fDiary, fMonth, shiftMonth, today, yearDays, addDays } from '../../core/util/dates';
import { SproutComponent } from '../../shared/sprout/sprout.component';
import { NavService } from '../../core/services/nav.service';
import { DiaryDailyComponent } from './diary-daily.component';
import { DiaryMonthlyComponent } from './diary-monthly.component';
import { DiaryYearlyComponent } from './diary-yearly.component';

type Tab = 'daily' | 'monthly' | 'yearly';

/** Diary: purple hero with the date and day controls, then the daily / monthly / yearly page. */
@Component({
  selector: 'app-diary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, SproutComponent, DiaryDailyComponent, DiaryMonthlyComponent, DiaryYearlyComponent],
  template: `
    <section class="dhero">
      <div class="dh-top">
        <button type="button" class="back" (click)="nav.back()" aria-label="Go back">‹ Back</button>
        <span class="brand">MY MIND &amp; ME</span>
      </div>
      <div class="dh-main">
        <div class="dh-text">
          @switch (tab()) {
            @case ('daily') {
              <h1>{{ fDiary(date()) }}</h1>
              <div class="dh-chips">
                <span>Day {{ dayN() }} of {{ yearN() }}</span>
                @if (cycleDay(); as c) { <span class="cyc">Cycle day {{ c < 10 ? '0' + c : c }}</span> }
                <span class="soft">{{ line() }}</span>
              </div>
            }
            @case ('monthly') { <h1>{{ fMonth(month()) }}</h1><div class="dh-chips"><span>Monthly reset</span><span class="soft">Plan with intention</span></div> }
            @case ('yearly') { <h1>{{ year() }}</h1><div class="dh-chips"><span>A year of becoming</span><span class="soft">Manifest · Plan · Track · Reflect</span></div> }
          }
          <div class="dh-nav">
            <button type="button" (click)="step(-1)" aria-label="Previous">‹ Prev</button>
            @if (tab() === 'daily') { <input type="date" [value]="date()" (change)="pick($event)" aria-label="Choose a date"> }
            <button type="button" (click)="step(1)" aria-label="Next">Next ›</button>
            @if (!isNow()) { <button type="button" class="now" (click)="goToday()">Today</button> }
          </div>
        </div>
        <app-sprout pose="book" [say]="tab() === 'daily' ? 'How was your day?' : tab() === 'monthly' ? 'What is the plan this month?' : 'What are your big dreams?'" />
      </div>
      <div class="dh-tabs" role="tablist" aria-label="Diary pages">
        @for (t of tabs; track t[0]) {
          <button type="button" role="tab" [attr.aria-selected]="tab() === t[0]" (click)="setTab(t[0])">{{ t[1] }}</button>
        }
        <a class="book-link" routerLink="/book" [queryParams]="{ d: date() }">📖 Open my diary book</a>
      </div>
    </section>

    @switch (tab()) {
      @case ('daily') { <app-diary-daily [date]="date()" /> }
      @case ('monthly') { <app-diary-monthly [month]="month()" /> }
      @case ('yearly') { <app-diary-yearly [year]="year()" /> }
    }
  `,
})
export class DiaryComponent {
  nav = inject(NavService);
  private cycle = inject(CycleService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  tabs: [Tab, string][] = [['daily', 'Daily'], ['monthly', 'Monthly'], ['yearly', 'Yearly']];

  tab = signal<Tab>((this.route.snapshot.queryParamMap.get('tab') as Tab) || 'daily');
  date = signal(this.route.snapshot.queryParamMap.get('d') || today());
  month = computed(() => this.date().slice(0, 7));
  year = computed(() => this.date().slice(0, 4));
  dayN = computed(() => dayOfYear(this.date()));
  yearN = computed(() => yearDays(this.year()));
  line = computed(() => DAYLINES[this.dayN() % DAYLINES.length]);
  cycleDay = computed(() => this.cycle.cycleDay(this.date(), this.cycle.info()));
  isNow = computed(() => {
    const t = today();
    return this.tab() === 'daily' ? this.date() === t : this.tab() === 'monthly' ? this.month() === t.slice(0, 7) : this.year() === t.slice(0, 4);
  });
  fDiary = fDiary; fMonth = fMonth;

  setTab(t: Tab) { this.tab.set(t); this.sync(); }
  step(n: number) {
    const d = this.date();
    if (this.tab() === 'daily') this.date.set(addDays(d, n));
    else if (this.tab() === 'monthly') this.date.set(shiftMonth(d.slice(0, 7), n) + '-01');
    else this.date.set(+d.slice(0, 4) + n + '-01-01');
    this.sync();
  }
  pick(e: Event) { const v = (e.target as HTMLInputElement).value; if (v) { this.date.set(v); this.sync(); } }
  goToday() { this.date.set(today()); this.sync(); }
  private sync() {
    this.router.navigate([], { queryParams: { tab: this.tab() === 'daily' ? null : this.tab(), d: this.date() === today() ? null : this.date() }, replaceUrl: true });
  }
}
