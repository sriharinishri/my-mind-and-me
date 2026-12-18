import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Store } from '../../core/services/store.service';
import { fShort } from '../../core/util/dates';
import { uid } from '../../core/util/format';
import { BindDirective } from '../../shared/bind.directive';
import { HeroComponent } from '../../shared/ui.components';
import { SPROUT_FOR } from '../../shared/sprout/sprout-art';

/** Free notes. */
@Component({
  selector: 'app-notes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BindDirective, HeroComponent],
  template: `
    <app-hero title="Notes" sub="Ideas, lists, anything." [pose]="sp[0]" [say]="sp[1]" />
    <section class="card">
      <div class="row add">
        <input [value]="t()" (input)="t.set($any($event.target).value)" (keydown.enter)="add()" placeholder="Note title, e.g. Shoot ideas" aria-label="New note title">
        <button type="button" class="p" (click)="add()">+ New note</button>
      </div>
    </section>
    <div class="grid c2">
      @for (n of notes(); track n.id) {
        <section class="card">
          <div class="row"><input class="grow b" [appBind]="n.id" path="t" aria-label="Note title"><button type="button" class="x" (click)="store.del(n.id)" aria-label="Delete note">×</button></div>
          <textarea rows="6" [appBind]="n.id" path="body" placeholder="Write anything…" aria-label="Note"></textarea>
          <p class="muted small">{{ made(n.created) }}</p>
        </section>
      } @empty { <p class="empty">No notes yet.</p> }
    </div>
  `,
})
export class NotesComponent {
  store = inject(Store);
  sp = SPROUT_FOR['notes'];
  t = signal('');
  notes = computed(() => this.store.rows<any>('n-').sort((a, b) => (b.created || 0) - (a.created || 0)));
  made(c: number) { return fShort(new Date(c || Date.now()).toLocaleDateString('en-CA')); }
  add() { const t = this.t().trim(); if (!t) return; this.store.put('n-' + uid(), { t, body: '', created: Date.now() }); this.t.set(''); }
}
