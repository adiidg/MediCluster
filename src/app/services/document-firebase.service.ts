import { Injectable, inject } from '@angular/core';
import {
  Firestore,
  collection,
  addDoc,
  DocumentReference,
  query,
  where,
  orderBy,
  collectionData,
  doc,
  updateDoc
} from '@angular/fire/firestore';
import { from, Observable, throwError } from 'rxjs';

import { Document, DocumentStatus } from '../interfaces/document.interface';
import { CurrentUserService } from './current-user.service';

@Injectable({
  providedIn: 'root'
})
export class DocumentFirebaseService {
  private firestore: Firestore = inject(Firestore);
  private currentUserService = inject(CurrentUserService);
  private documentsCollection = collection(this.firestore, 'documents');

  addDocument(fileName: string, fileURL: string, storagePath: string, patientId: string): Observable<DocumentReference> {
    // ... (this method is unchanged)
    const user = this.currentUserService.currentUserSig();

    if (!user || !user.role) {
      return throwError(() => new Error('User or user role is not defined.'));
    }

    const newDocument: Omit<Document, 'id'> = {
      patientId: patientId,
      fileName: fileName,
      fileURL: fileURL,
      storagePath: storagePath,
      uploadedAt: new Date().toISOString(),
      uploaderId: user.id,
      uploaderRole: user.role,
      status: 'Pending Verification',
    };

    return from(addDoc(this.documentsCollection, newDocument));
  }

  getDocumentsForPatient(patientId: string): Observable<Document[]> {
    // ... (this method is unchanged)
    const q = query(
      this.documentsCollection,
      where('patientId', '==', patientId),
      orderBy('uploadedAt', 'desc')
    );
    return collectionData(q, { idField: 'id' }) as Observable<Document[]>;
  }

  getDocumentsByStatus(status: DocumentStatus): Observable<Document[]> {
    // ... (this method is unchanged)
    const q = query(
      this.documentsCollection,
      where('status', '==', status),
      orderBy('uploadedAt', 'asc')
    );
    return collectionData(q, { idField: 'id' }) as Observable<Document[]>;
  }

  verifyDocument(docId: string, verifierId: string): Observable<void> {
    // ... (this method is unchanged)
    const docRef = doc(this.firestore, `documents/${docId}`);
    const updates: Partial<Document> = {
      status: 'Pending Signature',
      verifiedBy: verifierId,
      verifiedAt: new Date().toISOString(),
      processedBy: verifierId
    };
    return from(updateDoc(docRef, updates));
  }

  rejectDocument(docId: string, rejectorId: string, reason: string): Observable<void> {
    // ... (this method is unchanged)
    const docRef = doc(this.firestore, `documents/${docId}`);
    const updates: Partial<Document> = {
      status: 'Invalid',
      rejectionReason: reason,
      processedBy: rejectorId
    };
    return from(updateDoc(docRef, updates));
  }

  /**
   * NEW METHOD
   * Updates a document's status to 'Valid'.
   */
  signDocument(docId: string, signerId: string): Observable<void> {
    const docRef = doc(this.firestore, `documents/${docId}`);
    const updates: Partial<Document> = {
      status: 'Valid',
      signedBy: signerId,
      signedAt: new Date().toISOString(),
      processedBy: signerId
    };
    return from(updateDoc(docRef, updates));
  }
}