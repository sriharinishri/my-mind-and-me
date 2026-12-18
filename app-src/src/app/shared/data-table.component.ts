import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { Store } from '../core/services/store.service';
import { Col, tableDef } from '../core/data/tables';
import { diff, today } from '../core/util/dates';
import { uid } from '../core/util/format';
import { BindDirective } from './bind.directive';

/**
 * An editable table whose rows are saved as r-<table>-<id>.
 * You can add rows, add your own columns and remove both.
 */
@Component({
  selector: 'app-data-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BindDirective],
  template: `
    <div class="scroll">
      <table class="stack">
        <thead><tr>
          @for (c of cols(); track c.k) {
            <th>{{ c.l }}@if (c.x) { <button type="button" class="x sm" (click)="delCol(c.k)" [attr.aria-label]="'Remove column ' + c.l">×</button> }</th>
          }
          <th></th>
        </tr></thead>
        <tbody>
          @for (r of rows(); track r.id) {
            <tr>
              @for (c of cols(); track c.k) {
                <td [attr.data-l]="c.l">
                  @switch (c.type) {
                    @case ('calc') { @if (calc(c, r); as v) { <span class="chip" [class]="v.cls">{{ v.t }}</span> } }
                    @case ('select') {
                      <select [appBind]="r.id" [path]="c.x ? 'x.' + c.k : c.k" [attr.aria-label]="c.l"><option value=""></option>@for (o of c.o; track o) { <option [value]="o">{{ o }}</option> }</select>
                    }
                    @default { <input [type]="c.type || 'text'" [appBind]="r.id" [path]="c.x ? 'x.' + c.k : c.k" [attr.aria-label]="c.l" [attr.inputmode]="c.type === 'number' ? 'decimal' : null"> }
                  }
                </td>
              }
              <td><button type="button" class="x" (click)="delRow(r.id)" aria-label="Delete row">×</button></td>
            </tr>
          }
        </tbody>
      </table>
    </div>
    @if (!rows().length) { <p class="empty">Nothing here yet.</p> }
    <div class="row add">
      <button type="button" class="p" (click)="addRow()">+ Add row</button>
      @if (!rows().length && def().sugg.length) { <button type="button" (click)="addSugg()">Add common ones</button> }
    </div>
    <div class="row add">
      <input [value]="colName()" (input)="colName.set($any($event.target).value)" (keydown.enter)="addCol()" placeholder="New column name, e.g. Fee paid" aria-label="New column name" maxlength="30">
      <button type="button" (click)="addCol()">+ Add column</button>
    </div>
  `,
})
export class DataTableComponent {
  private store = inject(Store);
  table = input.required<string>();
  colName = signal('');

  def = computed(() => tableDef(this.table()));
  cols = computed<(Col & { x?: boolean })[]>(() => [...this.def().cols, ...(this.store.settings().cols[this.table()] || []).map(c => ({ k: c.id, l: c.label, x: true }))]);
  rows = computed(() => {
    const d = this.def(), list = this.store.rows<any>('r-' + this.table() + '-');
    if (d.sort === 'status') return list.sort((a, b) => +(a.status === d.statusDone) - +(b.status === d.statusDone) || (a.created || 0) - (b.created || 0));
    if (d.sort === 'date-desc') return list.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    return list.sort((a, b) => (a.created || 0) - (b.created || 0));
  });

  calc(c: Col, r: any): { t: string; cls: string } | null {
    if (c.calc === 'expiry' || c.calc === 'due') {
      const v = c.calc === 'expiry' ? r.expiry : r.next;
      if (!v) return null;
      const d = diff(today(), v);
      if (c.calc === 'expiry') return d < 0 ? { t: 'Expired', cls: 'bad' } : d <= 60 ? { t: d + ' days left', cls: 'soon' } : { t: 'Valid', cls: 'ok' };
      return d < 0 ? { t: 'Overdue', cls: 'bad' } : d <= 14 ? { t: d === 0 ? 'Today' : 'In ' + d + ' days', cls: 'soon' } : { t: 'In ' + d + ' days', cls: 'ok' };
    }
    if (c.calc === 'progress') {
      const t = +r.target || 0, s = +r.saved || 0;
      return t ? { t: Math.min(100, Math.round((s / t) * 100)) + '%', cls: s >= t ? 'ok' : 'lav' } : null;
    }
    return null;
  }
  addRow() { this.store.put('r-' + this.table() + '-' + uid(), { created: Date.now(), ...(this.def().def || {}) }); }
  addSugg() { this.def().sugg.forEach((x, i) => this.store.put('r-' + this.table() + '-' + uid() + i, { created: Date.now() + i, ...(this.def().def || {}), ...x })); }
  delRow(id: string) { this.store.del(id); }
  addCol() {
    const label = this.colName().trim();
    if (!label) return;
    this.store.editSettings(s => (s.cols[this.table()] ||= []).push({ id: uid(), label }));
    this.colName.set('');
  }
  delCol(id: string) { this.store.editSettings(s => s.cols[this.table()] = (s.cols[this.table()] || []).filter(c => c.id !== id)); }
}
