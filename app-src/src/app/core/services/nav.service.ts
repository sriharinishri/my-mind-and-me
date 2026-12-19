import { Injectable, computed, inject, signal } from '@angular/core';
import { Location } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { Store } from './store.service';
import { AppModule, DEFAULT_NAV, MAX_SAVED_NAV, MODULES, MORE } from '../data/modules';

/** Menus, the bottom bar and the Back button. */
@Injectable({ providedIn: 'root' })
export class NavService {
  private store = inject(Store);
  private router = inject(Router);
  private location = inject(Location);
  private width = signal(innerWidth);
  private depth = 0;
  readonly current = signal('');

  /** Built-in menus plus the ones you made yourself. */
  readonly modules = computed<AppModule[]>(() => [
    ...MODULES,
    ...this.store.settings().menus.map(m => ({ key: 'menu/' + m.id, label: m.label || 'My menu', desc: 'Your own menu', light: '#f2e1ea', dark: '#3a1c2d', icon: '', custom: true })),
  ]);
  /** Phones show 6, tablets 8, laptops 10, big screens 12. */
  readonly maxShown = computed(() => { const w = this.width(); return w < 600 ? 6 : w < 900 ? 8 : w < 1200 ? 10 : 12; });
  readonly pinned = computed(() => {
    const s = this.store.settings(), keys = this.modules().map(m => m.key);
    return (Array.isArray(s.nav) ? s.nav : DEFAULT_NAV).filter((k, i, a) => keys.includes(k) && a.indexOf(k) === i).slice(0, MAX_SAVED_NAV);
  });
  /** Bottom bar. Vision board and More live on Home's side panel instead. */
  readonly bar = computed(() => this.pinned().filter(k => k !== 'board').slice(0, this.maxShown()).map(k => this.mod(k)!));

  constructor() {
    let t: any;
    addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => this.width.set(innerWidth), 120); });
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(e => {
      this.depth++;
      this.current.set((e as NavigationEnd).urlAfterRedirects.split('?')[0].replace(/^\//, ''));
    });
  }

  mod(key: string) { return key === 'more' ? MORE : this.modules().find(m => m.key === key); }
  /** The menu a route belongs to (book pages belong to Diary). */
  section(path = this.current()) {
    const k = path.startsWith('menu/') ? path : path.split('/')[0];
    return this.mod(k === 'book' ? 'diary' : k) ?? MODULES[0];
  }

  back() { if (this.depth > 1) { this.depth -= 2; this.location.back(); } else this.router.navigateByUrl('/'); }

  togglePin(k: string) {
    this.store.editSettings(s => {
      const n = this.pinned();
      s.nav = n.includes(k) ? n.filter(x => x !== k) : n.length < MAX_SAVED_NAV ? [...n, k] : n;
    });
  }
  move(k: string, by: number) {
    const n = [...this.pinned()], i = n.indexOf(k), j = i + by;
    if (i < 0 || j < 0 || j >= n.length) return;
    [n[i], n[j]] = [n[j], n[i]];
    this.store.editSettings(s => s.nav = n);
  }
  reset() { this.store.editSettings(s => s.nav = [...DEFAULT_NAV]); }
}
