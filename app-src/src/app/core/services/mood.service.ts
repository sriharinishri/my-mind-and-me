import { Injectable, computed, inject } from '@angular/core';
import { Store } from './store.service';
import { MOODS, MOOD_COLORS, Mood } from '../data/constants';
import { uid } from '../util/format';

/** How a mood counts in Insights: good days score 5, okay 3, hard 1. */
export type MoodFeel = 5 | 3 | 1;

/** All moods: the built-in ones you kept, plus the ones you added. */
@Injectable({ providedIn: 'root' })
export class MoodService {
  private store = inject(Store);

  /** Every mood that was ever available, so old diary days still show their mood. */
  private known = computed<Mood[]>(() => [...MOODS, ...(this.store.settings().moods || [])]);

  /** The moods shown in the picker. */
  readonly list = computed(() => {
    const hidden = new Set(this.store.settings().hiddenMoods || []);
    return this.known().filter(m => !hidden.has(m.key));
  });

  /** Removed built-in moods, so they can be brought back. */
  readonly hidden = computed(() => MOODS.filter(m => (this.store.settings().hiddenMoods || []).includes(m.key)));

  of(key?: string): Mood | undefined { return key ? this.known().find(m => m.key === key) : undefined; }

  /** Mood keys picked on a diary day. Several can be picked; older days saved only one. */
  keys(o: { mood?: string; moods?: string[] }): string[] { return o.moods?.length ? o.moods : o.mood ? [o.mood] : []; }

  /** Moods picked on a diary day. */
  ofDay(o: { mood?: string; moods?: string[] }): Mood[] { return this.keys(o).map(k => this.of(k)).filter((m): m is Mood => !!m); }

  /** Average 1–5 score of the moods picked on a day, 0 when none. */
  score(o: { mood?: string; moods?: string[] }): number {
    const v = this.ofDay(o).map(m => m.score);
    return v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 : 0;
  }

  /** Turns a mood on or off for a day. 'mood' keeps the first pick for older screens. */
  toggle(docId: string, key: string) {
    const cur = this.keys(this.store.doc(docId));
    const next = cur.includes(key) ? cur.filter(k => k !== key) : [...cur, key];
    this.store.patch(docId, 'moods', next);
    this.store.patch(docId, 'mood', next[0] || '');
  }

  /** Adds a mood; returns false when the name is empty or already in the list. */
  add(label: string, score: MoodFeel): boolean {
    const name = label.trim();
    if (!name || this.list().some(m => m.label.toLowerCase() === name.toLowerCase())) return false;
    const own = this.store.settings().moods || [];
    const mood: Mood = { key: 'u-' + uid(), label: name, score, color: MOOD_COLORS[own.length % MOOD_COLORS.length] };
    this.store.editSettings(s => s.moods = [...own, mood]);
    return true;
  }

  /** Removes a mood from the picker. Days that used it keep it. */
  remove(key: string) {
    this.store.editSettings(s => {
      if (MOODS.some(m => m.key === key)) s.hiddenMoods = [...(s.hiddenMoods || []), key];
      else s.moods = (s.moods || []).filter(m => m.key !== key);
    });
  }

  restore(key: string) { this.store.editSettings(s => s.hiddenMoods = (s.hiddenMoods || []).filter(k => k !== key)); }
}
