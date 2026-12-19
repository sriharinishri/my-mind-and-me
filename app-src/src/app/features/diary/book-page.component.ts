import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { MoodService } from '../../core/services/mood.service';
import { Store } from '../../core/services/store.service';
import { TasksService } from '../../core/services/tasks.service';
import { MoneyService, kindOf } from '../../core/services/money.service';
import { FitnessService } from '../../core/services/fitness.service';
import { CycleService } from '../../core/services/cycle.service';
import { DAYLINES, MONEY_KINDS } from '../../core/data/constants';
import { dayOfYear, fDiary, today, yearDays } from '../../core/util/dates';
import { rs } from '../../core/util/format';
import { sproutSvg } from '../../shared/sprout/sprout-art';
import { BOOK_CSS } from './book-styles';

/** One finished diary page: every answer of a day laid out like a printed journal. */
@Component({
  selector: 'app-book-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: [BOOK_CSS],
  template: `
    <article class="bk-page">
      <i class="bk-blob b1"></i><i class="bk-blob b2"></i><i class="bk-blob b3"></i><i class="bk-blob b4"></i>
      <header class="bk-head">
        <div>
          <div class="bk-brand">MY MIND &amp; ME · {{ date().slice(0, 4) }}</div>
          <h2>{{ v().title }}</h2>
          <div class="bk-chips">
            <span>Day {{ v().n }} of {{ v().N }}</span>
            @if (v().cycle) { <span class="pk">Cycle day {{ v().cycle }}</span> }
            @for (m of v().moods; track m.key) { <span class="md"><i [style.background]="m.color"></i>{{ m.label }}</span> }
          </div>
        </div>
        <div class="bk-sp" [innerHTML]="art('book')"></div>
      </header>

      @if (v().empty) {
        <p class="bk-empty">Nothing was written on this day.</p>
      } @else {
        <div class="bk-cols">
          @if (o().challenge?.want === 'yes' || o().intention) {
            <section class="bk-sec"><h3><span [innerHTML]="art('flag')"></span>Challenge</h3>
              @if (o().challenge?.t) { <p class="bk-big">{{ o().challenge.t }}</p><p class="bk-res">{{ o().challenge.done ? '🏆 Completed!' : date() >= today ? 'Still going…' : 'Not completed this time' }}</p> }
              @if (o().intention) { <p><small>Intention</small>{{ o().intention }}</p> }
            </section>
          }
          @if (o().manifest || o().affirm || o().gratitude) {
            <section class="bk-sec"><h3><span [innerHTML]="art('star')"></span>Manifest &amp; affirm</h3>
              @if (o().manifest) { <p><small>Manifesting</small>{{ o().manifest }}</p> }
              @if (o().affirm) { <p class="bk-aff">“{{ o().affirm }}”</p> }
              @if (o().gratitude) { <p><small>Grateful for</small>{{ o().gratitude }}</p> }
            </section>
          }
          @if (v().tasks.length) {
            <section class="bk-sec"><h3><span [innerHTML]="art('checklist')"></span>To-do</h3>
              <ul class="bk-tasks">@for (t of v().tasks; track $index) { <li [class]="t.k"><b>{{ t.k === 'done' ? '✓' : t.k === 'moved' ? '→' : '○' }}</b>{{ t.t }}</li> }</ul>
            </section>
          }
          @if (v().meters.length || o().moodNote) {
            <section class="bk-sec"><h3><span [innerHTML]="art('heart')"></span>Mood &amp; energy</h3>
              @if (o().moodNote) { <p>{{ o().moodNote }}</p> }
              @for (m of v().meters; track m.l) {
                <div class="bk-meter"><span>{{ m.l }}</span><i><b [style.width.%]="m.v * 20"></b></i><em>{{ m.v }}/5</em></div>
              }
            </section>
          }
          @if (v().health.length || v().workouts.length) {
            <section class="bk-sec"><h3><span [innerHTML]="art('dumbbell')"></span>Health &amp; movement</h3>
              <ul class="bk-facts">@for (h of v().health; track h[0]) { <li><small>{{ h[0] }}</small><b>{{ h[1] }}</b></li> }</ul>
              @for (w of v().workouts; track $index) { <p class="bk-line">💪 {{ w }}</p> }
            </section>
          }
          @if (v().habits.length || o().extra) {
            <section class="bk-sec"><h3><span [innerHTML]="art('flower')"></span>Habits</h3>
              <ul class="bk-tasks">@for (h of v().habits; track h.t) { <li [class]="h.ok ? 'done' : 'open'"><b>{{ h.ok ? '✓' : '○' }}</b>{{ h.t }}</li> }</ul>
              @if (o().extra) { <p><small>Extra activities</small>{{ o().extra }}</p> }
            </section>
          }
          @if (v().money.length) {
            <section class="bk-sec"><h3><span [innerHTML]="art('purse')"></span>Money</h3>
              <ul class="bk-money">@for (x of v().money; track $index) { <li><i [style.background]="x.c"></i><span>{{ x.l }}</span><b>{{ x.a }}</b></li> }</ul>
              <p class="bk-tot">@for (t of v().totals; track t[0]) { <span>{{ t[0] }} <b>{{ t[1] }}</b></span> }</p>
            </section>
          }
          @if (v().refl.length) {
            <section class="bk-sec wide"><h3><span [innerHTML]="art('moon')"></span>Reflection</h3>
              <div class="bk-qa">@for (r of v().refl; track r[0]) { <p><small>{{ r[0] }}</small>{{ r[1] }}</p> }</div>
            </section>
          }
          @if (v().boxes.length) {
            <section class="bk-sec wide"><h3><span [innerHTML]="art('book')"></span>My boxes</h3>
              <ul class="bk-facts">@for (b of v().boxes; track b[0]) { <li><small>{{ b[0] }}</small><b>{{ b[1] }}</b></li> }</ul>
            </section>
          }
          @if (o().quote) { <blockquote class="bk-quote wide">{{ o().quote }}</blockquote> }
        </div>
      }
      <footer class="bk-foot"><span>{{ v().line }}</span><span>Page {{ v().n }}</span></footer>
    </article>
  `,
})
export class BookPageComponent {
  private store = inject(Store);
  private moodSvc = inject(MoodService);
  private tasks = inject(TasksService);
  private money = inject(MoneyService);
  private fit = inject(FitnessService);
  private cycle = inject(CycleService);
  private san = inject(DomSanitizer);
  date = input.required<string>();
  o = computed(() => this.store.doc('d-' + this.date()));
  today = today();

  art(p: string) { return this.san.bypassSecurityTrustHtml(sproutSvg(p)); }

  v = computed(() => {
    const d = this.date(), o = this.o(), s = this.store.settings(), n = dayOfYear(d);
    const all = this.tasks.all();
    const tasks = [
      ...all.filter(x => x.doneOn === d || x.doneDates?.[d]).map(x => ({ k: 'done', t: x.t })),
      ...this.tasks.movedFrom(d).map(x => ({ k: 'moved', t: x.t })),
      ...all.filter(x => x.kind === 'daily' && !x.repeat && !x.done && x.date === d).map(x => ({ k: 'open', t: x.t })),
    ];
    const meters = ([['Energy', o.energy], ['Stress', o.stress], ['Confidence', o.confidence]] as [string, any][]).filter(m => +m[1] > 0).map(m => ({ l: m[0], v: +m[1] }));
    const rules = this.store.fit().rules, ruleOk = rules.filter(r => o.fit?.rules?.[r.id]).length;
    const health = ([
      ['Ate clean', o.clean ? 'Yes 🥗' : ''], ['Moved my body', o.gym ? 'Yes 💪' : ''],
      ['Diet rules', rules.length && ruleOk ? `${ruleOk} of ${rules.length}` : ''],
      ['Water', o.water ? o.water + ' glasses' : ''], ['Steps', o.steps ? (+o.steps).toLocaleString() : ''],
      ['Sleep', [o.sleep && o.sleep + ' h', o.bed && 'bed ' + o.bed, o.wake && 'up ' + o.wake].filter(Boolean).join(' · ')],
      ['Weight', o.weight ? o.weight + ' kg' : ''], ['Workout', o.workout || ''],
    ] as [string, string][]).filter(h => h[1]);
    const workouts = this.fit.on(d).map(w => [w.type, w.min && w.min + ' min', w.kcal && w.kcal + ' kcal'].filter(Boolean).join(' · '));
    const habits = s.routine.map(r => ({ t: r.t, ok: !!o.routine?.[r.id] })).filter((h, _, a) => a.some(x => x.ok));
    const mx = this.money.on(d), tot = this.money.totals(mx);
    const money = mx.map(x => ({ l: x.label + (x.cat ? ' · ' + x.cat : ''), a: rs(x.amt), c: MONEY_KINDS.find(k => k.key === kindOf(x))!.color }));
    const totals = MONEY_KINDS.filter(k => tot[k.key] > 0).map(k => [k.label, rs(tot[k.key])]);
    const refl = ([['Mistake (without judging myself)', o.mistake], ['Lesson I learned', o.lesson], ['What made me happy or proud', o.happy], ['What I would change tomorrow', o.change], ['One thing I did well', o.didWell], ['Feelings', o.feelings]] as [string, string][]).filter(r => r[1]);
    const boxes = s.custom.map(c => [c.label, c.type === 'check' ? (o.custom?.[c.id] ? '✓' : '') : o.custom?.[c.id]]).filter(b => b[1]) as [string, string][];
    const cyc = this.cycle.cycleDay(d, this.cycle.info());
    const moods = this.moodSvc.ofDay(o), mood = moods[0];
    const empty = !tasks.length && !meters.length && !health.length && !workouts.length && !habits.length && !money.length && !refl.length && !boxes.length && !mood
      && !o.manifest && !o.affirm && !o.quote && !o.challenge?.t && !o.extra && !o.intention && !o.gratitude && !o.moodNote;
    return {
      title: fDiary(d), n, N: yearDays(d.slice(0, 4)), line: DAYLINES[n % DAYLINES.length], cycle: cyc ? String(cyc).padStart(2, '0') : '',
      mood, moods, tasks, meters, health, workouts, habits, money, totals, refl, boxes, empty,
    };
  });
}
