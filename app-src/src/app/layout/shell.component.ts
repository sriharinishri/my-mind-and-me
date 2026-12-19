import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { ThemeService } from '../core/services/theme.service';
import { SyncService } from '../core/services/sync.service';
import { NavService } from '../core/services/nav.service';
import { Store } from '../core/services/store.service';
import { FitnessService } from '../core/services/fitness.service';
import { EventsService } from '../core/services/events.service';
import { IconComponent } from '../shared/ui.components';
import { SproutComponent } from '../shared/sprout/sprout.component';
import { DOW } from '../core/data/constants';

/** Page frame: top bar, reminders, the page, and the bottom menu bar. */
@Component({
  selector: 'app-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, IconComponent, SproutComponent],
  template: `
    @if (!isLogin()) {
      <header class="topbar">
        <a routerLink="/" class="brand">My Mind &amp; Me</a>
        <button type="button" class="tb-btn" (click)="theme.toggle()" [attr.aria-label]="'Colour: ' + theme.theme().label + '. Tap to switch.'" [title]="'Colour: ' + theme.theme().label"><span class="tb-dot"></span></button>
        <button type="button" class="tb-btn" (click)="theme.toggleMode()" [attr.aria-label]="theme.mode() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'" [title]="theme.mode() === 'dark' ? 'Light mode' : 'Dark mode'">
          @if (theme.mode() === 'dark') {
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>
          } @else {
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/></svg>
          }
        </button>
        <a routerLink="/more" class="tb-btn" aria-label="All menus" title="All menus">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg>
        </a>
      </header>
    }
    <main id="main">
      @if (!isLogin()) {
        @for (r of events.due(); track r.key) {
          <div class="remind ev">
            <app-sprout pose="bell" size="xs" />
            <div><b>{{ r.e.title }}</b> · {{ r.e.cat || 'Event' }} · {{ events.label(r) }}@if (r.e.time) { · {{ r.e.time }} }</div>
            <a routerLink="/events" class="btn sm">Open</a>
            <button type="button" class="sm" (click)="events.dismiss(r.key)" aria-label="Dismiss reminder">✕</button>
          </div>
        }
        @if (sizesDue()) {
          <div class="remind">
            <app-sprout pose="tape" size="xs" />
            <div><b>Time to measure?</b> It is {{ dayName() }}: time for this week's body sizes.</div>
            <a routerLink="/fitness" [queryParams]="{ tab: 'sizes' }" class="btn sm p">Add sizes</a>
            <button type="button" class="sm" (click)="fit.snoozeSizes()">Later</button>
          </div>
        }
      }
      <router-outlet />
      @if (!isLogin()) { <p class="saved muted small">{{ sync.status() || store.status() }}</p> }
    </main>
    @if (!isLogin()) {
    <nav class="bar" aria-label="Main menu">
      @for (m of nav.bar(); track m.key) {
        <a [routerLink]="'/' + m.key" [class.on]="nav.section().key === m.key" style="--c:var(--lav)" [attr.aria-current]="nav.section().key === m.key ? 'page' : null">
          <app-icon [path]="m.icon" [name]="m.custom ? 'custom' : m.key" />
          <span>{{ m.label }}</span>
        </a>
      }
    </nav>
    }
  `,
})
export class ShellComponent {
  nav = inject(NavService);
  store = inject(Store);
  fit = inject(FitnessService);
  events = inject(EventsService);
  sync = inject(SyncService);   // starts cloud sync when signed in
  theme = inject(ThemeService);   // colour and light / dark
   // starts cloud sync when signed in
  private router = inject(Router);
  private url = toSignal(this.router.events.pipe(filter(e => e instanceof NavigationEnd), map(() => this.router.url)), { initialValue: this.router.url });
  isLogin = computed(() => this.url().startsWith('/login'));

  sizesDue = computed(() => { this.store.docs(); return this.fit.sizesDue(); });
  dayName = computed(() => DOW[this.fit.reminderDay()]);

  constructor() {
    effect(() => { this.events.due(); this.events.notifyDue(); });
    effect(() => { const m = this.nav.section(); document.title = (m.key ? (m.name || m.label) + ' · ' : '') + 'My Mind & Me'; });
  }
}
