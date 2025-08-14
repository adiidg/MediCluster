import { UserRole } from "./roles.enum";

export type DocumentStatus = 'Pending Verification' | 'Pending Signature' | 'Valid' | 'Invalid';

export interface Document {
    id: string; // Firestore document ID
    patientId: string;
    fileName: string;
    fileURL: string;
    storagePath: string;
    uploadedAt: string; // ISO String
    uploaderId: string;
    uploaderRole: UserRole;
    status: DocumentStatus;
    verifiedBy?: string;
    verifiedAt?: string;
    signedBy?: string;
    signedAt?: string;
    rejectionReason?: string;
    processedBy?: string;
}