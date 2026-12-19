import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Opens the login page first when Firebase is set up and nobody is signed in. */
export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService), router = inject(Router);
  await auth.whenReady();
  return auth.canUseApp() ? true : router.createUrlTree(['/login']);
};

/** Signed-in people skip the login page. */
export const loginGuard: CanActivateFn = async () => {
  const auth = inject(AuthService), router = inject(Router);
  await auth.whenReady();
  return auth.signedIn() ? router.createUrlTree(['/']) : true;
};
