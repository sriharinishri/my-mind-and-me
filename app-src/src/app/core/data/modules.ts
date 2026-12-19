/** Every menu in the app: route, label, colour and icon. */

export interface AppModule {
  key: string;          // route path ('' for home)
  label: string;        // short label for the bottom bar
  name?: string;        // full name when it differs
  desc: string;
  light: string;        // pastel colour, light mode
  dark: string;         // pastel colour, dark mode
  icon: string;         // SVG path data, 24×24 stroke icon
  custom?: boolean;
}

const I = {
  home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',
  diary: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M9 9h6M9 13h6"/>',
  todo: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="m8 12 3 3 5-6"/>',
  cycle: '<path d="M12 3c3 4.5 6 8 6 11a6 6 0 0 1-12 0c0-3 3-6.5 6-11z"/>',
  events: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  board: '<rect x="4" y="4" width="7" height="9" rx="2"/><rect x="13" y="4" width="7" height="6" rx="2"/><rect x="4" y="15" width="7" height="5" rx="2"/><rect x="13" y="12" width="7" height="8" rx="2"/>',
  more: '<circle cx="6" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18" cy="12" r="1.6"/>',
  fitness: '<path d="M6 7v10M3 9.5v5M18 7v10M21 9.5v5M6 12h12"/>',
  money: '<rect x="3" y="6" width="18" height="12" rx="3"/><circle cx="12" cy="12" r="2.5"/>',
  analytics: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  manifest: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
  gratitude: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  selfcare: '<circle cx="12" cy="12" r="3.5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
  savings: '<path d="M8 4h8M9 4v3c-3 1-4 3-4 6v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5c0-3-1-5-4-6V4"/><path d="M12 11v5M10 13.5h4"/>',
  wishlist: '<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M3 9h18M12 9v11M12 9c-2-4-6-4-6-1.5S9 9 12 9zM12 9c2-4 6-4 6-1.5S15 9 12 9z"/>',
  books: '<path d="M4 5h5v15H4zM10 5h5v15h-5z"/><path d="m16 6 4-1 3 14-4 1z"/>',
  notes: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  documents: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>',
  settings: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  custom: '<path d="m12 4 2.4 5 5.6.6-4.2 3.8 1.2 5.6L12 16.3 7 19l1.2-5.6L4 9.6 9.6 9z"/>',
};
export const ICONS: Record<string, string> = I;

export const MODULES: AppModule[] = [
  { key: '', label: 'Home', desc: 'Your day at a glance', light: '#dcf1fd', dark: '#16384b', icon: I.home },
  { key: 'diary', label: 'Diary', desc: 'Daily, monthly and yearly pages', light: '#e7dcf8', dark: '#33264d', icon: I.diary },
  { key: 'todo', label: 'To-do', desc: 'Daily, weekly and long-term tasks', light: '#d3ebfb', dark: '#1a3446', icon: I.todo },
  { key: 'cycle', label: 'Cycle', desc: 'Periods, weight and body sizes', light: '#efe8fb', dark: '#2e2645', icon: I.cycle },
  { key: 'events', label: 'Events', desc: 'Birthdays, shoots, functions, reminders', light: '#dcf1fd', dark: '#16384b', icon: I.events },
  { key: 'board', label: 'Vision', name: 'Vision board', desc: 'Your Pinterest-style dream board', light: '#e7dcf8', dark: '#33264d', icon: I.board },
  { key: 'fitness', label: 'Fitness', name: 'Fitness & health', desc: 'Gym, weight, diet, body sizes, health', light: '#d3ebfb', dark: '#1a3446', icon: I.fitness },
  { key: 'money', label: 'Money', desc: 'Spending, income and savings', light: '#e2e4fb', dark: '#262a4a', icon: I.money },
  { key: 'analytics', label: 'Insights', name: 'Insights & analytics', desc: 'Weekly, monthly and yearly comparisons', light: '#dcf1fd', dark: '#16384b', icon: I.analytics },
  { key: 'manifest', label: 'Manifest', name: 'Manifestation', desc: 'Goals and affirmations', light: '#efe8fb', dark: '#2e2645', icon: I.manifest },
  { key: 'gratitude', label: 'Gratitude', desc: 'Three good things a day', light: '#d3ebfb', dark: '#1a3446', icon: I.gratitude },
  { key: 'selfcare', label: 'Self-care', desc: 'Skin, hair and me-time routine', light: '#e7dcf8', dark: '#33264d', icon: I.selfcare },
  { key: 'savings', label: 'Savings', desc: 'Saving goals with progress', light: '#dcf1fd', dark: '#16384b', icon: I.savings },
  { key: 'wishlist', label: 'Wishlist', desc: 'Things to buy or do someday', light: '#efe8fb', dark: '#2e2645', icon: I.wishlist },
  { key: 'books', label: 'Books', name: 'Books & movies', desc: 'Read and watch lists', light: '#e2e4fb', dark: '#262a4a', icon: I.books },
  { key: 'notes', label: 'Notes', desc: 'Free notes and ideas', light: '#d3ebfb', dark: '#1a3446', icon: I.notes },
  { key: 'documents', label: 'Docs', name: 'Documents', desc: 'Where each document is kept', light: '#dcf1fd', dark: '#16384b', icon: I.documents },
  { key: 'settings', label: 'Settings', desc: 'Name, backup, install', light: '#d3ebfb', dark: '#1a3446', icon: I.settings },
];
export const MORE: AppModule = { key: 'more', label: 'More', desc: 'All menus', light: '#e2e4fb', dark: '#262a4a', icon: I.more };
export const DEFAULT_NAV = ['', 'diary', 'todo', 'cycle', 'events', 'board'];
export const MAX_SAVED_NAV = 12;
