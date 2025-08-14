import { Injectable, inject } from '@angular/core';
import {
  Firestore,
  addDoc,
  collection,
  collectionData,
  doc,
  query,
  where,
  getDocs,
  updateDoc,
} from '@angular/fire/firestore';
import { Observable, from, of, switchMap, map, take } from 'rxjs';
import { AppUser } from '../interfaces/user.interface';

@Injectable({
  providedIn: 'root',
})
export class UserProfileService {
  private firestore = inject(Firestore);
  private profilesCollection = collection(this.firestore, 'users');

  getProfiles(): Observable<AppUser[]> {
    return collectionData(this.profilesCollection, { idField: 'id' }) as Observable<AppUser[]>;
  }

  createProfileForRegistration(username: string, email: string): Observable<AppUser> {
    const profileToCreate: Omit<AppUser, 'id'> = {
      username,
      email,
      profileImage: 'assets/darkdefault.png', // Default profile image
      role: null,
      roleVerified: 'Unknown',
      bio: '',
    };
    return from(addDoc(this.profilesCollection, profileToCreate)).pipe(
      map((docRef) => ({ ...profileToCreate, id: docRef.id } as AppUser))
    );
  }

  getProfileByEmail(email: string): Observable<AppUser | null> {
    const q = query(this.profilesCollection, where('email', '==', email));
    return from(getDocs(q)).pipe(
      map((querySnapshot) => {
        if (!querySnapshot.empty) {
          const docData = querySnapshot.docs[0];
          return { id: docData.id, ...docData.data() } as AppUser;
        }
        return null;
      }),
      take(1)
    );
  }

  updateProfileByEmail(email: string, updatedData: Partial<AppUser>): Observable<void> {
    return this.getProfileByEmail(email).pipe(
      switchMap((profile) => {
        if (profile && profile.id) {
          const docRef = doc(this.firestore, `users/${profile.id}`);
          return from(updateDoc(docRef, updatedData));
        }
        return of(undefined);
      })
    );
  }
}