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

/** Page frame: reminders on top, the page, and the bottom menu bar. */
@Component({
  selector: 'app-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, IconComponent, SproutComponent],
  template: `
    @if (!isLogin()) {
      <button type="button" class="theme-tog" (click)="theme.toggle()" [attr.aria-label]="'Colour theme: ' + themeName() + '. Tap to switch.'" [title]="'Theme: ' + themeName()">
        @for (c of themeSwatch(); track $index) { <i [style.background]="c"></i> }
      </button>
    }
    <main id="main">
      @if (!isHome() && !isLogin()) {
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
  sync = inject(SyncService);
  theme = inject(ThemeService);
  private themeObj = computed(() => this.theme.themes.find(t => t.key === this.theme.current()) ?? this.theme.themes[0]);
  themeName = computed(() => this.themeObj().label);
  themeSwatch = computed(() => this.themeObj().swatch);   // starts cloud sync when signed in
  private router = inject(Router);
  private url = toSignal(this.router.events.pipe(filter(e => e instanceof NavigationEnd), map(() => this.router.url)), { initialValue: this.router.url });
  isLogin = computed(() => this.url().startsWith('/login'));

  isHome = computed(() => this.nav.current() === '');
  sizesDue = computed(() => { this.store.docs(); return this.fit.sizesDue(); });
  dayName = computed(() => DOW[this.fit.reminderDay()]);

  constructor() {
    effect(() => { this.events.due(); this.events.notifyDue(); });
    effect(() => { const m = this.nav.section(); document.title = (m.key ? (m.name || m.label) + ' · ' : '') + 'My Mind & Me'; });
  }
}
