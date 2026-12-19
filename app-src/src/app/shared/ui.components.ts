import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { NavService } from '../core/services/nav.service';
import { SproutComponent } from './sprout/sprout.component';
import { StickerComponent } from './stickers/sticker.component';

/** Which sticker goes in the top card of each menu. */
const PAGE_STICKER: Record<string, string> = {
  todo: 'clipboard', cycle: 'flower', events: 'cake', board: 'sparkles', fitness: 'dumbbell', money: 'piggy', analytics: 'target',
  manifest: 'star', gratitude: 'heart', selfcare: 'sun', notes: 'pencil', savings: 'coin', wishlist: 'heart', books: 'book',
  documents: 'clipboard', more: 'sparkles', settings: 'cloud', diary: 'book',
};

/** Which sticker goes with each Sprout pose. */
const POSE_STICKER: Record<string, string> = {
  sun: 'sun', star: 'star', bottle: 'bottle', plate: 'salad', purse: 'piggy', clapper: 'camera', moon: 'moon', pillow: 'pillow',
  trophy: 'star', book: 'book', heart: 'heart', tape: 'tape', dumbbell: 'dumbbell', flag: 'target', thought: 'cloud',
  checklist: 'clipboard', flower: 'flower', quote: 'pencil', camera: 'camera', bell: 'bell', scale: 'scale', chart: 'target', gift: 'cake',
};
import { ICONS } from '../core/data/modules';
import { MoodFeel, MoodService } from '../core/services/mood.service';
import { BindDirective } from './bind.directive';
import { Store } from '../core/services/store.service';

/** A 24×24 line icon. */
@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ico', 'aria-hidden': 'true' },
  template: `<span [innerHTML]="svg()"></span>`,
})
export class IconComponent {
  private san = inject(DomSanitizer);
  name = input('custom');
  path = input('');
  svg = computed(() => this.san.bypassSecurityTrustHtml(`<svg viewBox="0 0 24 24">${this.path() || ICONS[this.name()] || ICONS['custom']}</svg>`));
}

/** The coloured card at the top of every page: Back, titles and Sprout. */
@Component({
  selector: 'app-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SproutComponent, StickerComponent],
  template: `
    <section class="hero">
      <div class="ht">
        @if (back()) { <button class="back" type="button" (click)="nav.back()" aria-label="Go back">‹ Back</button> }
        @if (eyebrow()) { <div class="eyebrow">{{ eyebrow() }}</div> }
        <ng-content select="[hero-top]" />
        <h1>{{ title() }}</h1>
        @if (sub()) { <p>{{ sub() }}</p> }
        <ng-content />
      </div>
      <app-sprout [pose]="pose()" [say]="say()" />
      @if (stk()) { <app-sticker class="hero-stk" [name]="stk()" [tilt]="true" /> }
    </section>
  `,
})
export class HeroComponent {
  nav = inject(NavService);
  title = input('');
  eyebrow = input('');
  sub = input('');
  pose = input('book');
  say = input('');
  back = input(true);
  /** Sticker in the card corner; picked from the menu unless given ("none" hides it). */
  sticker = input('');
  stk = computed(() => this.sticker() === 'none' ? '' : this.sticker() || PAGE_STICKER[this.nav.section().key] || '');
}

/** A question card: Sprout asks, you answer below. */
@Component({
  selector: 'app-qcard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SproutComponent, StickerComponent],
  host: { class: 'qc' },
  template: `
    <header>
      <app-sprout [pose]="pose()" size="sm" />
      <div>
        <h3>{{ title() }}</h3>
        @if (q()) { <p class="q">{{ q() }}</p> }
      </div>
      <ng-content select="[qc-action]" />
    </header>
    @if (stk()) { <app-sticker class="qc-stk" [name]="stk()" [tilt]="true" /> }
    <ng-content />
  `,
})
export class QCardComponent {
  /** Cute sticker in the top corner; picked from the topic (pose) unless given. Use "none" for no sticker. */
  sticker = input('');
  stk = computed(() => this.sticker() === 'none' ? '' : this.sticker() || POSE_STICKER[this.pose()] || '');
  pose = input('book');
  title = input('');
  q = input('');
}

/** Mood chips; saves one or more picked mood keys on a document. You can add or remove moods here. */
@Component({
  selector: 'app-mood-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  template: `
    <p class="hint">Pick as many as you feel.</p>
    <div class="chips" role="group" aria-label="Mood, pick one or more">
      @for (m of moods.list(); track m.key) {
        <label><input type="checkbox" [checked]="picked().includes(m.key)" (change)="moods.toggle(docId(), m.key)"><i [style.background]="m.color"></i>{{ m.label }}</label>
      }
      <button type="button" class="chip-btn" (click)="open.set(!open())" [attr.aria-expanded]="open()">{{ open() ? 'Done' : '+ My moods' }}</button>
    </div>
    @if (open()) {
      <div class="mood-edit">
        <div class="row add">
          <input [value]="name()" (input)="name.set($any($event.target).value)" (keydown.enter)="add()" placeholder="New mood, e.g. Hopeful" aria-label="New mood name">
          <select [value]="feel()" (change)="feel.set(+$any($event.target).value)" aria-label="How does this mood feel?">
            <option value="5">Feels good</option><option value="3">In between</option><option value="1">Feels hard</option>
          </select>
          <button type="button" class="p" (click)="add()">Add</button>
        </div>
        @if (msg()) { <p class="hint" role="status">{{ msg() }}</p> }
        <p class="hint">Tap ✕ to remove a mood from the list. Days that used it keep it.</p>
        <div class="chips">
          @for (m of moods.list(); track m.key) {
            <span class="chip"><i class="dot" [style.background]="m.color"></i>{{ m.label }}<button type="button" class="x" (click)="moods.remove(m.key)" [attr.aria-label]="'Remove ' + m.label">✕</button></span>
          }
        </div>
        @if (moods.hidden().length) {
          <p class="hint">Removed. Tap to bring back:</p>
          <div class="chips">
            @for (m of moods.hidden(); track m.key) { <button type="button" class="chip-btn" (click)="moods.restore(m.key)">+ {{ m.label }}</button> }
          </div>
        }
      </div>
    }
  `,
})
export class MoodPickerComponent {
  moods = inject(MoodService);
  docId = input.required<string>();
  private store = inject(Store);
  picked = computed(() => this.moods.keys(this.store.doc(this.docId())));
  open = signal(false);
  name = signal('');
  feel = signal(5);
  msg = signal('');
  add() {
    const n = this.name().trim();
    if (!n) { this.msg.set('Type a mood name first.'); return; }
    if (this.moods.add(n, this.feel() as MoodFeel)) { this.msg.set(n + ' added ✓'); this.name.set(''); }
    else this.msg.set(n + ' is already in your list.');
  }
}

/** 1–5 rating chips bound to a document field. */
@Component({
  selector: 'app-rating',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BindDirective],
  template: `
    <label class="f">{{ label() }}</label>
    <div class="chips rate" role="radiogroup" [attr.aria-label]="label()">
      @for (n of [1, 2, 3, 4, 5]; track n) {
        <label><input type="radio" [name]="path() + '-' + docId()" [value]="n" [appBind]="docId()" [path]="path()">{{ n }}</label>
      }
    </div>
  `,
})
export class RatingComponent {
  docId = input.required<string>();
  path = input.required<string>();
  label = input('');
}

/** Previous / date picker / next / today. */
@Component({
  selector: 'app-date-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dnav">
      <button type="button" class="sm" (click)="step(-1)" aria-label="Previous day">‹ Prev</button>
      <input type="date" [value]="date()" (change)="pick($event)" aria-label="Choose a date">
      <button type="button" class="sm" (click)="step(1)" aria-label="Next day">Next ›</button>
      @if (date() !== todayStr) { <button type="button" class="sm p" (click)="changed.emit(todayStr)">Today</button> }
    </div>
  `,
})
export class DateNavComponent {
  date = input.required<string>();
  changed = output<string>();
  todayStr = new Date().toLocaleDateString('en-CA');
  step(n: number) {
    const d = new Date(this.date() + 'T00:00'); d.setDate(d.getDate() + n);
    this.changed.emit(d.toLocaleDateString('en-CA'));
  }
  pick(e: Event) { const v = (e.target as HTMLInputElement).value; if (v) this.changed.emit(v); }
}
