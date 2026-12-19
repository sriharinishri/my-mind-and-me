import { Routes } from '@angular/router';
import { authGuard, loginGuard } from './core/guards/auth.guard';

/** One route per menu. Each page loads only when it is opened. All menus need sign-in once Firebase is set up. */
const pages: Routes = [
  { path: '', loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent) },
  { path: 'diary', loadComponent: () => import('./features/diary/diary.component').then(m => m.DiaryComponent) },
  { path: 'book', loadComponent: () => import('./features/diary/book.component').then(m => m.BookComponent) },
  { path: 'todo', loadComponent: () => import('./features/todo/todo.component').then(m => m.TodoComponent) },
  { path: 'cycle', loadComponent: () => import('./features/cycle/cycle.component').then(m => m.CycleComponent) },
  { path: 'events', loadComponent: () => import('./features/events/events.component').then(m => m.EventsComponent) },
  { path: 'board', loadComponent: () => import('./features/board/board.component').then(m => m.BoardComponent) },
  { path: 'fitness', loadComponent: () => import('./features/fitness/fitness.component').then(m => m.FitnessComponent) },
  { path: 'money', loadComponent: () => import('./features/money/money.component').then(m => m.MoneyComponent) },
  { path: 'analytics', loadComponent: () => import('./features/analytics/analytics.component').then(m => m.AnalyticsComponent) },
  { path: 'manifest', loadComponent: () => import('./features/manifest/manifest.component').then(m => m.ManifestComponent) },
  { path: 'gratitude', loadComponent: () => import('./features/gratitude/gratitude.component').then(m => m.GratitudeComponent) },
  { path: 'selfcare', loadComponent: () => import('./features/selfcare/selfcare.component').then(m => m.SelfcareComponent) },
  { path: 'notes', loadComponent: () => import('./features/notes/notes.component').then(m => m.NotesComponent) },
  { path: 'savings', loadComponent: () => import('./features/lists/list-page.component').then(m => m.ListPageComponent), data: { table: 'save' } },
  { path: 'wishlist', loadComponent: () => import('./features/lists/list-page.component').then(m => m.ListPageComponent), data: { table: 'wish' } },
  { path: 'books', loadComponent: () => import('./features/lists/list-page.component').then(m => m.ListPageComponent), data: { table: 'books' } },
  { path: 'documents', loadComponent: () => import('./features/lists/list-page.component').then(m => m.ListPageComponent), data: { table: 'docs' } },
  { path: 'menu/:id', loadComponent: () => import('./features/lists/list-page.component').then(m => m.ListPageComponent) },
  { path: 'more', loadComponent: () => import('./features/more/more.component').then(m => m.MoreComponent) },
  { path: 'settings', loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent) },
];

export const routes: Routes = [
  { path: 'login', canActivate: [loginGuard], loadComponent: () => import('./features/login/login.component').then(m => m.LoginComponent) },
  { path: '', canActivateChild: [authGuard], children: pages },
  { path: '**', redirectTo: '' },
];
