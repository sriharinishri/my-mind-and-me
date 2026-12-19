import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { NavService } from '../core/services/nav.service';
import { SproutComponent } from './sprout/sprout.component';
import { ICONS } from '../core/data/modules';
import { MOODS } from '../core/data/constants';
import { BindDirective } from './bind.directive';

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
  imports: [SproutComponent],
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
}

/** A question card: Sprout asks, you answer below. */
@Component({
  selector: 'app-qcard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SproutComponent],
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
    <ng-content />
  `,
})
export class QCardComponent {
  pose = input('book');
  title = input('');
  q = input('');
}

/** Mood chips; saves the chosen mood key on a document. */
@Component({
  selector: 'app-mood-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BindDirective],
  template: `
    <div class="chips" role="radiogroup" aria-label="Mood">
      @for (m of moods; track m.key) {
        <label><input type="radio" [name]="'mood-' + docId()" [value]="m.key" [appBind]="docId()" path="mood"><i [style.background]="m.color"></i>{{ m.label }}</label>
      }
    </div>
  `,
})
export class MoodPickerComponent {
  docId = input.required<string>();
  moods = MOODS;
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
