import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '../../core/services/store.service';
import { AuthService } from '../../core/services/auth.service';
import { BindDirective } from '../../shared/bind.directive';
import { SproutComponent } from '../../shared/sprout/sprout.component';
import { today, ymd } from '../../core/util/dates';

/** Home's right-hand panel: profile and a peek at the vision board. */
@Component({
  selector: 'app-home-side',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, BindDirective, SproutComponent],
  template: `
    <!-- profile -->
    <section class="card prof">
      <div class="prof-top">
        @if (auth.user()?.photo) { <img class="prof-av" [src]="auth.user()!.photo" alt="" referrerpolicy="no-referrer"> }
        @else { <span class="prof-av art"><app-sprout pose="heart" size="xs" /></span> }
        <div class="grow">
          <label class="f" for="hs-name">My name</label>
          <input id="hs-name" appBind="settings" path="name" placeholder="What should I call you?">
        </div>
      </div>
      <p class="muted small">{{ auth.user()?.email || auth.user()?.phone || 'Saved on this device' }}</p>
      <div class="prof-stats">
        <div><b>{{ written() }}</b><span>days written</span></div>
        <div><b>{{ streak() }}</b><span>day streak</span></div>
        <div><b>{{ pins().length }}</b><span>dreams pinned</span></div>
      </div>
      <a routerLink="/settings" class="link">Profile & settings ›</a>
    </section>

    <!-- vision board -->
    <section class="card vb">
      <div class="ch"><h3>Vision board</h3><a routerLink="/board" class="link">Open ›</a></div>
      @if (pins().length) {
        <div class="vb-grid">
          @for (p of pins().slice(0, 6); track p.id) {
            <a routerLink="/board" class="vb-pin" [class.done]="p.type === 'goal' && p.done" [attr.aria-label]="'Vision board: ' + (p.title || p.text || p.type)">
              @switch (p.type) {
                @case ('photo') { @if (src(p)) { <img [src]="src(p)" alt=""> } @else { <span>{{ p.title || 'Photo' }}</span> } }
                @case ('color') { <i [style.background]="p.color"></i> }
                @case ('quote') { <span class="q" [style.background]="p.color || 'var(--t5)'">“{{ p.text }}”</span> }
                @default { <span class="g">{{ p.done ? '✓ ' : '' }}{{ p.text }}</span> }
              }
            </a>
          }
        </div>
      } @else {
        <p class="empty">Pin the photos, words and goals that feel like your future.</p>
      }
      <a routerLink="/board" class="btn sm p mt">+ Add to my board</a>
    </section>
  `,
})
export class HomeSideComponent {
  store = inject(Store);
  auth = inject(AuthService);
  private t = today();

  pins = computed(() => this.store.rows<any>('b-').sort((a, b) => (b.created || 0) - (a.created || 0)));
  private days = computed(() => Object.keys(this.store.docs()).filter(k => /^d-\d{4}-\d{2}-\d{2}$/.test(k)).map(k => k.slice(2)).sort());
  written = computed(() => this.days().filter(d => d <= this.t).length);
  /** Days in a row with a diary page, ending today or yesterday. */
  streak = computed(() => {
    const set = new Set(this.days());
    const d = new Date(this.t + 'T00:00');
    if (!set.has(this.t)) d.setDate(d.getDate() - 1);
    let n = 0;
    while (set.has(ymd(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  });
  src(p: any) { const u = p.imgUrl || ''; return u.startsWith('https://') ? u : String(p.imgData || '').startsWith('data:image/') ? p.imgData : ''; }
}
