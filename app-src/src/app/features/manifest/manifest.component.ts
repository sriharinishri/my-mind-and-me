import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Store } from '../../core/services/store.service';
import { fShort } from '../../core/util/dates';
import { uid } from '../../core/util/format';
import { BindDirective } from '../../shared/bind.directive';
import { HeroComponent } from '../../shared/ui.components';
import { SPROUT_FOR } from '../../shared/sprout/sprout-art';

/** Manifestation goals and the affirmation bank. */
@Component({
  selector: 'app-manifest',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BindDirective, HeroComponent],
  template: `
    <app-hero title="Manifestation" sub="Write it as if it is already on its way." [pose]="sp[0]" [say]="sp[1]" />
    <div class="grid c2">
      <section class="card">
        <h3>My goals</h3>
        <ul class="list">
          @for (g of open(); track g.id) {
            <li><label class="check"><input type="checkbox" [appBind]="g.id" path="done"><span><b>{{ g.t }}</b>@if (g.by) { <small class="muted"> · by {{ fShort(g.by) }}</small> }</span></label>
              <button type="button" class="x" (click)="store.del(g.id)" aria-label="Delete goal">×</button></li>
          } @empty { <li class="empty">No goals yet.</li> }
        </ul>
        <div class="row add">
          <input [value]="t()" (input)="t.set(val($event))" (keydown.enter)="add()" placeholder="e.g. Save ₹50,000 for a trip" aria-label="New goal">
          <input type="date" [value]="by()" (change)="by.set(val($event))" aria-label="Target date (optional)" class="w10">
          <button type="button" class="p" (click)="add()">Add goal</button>
        </div>
      </section>
      <section class="card tint">
        <h3>Came true ✨</h3>
        <ul class="list">
          @for (g of done(); track g.id) {
            <li class="done"><label class="check"><input type="checkbox" [appBind]="g.id" path="done"><span>{{ g.t }}</span></label>
              <button type="button" class="x" (click)="store.del(g.id)" aria-label="Delete goal">×</button></li>
          } @empty { <li class="empty">Completed goals will gather here.</li> }
        </ul>
      </section>
      <section class="card full">
        <h3>Affirmation bank</h3>
        <p class="muted small">These show as quick picks on your Diary page.</p>
        <ul class="list">
          @for (a of affirm(); track $index; let i = $index) { <li><span>{{ a }}</span><button type="button" class="x" (click)="delAff(i)" aria-label="Remove affirmation">×</button></li> }
          @empty { <li class="empty">Add the words you want to hear every morning.</li> }
        </ul>
        <div class="row add">
          <input [value]="aff()" (input)="aff.set(val($event))" (keydown.enter)="addAff()" placeholder="I am worthy of good things" aria-label="New affirmation">
          <button type="button" class="p" (click)="addAff()">Add</button>
        </div>
      </section>
    </div>
  `,
})
export class ManifestComponent {
  store = inject(Store);
  sp = SPROUT_FOR['manifest'];
  fShort = fShort;
  all = computed(() => this.store.rows<any>('g-').sort((a, b) => (a.created || 0) - (b.created || 0)));
  open = computed(() => this.all().filter(g => !g.done));
  done = computed(() => this.all().filter(g => g.done));
  affirm = computed(() => this.store.settings().affirm);
  t = signal(''); by = signal(''); aff = signal('');
  val(e: Event) { return (e.target as HTMLInputElement).value; }
  add() { const t = this.t().trim(); if (!t) return; this.store.put('g-' + uid(), { t, by: this.by(), done: false, created: Date.now() }); this.t.set(''); this.by.set(''); }
  addAff() { const t = this.aff().trim(); if (!t) return; this.store.editSettings(s => s.affirm.push(t)); this.aff.set(''); }
  delAff(i: number) { this.store.editSettings(s => s.affirm.splice(i, 1)); }
}
