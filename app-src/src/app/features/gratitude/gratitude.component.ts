import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Store } from '../../core/services/store.service';
import { fShort, today } from '../../core/util/dates';
import { BindDirective } from '../../shared/bind.directive';
import { DateNavComponent, HeroComponent } from '../../shared/ui.components';
import { SPROUT_FOR } from '../../shared/sprout/sprout-art';

/** Gratitude: three good things a day, and a look back. */
@Component({
  selector: 'app-gratitude',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BindDirective, HeroComponent, DateNavComponent],
  template: `
    <app-hero title="Gratitude" sub="Three good things a day." [pose]="sp[0]" [say]="sp[1]" />
    <app-date-nav [date]="date()" (changed)="date.set($event)" />
    <div class="grid c2">
      <section class="card">
        <h3>Three good things</h3>
        @for (i of [0, 1, 2]; track i) {
          <label class="f" [for]="'gr' + i">{{ i + 1 }}.</label>
          <input [id]="'gr' + i" [appBind]="id()" [path]="'grat.' + i" [placeholder]="hints[i]">
        }
        <label class="f" for="gr-b">Best moment of the day</label>
        <textarea id="gr-b" rows="2" [appBind]="id()" path="best"></textarea>
      </section>
      <section class="card tint">
        <h3>Looking back</h3>
        <ul class="list">
          @for (x of past(); track x.id) {
            <li><span><b>{{ fShort(x.date) }}</b><br><small class="muted">{{ x.items }}</small></span><button type="button" class="sm" (click)="date.set(x.date)">Open</button></li>
          } @empty { <li class="empty">Your past entries will gather here.</li> }
        </ul>
      </section>
    </div>
  `,
})
export class GratitudeComponent {
  private store = inject(Store);
  sp = SPROUT_FOR['gratitude'];
  date = signal(today());
  id = computed(() => 'd-' + this.date());
  hints = ['Something that made me smile', 'Someone I am thankful for', 'Something I did well'];
  fShort = fShort;
  past = computed(() => this.store.rows<any>('d-')
    .filter(x => x.grat && Object.values(x.grat).some(Boolean) && x.id !== this.id())
    .map(x => ({ id: x.id, date: x.date || x.id.slice(2), items: Object.values(x.grat).filter(Boolean).join(' · ') }))
    .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 40));
}
