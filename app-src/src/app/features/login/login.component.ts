import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { SproutComponent } from '../../shared/sprout/sprout.component';
import { StickerComponent } from '../../shared/stickers/sticker.component';

type Mode = 'signin' | 'signup' | 'reset';
type Way = 'email' | 'phone';

/** Sign in or create an account: email + password, Google, or phone number. */
@Component({
  selector: 'app-login',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SproutComponent, StickerComponent],
  template: `
    <div class="login">
      <app-sticker class="ls ls1" name="heart" [tilt]="true" />
      <app-sticker class="ls ls2" name="star" [tilt]="true" />
      <app-sticker class="ls ls3" name="glass" [tilt]="true" />
      <app-sticker class="ls ls4" name="book" [tilt]="true" />

      <section class="login-card">
        <app-sprout pose="heart" [say]="mode() === 'signup' ? 'Nice to meet you!' : 'Welcome back!'" />
        <h1 class="brand-title">My Mind &amp; Me</h1>
        <p class="muted">Your cute little diary, saved to your account and open on every phone and laptop.</p>

        @if (!auth.configured) {
          <div class="note">
            <b>Online sign-in is not switched on yet.</b>
            For now your diary is saved on this device. Once the Firebase project is connected you can sign in here.
          </div>
        } @else {
          @if (auth.phoneEnabled) {
            <div class="seg sm" role="tablist" aria-label="Sign in with">
              <button type="button" role="tab" [attr.aria-selected]="way() === 'email'" (click)="setWay('email')">Email</button>
              <button type="button" role="tab" [attr.aria-selected]="way() === 'phone'" (click)="setWay('phone')">Phone number</button>
            </div>
          }

          @if (way() === 'email') {
            @if (mode() === 'signup') {
              <label class="f" for="lg-name">Your name</label>
              <input id="lg-name" [value]="name()" (input)="name.set(v($event))" autocomplete="name" placeholder="What should I call you?">
            }
            <label class="f" for="lg-email">Email</label>
            <input id="lg-email" type="email" [value]="email()" (input)="email.set(v($event))" (keydown.enter)="go()" autocomplete="email" inputmode="email" placeholder="you@example.com">
            @if (mode() !== 'reset') {
              <label class="f" for="lg-pass">Password</label>
              <div class="pw">
                <input id="lg-pass" [type]="showPw() ? 'text' : 'password'" [value]="password()" (input)="password.set(v($event))" (keydown.enter)="go()"
                  [attr.autocomplete]="mode() === 'signup' ? 'new-password' : 'current-password'" placeholder="At least 6 characters">
                <button type="button" class="sm" (click)="showPw.set(!showPw())" [attr.aria-pressed]="showPw()">{{ showPw() ? 'Hide' : 'Show' }}</button>
              </div>
            }
            <button type="button" class="p full big" (click)="go()" [disabled]="busy()">
              {{ busy() ? 'Please wait…' : mode() === 'signin' ? 'Sign in' : mode() === 'signup' ? 'Create my account' : 'Send reset link' }}
            </button>
            <div class="lg-links">
              @if (mode() === 'signin') {
                <button type="button" class="link" (click)="setMode('reset')">Forgot password?</button>
                <button type="button" class="link" (click)="setMode('signup')">New here? Create an account</button>
              } @else {
                <button type="button" class="link" (click)="setMode('signin')">I already have an account</button>
              }
            </div>
          } @else {
            <label class="f" for="lg-phone">Phone number</label>
            <input id="lg-phone" type="tel" [value]="phone()" (input)="phone.set(v($event))" autocomplete="tel" inputmode="tel" placeholder="+91 98765 43210" [disabled]="codeSent()">
            @if (codeSent()) {
              <label class="f" for="lg-code">6-digit code from the SMS</label>
              <input id="lg-code" [value]="code()" (input)="code.set(v($event))" (keydown.enter)="confirmCode()" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="123456">
              <button type="button" class="p full big" (click)="confirmCode()" [disabled]="busy()">{{ busy() ? 'Checking…' : 'Sign in' }}</button>
              <button type="button" class="link" (click)="codeSent.set(false)">Use a different number</button>
            } @else {
              <button id="lg-send" type="button" class="p full big" (click)="sendCode()" [disabled]="busy()">{{ busy() ? 'Sending…' : 'Send code' }}</button>
            }
          }

          @if (msg()) { <p class="lg-msg" [class.ok]="ok()" role="status">{{ msg() }}</p> }

          <div class="or"><span>or</span></div>
          <button type="button" class="full big google" (click)="google()" [disabled]="busy()">
            <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M45 24.5c0-1.6-.1-2.8-.4-4H24v7.6h11.9c-.5 3-2.4 5.6-5.2 7.3l8.1 6.2C43.5 37.4 45 31.5 45 24.5z"/><path fill="#34A853" d="M24 46c6 0 11-2 14.7-5.4l-8.1-6.2c-2.2 1.5-5 2.4-8.6 2.4-6.6 0-12.2-4.4-14.2-10.4L-.6 32.6C3 40.6 12.8 46 24 46z"/><path fill="#FBBC05" d="M9.8 26.4c-.5-1.5-.8-3-.8-4.4s.3-3 .8-4.4L1.4 11.4C.5 14.6 0 18.2 0 22s.5 7.4 1.4 10.6z"/><path fill="#EA4335" d="M24 9.2c3.5 0 6.6 1.2 9 3.5l7-7C35 1.9 30 0 24 0 12.8 0 3 5.4-.6 13.4l8.4 6.2C9.8 13.6 15.4 9.2 24 9.2z"/></svg>
            Continue with Google
          </button>
          @if (!auth.phoneEnabled) { <p class="muted small center">Phone-number sign-in is coming soon.</p> }
        }

        <button type="button" class="link local" (click)="local()">Use without an account (saves on this device only)</button>
      </section>
    </div>
  `,
})
export class LoginComponent {
  auth = inject(AuthService);
  private router = inject(Router);

  mode = signal<Mode>('signin');
  way = signal<Way>('email');
  name = signal(''); email = signal(''); password = signal(''); showPw = signal(false);
  phone = signal(''); code = signal(''); codeSent = signal(false);
  busy = signal(false); msg = signal(''); ok = signal(false);

  v(e: Event) { return (e.target as HTMLInputElement).value; }
  setMode(m: Mode) { this.mode.set(m); this.say(''); }
  setWay(w: Way) { this.way.set(w); this.say(''); }

  async go() {
    const email = this.email().trim();
    if (!email) return this.say('Please type your email.');
    if (this.mode() !== 'reset' && this.password().length < 6) return this.say('Use a password with at least 6 characters.');
    await this.run(async () => {
      if (this.mode() === 'signin') await this.auth.signInEmail(email, this.password());
      else if (this.mode() === 'signup') await this.auth.signUpEmail(email, this.password(), this.name());
      else { await this.auth.resetPassword(email); this.say('Check your email for a link to set a new password.', true); return; }
      this.enter();
    });
  }
  async google() { await this.run(async () => { await this.auth.signInGoogle(); if (this.auth.signedIn()) this.enter(); }); }
  async sendCode() {
    if (this.phone().replace(/\D/g, '').length < 10) return this.say('Type your full phone number.');
    await this.run(async () => { await this.auth.sendPhoneCode(this.phone(), 'lg-send'); this.codeSent.set(true); this.say('Code sent. Check your SMS.', true); });
  }
  async confirmCode() {
    if (this.code().trim().length < 6) return this.say('Type the 6-digit code.');
    await this.run(async () => { await this.auth.confirmPhoneCode(this.code()); this.enter(); });
  }
  local() { this.auth.useWithoutAccount(); this.enter(); }

  private enter() { this.router.navigateByUrl('/'); }
  private say(m: string, good = false) { this.msg.set(m); this.ok.set(good); }
  private async run(fn: () => Promise<void>) {
    this.busy.set(true); this.say('');
    try { await fn(); } catch (e) { this.say(this.auth.message(e)); } finally { this.busy.set(false); }
  }
}
