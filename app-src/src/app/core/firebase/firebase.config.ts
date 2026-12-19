import { FirebaseOptions } from 'firebase/app';

/**
 * Your Firebase project's web settings.
 *
 * Firebase console → Project settings → General → Your apps → Web app → "SDK setup and configuration" → Config.
 * Paste the values below. These are public identifiers, not passwords: access is protected
 * by sign-in and by the database rules in app-src/firestore.rules.
 *
 * While this is null the app runs on this device only, with no sign-in.
 */
export const FIREBASE_CONFIG: FirebaseOptions | null = null;

/**
 * Phone-number sign-in sends an SMS code. Firebase charges for SMS, so it needs the
 * pay-as-you-go (Blaze) plan. Switch this to true after enabling "Phone" in
 * Authentication → Sign-in method.
 */
export const PHONE_SIGN_IN = false;
