import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Store } from '../../core/services/store.service';
import { EventsService, evType } from '../../core/services/events.service';
import { AppEvent } from '../../core/data/models';
import { ECATS, EVENT_TYPES, REMIND_OPTS } from '../../core/data/constants';
import { daysInMonth, diff, fDM, fLong, fMonth, pad, parse, shiftMonth, today } from '../../core/util/dates';
import { uid } from '../../core/util/format';
import { HeroComponent } from '../../shared/ui.components';
import { SPROUT_FOR } from '../../shared/sprout/sprout-art';

const blankEvent = (date: string): AppEvent => ({ title: '', date, time: '', cat: 'Birthday', notes: '', yearly: false, remind: '1' });

/** Events: calendar, add / edit with a reminder, and what is coming up. */
@Component({
  selector: 'app-events',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeroComponent],
  template: `
    <app-hero title="Events" sub="Birthdays, shoots, functions and reminders." [pose]="sp[0]" [say]="sp[1]" />

    @if (events.due().length) {
      <section class="card remind-card">
        <h3>🔔 Reminders</h3>
        @for (r of events.due(); track r.key) {
          <div class="row"><span class="grow"><b>{{ r.e.title }}</b> · {{ r.e.cat }} · {{ events.label(r) }}@if (r.e.time) { · {{ r.e.time }} }</span>
            <button type="button" class="sm" (click)="events.dismiss(r.key)">Got it</button></div>
        }
      </section>
    }

    <div class="grid c2">
      <section class="card">
        <div class="ch">
          <button type="button" class="sm" (click)="month.set(shiftMonth(month(), -1))" aria-label="Previous month">‹</button>
          <h3>{{ fMonth(month()) }}</h3>
          <button type="button" class="sm" (click)="month.set(shiftMonth(month(), 1))" aria-label="Next month">›</button>
        </div>
        <div class="cal" role="grid" [attr.aria-label]="fMonth(month())">
          @for (w of ['M','T','W','T','F','S','S']; track $index) { <div class="cal-h">{{ w }}</div> }
          @for (c of cells(); track $index) {
            @if (c) {
              <button type="button" class="cal-d" [class]="c.cls" [class.sel]="c.d === sel()" [class.tdy]="c.d === t" (click)="pickDay(c.d)" [attr.aria-label]="fLong(c.d) + (c.n ? ', ' + c.n + ' events' : '')">
                <span>{{ +c.d.slice(8) }}</span>
                @if (c.dots.length) { <i class="dots">@for (d of c.dots; track $index) { <b [style.background]="d"></b> }</i> }
              </button>
            } @else { <div></div> }
          }
        </div>
        <div class="legend">@for (t of types; track t.key) { <span><i [style.background]="t.color"></i>{{ t.label }}</span> }</div>
      </section>

      <section class="card">
        <h3>{{ fLong(sel()) }}</h3>
        <ul class="list">
          @for (e of dayEvents(); track e.id) {
            <li><span><i class="dot" [style.background]="color(e)"></i><b>{{ e.title }}</b> <small class="muted">{{ e.cat }}@if (e.time) { · {{ e.time }} }@if (e.remind) { · 🔔 }</small></span>
              <button type="button" class="sm" (click)="edit(e)">Edit</button></li>
          } @empty { <li class="empty">Nothing on this day.</li> }
        </ul>
        <h3 class="mt">{{ f().id ? 'Edit event' : 'Add an event' }}</h3>
        <label class="f" for="ev-t">Title</label>
        <input id="ev-t" [value]="f().title" (input)="set('title', $event)" placeholder="Amma's birthday" maxlength="80">
        <div class="two">
          <div><label class="f" for="ev-d">Date</label><input id="ev-d" type="date" [value]="f().date" (change)="set('date', $event)"></div>
          <div><label class="f" for="ev-tm">Time</label><input id="ev-tm" type="time" [value]="f().time" (change)="set('time', $event)"></div>
        </div>
        <div class="two">
          <div><label class="f" for="ev-c">Category</label>
            <select id="ev-c" (change)="set('cat', $event)">@for (c of cats; track c) { <option [selected]="c === f().cat">{{ c }}</option> }</select></div>
          <div><label class="f" for="ev-r">Remind me</label>
            <select id="ev-r" (change)="set('remind', $event)">@for (r of reminds; track r[0]) { <option [value]="r[0]" [selected]="r[0] === (f().remind ?? '')">{{ r[1] }}</option> }</select></div>
        </div>
        <label class="check"><input type="checkbox" [checked]="f().yearly" (change)="f.update(o => ({ ...o, yearly: $any($event.target).checked }))"><span>Repeats every year</span></label>
        <label class="f" for="ev-n">Notes</label>
        <textarea id="ev-n" rows="2" [value]="f().notes" (input)="set('notes', $event)"></textarea>
        @if (err()) { <p class="err small">{{ err() }}</p> }
        <div class="row end mt">
          @if (f().id) {
            <button type="button" class="danger" (click)="remove()">{{ sure() ? 'Tap again to delete' : 'Delete' }}</button>
            <button type="button" (click)="reset()">Cancel</button>
          }
          <button type="button" class="p" (click)="save()">{{ f().id ? 'Save' : 'Add event' }}</button>
        </div>
        @if (events.notifyState() === 'default') {
          <p class="muted small mt">Want phone or computer notifications too? <button type="button" class="sm" (click)="events.askNotifications()">Turn on notifications</button></p>
        }
        @if (events.notifyState() === 'granted') { <p class="ok small mt">Notifications are on. They show when the app is open on that day.</p> }
      </section>
    </div>

    <div class="grid c2">
      <section class="card">
        <h3>Coming up</h3>
        <ul class="list">
          @for (e of upcoming(); track e.id) {
            <li><span><i class="dot" [style.background]="color(e)"></i>{{ e.title }} <small class="muted">{{ e.cat }}</small></span>
              <span class="chip">{{ e.days === 0 ? 'Today' : e.days === 1 ? 'Tomorrow' : 'in ' + e.days + ' days · ' + fDM(e.n) }}</span></li>
          } @empty { <li class="empty">No upcoming events.</li> }
        </ul>
      </section>
      <section class="card">
        <h3>Shoots</h3>
        <ul class="list">
          @for (e of shoots(); track e.id) { <li [class.done]="e.date < t"><span>🎬 {{ e.title }}</span><span class="chip">{{ fDM(e.date) }}</span></li> }
          @empty { <li class="empty">No shoots yet.</li> }
        </ul>
      </section>
    </div>
  `,
})
export class EventsComponent {
  private store = inject(Store);
  events = inject(EventsService);
  sp = SPROUT_FOR['events'];
  t = today();
  month = signal(this.t.slice(0, 7));
  sel = signal(this.t);
  f = signal<AppEvent>(blankEvent(this.t));
  err = signal('');
  sure = signal(false);
  types = EVENT_TYPES; cats = ECATS; reminds = REMIND_OPTS;
  fDM = fDM; fLong = fLong; fMonth = fMonth; shiftMonth = shiftMonth;

  color(e: AppEvent) { return EVENT_TYPES.find(x => x.key === evType(e))!.color; }
  cells = computed(() => {
    const m = this.month(), first = (parse(m + '-01').getDay() + 6) % 7;
    const out: any[] = Array(first).fill(null);
    for (let i = 1; i <= daysInMonth(m); i++) {
      const d = m + '-' + pad(i), es = this.events.on(d), ts = [...new Set(es.map(evType))];
      out.push({ d, n: es.length, cls: ts.length ? 't-' + ts[0] : '', dots: ts.map(k => EVENT_TYPES.find(x => x.key === k)!.color) });
    }
    return out;
  });
  dayEvents = computed(() => this.events.on(this.sel()));
  upcoming = computed(() => this.events.upcoming(10).map(e => ({ ...e, days: diff(this.t, e.n) })));
  shoots = computed(() => this.events.all().filter(e => e.cat === 'Shoot').sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12));

  set(k: keyof AppEvent, e: Event) { const v = (e.target as HTMLInputElement).value; this.f.update(o => ({ ...o, [k]: v })); }
  edit(e: AppEvent) { this.f.set({ remind: '', ...e }); this.sure.set(false); this.err.set(''); }
  pickDay(d: string) { this.sel.set(d); if (!this.f().id) this.f.update(o => ({ ...o, date: d })); }
  reset() { this.f.set(blankEvent(this.sel())); this.sure.set(false); this.err.set(''); }
  save() {
    const { id, ...o } = this.f();
    if (!o.title.trim() || !o.date) { this.err.set('Add a title and a date.'); return; }
    this.store.put(id || 'e-' + uid(), { ...o, title: o.title.trim(), created: o.created || Date.now() });
    this.sel.set(o.date);
    this.month.set(o.date.slice(0, 7));
    this.reset();
  }
  remove() {
    if (!this.sure()) { this.sure.set(true); return; }
    this.store.del(this.f().id!);
    this.reset();
  }
}
