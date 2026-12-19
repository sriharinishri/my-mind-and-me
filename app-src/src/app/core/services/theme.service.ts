import { Injectable, signal, effect } from '@angular/core';

export type ThemeKey = 'plum' | 'burgundy' | 'pastel';
export type Mode = 'light' | 'dark';

export interface Theme {
  key: ThemeKey;
  label: string;
  /** Accent colour in light and dark mode (icons, buttons, charts). */
  light: string;
  dark: string;
}

export const THEMES: Theme[] = [
  { key: 'plum', label: 'Purple', light: '#5E3A5C', dark: '#c99bc6' },
  { key: 'burgundy', label: 'Red', light: '#6D001A', dark: '#ff5c7a' },
  { key: 'pastel', label: 'Pastel', light: '#4a3a8a', dark: '#b9a8f0' },
];

const LS_THEME = 'my-mind-and-me-theme';
const LS_MODE = 'my-mind-and-me-mode';

/**
 * Accent colour (Purple, Red or Pastel) and light / dark mode for this device.
 * The colours live in styles.css under html[data-theme] and html[data-mode].
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly themes = THEMES;
  readonly current = signal<ThemeKey>(this.loadTheme());
  readonly mode = signal<Mode>(this.loadMode());

  constructor() {
    effect(() => {
      const t = this.theme(), m = this.mode(), html = document.documentElement;
      html.dataset['theme'] = t.key;
      html.dataset['mode'] = m;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', m === 'dark' ? '#000000' : '#ffffff');
      try { localStorage.setItem(LS_THEME, t.key); localStorage.setItem(LS_MODE, m); } catch { /* private mode */ }
    });
  }

  theme(): Theme { return THEMES.find(x => x.key === this.current()) ?? THEMES[0]; }
  set(key: ThemeKey) { this.current.set(key); }
  setMode(m: Mode) { this.mode.set(m); }

  /** Next accent colour (top-bar dot). */
  toggle() {
    const i = THEMES.findIndex(t => t.key === this.current());
    this.current.set(THEMES[(i + 1) % THEMES.length].key);
  }
  /** Light ⇄ dark (top-bar sun / moon). */
  toggleMode() { this.mode.set(this.mode() === 'dark' ? 'light' : 'dark'); }

  private loadTheme(): ThemeKey {
    try { const v = localStorage.getItem(LS_THEME); if (THEMES.some(t => t.key === v)) return v as ThemeKey; } catch { /* ignore */ }
    return 'plum';
  }
  /** Saved choice, or the phone / laptop setting the first time. */
  private loadMode(): Mode {
    try { const v = localStorage.getItem(LS_MODE); if (v === 'light' || v === 'dark') return v; } catch { /* ignore */ }
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
}
