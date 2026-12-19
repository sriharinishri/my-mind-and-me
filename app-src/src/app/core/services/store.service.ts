import { Injectable, computed, signal } from '@angular/core';
import { FitSettings, Settings } from '../data/models';
import { TASK_TYPES } from '../data/constants';
import { clone, getP, setP } from '../util/format';

const LS = 'my-mind-and-me-v1';
const LS_STAMPS = 'my-mind-and-me-v1-stamps';   // when each entry last changed (for cloud sync)

/** Empty shape for a document that does not exist yet. */
const blank = (id: string): any =>
  id.startsWith('d-') ? { date: id.slice(2) } : id.startsWith('m-') ? { month: id.slice(2) } : id.startsWith('y-') ? { year: id.slice(2) } : {};

/** Old single-file app used different menu keys. */
const NAV_RENAME: Record<string, string> = { home: '', fit: 'fitness', grat: 'gratitude', care: 'selfcare', save: 'savings', wish: 'wishlist', docs: 'documents', health: 'fitness', tasks: 'todo' };

/**
 * The one place data lives. Every entry is a small JSON document saved in this
 * browser (localStorage). Components read through signals, so the screen updates
 * as soon as something is saved. When signed in, SyncService copies every change to the cloud.
 */
@Injectable({ providedIn: 'root' })
export class Store {
  readonly docs = signal<Record<string, any>>(this.load());
  readonly status = signal('Saved on this device');
  private timer: any;
  /** Last-change time per entry, so the newest copy wins when syncing. */
  private stamps: Record<string, number> = this.loadStamps();
  private listeners: ((id: string) => void)[] = [];

  readonly settings = computed<Settings>(() => {
    const s = clone(this.docs()['settings'] || {});
    s.routine ||= []; s.custom ||= []; s.cols ||= {}; s.affirm ||= []; s.care ||= []; s.menus ||= [];
    s.taskTypes = s.taskTypes?.length ? s.taskTypes : [...TASK_TYPES];
    s.dismissed ||= {};
    return s;
  });
  readonly fit = computed<FitSettings>(() => {
    const f = clone(this.docs()['fit'] || {});
    f.rules ||= []; f.plan ||= {};
    return f;
  });

  constructor() {
    this.migrateNav();
    addEventListener('storage', e => { if (e.key === LS) { this.docs.set(this.load()); this.stamps = this.loadStamps(); } });
  }

  /* ---------- read ---------- */
  get(id: string): any { return this.docs()[id]; }
  doc(id: string): any { return this.docs()[id] ?? blank(id); }
  /** All documents whose key starts with prefix, with their id attached. */
  rows<T = any>(prefix: string): (T & { id: string })[] {
    const d = this.docs();
    return Object.keys(d).filter(k => k.startsWith(prefix)).map(k => ({ id: k, ...d[k] }));
  }
  val(id: string, path: string) { return getP(this.doc(id), path); }

  /* ---------- write ---------- */
  put(id: string, data: any) {
    const { id: _drop, ...clean } = data ?? {};
    this.docs.update(d => ({ ...d, [id]: clean }));
    this.changed(id);
  }
  del(id: string) {
    this.docs.update(d => { const n = { ...d }; delete n[id]; return n; });
    this.changed(id);
  }
  /** Set one field (dotted path) on a document. */
  patch(id: string, path: string, value: unknown) {
    const o = clone(this.doc(id));
    setP(o, path, value);
    this.put(id, o);
  }
  /** Change a document with a function. */
  edit(id: string, fn: (o: any) => void) {
    const o = clone(this.doc(id));
    fn(o);
    this.put(id, o);
  }
  editSettings(fn: (s: Settings) => void) { const s = clone(this.settings()); fn(s); this.put('settings', s); }
  editFit(fn: (f: FitSettings) => void) { const f = clone(this.fit()); fn(f); this.put('fit', f); }

  /* ---------- sync hooks (used by SyncService) ---------- */
  /** Call fn with the entry id every time something changes on this device. */
  onLocalChange(fn: (id: string) => void) { this.listeners.push(fn); }
  stamp(id: string): number { return this.stamps[id] || 0; }
  /** Ids of every entry this device knows, including deleted ones. */
  knownIds(): string[] { return [...new Set([...Object.keys(this.docs()), ...Object.keys(this.stamps)])]; }
  /** Apply a newer copy that came from the cloud (null = deleted). Does not echo back. */
  applyRemote(id: string, data: any | null, stamp: number) {
    if (stamp <= this.stamp(id)) return;
    this.stamps[id] = stamp;
    this.docs.update(d => { const n = { ...d }; if (data === null) delete n[id]; else n[id] = data; return n; });
    this.persist();
  }
  /** Remove everything from this device (after signing out). */
  clearDevice() {
    clearTimeout(this.timer);
    this.docs.set({}); this.stamps = {};
    localStorage.removeItem(LS); localStorage.removeItem(LS_STAMPS);
  }

  private changed(id: string) {
    this.stamps[id] = Date.now();
    this.persist();
    this.listeners.forEach(f => f(id));
  }

  /* ---------- saving ---------- */
  private loadStamps(): Record<string, number> {
    try { return JSON.parse(localStorage.getItem(LS_STAMPS) || '{}'); } catch { return {}; }
  }
  private load(): Record<string, any> {
    try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch { return {}; }
  }
  private persist() {
    clearTimeout(this.timer);
    this.status.set('Saving…');
    this.timer = setTimeout(() => {
      try { localStorage.setItem(LS, JSON.stringify(this.docs())); localStorage.setItem(LS_STAMPS, JSON.stringify(this.stamps)); this.status.set('Saved on this device'); }
      catch { this.status.set('Could not save. The device storage may be full: remove some photos.'); }
    }, 250);
  }

  /* ---------- backup ---------- */
  backupBlob() {
    return new Blob([JSON.stringify({ app: 'my-mind-and-me', saved: new Date().toISOString(), docs: this.docs() }, null, 1)], { type: 'application/json' });
  }
  async restore(file: File) {
    const o = JSON.parse(await file.text());
    if (!o || o.app !== 'my-mind-and-me' || typeof o.docs !== 'object') throw new Error('Not a My Mind & Me backup');
    this.docs.update(d => ({ ...d, ...o.docs }));
    Object.keys(o.docs).forEach(id => this.changed(id));
  }

  private migrateNav() {
    const s = this.docs()['settings'];
    if (!s || s.migNav) return;
    if (Array.isArray(s.nav)) s.nav = s.nav.map((k: string) => (k.startsWith('u-') ? 'menu/' + k.slice(2) : NAV_RENAME[k] ?? k)).filter((k: string, i: number, a: string[]) => a.indexOf(k) === i);
    this.put('settings', { ...s, migNav: true });
  }
}
