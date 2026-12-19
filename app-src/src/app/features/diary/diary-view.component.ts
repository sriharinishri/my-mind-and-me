import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Store } from '../../core/services/store.service';
import { MoneyService } from '../../core/services/money.service';
import { TasksService } from '../../core/services/tasks.service';
import { rs } from '../../core/util/format';
import { fWeekday, parse } from '../../core/util/dates';
import { QCardComponent } from '../../shared/ui.components';
import { BookPageComponent } from './book-page.component';

/**
 * A saved day, read-only. Same two columns and cards as the Daily form,
 * so it feels familiar, with answers written out instead of boxes to fill.
 */
@Component({
  selector: 'app-diary-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [QCardComponent],
  template: `
    <div class="dv">
      <header class="dv-head">
        <span class="dv-brand">MY MIND &amp; ME · {{ date().slice(0, 4) }}</span>
        <h2>{{ weekday() }}, {{ dayMonth() }}</h2>
        <div class="dv-chips">
          <span>Day {{ v().n }} of {{ v().N }}</span>
          @if (v().cycle) { <span>Cycle day {{ v().cycle }}</span> }
        </div>
      </header>

      <div class="dcols">
        <div class="dcol">
          <app-qcard pose="flag" title="Today's challenge" class="c-chal" [q]="o().challenge?.t || 'No challenge today'" sticker="none">
            @if (o().challenge?.t) { <p class="dv-a">{{ o().challenge.done ? '🏆 Completed!' : date() >= today ? 'Still going…' : 'Not completed this time' }}</p> }
          </app-qcard>

          <app-qcard pose="heart" title="Mood & energy" class="c-mood" [q]="v().moods.length ? 'How I felt' : 'No mood picked'" sticker="none">
            @if (v().moods.length) {
              <div class="dv-chips left">@for (m of v().moods; track m.key) { <span><i [style.background]="m.color"></i>{{ m.label }}</span> }</div>
            }
            @if (o().moodNote) { <p class="dv-a">{{ o().moodNote }}</p> }
            @for (m of v().meters; track m.l) {
              <div class="dv-meter"><span>{{ m.l }}</span><i><b [style.width.%]="m.v * 20"></b></i><em>{{ m.v }}/5</em></div>
            }
          </app-qcard>

          <app-qcard pose="dumbbell" title="Health, movement & sleep" class="c-fit" [q]="v().health.length ? 'How I looked after myself' : 'Nothing logged'" sticker="none">
            @if (v().health.length) {
              <ul class="dv-facts">@for (h of v().health; track h[0]) { <li><small>{{ h[0] }}</small><b>{{ h[1] }}</b></li> }</ul>
            }
            @for (w of v().workouts; track $index) { <p class="dv-a">💪 {{ w }}</p> }
          </app-qcard>

          <app-qcard pose="purse" title="Money" class="c-money" q="Spent and saved today" sticker="none">
            <div class="mini-stats two-up">
              <div><span>Spent today</span><b>{{ spent() }}</b></div>
              <div><span>Saved today</span><b>{{ saved() }}</b></div>
            </div>
          </app-qcard>
        </div>

        <div class="dcol">
          <app-qcard pose="star" title="Manifestation" class="c-man" q="What I am calling in" sticker="none">
            <p class="dv-a" [class.none]="!o().manifest">{{ o().manifest || '—' }}</p>
          </app-qcard>

          <app-qcard pose="heart" title="Affirmation" class="c-aff" q="What I believe today" sticker="none">
            @if (o().affirm) { <p class="dv-aff">“{{ o().affirm }}”</p> } @else { <p class="dv-a none">—</p> }
          </app-qcard>

          <app-qcard pose="checklist" title="Today's to-do" class="c-todo" [q]="doneCount() + ' of ' + dayList().length + ' done'" sticker="none">
            <ul class="dv-list">
              @for (t of dayList(); track $index) { <li [class]="t.k"><b>{{ t.k === 'done' ? '✓' : t.k === 'moved' ? '→' : '○' }}</b>{{ t.t }}@if (t.tag) { <em>{{ t.tag }}</em> }</li> }
              @empty { <li class="none">No tasks</li> }
            </ul>
          </app-qcard>

          <app-qcard pose="flower" title="Habits & extra activities" class="c-hab" [q]="habitsDone() + ' of ' + habits().length + ' done'" sticker="none">
            <ul class="dv-list">
              @for (h of habits(); track h.t) { <li [class]="h.ok ? 'done' : 'open'"><b>{{ h.ok ? '✓' : '○' }}</b>{{ h.t }}</li> }
              @empty { <li class="none">No habits yet</li> }
            </ul>
            @if (o().extra) { <p class="dv-a"><small>Extra activities</small>{{ o().extra }}</p> }
          </app-qcard>
        </div>
      </div>

      <app-qcard pose="moon" title="End-of-day reflection" class="c-refl" q="The end of a good chapter" sticker="none">
        <div class="refl4">
          <div class="rf"><small>Mistake and lesson</small>
            <p class="dv-a" [class.none]="!o().mistake">{{ o().mistake || '—' }}</p>
            @if (o().lesson) { <p class="dv-a lesson">→ {{ o().lesson }}</p> }
          </div>
          <div class="rf"><small>Happy / proud</small><p class="dv-a" [class.none]="!o().happy">{{ o().happy || '—' }}</p></div>
          <div class="rf"><small>Carry forward</small><p class="dv-a" [class.none]="!o().quote">{{ o().quote || '—' }}</p></div>
          <div class="rf"><small>Change yourself</small><p class="dv-a" [class.none]="!o().change">{{ o().change || '—' }}</p></div>
        </div>
      </app-qcard>
    </div>
  `,
})
export class DiaryViewComponent extends BookPageComponent {
  private st = inject(Store);
  private cash = inject(MoneyService);
  private todo = inject(TasksService);
  /** Every To-do task for the day (daily, weekly, long-term), plus ones moved on. */
  dayList = computed(() => {
    const d = this.date(), kinds: Record<string, string> = { weekly: 'This week', long: 'Long-term' };
    const list = this.todo.forDiary(d).map(x => ({ k: this.todo.isDone(x, d) || x.doneOn === d ? 'done' : 'open', t: x.t, tag: kinds[x.kind] || '' }));
    const moved = this.todo.movedFrom(d).map(x => ({ k: 'moved', t: x.t, tag: 'Moved on' }));
    return [...list, ...moved.filter(m => !list.some(l => l.t === m.t))];
  });

  weekday = computed(() => fWeekday(this.date()));
  dayMonth = computed(() => parse(this.date()).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }));
  private totals = computed(() => this.cash.totals(this.cash.on(this.date())));
  spent = computed(() => rs(this.totals()['spend']));
  saved = computed(() => rs(this.totals()['save']));
  doneCount = computed(() => this.dayList().filter(t => t.k === 'done').length);
  habits = computed(() => { const o = this.o(); return this.st.settings().routine.map(r => ({ t: r.t, ok: !!o.routine?.[r.id] })); });
  habitsDone = computed(() => this.habits().filter(h => h.ok).length);
}
