import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { Store } from '../../core/services/store.service';
import { TasksService } from '../../core/services/tasks.service';
import { Task } from '../../core/data/models';
import { PRIORITIES } from '../../core/data/constants';

/** Pop-up to change, move or delete one task. */
@Component({
  selector: 'app-task-edit',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog #dlg (close)="closed.emit()" aria-labelledby="te-h">
      <div class="dh"><h2 id="te-h">Edit task</h2><button type="button" class="x" (click)="dlg.close()" aria-label="Close">×</button></div>
      <label class="f" for="te-t">Task</label>
      <input id="te-t" [value]="f().t" (input)="set('t', $event)">
      <div class="two">
        <div><label class="f" for="te-ty">Type</label>
          <select id="te-ty" (change)="set('type', $event)">@for (t of tasks.types(); track t) { <option [selected]="t === f().type">{{ t }}</option> }</select></div>
        <div><label class="f" for="te-p">Priority</label>
          <select id="te-p" (change)="set('prio', $event)"><option value="">None</option>@for (p of prios; track p[0]) { <option [value]="p[0]" [selected]="p[0] === f().prio">{{ p[1] }}</option> }</select></div>
      </div>
      <div class="two">
        @if (f().kind === 'daily' && !f().repeat) { <div><label class="f" for="te-d">Date</label><input id="te-d" type="date" [value]="f().date || ''" (change)="set('date', $event)"></div> }
        @if (f().kind === 'long') { <div><label class="f" for="te-b">Finish by</label><input id="te-b" type="date" [value]="f().by || ''" (change)="set('by', $event)"></div> }
        <div><label class="f" for="te-tm">Time</label><input id="te-tm" type="time" [value]="f().time || ''" (change)="set('time', $event)"></div>
      </div>
      <label class="f" for="te-n">Notes</label>
      <textarea id="te-n" rows="3" [value]="f().notes || ''" (input)="set('notes', $event)"></textarea>
      @if (f().moved?.length) { <p class="muted small">Moved {{ f().moved!.length }} time(s) because it was not done.</p> }
      <div class="row end mt">
        <button type="button" class="danger" (click)="remove()">{{ sure() ? 'Tap again to delete' : 'Delete' }}</button>
        @if (f().kind === 'daily' && !f().repeat && !f().done) { <button type="button" (click)="tomorrow()">Move to tomorrow</button> }
        <button type="button" class="p" (click)="save()">Save</button>
      </div>
    </dialog>
  `,
})
export class TaskEditComponent implements AfterViewInit {
  private store = inject(Store);
  tasks = inject(TasksService);
  task = input.required<Task>();
  closed = output<void>();
  dlg = viewChild.required<ElementRef<HTMLDialogElement>>('dlg');
  prios = PRIORITIES;
  f = signal<Task>({} as Task);
  sure = signal(false);

  ngAfterViewInit() { this.f.set({ ...this.task() }); this.dlg().nativeElement.showModal(); }
  set(k: keyof Task, e: Event) { const v = (e.target as HTMLInputElement).value; this.f.update(o => ({ ...o, [k]: v })); }
  save() {
    const { id, ...o } = this.f();
    if (!o.t?.trim()) return;
    this.store.put(id!, { ...this.store.get(id!), ...o, t: o.t.trim() });
    this.dlg().nativeElement.close();
  }
  tomorrow() { this.tasks.moveToTomorrow(this.task().id!); this.dlg().nativeElement.close(); }
  remove() {
    if (!this.sure()) { this.sure.set(true); return; }
    this.store.del(this.task().id!);
    this.dlg().nativeElement.close();
  }
}
