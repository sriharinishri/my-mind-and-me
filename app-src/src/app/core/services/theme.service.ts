import { Injectable, signal, effect } from '@angular/core';

export type ThemeKey = 'plum' | 'burgundy';

export interface Theme {
  key: ThemeKey;
  label: string;
  /** Three swatch colours shown on the switch. */
  swatch: [string, string, string];
  /** Browser bar colour on phones. */
  bar: string;
}

export const THEMES: Theme[] = [
  { key: 'plum', label: 'Plum', swatch: ['#2C1B2F', '#5E3A5C', '#B47A9A'], bar: '#5E3A5C' },
  { key: 'burgundy', label: 'Burgundy', swatch: ['#000000', '#6D001A', '#FFFFFF'], bar: '#6D001A' },
];

const LS_THEME = 'my-mind-and-me-theme';

/** Colour theme for this device. Colours live in styles.css under :root[data-theme]. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly themes = THEMES;
  readonly current = signal<ThemeKey>(this.load());

  constructor() {
    effect(() => {
      const t = THEMES.find(x => x.key === this.current()) ?? THEMES[0];
      document.documentElement.dataset['theme'] = t.key;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t.bar);
      try { localStorage.setItem(LS_THEME, t.key); } catch { /* private mode */ }
    });
  }

  set(key: ThemeKey) { this.current.set(key); }

  /** Switch to the next theme (used by the quick toggle). */
  toggle() {
    const i = THEMES.findIndex(t => t.key === this.current());
    this.current.set(THEMES[(i + 1) % THEMES.length].key);
  }

  private load(): ThemeKey {
    try { const v = localStorage.getItem(LS_THEME); if (THEMES.some(t => t.key === v)) return v as ThemeKey; } catch { /* ignore */ }
    return 'plum';
  }
}
