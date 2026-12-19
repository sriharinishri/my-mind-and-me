import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { Store } from '../../core/services/store.service';
import { BAREAS } from '../../core/data/constants';
import { Pin } from '../../core/data/models';
import { fShort } from '../../core/util/dates';
import { uid } from '../../core/util/format';
import { HeroComponent } from '../../shared/ui.components';
import { SPROUT_FOR } from '../../shared/sprout/sprout-art';

type PinType = Pin['type'];

/** Shrink a photo so it fits in the browser's storage. */
async function readImage(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = url; });
    const s = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.72);
  } finally { URL.revokeObjectURL(url); }
}

/** Vision board: photos, quotes, colours and goals in a Pinterest-style wall. */
@Component({
  selector: 'app-board',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeroComponent],
  template: `
    <app-hero title="Vision board" sub="Pin the photos, words, colours and goals that feel like your future." [pose]="sp[0]" [say]="sp[1]" />

    <div class="row wrap-row">
      <div class="seg sm scroll-x" role="group" aria-label="Filter pins">
        @for (f of filters(); track f[0]) { <button type="button" [class.on]="filter() === f[0]" (click)="filter.set(f[0])">{{ f[1] }}</button> }
      </div>
      <button type="button" class="p" (click)="openAdd()">+ Add pin</button>
    </div>

    @if (list().length) {
      <div class="masonry">
        @for (p of list(); track p.id) {
          <button type="button" class="pin" [class.isdone]="p.type === 'goal' && p.done" (click)="view.set(p)" [attr.aria-label]="'Open ' + p.type + ' pin'">
            @switch (p.type) {
              @case ('photo') { @if (src(p)) { <img [src]="src(p)" [alt]="p.title || 'Photo pin'"> } @if (p.title || p.area) { <div class="cap">{{ p.title }}@if (p.area) { <small>{{ p.area }}</small> }</div> } }
              @case ('quote') { <div class="q" [style.background]="p.color || 'var(--t5)'">“{{ p.text }}”@if (p.title) { <small>{{ p.title }}</small> }</div> }
              @case ('color') { <div class="sw" [style.background]="p.color"></div><div class="cap"><b>{{ p.title || 'Colour' }}</b> · {{ p.color }}</div> }
              @default { <div class="goal"><span class="ck">{{ p.done ? '✓' : '' }}</span><div><div class="gt">{{ p.text }}</div>@if (p.by || p.area) { <small>{{ p.area }}@if (p.by) { · by {{ fShort(p.by) }} }</small> }</div></div> }
            }
          </button>
        }
      </div>
    } @else {
      <section class="card center"><h3>{{ all().length ? 'No pins here yet' : 'Your vision board is waiting' }}</h3>
        <p class="empty">Start with a photo of a place you want to go, a quote you love, a colour that calms you, or a goal.</p>
        <button type="button" class="p mt" (click)="openAdd()">+ Add your first pin</button></section>
    }

    <dialog #addDlg aria-labelledby="pin-h" (close)="err.set('')">
      <div class="dh"><h2 id="pin-h">Add a pin</h2><button type="button" class="x" (click)="addDlg.close()" aria-label="Close">×</button></div>
      <div class="seg" role="radiogroup" aria-label="Pin type">
        @for (t of types; track t[0]) { <button type="button" role="radio" [attr.aria-checked]="ptype() === t[0]" [class.on]="ptype() === t[0]" (click)="ptype.set(t[0])">{{ t[1] }}</button> }
      </div>
      @switch (ptype()) {
        @case ('photo') {
          <label class="f" for="pi">Photo</label><input #file id="pi" type="file" accept="image/*">
          <label class="f" for="pc">Caption</label><input id="pc" [value]="f().title" (input)="set('title', $event)" placeholder="Sunrise in Kerala">
        }
        @case ('quote') {
          <label class="f" for="pq">Quote</label><textarea id="pq" rows="3" [value]="f().text" (input)="set('text', $event)"></textarea>
          <label class="f" for="pa">Who said it</label><input id="pa" [value]="f().title" (input)="set('title', $event)">
          <label class="f" for="pqc">Card colour</label><input id="pqc" type="color" [value]="f().color" (input)="set('color', $event)">
        }
        @case ('color') {
          <label class="f" for="pcl">Colour</label><input id="pcl" type="color" [value]="f().color" (input)="set('color', $event)">
          <label class="f" for="pcn">Name</label><input id="pcn" [value]="f().title" (input)="set('title', $event)" placeholder="Calm morning blue">
        }
        @case ('goal') {
          <label class="f" for="pg">Goal</label><input id="pg" [value]="f().text" (input)="set('text', $event)" placeholder="Run my first 5K">
          <label class="f" for="pgd">By (optional)</label><input id="pgd" type="date" [value]="f().by" (change)="set('by', $event)">
        }
      }
      <label class="f" for="par">Life area (optional)</label>
      <select id="par" (change)="set('area', $event)"><option value=""></option>@for (a of areas; track a) { <option [selected]="a === f().area">{{ a }}</option> }</select>
      @if (err()) { <p class="err small" role="alert">{{ err() }}</p> }
      <button type="button" class="p full mt" [disabled]="busy()" (click)="add()">{{ busy() ? 'Saving photo…' : 'Add to board' }}</button>
    </dialog>

    @if (view(); as p) {
      <dialog open class="modal-open" aria-labelledby="pv-h">
        <div class="dh"><h2 id="pv-h">{{ typeName(p.type) }}</h2><button type="button" class="x" (click)="view.set(null)" aria-label="Close">×</button></div>
        @if (p.type === 'photo' && src(p)) { <img class="big" [src]="src(p)" [alt]="p.title || ''"> }
        @if (p.type === 'color') { <div class="sw big" [style.background]="p.color"></div> }
        @if (p.type === 'quote') { <p class="quote">“{{ p.text }}”</p> }
        <p>@if (p.title) { <b>{{ p.title }}</b> }@if (p.type === 'goal') { <b>{{ p.text }}</b>@if (p.by) { <br><small>Target: {{ fShort(p.by) }}</small> } }</p>
        <p class="muted small">@if (p.area) { {{ p.area }} · }Pinned {{ pinned(p) }}</p>
        <div class="row end">
          <button type="button" class="danger" (click)="remove(p.id!)">Remove pin</button>
          @if (p.type === 'goal') { <button type="button" class="p" (click)="toggle(p)">{{ p.done ? 'Mark not complete' : 'Mark complete' }}</button> }
        </div>
      </dialog>
      <div class="backdrop" (click)="view.set(null)"></div>
    }
  `,
})
export class BoardComponent {
  private store = inject(Store);
  sp = SPROUT_FOR['board'];
  addDlg = viewChild.required<ElementRef<HTMLDialogElement>>('addDlg');
  file = viewChild<ElementRef<HTMLInputElement>>('file');
  types: [PinType, string][] = [['photo', 'Photo'], ['quote', 'Quote'], ['color', 'Colour'], ['goal', 'Goal']];
  areas = BAREAS;
  fShort = fShort;

  all = computed(() => this.store.rows<Pin>('b-').sort((a, b) => (b.created || 0) - (a.created || 0)));
  filter = signal('all');
  filters = computed(() => [['all', 'All'], ['photo', 'Photos'], ['quote', 'Quotes'], ['color', 'Colours'], ['goal', 'Goals'], ...BAREAS.filter(a => this.all().some(p => p.area === a)).map(a => [a, a])]);
  list = computed(() => { const f = this.filter(); return f === 'all' ? this.all() : this.all().filter(p => p.type === f || p.area === f); });

  ptype = signal<PinType>('photo');
  f = signal({ title: '', text: '', color: 'var(--t5)', by: '', area: '' });
  err = signal('');
  busy = signal(false);
  view = signal<(Pin & { id: string }) | null>(null);

  src(p: any) { const u = p.imgUrl || ''; return u.startsWith('https://') ? u : String(p.imgData || '').startsWith('data:image/') ? p.imgData : ''; }
  typeName(t: string) { return ({ photo: 'Photo', quote: 'Quote', color: 'Colour', goal: 'Goal' } as any)[t] || 'Pin'; }
  pinned(p: Pin) { return fShort(new Date(p.created || Date.now()).toLocaleDateString('en-CA')); }
  set(k: string, e: Event) { const v = (e.target as HTMLInputElement).value; this.f.update(o => ({ ...o, [k]: v })); }
  openAdd() { this.f.set({ title: '', text: '', color: this.ptype() === 'color' ? 'var(--t4)' : 'var(--t5)', by: '', area: '' }); this.addDlg().nativeElement.showModal(); }

  async add() {
    const t = this.ptype(), f = this.f();
    const p: any = { type: t, area: f.area, created: Date.now() };
    if (t === 'photo') {
      const file = this.file()?.nativeElement.files?.[0];
      if (!file) { this.err.set('Choose a photo first.'); return; }
      this.busy.set(true);
      try { p.imgData = await readImage(file); } catch { this.err.set('That photo could not be read. Try a JPEG or PNG.'); this.busy.set(false); return; }
      this.busy.set(false);
      p.title = f.title;
    } else if (t === 'quote') {
      if (!f.text.trim()) { this.err.set('Write the quote first.'); return; }
      Object.assign(p, { text: f.text.trim(), title: f.title, color: f.color });
    } else if (t === 'color') Object.assign(p, { color: f.color, title: f.title });
    else {
      if (!f.text.trim()) { this.err.set('Write your goal first.'); return; }
      Object.assign(p, { text: f.text.trim(), by: f.by, done: false });
    }
    this.store.put('b-' + uid(), p);
    this.addDlg().nativeElement.close();
  }
  toggle(p: Pin & { id: string }) { this.store.patch(p.id, 'done', !p.done); this.view.set(null); }
  remove(id: string) { this.store.del(id); this.view.set(null); }
}
