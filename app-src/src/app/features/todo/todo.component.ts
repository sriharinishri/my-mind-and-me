import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TasksService, taskSort } from '../../core/services/tasks.service';
import { Kind, Task } from '../../core/data/models';
import { LONGSUGG } from '../../core/data/constants';
import { addDays, fDM, fLong, today, weekKey } from '../../core/util/dates';
import { SproutComponent } from '../../shared/sprout/sprout.component';
import { TaskAddComponent } from '../../shared/task-add.component';
import { TaskRowComponent } from '../../shared/task-row.component';
import { TaskEditComponent } from './task-edit.component';
import { SPROUT_FOR } from '../../shared/sprout/sprout-art';

type Tab = 'daily' | 'weekly' | 'long' | 'history';

/** To-do: today, this week, long-term, and what got done. */
@Component({
  selector: 'app-todo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SproutComponent, TaskAddComponent, TaskRowComponent, TaskEditComponent],
  template: `
    <!-- kawaii header: the girl, today's progress and four little bubbles -->
    <header class="tk-head">
      <div class="tk-hi">
        <app-sprout [pose]="sp[0]" size="sm" />
        <div>
          <span class="tk-kick">My to-do ♡</span>
          <h1>{{ greet() }}</h1>
          <p class="muted small">Unfinished tasks hop to the next day by themselves.</p>
        </div>
      </div>
      <div class="tk-ring" role="img" [attr.aria-label]="doneToday() + ' of ' + (doneToday() + leftToday()) + ' done today'">
        <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" class="tk-ring-bg" /><circle cx="60" cy="60" r="50" class="tk-ring-fg" [style.stroke-dasharray]="ring()" /></svg>
        <div><b>{{ pctDone() }}%</b><span>done today</span></div>
      </div>
      <div class="tk-stats">
        <div class="pz-mint"><span aria-hidden="true">🌷</span><b>{{ doneToday() }}</b><small>Done today</small></div>
        <div class="pz-peach"><span aria-hidden="true">✏️</span><b>{{ leftToday() }}</b><small>Left today</small></div>
        <div class="pz-lav"><span aria-hidden="true">⭐</span><b>{{ high() }}</b><small>High priority</small></div>
        <div class="pz-sky"><span aria-hidden="true">☁️</span><b>{{ carried().length }}</b><small>Carried over</small></div>
      </div>
    </header>

    <div class="tk-tabs" role="tablist" aria-label="Task lists">
      @for (t of tabs; track t[0]) { <button type="button" role="tab" [attr.aria-selected]="tab() === t[0]" [class.on]="tab() === t[0]" (click)="tab.set(t[0])"><span aria-hidden="true">{{ t[2] }}</span>{{ t[1] }}</button> }
    </div>

    @if (tab() !== 'history') {
      <section class="card tk-main pz-lav">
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
        <section class="card pz-sky">
          <h3>☁️ Carried over</h3>
          <p class="muted small">These were not finished and moved forward. Do them, reschedule or let them go.</p>
          <div class="tlist">@for (x of carried(); track x.id) { <app-task-row [task]="x" (edit)="editing.set($event)" /> }</div>
        </section>
      }
      @if (tab() === 'daily') {
        <section class="card pz-mint">
          <h3>🌱 Coming days</h3>
          @for (g of upcoming(); track g.d) {
            <p class="f">{{ fLong(g.d) }}</p>
            <div class="tlist">@for (x of g.list; track x.id) { <app-task-row [task]="x" [day]="g.d" (edit)="editing.set($event)" /> }</div>
          } @empty { <p class="empty">Plan ahead by changing a task's date.</p> }
        </section>
      }
    } @else {
      <section class="card pz-mint">
        <h3>🌷 Done in the last 14 days</h3>
        @for (g of history(); track g.d) {
          <p class="f">{{ fLong(g.d) }} · {{ g.list.length }} done</p>
          <ul class="list">@for (x of g.list; track x.id) { <li><span>✓ {{ x.t }}</span>@if (x.type) { <span class="chip">{{ x.type }}</span> }</li> }</ul>
        } @empty { <p class="empty">Ticked tasks will show here.</p> }
      </section>
    }

    <section class="card pz-peach">
      <h3>🎀 My task types</h3>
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
  tabs: [Tab, string, string][] = [['daily', 'Today', '🌞'], ['weekly', 'This week', '🗓️'], ['long', 'Long-term', '🌈'], ['history', 'History', '🌷']];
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

  greet = computed(() => { const h = new Date().getHours(); return h < 12 ? 'Good morning!' : h < 17 ? 'Good afternoon!' : 'Good evening!'; });
  pctDone = computed(() => { const t = this.doneToday() + this.leftToday(); return t ? Math.round(this.doneToday() / t * 100) : 0; });
  /** Circle length is 2πr = 314; fill the part that is done. */
  ring = computed(() => `${(this.pctDone() / 100) * 314} 314`);

  addLongSugg() { LONGSUGG.forEach(([t, type]) => this.tasks.add('long', { t, type, prio: 'med' })); }
}
