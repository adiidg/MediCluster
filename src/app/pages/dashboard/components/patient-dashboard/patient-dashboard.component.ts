import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { MatIconModule } from '@angular/material/icon';

// Services
import { DocumentFirebaseService } from '../../../../services/document-firebase.service';
import { CurrentUserService } from '../../../../services/current-user.service';

// Interfaces
import { Document } from '../../../../interfaces/document.interface';

// Components
import { DocumentListComponent } from '../document-list/document-list.component';

@Component({
  selector: 'app-patient-dashboard',
  standalone: true,
  imports: [CommonModule, DocumentListComponent, MatIconModule],
  templateUrl: './patient-dashboard.component.html',
  styleUrls: ['./patient-dashboard.component.scss']
})
export class PatientDashboardComponent implements OnInit {
  private documentService = inject(DocumentFirebaseService);
  private currentUserService = inject(CurrentUserService);

  myDocuments = signal<Document[]>([]);
  isLoading = signal<boolean>(true);
  error = signal<string | null>(null);

  // Dashboard Stat Signals, computed from the myDocuments signal
  validDocsCount = computed(() => this.myDocuments().filter(d => d.status === 'Valid').length);
  pendingDocsCount = computed(() => this.myDocuments().filter(d => d.status === 'Pending Verification' || d.status === 'Pending Signature').length);
  invalidDocsCount = computed(() => this.myDocuments().filter(d => d.status === 'Invalid').length);

  ngOnInit(): void {
    const user = this.currentUserService.currentUserSig();
    if (user) {
      // For a patient, their user ID is their patient ID.
      this.fetchMyDocuments(user.id);
    } else {
      this.error.set("Could not identify the current user.");
      this.isLoading.set(false);
    }
  }

  fetchMyDocuments(patientId: string): void {
    this.isLoading.set(true);
    this.error.set(null);
    this.documentService.getDocumentsForPatient(patientId)
      .pipe(
        tap(docs => {
          this.myDocuments.set(docs);
          this.isLoading.set(false);
        }),
        catchError(err => {
          console.error('Error fetching patient documents:', err);
          this.error.set('Could not load your documents. Please try again later.');
          this.isLoading.set(false);
          return of([]); // Return an empty array to complete the stream
        })
      )
      .subscribe();
  }
}