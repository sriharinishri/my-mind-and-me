import { ChangeDetectionStrategy, Component, ElementRef, ViewEncapsulation, computed, inject, signal, viewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';
import { Store } from '../../core/services/store.service';
import { addDays, dayOfYear, today, yearDays } from '../../core/util/dates';
import { sproutSvg } from '../../shared/sprout/sprout-art';
import { NavService } from '../../core/services/nav.service';
import { BookPageComponent } from './book-page.component';
import { BOOK_CSS } from './book-styles';

/** The diary as a book: cover + one page a day, with download and print. */
@Component({
  selector: 'app-book',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: [BOOK_CSS],
  imports: [BookPageComponent],
  host: { '(document:keydown)': 'key($event)' },
  template: `
    <div class="bk-bar no-print">
      <button type="button" class="back" (click)="nav.back()">‹ Back</button>
      <b>{{ year() }} Diary book</b>
      <input type="date" [value]="date()" (change)="pick($event)" aria-label="Go to date">
    </div>

    <div class="bk-stage" (pointerdown)="sx = $event.clientX" (pointerup)="swipe($event)">
      @if (page() === 0) {
        <article class="bk-page bk-cover">
          <div class="bk-brand" style="color:var(--t2)">{{ year() }} · PERSONAL GROWTH DIARY</div>
          <h2>My Mind<br>&amp; Me</h2>
          <div class="bk-sp" [innerHTML]="cover"></div>
          <p style="color:var(--t2);font-weight:700;letter-spacing:2px">A YEAR OF BECOMING</p>
          @for (l of coverLines(); track l[0]) { @if (l[1]) { <p><small style="color:var(--t2)">{{ l[0] }}</small><br><b>{{ l[1] }}</b></p> } }
          <p style="color:var(--t2)">{{ filled().length }} days written so far</p>
        </article>
      } @else {
        <app-book-page [date]="date()" />
      }
    </div>

    <div class="bk-foot-bar no-print">
      <button type="button" (click)="go(page() - 1)" [disabled]="page() === 0" aria-label="Previous page">‹ Prev</button>
      <span class="pg">{{ page() ? 'Page ' + page() + ' of ' + total() : 'Cover' }}</span>
      <button type="button" (click)="go(page() + 1)" [disabled]="page() >= total()" aria-label="Next page">Next ›</button>
    </div>
    <div class="bk-actions no-print">
      @if (page()) { <button type="button" (click)="write()">✏️ Write this day</button> }
      @if (page()) { <button type="button" (click)="downloadDay()">⬇ Download this day</button> }
      <button type="button" (click)="downloadYear()">⬇ Download whole {{ year() }} book</button>
      <button type="button" (click)="print()">🖨 Print / save as PDF</button>
      @if (filled().length) {
        <label class="jump">Jump to a written day
          <select (change)="jump($event)"><option value="">Choose…</option>@for (d of filled(); track d) { <option [value]="d">{{ d }}</option> }</select>
        </label>
      }
    </div>
    @if (msg()) { <p class="ok small no-print" role="status" style="text-align:center">{{ msg() }}</p> }

    <!-- Every written page, rendered only while downloading or printing the whole book -->
    @if (all()) {
      <div #allPages class="bk-all">
        @for (d of filled(); track d) { <app-book-page [date]="d" /> }
      </div>
    }
  `,
})
export class BookComponent {
  nav = inject(NavService);
  private store = inject(Store);
  private router = inject(Router);
  private san = inject(DomSanitizer);
  private host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  allPages = viewChild<ElementRef<HTMLElement>>('allPages');

  date = signal(inject(ActivatedRoute).snapshot.queryParamMap.get('d') || today());
  page = signal(1);
  all = signal(false);
  msg = signal('');
  sx: number | null = null;
  cover = this.san.bypassSecurityTrustHtml(sproutSvg('book'));

  year = computed(() => this.date().slice(0, 4));
  total = computed(() => yearDays(this.year()));
  coverLines = computed(() => { const v = this.store.doc('y-' + this.year()).v || {}; return [['This diary belongs to', v.belongs || this.store.settings().name], ['My word for the year', v.word], ['The person I am becoming', v.becoming], ['A promise to myself', v.promise]]; });

  /** Days of this year that have anything written, ticked or spent. */
  filled = computed(() => {
    const y = this.year(), docs = this.store.docs(), set = new Set<string>();
    for (const [k, o] of Object.entries(docs)) {
      if (k.startsWith('d-' + y) && Object.keys(o).some(f => f !== 'date' && o[f] !== '' && o[f] != null && o[f] !== false)) set.add(k.slice(2));
      else if (k.startsWith('x-') && o.date?.startsWith(y)) set.add(o.date);
      else if (k.startsWith('t-') && o.doneOn?.startsWith(y)) set.add(o.doneOn);
      else if (k.startsWith('w-') && o.date?.startsWith(y)) set.add(o.date);
    }
    return [...set].filter(d => d <= today()).sort();
  });

  constructor() { this.page.set(dayOfYear(this.date())); }

  go(p: number) {
    const n = Math.max(0, Math.min(this.total(), p));
    this.page.set(n);
    if (n) this.date.set(addDays(this.year() + '-01-01', n - 1));
    this.router.navigate([], { queryParams: { d: n ? this.date() : this.year() + '-01-01' }, replaceUrl: true });
  }
  pick(e: Event) { const v = (e.target as HTMLInputElement).value; if (v) { this.date.set(v); this.go(dayOfYear(v)); } }
  jump(e: Event) { const v = (e.target as HTMLSelectElement).value; if (v) { this.date.set(v); this.go(dayOfYear(v)); } }
  key(e: KeyboardEvent) {
    if ((e.target as HTMLElement).closest('input,select,textarea')) return;
    if (e.key === 'ArrowLeft') this.go(this.page() - 1);
    if (e.key === 'ArrowRight') this.go(this.page() + 1);
  }
  swipe(e: PointerEvent) {
    if (this.sx == null) return;
    const dx = e.clientX - this.sx; this.sx = null;
    if (Math.abs(dx) > 60) this.go(this.page() + (dx < 0 ? 1 : -1));
  }
  write() { this.router.navigate(['/diary'], { queryParams: { d: this.date() } }); }

  /* ---------- download & print ---------- */
  downloadDay() {
    const el = this.host.querySelector('.bk-stage .bk-page');
    if (el) this.save(`my-mind-and-me-${this.date()}.html`, `Diary · ${this.date()}`, el.outerHTML);
  }
  downloadYear() {
    if (!this.filled().length) { this.flash('Nothing written in ' + this.year() + ' yet.'); return; }
    this.withAll(html => this.save(`my-mind-and-me-${this.year()}-book.html`, `My Mind & Me · ${this.year()}`, this.coverHtml() + html));
  }
  print() {
    if (this.page() === 0 && this.filled().length) this.withAll(() => setTimeout(() => window.print(), 50), true);
    else window.print();
  }
  /** Render every written page, hand back their HTML, then hide them again. */
  private withAll(fn: (html: string) => void, keepForPrint = false) {
    this.all.set(true);
    setTimeout(() => {
      const html = this.allPages()?.nativeElement.innerHTML.replace(/<!--[\s\S]*?-->/g, '') || '';
      fn(html);
      if (keepForPrint) addEventListener('afterprint', () => this.all.set(false), { once: true });
      else this.all.set(false);
    }, 150);
  }
  private coverHtml() {
    const el = document.createElement('div');
    el.innerHTML = `<article class="bk-page bk-cover"><div class="bk-brand" style="color:var(--t2)">${this.year()} · PERSONAL GROWTH DIARY</div><h2>My Mind<br>&amp; Me</h2><div class="bk-sp">${sproutSvg('book')}</div><p style="color:var(--t2);font-weight:700;letter-spacing:2px">A YEAR OF BECOMING</p><p>${this.filled().length} days written</p></article>`;
    return el.innerHTML;
  }
  private save(name: string, title: string, body: string) {
    const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>body{margin:0;padding:20px 12px;background:var(--t5)}.bk-page{margin:0 auto 24px}${BOOK_CSS}</style></head><body>${body}</body></html>`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    this.flash('Downloaded ' + name + '. Open it in any browser, or print it as a PDF.');
  }
  private flash(m: string) { this.msg.set(m); setTimeout(() => this.msg.set(''), 4000); }
}
