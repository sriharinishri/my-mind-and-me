import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { MoneyService } from '../core/services/money.service';
import { MONEY_KINDS, MoneyKind } from '../core/data/constants';
import { today } from '../core/util/dates';

/** Add spent / income / saved. Used by Diary, Home and Money. */
@Component({
  selector: 'app-money-add',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="madd" role="group" aria-label="Add money entry">
      <div class="seg" role="radiogroup" aria-label="Kind">
        @for (k of kinds; track k.key) {
          <button type="button" role="radio" [attr.aria-checked]="kind() === k.key" [class.on]="kind() === k.key" [style.--k]="k.color" (click)="setKind(k.key)">{{ k.label }}</button>
        }
      </div>
      <div class="mrow">
        <input [value]="label()" (input)="label.set(val($event))" (keydown.enter)="add()" [placeholder]="kind() === 'income' ? 'From where?' : kind() === 'save' ? 'Saved into…' : 'Spent on…'" aria-label="What" maxlength="80">
        <input class="amt" type="number" inputmode="decimal" min="0" step="any" [value]="amt()" (input)="amt.set(val($event))" (keydown.enter)="add()" placeholder="₹" aria-label="Amount">
      </div>
      <div class="mrow">
        <select [value]="cat()" (change)="cat.set(val($event))" aria-label="Category">
          @for (c of cats(); track c) { <option [value]="c" [selected]="c === cat()">{{ c }}</option> }
        </select>
        @if (kind() === 'spend') {
          <select [value]="need()" (change)="need.set(val($event))" aria-label="Need or want">
            <option value="">Need / want?</option><option value="need">Need</option><option value="want">Want</option>
          </select>
        }
        @if (showDate()) { <input type="date" [value]="day()" (change)="pickedDay.set(val($event))" aria-label="Date"> }
        <button type="button" class="p" (click)="add()">Add</button>
      </div>
      @if (msg()) { <p class="small" [class.ok]="okMsg()" [class.err]="!okMsg()" role="status">{{ msg() }}</p> }
    </div>
  `,
})
export class MoneyAddComponent {
  private money = inject(MoneyService);
  date = input<string>('');
  showDate = input(false);
  kinds = MONEY_KINDS;

  kind = signal<MoneyKind>('spend');
  label = signal('');
  amt = signal('');
  cat = signal(MONEY_KINDS[0].cats[0]);
  need = signal('');
  pickedDay = signal('');
  msg = signal('');
  okMsg = signal(true);
  cats = computed(() => MONEY_KINDS.find(k => k.key === this.kind())!.cats);
  day = computed(() => this.pickedDay() || this.date() || today());
  private t: any;

  val(e: Event) { return (e.target as HTMLInputElement).value; }
  setKind(k: MoneyKind) { this.kind.set(k); this.cat.set(this.cats()[0]); }
  add() {
    const ok = this.money.add({ kind: this.kind(), label: this.label(), amt: +this.amt(), cat: this.cat(), need: this.need(), date: this.day() });
    this.okMsg.set(ok);
    if (ok) { this.label.set(''); this.amt.set(''); this.need.set(''); this.flash('Saved ✓ It is in your Money page too.'); }
    else this.flash('Write what it was and an amount above 0.');
  }
  private flash(m: string) { this.msg.set(m); clearTimeout(this.t); this.t = setTimeout(() => this.msg.set(''), 2600); }
}
