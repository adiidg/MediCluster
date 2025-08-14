import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Storage, ref, uploadBytesResumable, getDownloadURL } from '@angular/fire/storage';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { CurrentUserService } from '../../../../services/current-user.service';
import { DocumentFirebaseService } from '../../../../services/document-firebase.service';

@Component({
  selector: 'app-document-upload',
  standalone: true,
  imports: [
    CommonModule,
    MatProgressBarModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './document-upload.component.html',
  styleUrls: ['./document-upload.component.scss']
})
export class DocumentUploadComponent {
  private storage: Storage = inject(Storage);
  private currentUserService = inject(CurrentUserService);
  private documentService = inject(DocumentFirebaseService);

  selectedFile = signal<File | null>(null);
  isUploading = signal(false);
  uploadProgress = signal(0);
  error = signal<string | null>(null);

  // Define allowed file types and max size
  private readonly ALLOWED_TYPES = ['application/pdf', 'image/png', 'image/jpeg'];
  private readonly MAX_SIZE_MB = 10;

  onFileSelected(event: Event): void {
    const element = event.currentTarget as HTMLInputElement;
    const file = element.files?.[0];
    if (file) {
      this.handleFile(file);
    }
  }

  handleFile(file: File): void {
    this.error.set(null); // Clear previous errors

    // Validate file type
    if (!this.ALLOWED_TYPES.includes(file.type)) {
      this.error.set(`Invalid file type. Please upload a PDF, PNG, or JPG.`);
      this.reset();
      return;
    }

    // Validate file size
    if (file.size > this.MAX_SIZE_MB * 1024 * 1024) {
      this.error.set(`File is too large. Maximum size is ${this.MAX_SIZE_MB} MB.`);
      this.reset();
      return;
    }

    this.selectedFile.set(file);
  }

  uploadDocument(): void {
    const file = this.selectedFile();
    const user = this.currentUserService.currentUserSig();

    if (!file || !user) {
      this.error.set('Cannot upload: No file selected or user is not logged in.');
      return;
    }

    // For a patient, their user ID is the patientId.
    // For other roles, a patient selection UI would be needed. We'll assume the patient's own ID for now.
    const patientId = user.id;

    this.isUploading.set(true);
    this.uploadProgress.set(0);

    const filePath = `documents/${user.id}/${Date.now()}_${file.name}`;
    const storageRef = ref(this.storage, filePath);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on('state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        this.uploadProgress.set(progress);
      },
      (error) => {
        console.error('Upload failed:', error);
        this.error.set('An error occurred while uploading. Please try again.');
        this.isUploading.set(false);
      },
      () => {
        // Upload completed successfully, now get the download URL
        getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
          // Add the document record to Firestore
          this.documentService.addDocument(file.name, downloadURL, filePath, patientId).subscribe({
            next: () => {
              alert(`'${file.name}' has been uploaded successfully and is pending verification.`);
              this.reset(); // Clear the uploader
            },
            error: (dbError) => {
              console.error('Firestore record creation failed:', dbError);
              this.error.set('File uploaded, but failed to create a database record. Please contact support.');
              this.isUploading.set(false);
            }
          });
        }).catch(urlError => {
            console.error('Failed to get download URL:', urlError);
            this.error.set('Upload failed: Could not get the file URL.');
            this.isUploading.set(false);
        });
      }
    );
  }

  formatBytes(bytes: number, decimals = 2): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }

  reset(): void {
    this.selectedFile.set(null);
    this.isUploading.set(false);
    this.uploadProgress.set(0);
    // This is a safe way to reset the file input
    const fileInput = document.getElementById('file-upload-input') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }
}