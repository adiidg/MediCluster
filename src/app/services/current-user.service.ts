import { Injectable, inject, signal } from '@angular/core';
import { take } from 'rxjs';
import { UserProfileService } from './user-profile.service';
import { AppUser } from '../interfaces/user.interface';

@Injectable({
  providedIn: 'root',
})
export class CurrentUserService {
  private userProfileService = inject(UserProfileService);
  private readonly localStorageKey = 'currentUserProfile';

  // Signal to hold the current user's state. Accessible throughout the app.
  currentUserSig = signal<AppUser | null>(this.loadFromLocalStorage());

  constructor() {
    // On service initialization, try to load the user from local storage.
    const initialUser = this.loadFromLocalStorage();
    if (initialUser) {
      this.currentUserSig.set(initialUser);
    }
  }

  /**
   * Fetches the user's full profile from Firestore and updates the global state.
   * @param email The user's email.
   * @param onComplete Optional callback to run after the profile is loaded.
   */
  loadCurrentUser(email: string, onComplete?: () => void): void {
    this.userProfileService.getProfileByEmail(email).pipe(take(1)).subscribe({
      next: (profile) => {
        if (profile) {
          this.setCurrentUser(profile);
        } else {
          console.warn(`Attempted to load profile for ${email}, but none was found.`);
          this.clearCurrentUser();
        }
      },
      error: (err) => {
        console.error("Failed to load current user profile", err);
        this.clearCurrentUser();
        onComplete?.();
      },
      complete: () => {
        onComplete?.();
      }
    });
  }

  /**
   * Updates the signal and saves the user profile to local storage.
   */
  setCurrentUser(profile: AppUser): void {
    this.currentUserSig.set(profile);
    this.saveToLocalStorage(profile);
  }

  /**
   * Clears the current user state from the signal and local storage.
   */
  clearCurrentUser(): void {
    this.currentUserSig.set(null);
    this.saveToLocalStorage(null);
  }

  private saveToLocalStorage(profile: AppUser | null): void {
    try {
      if (profile) {
        localStorage.setItem(this.localStorageKey, JSON.stringify(profile));
      } else {
        localStorage.removeItem(this.localStorageKey);
      }
    } catch (e) {
      console.error('Failed to save user profile to local storage:', e);
    }
  }

  private loadFromLocalStorage(): AppUser | null {
    try {
      const storedProfile = localStorage.getItem(this.localStorageKey);
      return storedProfile ? JSON.parse(storedProfile) as AppUser : null;
    } catch (e) {
      console.error('Error parsing user profile from local storage:', e);
      localStorage.removeItem(this.localStorageKey);
      return null;
    }
  }
}