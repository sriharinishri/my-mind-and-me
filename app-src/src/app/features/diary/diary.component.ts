import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CycleService } from '../../core/services/cycle.service';
import { dayOfYear, fMonth, fWeekday, parse, shiftMonth, today, yearDays, addDays, range } from '../../core/util/dates';
import { Store } from '../../core/services/store.service';
import { NavService } from '../../core/services/nav.service';
import { DiaryDailyComponent } from './diary-daily.component';
import { DiaryViewComponent } from './diary-view.component';
import { DiaryMonthlyComponent } from './diary-monthly.component';
import { DiaryYearlyComponent } from './diary-yearly.component';

type Tab = 'daily' | 'monthly' | 'yearly';

/** Diary: header with the date, Daily / Monthly / Yearly tabs and a week strip, then the page. */
@Component({
  selector: 'app-diary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DiaryViewComponent, DiaryDailyComponent, DiaryMonthlyComponent, DiaryYearlyComponent],
  template: `
    <!-- header: title, page tabs, and a week strip to jump between days -->
    <header class="dh2">
      <div class="dh2-top">
        <button type="button" class="icon-btn" (click)="nav.back()" aria-label="Go back">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>
        </button>
        <div class="dh2-title">
          @switch (tab()) {
            @case ('daily') { <small>{{ fWeekday(date()) }} · Day {{ dayN() }} of {{ yearN() }}@if (cycleDay(); as c) { · Cycle day {{ c }} }</small><h1>{{ fDayMonth(date()) }} <span>{{ year() }}</span></h1> }
            @case ('monthly') { <small>Monthly reset</small><h1>{{ fMonth(month()) }}</h1> }
            @case ('yearly') { <small>A year of becoming</small><h1>{{ year() }}</h1> }
          }
        </div>
        @if (!isNow()) { <button type="button" class="sm p" (click)="goToday()">Today</button> }
        <a class="icon-btn" routerLink="/book" [queryParams]="{ d: date() }" aria-label="Open my diary book" title="Open my diary book">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 5.5c3-1.3 6-1.3 9 .7v13c-3-2-6-2-9-.7zM21 5.5c-3-1.3-6-1.3-9 .7v13c3-2 6-2 9-.7z"/></svg>
        </a>
      </div>

      <div class="dh2-tabs" role="tablist" aria-label="Diary pages">
        @for (t of tabs; track t[0]) {
          <button type="button" role="tab" [attr.aria-selected]="tab() === t[0]" (click)="setTab(t[0])">{{ t[1] }}</button>
        }
      </div>

      @if (tab() === 'daily') {
        <div class="dh2-week">
          <button type="button" class="icon-btn sm" (click)="step(-7)" aria-label="Previous week"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
          <div class="dh2-days" role="group" aria-label="Pick a day">
            @for (d of week(); track d.date) {
              <button type="button" [class.on]="d.date === date()" [class.now]="d.date === todayStr" [attr.aria-pressed]="d.date === date()" (click)="go(d.date)" [attr.aria-label]="d.long + (d.has ? ', written' : '')">
                <small>{{ d.wd }}</small><b>{{ d.n }}</b><i [class.has]="d.has"></i>
              </button>
            }
          </div>
          <button type="button" class="icon-btn sm" (click)="step(7)" aria-label="Next week"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
          <button type="button" class="icon-btn sm" (click)="openPicker(dp)" aria-label="Choose any date" title="Choose any date">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4" stroke-linecap="round"/></svg>
          </button>
          <input #dp type="date" class="dh2-dp" [value]="date()" (change)="pick($event)" tabindex="-1" aria-hidden="true">
        </div>
      } @else {
        <div class="dh2-step">
          <button type="button" class="icon-btn sm" (click)="step(-1)" [attr.aria-label]="tab() === 'monthly' ? 'Previous month' : 'Previous year'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
          <b>{{ tab() === 'monthly' ? fMonth(month()) : year() }}</b>
          <button type="button" class="icon-btn sm" (click)="step(1)" [attr.aria-label]="tab() === 'monthly' ? 'Next month' : 'Next year'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
        </div>
      }
    </header>

    @switch (tab()) {
      @case ('daily') {
        @if (view()) {
          <div class="dview-bar">
            <span class="muted small">Your finished page</span>
            <button type="button" class="p" (click)="view.set(false)">✎ Edit this day</button>
          </div>
          <app-diary-view [date]="date()" />
        } @else {
          <app-diary-daily [date]="date()" (finished)="showPage()" />
        }
      }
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
  cycleDay = computed(() => this.cycle.cycleDay(this.date(), this.cycle.info()));
  isNow = computed(() => {
    const t = today();
    return this.tab() === 'daily' ? this.date() === t : this.tab() === 'monthly' ? this.month() === t.slice(0, 7) : this.year() === t.slice(0, 4);
  });
  fMonth = fMonth; fWeekday = fWeekday;
  fDayMonth = (d: string) => parse(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
  todayStr = today();
  /** Saved days open as the finished page; Edit goes back to the form. */
  view = signal(false);
  private syncView() { this.view.set(!!this.store.doc('d-' + this.date()).saved); }
  showPage() { this.view.set(true); scrollTo({ top: 0, behavior: 'smooth' }); }
  private store = inject(Store);
  /** Monday-to-Sunday strip around the chosen day; a dot marks days with a diary page. */
  week = computed(() => {
    const d = this.date(), dow = (parse(d).getDay() + 6) % 7, docs = this.store.docs();
    return range(addDays(d, -dow), 7).map(x => ({ date: x, n: +x.slice(8), wd: fWeekday(x, 'short').slice(0, 2), long: fWeekday(x) + ' ' + +x.slice(8), has: !!docs['d-' + x] }));
  });

  constructor() { this.syncView(); }

  setTab(t: Tab) { this.tab.set(t); this.sync(); }
  step(n: number) {
    const d = this.date();
    if (this.tab() === 'daily') this.date.set(addDays(d, n));
    else if (this.tab() === 'monthly') this.date.set(shiftMonth(d.slice(0, 7), n) + '-01');
    else this.date.set(+d.slice(0, 4) + n + '-01-01');
    this.sync();
  }
  pick(e: Event) { const v = (e.target as HTMLInputElement).value; if (v) { this.date.set(v); this.sync(); } }
  go(d: string) { this.date.set(d); this.sync(); }
  openPicker(el: HTMLInputElement) { try { el.showPicker(); } catch { el.focus(); el.click(); } }
  goToday() { this.date.set(today()); this.sync(); }
  private sync() {
    this.syncView();
    this.router.navigate([], { queryParams: { tab: this.tab() === 'daily' ? null : this.tab(), d: this.date() === today() ? null : this.date() }, replaceUrl: true });
  }
}
