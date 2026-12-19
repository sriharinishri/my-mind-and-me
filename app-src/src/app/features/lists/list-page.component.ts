import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { Store } from '../../core/services/store.service';
import { NavService } from '../../core/services/nav.service';
import { rs } from '../../core/util/format';
import { HeroComponent } from '../../shared/ui.components';
import { DataTableComponent } from '../../shared/data-table.component';
import { SPROUT_FOR } from '../../shared/sprout/sprout-art';

const INFO: Record<string, { route: string; title: string; sub: string; note: string }> = {
  docs: { route: 'documents', title: 'Documents', sub: 'Where each document is kept.', note: 'Store only the last 4 digits of ID numbers, never full numbers.' },
  save: { route: 'savings', title: 'Savings', sub: 'Saving goals with progress.', note: 'Update the saved amount whenever you put money aside.' },
  wish: { route: 'wishlist', title: 'Wishlist', sub: 'Things to buy or do someday.', note: '' },
  books: { route: 'books', title: 'Books & movies', sub: 'Read and watch lists.', note: '' },
};

/** A menu that is one editable table: Documents, Savings, Wishlist, Books, and menus you make. */
@Component({
  selector: 'app-list-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HeroComponent, DataTableComponent],
  template: `
    @if (missing()) {
      <app-hero title="Menu not found" sub="It may have been deleted." pose="book" />
    } @else {
      <app-hero [title]="title()" [sub]="info()?.sub || 'Add rows, and add your own columns at the bottom.'" [pose]="sp()[0]" [say]="sp()[1]" />
      @if (table() === 'save' && saveTot().target) {
        <div class="tiles">
          <div class="tile" style="--k:var(--t2)"><span>Saved</span><b>{{ rs(saveTot().saved) }}</b></div>
          <div class="tile" style="--k:var(--t4)"><span>Target</span><b>{{ rs(saveTot().target) }}</b></div>
          <div class="tile" style="--k:var(--t3)"><span>Still to save</span><b>{{ rs(Math.max(0, saveTot().target - saveTot().saved)) }}</b></div>
        </div>
      }
      <section class="card">
        @if (info()?.note) { <p class="muted small">{{ info()!.note }}</p> }
        <app-data-table [table]="table()" />
      </section>
      @if (menuIndex() >= 0) {
        <section class="card">
          <h3>Menu settings</h3>
          <label class="f" for="mn">Menu name</label>
          <input id="mn" [value]="title()" (change)="rename($event)" maxlength="24">
          <div class="row mt">
            <button type="button" class="danger" (click)="remove()">{{ sure() ? 'Tap again to delete this menu and its rows' : 'Delete this menu' }}</button>
            @if (sure()) { <button type="button" (click)="sure.set(false)">Keep it</button> }
          </div>
        </section>
      }
    }
  `,
})
export class ListPageComponent {
  private store = inject(Store);
  private nav = inject(NavService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private menuId = toSignal(this.route.paramMap.pipe(map(p => p.get('id') || '')), { initialValue: '' });
  private dataTable = this.route.snapshot.data['table'] as string | undefined;
  sure = signal(false);
  rs = rs; Math = Math;

  table = computed(() => this.dataTable || 'u' + this.menuId());
  info = computed(() => (this.dataTable ? INFO[this.dataTable] : undefined));
  menuIndex = computed(() => (this.dataTable ? -1 : this.store.settings().menus.findIndex(m => m.id === this.menuId())));
  missing = computed(() => !this.dataTable && this.menuIndex() < 0);
  title = computed(() => this.info()?.title || this.store.settings().menus[this.menuIndex()]?.label || 'My menu');
  sp = computed(() => SPROUT_FOR[this.info()?.route || 'menu'] || SPROUT_FOR['menu']);
  saveTot = computed(() => {
    const r = this.store.rows<any>('r-save-');
    return { target: r.reduce((a, x) => a + (+x.target || 0), 0), saved: r.reduce((a, x) => a + (+x.saved || 0), 0) };
  });

  rename(e: Event) {
    const v = (e.target as HTMLInputElement).value.trim();
    if (v) this.store.editSettings(s => s.menus[this.menuIndex()].label = v);
  }
  remove() {
    if (!this.sure()) { this.sure.set(true); return; }
    const id = this.menuId();
    this.store.rows('r-u' + id + '-').forEach(r => this.store.del(r.id));
    this.store.editSettings(s => {
      s.menus = s.menus.filter(m => m.id !== id);
      if (Array.isArray(s.nav)) s.nav = s.nav.filter(k => k !== 'menu/' + id);
      delete s.cols['u' + id];
    });
    this.router.navigateByUrl('/more');
  }
}
