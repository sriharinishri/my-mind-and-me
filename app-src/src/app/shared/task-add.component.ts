import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { TasksService } from '../core/services/tasks.service';
import { Kind } from '../core/data/models';
import { PRIORITIES } from '../core/data/constants';

/**
 * One-line task form: Type – Task – Priority – Add.
 * Saves straight into the To-do list, so Home, Diary and To-do all share it.
 * Buttons use click/Enter (not form submit) so they work inside any frame.
 */
@Component({
  selector: 'app-task-add',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="tadd" role="group" aria-label="Add a task">
      <select class="tt" [value]="type()" (change)="pickType($event)" aria-label="Type">
        @for (t of tasks.types(); track t) { <option [value]="t" [selected]="t === type()">{{ t }}</option> }
        <option value="__new">+ New type…</option>
      </select>
      <input class="tx" [value]="text()" (input)="text.set(val($event))" (keydown.enter)="add()" [placeholder]="placeholder()" aria-label="Task" maxlength="200">
      <select class="tp" [value]="prio()" (change)="prio.set(val($event))" aria-label="Priority">
        <option value="">Priority</option>
        @for (p of prios; track p[0]) { <option [value]="p[0]" [selected]="p[0] === prio()">{{ p[1] }}</option> }
      </select>
      <button type="button" class="p" (click)="add()">Add</button>
    </div>
    @if (newType()) {
      <div class="tadd sub">
        <input [value]="typeName()" (input)="typeName.set(val($event))" (keydown.enter)="saveType()" placeholder="New type, e.g. Dance class" aria-label="New type name" maxlength="30">
        <button type="button" class="p" (click)="saveType()">Save type</button>
        <button type="button" (click)="newType.set(false)">Cancel</button>
      </div>
    }
    @if (msg()) { <p class="ok small" role="status">{{ msg() }}</p> }
  `,
})
export class TaskAddComponent {
  tasks = inject(TasksService);
  kind = input<Kind>('daily');
  date = input<string>('');
  placeholder = input('What needs doing?');
  prios = PRIORITIES;

  type = signal('Personal');
  text = signal('');
  prio = signal('');
  newType = signal(false);
  typeName = signal('');
  msg = signal('');
  private t: any;

  val(e: Event) { return (e.target as HTMLInputElement).value; }
  pickType(e: Event) {
    const v = this.val(e);
    if (v === '__new') { this.newType.set(true); (e.target as HTMLSelectElement).value = this.type(); }
    else this.type.set(v);
  }
  saveType() {
    const n = this.typeName().trim();
    if (!n) return;
    this.tasks.addType(n);
    this.type.set(n);
    this.typeName.set('');
    this.newType.set(false);
  }
  add() {
    if (!this.text().trim()) return;
    this.tasks.add(this.kind(), { t: this.text(), type: this.type(), prio: this.prio(), date: this.date() || undefined });
    this.text.set('');
    this.prio.set('');
    this.msg.set('Added to your ' + (this.kind() === 'daily' ? 'to-do list' : this.kind() === 'weekly' ? 'week' : 'long-term list') + ' ✓');
    clearTimeout(this.t);
    this.t = setTimeout(() => this.msg.set(''), 2200);
  }
}
