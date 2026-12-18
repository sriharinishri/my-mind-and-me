import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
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
    <main id="main" [style.--sec]="secColor()">
      @if (!isHome()) {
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
            <div><b>Inch tape eduthiya?</b> It is {{ dayName() }}: time for this week's body sizes.</div>
            <a routerLink="/fitness" [queryParams]="{ tab: 'sizes' }" class="btn sm p">Add sizes</a>
            <button type="button" class="sm" (click)="fit.snoozeSizes()">Later</button>
          </div>
        }
      }
      <router-outlet />
      <p class="saved muted small">{{ store.status() }}</p>
    </main>
    <nav class="bar" aria-label="Main menu">
      @for (m of nav.bar(); track m.key) {
        <a [routerLink]="'/' + m.key" [class.on]="nav.section().key === m.key" [style.--c]="m.light" [attr.aria-current]="nav.section().key === m.key ? 'page' : null">
          <app-icon [path]="m.icon" [name]="m.custom ? 'custom' : m.key" />
          <span>{{ m.label }}</span>
        </a>
      }
    </nav>
  `,
})
export class ShellComponent {
  nav = inject(NavService);
  store = inject(Store);
  fit = inject(FitnessService);
  events = inject(EventsService);
  private dark = matchMedia('(prefers-color-scheme: dark)');

  isHome = computed(() => this.nav.current() === '');
  secColor = computed(() => { const m = this.nav.section(); return this.dark.matches ? m.dark : m.light; });
  sizesDue = computed(() => { this.store.docs(); return this.fit.sizesDue(); });
  dayName = computed(() => DOW[this.fit.reminderDay()]);

  constructor() {
    effect(() => { this.events.due(); this.events.notifyDue(); });
    effect(() => { const m = this.nav.section(); document.title = (m.key ? (m.name || m.label) + ' · ' : '') + 'My Mind & Me'; });
  }
}
