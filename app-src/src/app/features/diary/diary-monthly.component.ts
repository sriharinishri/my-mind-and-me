import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { Store } from '../../core/services/store.service';
import { MoneyService } from '../../core/services/money.service';
import { CycleService } from '../../core/services/cycle.service';
import { AREAS } from '../../core/data/constants';
import { daysInMonth, fDM, pad } from '../../core/util/dates';
import { rs } from '../../core/util/format';
import { BindDirective } from '../../shared/bind.directive';
import { QCardComponent } from '../../shared/ui.components';

/** Monthly reset page: intentions, goals, money plan, habit tracker, review. */
@Component({
  selector: 'app-diary-monthly',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BindDirective, QCardComponent],
  template: `
    <div class="dgrid">
      <app-qcard pose="sun" title="Intentions" q="How do you want this month to feel?">
        <label class="f" for="mt1">My theme this month</label><input id="mt1" [appBind]="id()" path="theme">
        <label class="f" for="mt2">How I want to feel</label><input id="mt2" [appBind]="id()" path="feel">
        <label class="f" for="mt3">Main focus</label><input id="mt3" [appBind]="id()" path="focus">
        <label class="f" for="mt4">Monthly plans</label><textarea id="mt4" rows="3" [appBind]="id()" path="plans"></textarea>
      </app-qcard>

      <app-qcard pose="trophy" title="Monthly goals" q="What do you want to achieve?">
        @for (a of areas; track a; let i = $index) {
          <details [open]="i === 0">
            <summary>{{ a }} @if (o().mg?.[i]?.status) { <span class="chip lav">{{ o().mg[i].status }}</span> }</summary>
            <input [appBind]="id()" [path]="'mg.' + i + '.goal'" placeholder="Goal / outcome" [attr.aria-label]="a + ' goal'">
            <div class="two mt">
              <input [appBind]="id()" [path]="'mg.' + i + '.steps'" placeholder="Action steps" [attr.aria-label]="a + ' steps'">
              <select [appBind]="id()" [path]="'mg.' + i + '.status'" [attr.aria-label]="a + ' status'"><option value="">Status</option><option>Not started</option><option>In progress</option><option>Done</option></select>
            </div>
          </details>
        }
        <label class="f">Quick goals</label>
        @for (g of o().goals || []; track $index; let i = $index) {
          <div class="row" [class.done]="g.done">
            <input type="checkbox" [appBind]="id()" [path]="'goals.' + i + '.done'" aria-label="Done">
            <input class="grow" [appBind]="id()" [path]="'goals.' + i + '.t'" aria-label="Goal">
            <button type="button" class="x" (click)="delGoal(i)" aria-label="Delete goal">×</button>
          </div>
        }
        <div class="row add"><input [value]="goal()" (input)="goal.set(val($event))" (keydown.enter)="addGoal()" placeholder="Add a goal" aria-label="New monthly goal"><button type="button" class="p" (click)="addGoal()">Add</button></div>
      </app-qcard>

      <app-qcard pose="purse" title="Money plan" q="Is your budget ready?">
        <div class="two">
          @for (x of plan; track x[0]) { <div><label class="f" [for]="'mp' + x[0]">{{ x[1] }}</label><input [id]="'mp' + x[0]" type="number" min="0" inputmode="decimal" [appBind]="id()" [path]="'mp.' + x[0]" placeholder="₹"></div> }
        </div>
        <div class="mini-stats mt">
          <div style="--k:var(--t4)"><span>Spent so far</span><b>{{ rs(spent()) }}</b></div>
          <div style="--k:var(--t2)"><span>Remaining</span><b>{{ rs(remaining()) }}</b></div>
        </div>
        <p class="muted small">Remaining = income − bills − spent − savings target.</p>
      </app-qcard>

      <app-qcard pose="dumbbell" title="Fitness & wellbeing" q="What will you promise your body?">
        <label class="f" for="fw1">Movement goal</label><input id="fw1" [appBind]="id()" path="fw.move">
        <label class="f" for="fw2">Food intention</label><input id="fw2" [appBind]="id()" path="fw.food">
        <label class="f" for="fw3">Sleep intention</label><input id="fw3" [appBind]="id()" path="fw.sleep">
        <label class="f" for="fw4">Self-care intention</label><input id="fw4" [appBind]="id()" path="fw.care">
      </app-qcard>

      <app-qcard pose="checklist" title="Habit tracker" q="Same habits as your daily page." class="wide">
        @if (routine().length) {
          <div class="scroll">
            <table class="ht">
              <thead><tr><th>Habit</th>@for (d of days(); track d) { <th>{{ +d.slice(8) }}</th> }</tr></thead>
              <tbody>
                @for (r of routine(); track r.id) {
                  <tr><td>{{ r.t }}</td>@for (d of days(); track d) { <td><input type="checkbox" [appBind]="'d-' + d" [path]="'routine.' + r.id" [attr.aria-label]="r.t + ' on ' + d"></td> }</tr>
                }
              </tbody>
            </table>
          </div>
        } @else { <p class="empty">Add habits on the Daily page first.</p> }
      </app-qcard>

      <app-qcard pose="trophy" title="Month-end review" q="What was your biggest win?">
        @for (x of review; track x[0]) { <label class="f" [for]="'rv' + x[0]">{{ x[1] }}</label><textarea [id]="'rv' + x[0]" rows="2" [appBind]="id()" [path]="'rv.' + x[0]"></textarea> }
      </app-qcard>

      <app-qcard pose="heart" title="Health, cycle & next month" q="What will you change next month?">
        <label class="f">Period dates this month</label>
        @if (periods().length) { <p>@for (p of periods(); track p.id) { <span class="chip pink">{{ fDM(p.start) }}@if (p.end) { – {{ fDM(p.end) }} }</span> }</p> }
        @else { <p class="empty">None logged in Cycle.</p> }
        <label class="f" for="hc1">Fitness or energy changes</label><textarea id="hc1" rows="2" [appBind]="id()" path="hc.energy"></textarea>
        <label class="f" for="hc2">Symptoms or patterns to follow up</label><textarea id="hc2" rows="2" [appBind]="id()" path="hc.sym"></textarea>
        @for (x of next; track x[0]) { <label class="f" [for]="'nx' + x[0]">{{ x[1] }}</label><input [id]="'nx' + x[0]" [appBind]="id()" [path]="'nx.' + x[0]"> }
      </app-qcard>
    </div>
  `,
})
export class DiaryMonthlyComponent {
  private store = inject(Store);
  private money = inject(MoneyService);
  private cycle = inject(CycleService);
  month = input.required<string>();
  id = computed(() => 'm-' + this.month());
  o = computed(() => this.store.doc(this.id()));
  routine = computed(() => this.store.settings().routine);
  days = computed(() => Array.from({ length: daysInMonth(this.month()) }, (_, i) => this.month() + '-' + pad(i + 1)));
  spent = computed(() => this.money.totals(this.money.on(this.month())).spend);
  remaining = computed(() => { const mp = this.o().mp || {}; return (+mp.income || 0) - (+mp.fixed || 0) - this.spent() - (+mp.save || 0); });
  periods = computed(() => this.cycle.info().ps.filter(p => p.start.startsWith(this.month()) || (p.end || '').startsWith(this.month())));
  areas = AREAS;
  plan = [['income', 'Income'], ['fixed', 'Fixed bills'], ['flex', 'Flexible budget'], ['save', 'Savings target']];
  review = [['win', 'My biggest win'], ['moment', 'A moment I want to remember'], ['brave', 'Something brave I did'], ['appreciate', 'Someone or something I appreciate'], ['completed', 'Goals I completed'], ['didnt', 'What did not happen, and why?'], ['helped', 'What helped me stay consistent?'], ['drained', 'What drained my time or energy?'], ['learned', 'What did I learn about myself?']];
  next = [['continue', 'One thing to continue'], ['stop', 'One thing to stop'], ['start', 'One thing to start'], ['intent', 'My intention for next month']];
  goal = signal('');
  rs = rs; fDM = fDM;

  val(e: Event) { return (e.target as HTMLInputElement).value; }
  addGoal() {
    const t = this.goal().trim();
    if (!t) return;
    this.store.edit(this.id(), o => (o.goals ||= []).push({ t, done: false }));
    this.goal.set('');
  }
  delGoal(i: number) { this.store.edit(this.id(), o => o.goals.splice(i, 1)); }
}
