import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '../../core/services/store.service';
import { TasksService } from '../../core/services/tasks.service';
import { MoneyService } from '../../core/services/money.service';
import { FitnessService } from '../../core/services/fitness.service';
import { CHALLENGES, HABITS, WTYPES } from '../../core/data/constants';
import { Task } from '../../core/data/models';
import { rs, uid } from '../../core/util/format';
import { today } from '../../core/util/dates';
import { BindDirective } from '../../shared/bind.directive';
import { MoodPickerComponent, QCardComponent, RatingComponent } from '../../shared/ui.components';
import { TaskAddComponent } from '../../shared/task-add.component';
import { TaskRowComponent } from '../../shared/task-row.component';
import { TaskEditComponent } from '../todo/task-edit.component';

/** The daily diary page: one question card per part of the day. */
@Component({
  selector: 'app-diary-daily',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, BindDirective, MoodPickerComponent, QCardComponent, RatingComponent, TaskAddComponent, TaskRowComponent, TaskEditComponent],
  templateUrl: './diary-daily.component.html',
})
export class DiaryDailyComponent {
  store = inject(Store);
  tasks = inject(TasksService);
  money = inject(MoneyService);
  fit = inject(FitnessService);

  date = input.required<string>();
  /** Fired by "Save my day": the Diary then shows the finished page. */
  finished = output<void>();
  finish() { this.store.patch(this.id(), 'saved', true); this.finished.emit(); }
  id = computed(() => 'd-' + this.date());
  o = computed(() => this.store.doc(this.id()));
  s = computed(() => this.store.settings());
  rules = computed(() => this.store.fit().rules);
  isToday = computed(() => this.date() === today());

  /* challenge */
  challengeIdeas = CHALLENGES;
  wantsChallenge = computed(() => this.o().challenge?.want);
  setChallenge(want: 'yes' | 'no') { this.store.patch(this.id(), 'challenge.want', want); }
  pickChallenge(t: string) { this.store.patch(this.id(), 'challenge.t', t); }

  /* to-do */
  /** Daily, weekly and long-term tasks from To-do, so the diary keeps all of them. */
  dayTasks = computed(() => this.tasks.forDiary(this.date()));
  moved = computed(() => this.tasks.movedFrom(this.date()));
  editing = signal<Task | null>(null);

  /* health — shared with Fitness */
  workouts = computed(() => this.fit.on(this.date()));
  wtypes = WTYPES;
  wType = signal('Gym');
  wMin = signal('');
  addWorkout() { this.fit.addWorkout({ date: this.date(), type: this.wType(), min: this.wMin() }); this.wMin.set(''); }
  delWorkout(id: string) { this.store.del(id); }
  water(n: number) { this.store.patch(this.id(), 'water', Math.max(0, (+this.o().water || 0) + n)); }
  /** Hours between bedtime and wake time, if both are set. */
  sleepCalc = computed(() => {
    const { bed, wake } = this.o();
    if (!bed || !wake) return null;
    const [bh, bm] = bed.split(':').map(Number), [wh, wm] = wake.split(':').map(Number);
    let m = wh * 60 + wm - (bh * 60 + bm);
    if (m <= 0) m += 1440;
    return Math.round(m / 30) / 2;
  });
  useSleep() { this.store.patch(this.id(), 'sleep', this.sleepCalc()); }

  /* habits */
  habit = signal('');
  addHabit() {
    const t = this.habit().trim();
    if (!t) return;
    this.store.editSettings(s => s.routine.push({ id: uid(), t }));
    this.habit.set('');
  }
  addUsualHabits() { this.store.editSettings(s => HABITS.forEach((t, i) => s.routine.push({ id: uid() + i, t }))); }
  delHabit(id: string) { this.store.editSettings(s => s.routine = s.routine.filter(r => r.id !== id)); }
  habitsDone = computed(() => this.s().routine.filter(r => this.o().routine?.[r.id]).length);

  /* money */
  dayMoney = computed(() => this.money.on(this.date()));
  dayTotals = computed(() => this.money.totals(this.dayMoney()));
  rs = rs;


  val(e: Event) { return (e.target as HTMLInputElement).value; }
}
