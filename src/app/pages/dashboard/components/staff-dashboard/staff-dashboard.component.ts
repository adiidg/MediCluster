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
  selector: 'app-staff-dashboard',
  standalone: true,
  imports: [CommonModule, DocumentListComponent, MatIconModule],
  templateUrl: './staff-dashboard.component.html',
  styleUrls: ['./staff-dashboard.component.scss']
})
export class StaffDashboardComponent implements OnInit {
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
    this.documentService.getDocumentsByStatus('Pending Verification')
      .pipe(
        tap(docs => {
          this.pendingDocs.set(docs);
          this.isLoading.set(false);
        }),
        catchError(err => {
          console.error('Error fetching pending documents:', err);
          this.error.set('Could not load documents. Please try again later.');
          this.isLoading.set(false);
          return of([]);
        })
      )
      .subscribe();
  }

  async onVerifyDocument(doc: Document): Promise<void> {
    const user = this.currentUserService.currentUserSig();
    if (!user) return;

    const confirmed = await this.dialogService.confirm({
      title: 'Confirm Verification',
      message: `Are you sure you want to verify the document "${doc.fileName}"? This action cannot be undone.`
    });

    if (confirmed) {
      this.documentService.verifyDocument(doc.id, user.id).subscribe({
        next: () => {
          this.dialogService.alert('Success', 'Document has been verified and sent for signature.');
          this.fetchPendingDocuments(); // Refresh the list
        },
        error: (err) => {
          console.error('Failed to verify document:', err);
          this.dialogService.alert('Error', 'An error occurred while verifying the document.');
        }
      });
    }
  }

  async onRejectDocument(doc: Document): Promise<void> {
    const user = this.currentUserService.currentUserSig();
    if (!user) return;

    const reason = await this.dialogService.input({
      title: 'Reject Document',
      message: `Please provide a reason for rejecting "${doc.fileName}". This will be visible to the uploader.`,
      label: 'Rejection Reason',
      inputType: 'textarea',
      required: true,
      placeholder: 'e.g., Document is blurry, incorrect information, etc.'
    });

    // The dialog service returns null if the user cancels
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