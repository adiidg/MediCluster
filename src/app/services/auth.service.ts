import { inject, Injectable } from '@angular/core';
import {
  Auth,
  user,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  sendEmailVerification,
  User,
  UserCredential,
} from '@angular/fire/auth';
import { from, Observable, tap, map, switchMap, of, lastValueFrom } from 'rxjs';
import { Router } from '@angular/router';

import { UserProfileService } from './user-profile.service';
import { AppUser } from '../interfaces/user.interface';
import { CurrentUserService } from './current-user.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private firebaseAuth = inject(Auth);
  private router = inject(Router);
  private userProfileService = inject(UserProfileService);
  private currentUserService = inject(CurrentUserService);

  user$ = user(this.firebaseAuth);

  register(email: string, password: string, username: string): Observable<UserCredential> {
    return from(createUserWithEmailAndPassword(this.firebaseAuth, email, password)).pipe(
      switchMap((userCredential) =>
        from(updateProfile(userCredential.user, { displayName: username })).pipe(
          switchMap(() => this.userProfileService.createProfileForRegistration(username, email)),
          map(() => userCredential)
        )
      ),
      tap((userCredential) => this.sendEmailForVerification(userCredential.user))
    );
  }

  login(email: string, password: string): Observable<void> {
    return from(signInWithEmailAndPassword(this.firebaseAuth, email, password)).pipe(
      switchMap((userCredential) => from(this.handleAuthSuccess(userCredential.user)))
    );
  }

  async googleSignIn(): Promise<void> {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(this.firebaseAuth, provider);
      await this.handleAuthSuccess(result.user, true);
    } catch (error: any) {
      console.error('Google Sign-in error:', error);
      if (error.code !== 'auth/popup-closed-by-user') {
        alert(`Sign-in error: ${error.message}`);
      }
    }
  }

  /**
   * THIS IS THE REFACTORED AND CORRECTED LOGIC
   * It now finds or creates a user profile and uses that result directly,
   * eliminating the race condition.
   */
  private async handleAuthSuccess(user: User, isGoogleSignIn = false): Promise<void> {
    if (!user.email) {
      throw new Error('User email is not available.');
    }

    let userProfile: AppUser | null = null;

    // First, find or create the user profile document in Firestore
    if (isGoogleSignIn) {
      const existingProfile = await lastValueFrom(this.userProfileService.getProfileByEmail(user.email));
      if (existingProfile) {
        userProfile = existingProfile;
      } else {
        // If it's a new Google user, create their profile and use the newly created object
        userProfile = await lastValueFrom(this.userProfileService.createProfileForRegistration(user.displayName || 'New User', user.email));
      }
    } else {
      // For email/password login, the profile must already exist
      userProfile = await lastValueFrom(this.userProfileService.getProfileByEmail(user.email));
    }

    // Now that we have the definitive profile, set the state and redirect
    if (userProfile) {
      this.currentUserService.setCurrentUser(userProfile);
      if (userProfile.role && userProfile.roleVerified === 'Verified') {
        this.router.navigateByUrl('/dashboard');
      } else {
        this.router.navigateByUrl('/roles');
      }
    } else {
      // This is a failsafe for the rare case where a profile doesn't exist after login
      alert('Could not find user profile. Logging out.');
      await signOut(this.firebaseAuth);
      this.currentUserService.clearCurrentUser();
      this.router.navigateByUrl('/login');
    }
  }

  logout(): Observable<void> {
    return from(signOut(this.firebaseAuth)).pipe(
      tap(() => {
        this.currentUserService.clearCurrentUser();
        this.router.navigate(['/login']);
      })
    );
  }

  forgotPassword(email: string): Observable<void> {
    return from(sendPasswordResetEmail(this.firebaseAuth, email));
  }

  sendEmailForVerification(user: User): void {
    sendEmailVerification(user)
      .then(() => console.log('Verification email sent.'))
      .catch((err: Error) => console.error('Failed to send verification email:', err));
  }
}