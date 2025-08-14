import { UserRole } from "./roles.enum";

export type VerificationStatus = 'Pending' | 'Verified' | 'Rejected' | 'Unknown';

export interface AppUser {
  id: string; // The Firestore document ID
  email: string;
  username: string;
  profileImage: string;
  bio?: string;
  role: UserRole | null;
  roleVerified: VerificationStatus;
}