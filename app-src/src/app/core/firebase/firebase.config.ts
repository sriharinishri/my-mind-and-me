import { FirebaseOptions } from 'firebase/app';

/**
 * Your Firebase project's web settings.
 *
 * Firebase console → Project settings → General → Your apps → Web app → "SDK setup and configuration" → Config.
 * Paste the values below. These are public identifiers, not passwords: access is protected
 * by sign-in and by the database rules in app-src/firestore.rules.
 *
 * Sign-in is switched on with SIGN_IN_ON below.
 */
const MY_PROJECT: FirebaseOptions = {
  apiKey: 'AIzaSyATN8EQfNgvKlYYR2CEwNUvcc7MJ6FYIAw',
  authDomain: 'my-mind-me17.firebaseapp.com',
  projectId: 'my-mind-me17',
  storageBucket: 'my-mind-me17.firebasestorage.app',
  messagingSenderId: '403848943688',
  appId: '1:403848943688:web:6c5d2c2130876f3ff8207d',
};

/**
 * Sign-in and cloud sync switch. Keep false until, in the Firebase console:
 * Firestore → Rules has the rules from app-src/firestore.rules published, and
 * Authentication → Settings → Authorized domains includes sriharinishri.github.io.
 * Then set true and run npm run deploy.
 */
export const SIGN_IN_ON = false;

export const FIREBASE_CONFIG: FirebaseOptions | null = SIGN_IN_ON ? MY_PROJECT : null;

/**
 * Phone-number sign-in sends an SMS code. Firebase charges for SMS, so it needs the
 * pay-as-you-go (Blaze) plan. Switch this to true after enabling "Phone" in
 * Authentication → Sign-in method.
 */
export const PHONE_SIGN_IN = false;
