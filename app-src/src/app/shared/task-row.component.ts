import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { TasksService } from '../core/services/tasks.service';
import { Task } from '../core/data/models';
import { fDM, fShort, today } from '../core/util/dates';

/** One task with its tick box, type, priority and "moved" history. */
@Component({
  selector: 'app-task-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'trow', '[class.done]': 'done()', '[class]': '"pr-" + (task().prio || "none")' },
  template: `
    <input type="checkbox" [checked]="done()" (change)="tasks.toggle(task().id!)" [attr.aria-label]="'Done: ' + task().t">
    <button type="button" class="tbody" (click)="edit.emit(task())" [attr.aria-label]="'Edit ' + task().t">
      <span class="tt">{{ task().t }}</span>
      <span class="meta">
        @if (task().type) { <span class="chip">{{ task().type }}</span> }
        @if (task().prio === 'high') { <span class="chip hi">High</span> }
        @if (task().prio === 'med') { <span class="chip md">Medium</span> }
        @if (task().prio === 'low') { <span class="chip lo">Low</span> }
        @if (task().time) { <span class="chip">⏰ {{ task().time }}</span> }
        @if (task().repeat) { <span class="chip">Every day</span> }
        @if (task().by) { <span class="chip">By {{ fShort(task().by!) }}</span> }
        @if (moved()) { <span class="chip mv">Moved {{ moved() }}× · from {{ fDM(task().moved![0]) }}</span> }
      </span>
      @if (task().notes) { <span class="notes">{{ task().notes }}</span> }
    </button>
  `,
})
export class TaskRowComponent {
  tasks = inject(TasksService);
  task = input.required<Task>();
  day = input(today());
  edit = output<Task>();
  done = computed(() => this.tasks.isDone(this.task(), this.day()));
  moved = computed(() => (this.task().moved || []).length);
  fDM = fDM; fShort = fShort;
}
