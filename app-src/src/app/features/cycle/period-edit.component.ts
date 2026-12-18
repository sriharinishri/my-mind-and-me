import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { Store } from '../../core/services/store.service';

/** Pop-up to fix or delete one logged period. */
@Component({
  selector: 'app-period-edit',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog #dlg (close)="closed.emit()" aria-labelledby="pe-h">
      <div class="dh"><h2 id="pe-h">Edit period</h2><button type="button" class="x" (click)="dlg.close()" aria-label="Close">×</button></div>
      <div class="two">
        <div><label class="f" for="pe-s">Started</label><input id="pe-s" type="date" [value]="start()" (change)="start.set($any($event.target).value)"></div>
        <div><label class="f" for="pe-e">Ended</label><input id="pe-e" type="date" [value]="end()" (change)="end.set($any($event.target).value)"></div>
      </div>
      @if (err()) { <p class="err small">{{ err() }}</p> }
      <div class="row end mt">
        <button type="button" class="danger" (click)="remove()">{{ sure() ? 'Tap again to delete' : 'Delete this period' }}</button>
        <button type="button" class="p" (click)="save()">Save</button>
      </div>
    </dialog>
  `,
})
export class PeriodEditComponent implements AfterViewInit {
  private store = inject(Store);
  id = input.required<string>();
  closed = output<void>();
  dlg = viewChild.required<ElementRef<HTMLDialogElement>>('dlg');
  start = signal('');
  end = signal('');
  err = signal('');
  sure = signal(false);

  ngAfterViewInit() {
    const p = this.store.get(this.id()) || {};
    this.start.set(p.start || ''); this.end.set(p.end || '');
    this.dlg().nativeElement.showModal();
  }
  save() {
    if (!this.start()) { this.err.set('Choose the start date.'); return; }
    if (this.end() && this.end() < this.start()) { this.err.set('The end date is before the start date.'); return; }
    this.store.edit(this.id(), o => { o.start = this.start(); o.end = this.end(); });
    this.dlg().nativeElement.close();
  }
  remove() {
    if (!this.sure()) { this.sure.set(true); return; }
    this.store.del(this.id());
    this.dlg().nativeElement.close();
  }
}
