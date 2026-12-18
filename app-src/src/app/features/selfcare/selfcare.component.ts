import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Store } from '../../core/services/store.service';
import { CARESUGG } from '../../core/data/constants';
import { addDays, fShort, today, weekKey } from '../../core/util/dates';
import { uid } from '../../core/util/format';
import { BindDirective } from '../../shared/bind.directive';
import { DateNavComponent, HeroComponent, RatingComponent } from '../../shared/ui.components';
import { DataTableComponent } from '../../shared/data-table.component';
import { SPROUT_FOR } from '../../shared/sprout/sprout-art';

/** Self-care routine (morning, night, weekly), me-time and products. */
@Component({
  selector: 'app-selfcare',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BindDirective, HeroComponent, DateNavComponent, RatingComponent, DataTableComponent],
  template: `
    <app-hero title="Self-care" sub="Skin, hair and me-time." [pose]="sp[0]" [say]="sp[1]" />
    <app-date-nav [date]="date()" (changed)="date.set($event)" />
    <div class="grid c2">
      <section class="card">
        <h3>Routine</h3>
        @if (daily().length) {
          <p class="muted small">{{ doneDaily() }} of {{ daily().length }} daily steps done</p>
          <div class="gbar"><i [style.width.%]="doneDaily() / daily().length * 100"></i></div>
        }
        @for (g of groups; track g[0]) {
          <p class="f">{{ g[1] }}</p>
          @for (c of byWhen(g[0]); track c.id) {
            <div class="row" [class.done]="o().care?.[c.id] || doneElsewhere(c)">
              <label class="check"><input type="checkbox" [appBind]="id()" [path]="'care.' + c.id"><span>{{ c.t }}@if (doneElsewhere(c); as d) { <small class="muted"> (done {{ fShort(d) }})</small> }</span></label>
              <button type="button" class="x" (click)="del(c.id)" [attr.aria-label]="'Remove ' + c.t">×</button>
            </div>
          } @empty { <p class="empty">Nothing here yet.</p> }
        }
        @if (!care().length) { <button type="button" class="sm" (click)="addSugg()">Add a common routine</button> }
        <div class="row add">
          <input [value]="t()" (input)="t.set($any($event.target).value)" (keydown.enter)="add()" placeholder="e.g. Vitamin C serum" aria-label="New routine step">
          <select [value]="when()" (change)="when.set($any($event.target).value)" aria-label="When"><option value="AM">Morning</option><option value="PM">Night</option><option value="Weekly">Weekly</option></select>
          <button type="button" class="p" (click)="add()">Add</button>
        </div>
      </section>
      <section class="card">
        <h3>Me-time today</h3>
        <label class="f" for="sc-m">Something kind I did for myself</label>
        <textarea id="sc-m" rows="3" [appBind]="id()" path="meTime" placeholder="A long bath, a walk, an early night…"></textarea>
        <app-rating [docId]="id()" path="skinFeel" label="How my skin and hair feel" />
      </section>
      <section class="card full"><h3>My products</h3><p class="muted small">What you use, when you opened it, and when it expires.</p><app-data-table table="care" /></section>
    </div>
  `,
})
export class SelfcareComponent {
  private store = inject(Store);
  sp = SPROUT_FOR['selfcare'];
  date = signal(today());
  id = computed(() => 'd-' + this.date());
  o = computed(() => this.store.doc(this.id()));
  care = computed(() => this.store.settings().care);
  daily = computed(() => this.care().filter(c => c.when !== 'Weekly'));
  doneDaily = computed(() => this.daily().filter(c => this.o().care?.[c.id]).length);
  groups = [['AM', 'Morning'], ['PM', 'Night'], ['Weekly', 'Once a week']];
  t = signal(''); when = signal('AM');
  fShort = fShort;

  byWhen(w: string) { return this.care().filter(c => c.when === w); }
  /** For weekly steps: the other day this week it was done. */
  doneElsewhere(c: { id: string; when: string }) {
    if (c.when !== 'Weekly' || this.o().care?.[c.id]) return '';
    const wk = weekKey(this.date());
    for (let i = 0; i < 7; i++) { const d = addDays(wk, i); if (d !== this.date() && this.store.doc('d-' + d).care?.[c.id]) return d; }
    return '';
  }
  add() { const t = this.t().trim(); if (!t) return; this.store.editSettings(s => s.care.push({ id: uid(), t, when: this.when() })); this.t.set(''); }
  addSugg() { this.store.editSettings(s => CARESUGG.forEach(([t, when], i) => s.care.push({ id: uid() + i, t, when }))); }
  del(id: string) { this.store.editSettings(s => s.care = s.care.filter(c => c.id !== id)); }
}
