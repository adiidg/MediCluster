import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { MatIconModule } from '@angular/material/icon';

// Services
import { DocumentFirebaseService } from '../../../../services/document-firebase.service';
import { DialogService } from '../../../../services/dialog.service';
import { CurrentUserService } from '../../../../services/current-user.service';

// Interfaces
import { Document } from '../../../../interfaces/document.interface';

// Components
import { DocumentListComponent } from '../document-list/document-list.component';

@Component({
  selector: 'app-doctor-dashboard',
  standalone: true,
  imports: [CommonModule, DocumentListComponent, MatIconModule],
  templateUrl: './doctor-dashboard.component.html',
  styleUrls: ['./doctor-dashboard.component.scss']
})
export class DoctorDashboardComponent implements OnInit {
  private documentService = inject(DocumentFirebaseService);
  private dialogService = inject(DialogService);
  private currentUserService = inject(CurrentUserService);

  pendingDocs = signal<Document[]>([]);
  isLoading = signal<boolean>(true);
  error = signal<string | null>(null);

  ngOnInit(): void {
    this.fetchPendingDocuments();
  }

  fetchPendingDocuments(): void {
    this.isLoading.set(true);
    this.error.set(null);
    this.documentService.getDocumentsByStatus('Pending Signature') // <-- Fetching documents for signing
      .pipe(
        tap(docs => {
          this.pendingDocs.set(docs);
          this.isLoading.set(false);
        }),
        catchError(err => {
          console.error('Error fetching pending documents:', err);
          this.error.set('Could not load documents for signing.');
          this.isLoading.set(false);
          return of([]);
        })
      )
      .subscribe();
  }

  async onSignDocument(doc: Document): Promise<void> {
    const user = this.currentUserService.currentUserSig();
    if (!user) return;

    const confirmed = await this.dialogService.confirm({
      title: 'Confirm Signature',
      message: `Are you sure you want to digitally sign and validate the document "${doc.fileName}"? This will make it visible to the patient.`,
      confirmText: 'Sign and Validate'
    });

    if (confirmed) {
      this.documentService.signDocument(doc.id, user.id).subscribe({
        next: () => {
          this.dialogService.alert('Success', 'Document has been signed and validated.');
          this.fetchPendingDocuments(); // Refresh the list
        },
        error: (err) => {
          console.error('Failed to sign document:', err);
          this.dialogService.alert('Error', 'An error occurred while signing the document.');
        }
      });
    }
  }

  async onRejectDocument(doc: Document): Promise<void> {
    const user = this.currentUserService.currentUserSig();
    if (!user) return;

    const reason = await this.dialogService.input({
      title: 'Reject Document',
      message: `This document has already been verified by staff. Please provide a reason for rejecting "${doc.fileName}".`,
      label: 'Rejection Reason',
      inputType: 'textarea',
      required: true,
      placeholder: 'e.g., Contradictory information, requires re-verification, etc.'
    });

    if (reason) {
      this.documentService.rejectDocument(doc.id, user.id, reason).subscribe({
        next: () => {
          this.dialogService.alert('Success', 'Document has been rejected.');
          this.fetchPendingDocuments(); // Refresh the list
        },
        error: (err) => {
          console.error('Failed to reject document:', err);
          this.dialogService.alert('Error', 'An error occurred while rejecting the document.');
        }
      });
    }
  }
}