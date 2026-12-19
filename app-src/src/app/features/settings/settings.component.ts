import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '../../core/services/store.service';
import { AuthService } from '../../core/services/auth.service';
import { SyncService } from '../../core/services/sync.service';
import { ThemeService } from '../../core/services/theme.service';
import { EventsService } from '../../core/services/events.service';
import { today } from '../../core/util/dates';
import { BindDirective } from '../../shared/bind.directive';
import { HeroComponent } from '../../shared/ui.components';
import { SPROUT_FOR } from '../../shared/sprout/sprout-art';

/** Account and sync, name, backup / restore, install and notifications. */
@Component({
  selector: 'app-settings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BindDirective, HeroComponent],
  template: `
    <app-hero title="Settings" sub="Make it yours." [pose]="sp[0]" [say]="sp[1]" />
    <div class="grid c2">
      <!-- account and cloud sync -->
      <section class="card account">
        <h3>My account</h3>
        @if (auth.user(); as u) {
          <div class="acc">
            @if (u.photo) { <img [src]="u.photo" alt="" referrerpolicy="no-referrer"> } @else { <span class="acc-av">{{ (u.name || u.email || u.phone || '?')[0].toUpperCase() }}</span> }
            <div><b>{{ u.name || 'Signed in' }}</b><span>{{ u.email || u.phone }}</span></div>
          </div>
          <p class="small"><span class="chip lo">☁ {{ sync.status() || 'Connecting…' }}</span></p>
          <p class="muted small">Every entry is saved to your account and shows up on every phone and laptop you sign in on, even after working offline.</p>
          <div class="row">
            <button type="button" (click)="signOut(false)">Sign out</button>
            @if (confirmClear()) {
              <button type="button" class="danger" (click)="signOut(true)">Yes, sign out and remove from this device</button>
              <button type="button" (click)="confirmClear.set(false)">Cancel</button>
            } @else {
              <button type="button" class="danger" (click)="confirmClear.set(true)">Sign out and remove from this device</button>
            }
          </div>
          <p class="muted small">Removing from this device does not delete anything from your account.</p>
        } @else if (auth.configured) {
          <p class="muted small">You are using the app without an account, so entries stay on this device only. Sign in to save them to your account and use them everywhere. What you wrote here will be uploaded.</p>
          <button type="button" class="p" (click)="goLogin()">Sign in or create an account</button>
        } @else {
          <p class="muted small">Online accounts are not switched on yet, so entries are saved on this device only. Download a backup now and then.</p>
        }
      </section>

      <section class="card">
        <h3>Personalise</h3>
        <label class="f" for="st-n">Your name</label>
        <input id="st-n" appBind="settings" path="name" placeholder="What should I call you?">
        <label class="f" id="st-th">Colour</label>
        <div class="themes" role="radiogroup" aria-labelledby="st-th">
          @for (t of theme.themes; track t.key) {
            <button type="button" role="radio" [attr.aria-checked]="theme.current() === t.key" [class.on]="theme.current() === t.key" (click)="theme.set(t.key)">
              <span class="sw"><i [style.background]="theme.mode() === 'dark' ? t.dark : t.light"></i></span>{{ t.label }}
            </button>
          }
        </div>
        <label class="f" id="st-md">Light or dark</label>
        <div class="themes" role="radiogroup" aria-labelledby="st-md">
          <button type="button" role="radio" [attr.aria-checked]="theme.mode() === 'light'" [class.on]="theme.mode() === 'light'" (click)="theme.setMode('light')">☀ Light</button>
          <button type="button" role="radio" [attr.aria-checked]="theme.mode() === 'dark'" [class.on]="theme.mode() === 'dark'" (click)="theme.setMode('dark')">☾ Dark</button>
        </div>
        <label class="f">Saving</label>
        <p>{{ store.status() }}</p>
        @if (canInstall()) { <button type="button" class="p" (click)="install()">Install as an app</button> }
        <label class="f">Event notifications</label>
        @switch (events.notifyState()) {
          @case ('granted') { <p class="ok small">On. They show when the app is open on a reminder day.</p> }
          @case ('denied') { <p class="muted small">Blocked in this browser's site settings.</p> }
          @case ('unsupported') { <p class="muted small">This browser can't show notifications. Reminders still show at the top of the app.</p> }
          @default { <button type="button" (click)="events.askNotifications()">Turn on notifications</button> }
        }
      </section>
      <section class="card">
        <h3>Backup</h3>
        <p class="muted small">Download a copy of everything as a file, and restore it any time.</p>
        <div class="row">
          <button type="button" class="p" (click)="backup()">Download backup</button>
          <label class="btn" for="restore">Restore from backup</label>
          <input id="restore" type="file" accept="application/json,.json" class="vh" (change)="restore($event)">
        </div>
        @if (msg()) { <p class="small" role="status">{{ msg() }}</p> }
      </section>
    </div>
  `,
})
export class SettingsComponent {
  store = inject(Store);
  auth = inject(AuthService);
  sync = inject(SyncService);
  private router = inject(Router);
  confirmClear = signal(false);

  async signOut(clear: boolean) {
    await this.auth.signOut();
    if (clear) this.store.clearDevice();
    this.router.navigateByUrl('/login');
  }
  goLogin() { this.auth.signOut(); this.router.navigateByUrl('/login'); }
  events = inject(EventsService);
  sp = SPROUT_FOR['settings'];
  msg = signal('');
  private prompt: any = (window as any).__pwaPrompt;
  theme = inject(ThemeService);
  canInstall = signal(!!this.prompt);

  backup() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(this.store.backupBlob());
    a.download = `my-mind-and-me-backup-${today()}.json`;
    document.body.append(a); a.click(); a.remove();
    this.msg.set('Backup downloaded.');
  }
  async restore(e: Event) {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (!f) return;
    try { await this.store.restore(f); this.msg.set('Restored. Your entries are back.'); }
    catch { this.msg.set('That file is not a My Mind & Me backup.'); }
  }
  async install() { await this.prompt?.prompt(); this.canInstall.set(false); }
}
