import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TasksService, taskSort } from '../../core/services/tasks.service';
import { Kind, Task } from '../../core/data/models';
import { LONGSUGG } from '../../core/data/constants';
import { addDays, fDM, fLong, today, weekKey } from '../../core/util/dates';
import { HeroComponent } from '../../shared/ui.components';
import { StickerComponent } from '../../shared/stickers/sticker.component';
import { TaskAddComponent } from '../../shared/task-add.component';
import { TaskRowComponent } from '../../shared/task-row.component';
import { TaskEditComponent } from './task-edit.component';
import { SPROUT_FOR } from '../../shared/sprout/sprout-art';

type Tab = 'daily' | 'weekly' | 'long' | 'history';

/** To-do: today, this week, long-term, and what got done. */
@Component({
  selector: 'app-todo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeroComponent, TaskAddComponent, TaskRowComponent, TaskEditComponent, StickerComponent],
  template: `
    <app-hero title="To-do" sub="Unfinished tasks move to the next day by themselves." [pose]="sp[0]" [say]="sp[1]">
      <!-- today's numbers, inside the header -->
      <div class="hstats">
        <div><app-sticker name="clipboard" /><b>{{ doneToday() }}</b><span>Done today</span></div>
        <div><app-sticker name="pencil" /><b>{{ leftToday() }}</b><span>Left today</span></div>
        <div><app-sticker name="star" /><b>{{ high() }}</b><span>High priority</span></div>
        <div><app-sticker name="calendar" /><b>{{ carried().length }}</b><span>Carried over</span></div>
      </div>
    </app-hero>

    <div class="seg tabs" role="tablist" aria-label="Task lists">
      @for (t of tabs; track t[0]) { <button type="button" role="tab" [attr.aria-selected]="tab() === t[0]" [class.on]="tab() === t[0]" (click)="tab.set(t[0])">{{ t[1] }}</button> }
    </div>

    @if (tab() !== 'history') {
      <section class="card">
        <h3>{{ heading() }}</h3>
        <app-task-add [kind]="kind()" [placeholder]="tab() === 'long' ? 'e.g. Renew driving licence' : 'What needs doing?'" />
        @if (types().length > 1) {
          <div class="chips filter" role="group" aria-label="Filter by type">
            <button type="button" class="chip-btn" [class.on]="!filter()" (click)="filter.set('')">All</button>
            @for (t of types(); track t) { <button type="button" class="chip-btn" [class.on]="filter() === t" (click)="filter.set(t)">{{ t }}</button> }
          </div>
        }
        <div class="tlist">
          @for (x of shownOpen(); track x.id) { <app-task-row [task]="x" (edit)="editing.set($event)" /> }
          @empty { <p class="empty">Nothing here. Enjoy the calm ✨</p> }
        </div>
        @if (shownDone().length) {
          <details class="mt"><summary>Done ({{ shownDone().length }})</summary>
            <div class="tlist">@for (x of shownDone(); track x.id) { <app-task-row [task]="x" (edit)="editing.set($event)" /> }</div>
          </details>
        }
        @if (tab() === 'long' && !list().length) {
          <button type="button" class="sm mt" (click)="addLongSugg()">Add PAN, ATM, LIC, licence, passport</button>
        }
      </section>
      @if (tab() === 'daily' && carried().length) {
        <section class="card">
          <h3>Carried over</h3>
          <p class="muted small">These were not finished and moved forward. Do them, reschedule or let them go.</p>
          <div class="tlist">@for (x of carried(); track x.id) { <app-task-row [task]="x" (edit)="editing.set($event)" /> }</div>
        </section>
      }
      @if (tab() === 'daily') {
        <section class="card">
          <h3>Coming days</h3>
          @for (g of upcoming(); track g.d) {
            <p class="f">{{ fLong(g.d) }}</p>
            <div class="tlist">@for (x of g.list; track x.id) { <app-task-row [task]="x" [day]="g.d" (edit)="editing.set($event)" /> }</div>
          } @empty { <p class="empty">Plan ahead by changing a task's date.</p> }
        </section>
      }
    } @else {
      <section class="card">
        <h3>Done in the last 14 days</h3>
        @for (g of history(); track g.d) {
          <p class="f">{{ fLong(g.d) }} · {{ g.list.length }} done</p>
          <ul class="list">@for (x of g.list; track x.id) { <li><span>✓ {{ x.t }}</span>@if (x.type) { <span class="chip">{{ x.type }}</span> }</li> }</ul>
        } @empty { <p class="empty">Ticked tasks will show here.</p> }
      </section>
    }

    <section class="card">
      <h3>My task types</h3>
      <p class="muted small">Pick these in the Type box. Add new ones from the Type box with “+ New type…”.</p>
      <div class="chips">
        @for (t of types(); track t) { <span class="chip">{{ t }} <button type="button" class="x sm" (click)="tasks.removeType(t)" [attr.aria-label]="'Remove type ' + t">×</button></span> }
      </div>
    </section>

    @if (editing(); as t) { <app-task-edit [task]="t" (closed)="editing.set(null)" /> }
  `,
})
export class TodoComponent {
  tasks = inject(TasksService);
  sp = SPROUT_FOR['todo'];
  tabs: [Tab, string][] = [['daily', 'Today'], ['weekly', 'This week'], ['long', 'Long-term'], ['history', 'History']];
  tab = signal<Tab>('daily');
  filter = signal('');
  editing = signal<Task | null>(null);
  types = this.tasks.types;
  fLong = fLong; fDM = fDM;
  private t = today();

  kind = computed<Kind>(() => (this.tab() === 'history' ? 'daily' : this.tab()) as Kind);
  heading = computed(() => ({ daily: 'Today', weekly: 'This week · from ' + fDM(weekKey(this.t)), long: 'Long-term', history: '' })[this.tab()]);
  list = computed(() => {
    const k = this.tab(), all = this.tasks.all();
    if (k === 'daily') return this.tasks.forDay(this.t);
    if (k === 'weekly') return all.filter(x => x.kind === 'weekly' && (!x.done || (x.doneOn || '') >= weekKey(this.t))).sort(taskSort);
    return all.filter(x => x.kind === 'long').sort((a, b) => String(a.by || '9').localeCompare(String(b.by || '9')) || taskSort(a, b));
  });
  private filtered = computed(() => this.list().filter(x => !this.filter() || x.type === this.filter()));
  shownOpen = computed(() => this.filtered().filter(x => !this.tasks.isDone(x)));
  shownDone = computed(() => this.filtered().filter(x => this.tasks.isDone(x)));

  doneToday = computed(() => this.tasks.doneOn(this.t).length);
  leftToday = computed(() => this.tasks.forDay(this.t).filter(x => !this.tasks.isDone(x)).length);
  high = computed(() => this.tasks.all().filter(x => x.prio === 'high' && !this.tasks.isDone(x)).length);
  carried = computed(() => this.tasks.all().filter(x => x.kind === 'daily' && !x.done && (x.moved || []).length));
  upcoming = computed(() => {
    const groups: { d: string; list: Task[] }[] = [];
    for (let i = 1; i <= 7; i++) {
      const d = addDays(this.t, i), list = this.tasks.all().filter(x => x.kind === 'daily' && !x.repeat && x.date === d).sort(taskSort);
      if (list.length) groups.push({ d, list });
    }
    return groups;
  });
  history = computed(() => {
    const groups: { d: string; list: Task[] }[] = [];
    for (let i = 0; i < 14; i++) { const d = addDays(this.t, -i), list = this.tasks.doneOn(d); if (list.length) groups.push({ d, list }); }
    return groups;
  });

  addLongSugg() { LONGSUGG.forEach(([t, type]) => this.tasks.add('long', { t, type, prio: 'med' })); }
}
