import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Store } from '../../core/services/store.service';
import { NavService } from '../../core/services/nav.service';
import { MAX_SAVED_NAV } from '../../core/data/modules';
import { uid } from '../../core/util/format';
import { HeroComponent, IconComponent } from '../../shared/ui.components';
import { SPROUT_FOR } from '../../shared/sprout/sprout-art';

/** All menus, the bottom-bar editor, and making your own menu. */
@Component({
  selector: 'app-more',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, HeroComponent, IconComponent],
  template: `
    <app-hero title="More" sub="Open any menu. Tap Pin to put it on your bottom bar." [pose]="sp[0]" [say]="sp[1]" />

    <section class="card">
      <h3>Your bottom bar</h3>
      <p class="muted small">This screen shows up to {{ nav.maxShown() }} menus (phones 6, tablets 8, laptops 10, big screens 12). Vision board and all menus are on Home. {{ nav.pinned().length }} of {{ max }} saved.</p>
      <ul class="list">
        @for (k of nav.pinned(); track k; let i = $index; let last = $last) {
          @if (nav.mod(k); as m) {
            <li style="--c:var(--lav)">
              <span class="mi"><app-icon [path]="m.icon" [name]="m.custom ? 'custom' : m.key" /></span>
              <b class="grow">{{ m.name || m.label }}@if (i >= nav.maxShown()) { <span class="chip">bigger screens</span> }</b>
              <button type="button" class="sm" (click)="nav.move(k, -1)" [disabled]="i === 0" [attr.aria-label]="'Move ' + m.label + ' earlier'">↑</button>
              <button type="button" class="sm" (click)="nav.move(k, 1)" [disabled]="last" [attr.aria-label]="'Move ' + m.label + ' later'">↓</button>
              <button type="button" class="x" (click)="nav.togglePin(k)" [attr.aria-label]="'Remove ' + m.label + ' from bottom bar'">×</button>
            </li>
          }
        } @empty { <li class="empty">Only More is on the bar. Pin a few menus below.</li> }
      </ul>
      <button type="button" class="sm mt" (click)="nav.reset()">Reset to default</button>
    </section>

    <div class="mtiles">
      @for (m of nav.modules(); track m.key) {
        <div class="mtile" style="--c:var(--lav)">
          <a [routerLink]="'/' + m.key"><span class="mi"><app-icon [path]="m.icon" [name]="m.custom ? 'custom' : m.key" /></span><b>{{ m.name || m.label }}</b><small>{{ m.desc }}</small></a>
          <button type="button" class="pinb" [class.on]="isPinned(m.key)" (click)="nav.togglePin(m.key)" [disabled]="!isPinned(m.key) && full()" [attr.aria-pressed]="isPinned(m.key)">
            {{ isPinned(m.key) ? 'Pinned' : full() ? 'Bar full' : 'Pin' }}
          </button>
        </div>
      }
    </div>

    <section class="card mt">
      <h3>Make your own menu</h3>
      <p class="muted small">Any list you like: recipes, shoot ideas, study plan. It opens as a table, and you can add your own columns.</p>
      <div class="row add">
        <input [value]="name()" (input)="name.set($any($event.target).value)" (keydown.enter)="create()" placeholder="e.g. Recipes" aria-label="New menu name" maxlength="24">
        <button type="button" class="p" (click)="create()">Create menu</button>
      </div>
    </section>
  `,
})
export class MoreComponent {
  nav = inject(NavService);
  private store = inject(Store);
  private router = inject(Router);
  sp = SPROUT_FOR['more'];
  max = MAX_SAVED_NAV;
  name = signal('');
  full = computed(() => this.nav.pinned().length >= MAX_SAVED_NAV);
  isPinned(k: string) { return this.nav.pinned().includes(k); }
  create() {
    const label = this.name().trim();
    if (!label) return;
    const id = uid();
    this.store.editSettings(s => s.menus.push({ id, label }));
    this.name.set('');
    this.router.navigateByUrl('/menu/' + id);
  }
}
