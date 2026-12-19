import { Injectable, computed, signal } from '@angular/core';
import type { FirebaseApp } from 'firebase/app';
import type { Auth, ConfirmationResult, RecaptchaVerifier, User } from 'firebase/auth';
import { FIREBASE_CONFIG, PHONE_SIGN_IN } from '../firebase/firebase.config';

const LOCAL_ONLY = 'my-mind-and-me-local-only';

/** Signed-in person, as the app needs it. */
export interface Account { uid: string; email: string | null; phone: string | null; name: string | null; photo: string | null }

/**
 * Sign-in with email + password, Google, or phone number (SMS code), using Firebase Authentication.
 * When Firebase is not set up yet, the app runs on this device only.
 * Firebase code is downloaded only when it is set up, so the app opens fast.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly configured = !!FIREBASE_CONFIG;
  readonly phoneEnabled = this.configured && PHONE_SIGN_IN;
  /** Resolves to the Firebase app (null when not set up). */
  readonly app: Promise<FirebaseApp | null>;
  private auth: Auth | null = null;
  private sdk = () => import('firebase/auth');

  readonly user = signal<Account | null>(null);
  /** False until Firebase has said whether someone is signed in. */
  readonly ready = signal(!this.configured);
  /** The person chose to use the app without an account. */
  readonly localOnly = signal(localStorage.getItem(LOCAL_ONLY) === '1');
  readonly signedIn = computed(() => !!this.user());
  /** Whether the app may open its pages (signed in, or no sign-in needed). */
  readonly canUseApp = computed(() => !this.configured || this.signedIn() || this.localOnly());

  private readyWaiters: (() => void)[] = [];
  private confirmation: ConfirmationResult | null = null;
  private recaptcha: RecaptchaVerifier | null = null;

  constructor() {
    this.app = FIREBASE_CONFIG ? import('firebase/app').then(m => m.initializeApp(FIREBASE_CONFIG!)) : Promise.resolve(null);
    if (FIREBASE_CONFIG) this.start();
  }

  private async start() {
    const [app, m] = await Promise.all([this.app, this.sdk()]);
    this.auth = m.getAuth(app!);
    this.auth.useDeviceLanguage();
    m.onAuthStateChanged(this.auth, u => {
      this.user.set(u ? toAccount(u) : null);
      if (u) this.setLocalOnly(false);
      this.ready.set(true);
      this.readyWaiters.splice(0).forEach(f => f());
    });
  }

  /** Resolves once the sign-in state is known (used by the route guard). */
  whenReady(): Promise<void> {
    return this.ready() ? Promise.resolve() : new Promise(r => this.readyWaiters.push(r));
  }

  useWithoutAccount() { this.setLocalOnly(true); }

  /* ---------- email ---------- */
  async signInEmail(email: string, password: string) { const m = await this.sdk(); await m.signInWithEmailAndPassword(this.need(), email.trim(), password); }
  async signUpEmail(email: string, password: string, name: string) {
    const m = await this.sdk();
    const cred = await m.createUserWithEmailAndPassword(this.need(), email.trim(), password);
    if (name.trim()) { await m.updateProfile(cred.user, { displayName: name.trim() }); this.user.set(toAccount(cred.user)); }
  }
  async resetPassword(email: string) { const m = await this.sdk(); await m.sendPasswordResetEmail(this.need(), email.trim()); }

  /* ---------- Google ---------- */
  async signInGoogle() {
    const m = await this.sdk();
    const provider = new m.GoogleAuthProvider();
    try { await m.signInWithPopup(this.need(), provider); }
    catch (e: any) {
      // Some phones block pop-ups (installed app): go to Google and come back.
      if (e?.code === 'auth/popup-blocked' || e?.code === 'auth/operation-not-supported-in-this-environment') await m.signInWithRedirect(this.need(), provider);
      else throw e;
    }
  }

  /* ---------- phone (SMS code) ---------- */
  /** Sends the SMS code. `buttonId` is the element the invisible reCAPTCHA attaches to. */
  async sendPhoneCode(phone: string, buttonId: string) {
    const m = await this.sdk(), auth = this.need();
    this.recaptcha?.clear();
    this.recaptcha = new m.RecaptchaVerifier(auth, buttonId, { size: 'invisible' });
    this.confirmation = await m.signInWithPhoneNumber(auth, normalisePhone(phone), this.recaptcha);
  }
  async confirmPhoneCode(code: string) {
    if (!this.confirmation) throw { code: 'app/no-code' };
    await this.confirmation.confirm(code.trim());
    this.confirmation = null;
  }

  async signOut() { if (this.auth) { const m = await this.sdk(); await m.signOut(this.auth); } this.setLocalOnly(false); }

  /** A friendly sentence for a Firebase error. */
  message(e: any): string {
    const c: string = e?.code || '';
    const map: Record<string, string> = {
      'auth/invalid-email': 'That email address does not look right.',
      'auth/missing-password': 'Please type your password.',
      'auth/weak-password': 'Use a password with at least 6 characters.',
      'auth/email-already-in-use': 'An account with this email already exists. Sign in instead.',
      'auth/invalid-credential': 'Email or password is not correct.',
      'auth/wrong-password': 'Email or password is not correct.',
      'auth/user-not-found': 'No account with this email yet. Create one instead.',
      'auth/too-many-requests': 'Too many tries. Please wait a few minutes and try again.',
      'auth/network-request-failed': 'No internet connection. Please check and try again.',
      'auth/popup-closed-by-user': 'Google sign-in was closed before it finished.',
      'auth/invalid-phone-number': 'Type your number with the country code, e.g. +91 98765 43210.',
      'auth/invalid-verification-code': 'That code is not correct. Check the SMS and try again.',
      'auth/code-expired': 'That code has expired. Send a new one.',
      'auth/billing-not-enabled': 'Phone sign-in needs the Firebase pay-as-you-go plan.',
      'auth/operation-not-allowed': 'This sign-in method is not switched on in Firebase yet.',
      'auth/unauthorized-domain': 'This website address is not allowed in Firebase yet (Authentication → Settings → Authorized domains).',
      'app/no-code': 'Send the code first.',
    };
    return map[c] || 'Something went wrong. Please try again.';
  }

  private need(): Auth { if (!this.auth) throw { code: 'app/not-configured' }; return this.auth; }
  private setLocalOnly(on: boolean) { this.localOnly.set(on); on ? localStorage.setItem(LOCAL_ONLY, '1') : localStorage.removeItem(LOCAL_ONLY); }
}

function toAccount(u: User): Account {
  return { uid: u.uid, email: u.email, phone: u.phoneNumber, name: u.displayName, photo: u.photoURL };
}

/** "98765 43210" → "+919876543210" (India by default); keeps numbers that already have a country code. */
export function normalisePhone(p: string): string {
  const digits = p.replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) return digits;
  if (digits.length === 10) return '+91' + digits;
  return '+' + digits.replace(/^0+/, '');
}
