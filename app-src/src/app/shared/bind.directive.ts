import { Directive, ElementRef, afterRenderEffect, inject, input } from '@angular/core';
import { Store } from '../core/services/store.service';

/**
 * Connects a form field straight to a saved document.
 *   <input [appBind]="'d-2026-12-17'" path="intention">
 * Works for text, number, date, time, textarea, select, checkbox and radio.
 */
@Directive({
  selector: '[appBind]',
  host: { '(input)': 'save()', '(change)': 'save()' },
})
export class BindDirective {
  private store = inject(Store);
  private el = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  docId = input.required<string>({ alias: 'appBind' });
  path = input.required<string>();

  constructor() {
    afterRenderEffect(() => {
      const v = this.store.val(this.docId(), this.path());
      const el = this.el;
      if (el.type === 'checkbox') el.checked = !!v;
      else if (el.type === 'radio') el.checked = String(v ?? '') === el.value;
      else if (document.activeElement !== el) el.value = v ?? '';
    });
  }

  save() {
    const el = this.el;
    let v: unknown;
    if (el.type === 'checkbox') v = el.checked;
    else if (el.type === 'radio') { if (!el.checked) return; v = el.value; }
    else if (el.type === 'number') v = el.value === '' ? '' : Number(el.value);
    else v = el.value;
    if (this.store.val(this.docId(), this.path()) === v) return;
    this.store.patch(this.docId(), this.path(), v);
  }
}
