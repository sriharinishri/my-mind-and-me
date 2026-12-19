import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { Store } from '../../core/services/store.service';
import { YAREAS } from '../../core/data/constants';
import { fMonthName, pad } from '../../core/util/dates';
import { BindDirective } from '../../shared/bind.directive';
import { QCardComponent } from '../../shared/ui.components';

/** Yearly page: vision, annual goals, year at a glance, bucket list, letter. */
@Component({
  selector: 'app-diary-yearly',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BindDirective, QCardComponent],
  template: `
    <div class="dgrid">
      <app-qcard pose="star" [title]="'My ' + year() + ' vision'" q="Who do you want to become?">
        @for (x of vision(); track x[0]) {
          <label class="f" [for]="'v' + x[0]">{{ x[1] }}</label>
          @if (x[0] === 'five') { <textarea [id]="'v' + x[0]" rows="3" [appBind]="id()" [path]="'v.' + x[0]"></textarea> }
          @else { <input [id]="'v' + x[0]" [appBind]="id()" [path]="'v.' + x[0]"> }
        }
      </app-qcard>

      <app-qcard pose="flag" title="Annual goals" q="What are your big goals?">
        @for (a of areas; track a; let i = $index) {
          <details [open]="i === 0">
            <summary>{{ a }}</summary>
            <input [appBind]="id()" [path]="'ag.' + i + '.goal'" placeholder="Goal" [attr.aria-label]="a + ' goal'">
            <div class="two mt">
              <input [appBind]="id()" [path]="'ag.' + i + '.why'" placeholder="Why it matters" [attr.aria-label]="a + ' why'">
              <input [appBind]="id()" [path]="'ag.' + i + '.first'" placeholder="First step" [attr.aria-label]="a + ' first step'">
            </div>
          </details>
        }
      </app-qcard>

      <app-qcard pose="book" title="Year at a glance" q="One focus for every month." class="wide">
        <div class="scroll">
          <table class="stack">
            <thead><tr><th>Month</th><th>Theme / focus</th><th>Important dates</th><th>One goal</th></tr></thead>
            <tbody>
              @for (m of months(); track m.k; let i = $index) {
                <tr>
                  <td data-l="Month"><b>{{ m.name }}</b></td>
                  <td data-l="Theme"><input [appBind]="id()" [path]="'g.' + i + '.theme'" [attr.aria-label]="m.name + ' theme'"></td>
                  <td data-l="Dates"><input [appBind]="id()" [path]="'g.' + i + '.dates'" [attr.aria-label]="m.name + ' dates'"></td>
                  <td data-l="Goal"><input [appBind]="id()" [path]="'g.' + i + '.goal'" [attr.aria-label]="m.name + ' goal'"></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </app-qcard>

      <app-qcard pose="gift" [title]="'My ' + year() + ' bucket list'" q="What do you want to experience?">
        @for (b of o().bucket || []; track $index; let i = $index) {
          <div class="row" [class.done]="b.done">
            <input type="checkbox" [appBind]="id()" [path]="'bucket.' + i + '.done'" aria-label="Done">
            <input class="grow" [appBind]="id()" [path]="'bucket.' + i + '.t'" aria-label="Bucket list item">
            <button type="button" class="x" (click)="del(i)" aria-label="Delete">×</button>
          </div>
        } @empty { <p class="empty">Experiences, skills and memories you want to make.</p> }
        <div class="row add"><input [value]="item()" (input)="item.set(val($event))" (keydown.enter)="add()" placeholder="See the snow in Manali" aria-label="New bucket list item"><button type="button" class="p" (click)="add()">Add</button></div>
      </app-qcard>

      <app-qcard pose="book" title="Books, places, skills, memories" q="What do you want to explore?">
        @for (x of lists; track x[0]) { <label class="f" [for]="'yl' + x[0]">{{ x[1] }}</label><textarea [id]="'yl' + x[0]" rows="2" [appBind]="id()" [path]="x[0]"></textarea> }
      </app-qcard>

      <app-qcard pose="heart" title="A letter to my future self" q="What would you tell your future self?" class="wide">
        <textarea rows="6" [appBind]="id()" path="letter" placeholder="Dear me, by the end of this year…" aria-label="Letter to my future self"></textarea>
      </app-qcard>
    </div>
  `,
})
export class DiaryYearlyComponent {
  private store = inject(Store);
  year = input.required<string>();
  id = computed(() => 'y-' + this.year());
  o = computed(() => this.store.doc(this.id()));
  months = computed(() => Array.from({ length: 12 }, (_, i) => { const k = this.year() + '-' + pad(i + 1); return { k, name: fMonthName(k) }; }));
  vision = computed(() => [['belongs', 'This diary belongs to'], ['word', 'My word for ' + this.year()], ['becoming', 'The person I am becoming'], ['feel', 'By the end of this year, I want to feel'], ['five', 'The 5 things that matter most to me'], ['personal', 'My personal goal'], ['career', 'My career / learning goal'], ['health', 'My health / fitness goal'], ['financial', 'My financial goal'], ['promise', 'A promise I make to myself']]);
  areas = YAREAS;
  lists = [['books', 'Books to read'], ['places', 'Places to visit'], ['skills', 'Skills to learn'], ['people', 'People to appreciate'], ['savings', 'Savings goals']];
  item = signal('');
  val(e: Event) { return (e.target as HTMLInputElement).value; }
  add() {
    const t = this.item().trim();
    if (!t) return;
    this.store.edit(this.id(), o => (o.bucket ||= []).push({ t, done: false }));
    this.item.set('');
  }
  del(i: number) { this.store.edit(this.id(), o => o.bucket.splice(i, 1)); }
}
