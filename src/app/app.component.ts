import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { User } from '@angular/fire/auth';
import { take } from 'rxjs';

// App Services
import { AuthService } from './services/auth.service';
import { CurrentUserService } from './services/current-user.service';
import { DialogService } from './services/dialog.service'; // <-- Import DialogService

// Global Components
import { BufferComponent } from './components/buffer/buffer.component';
import { AlertDialogComponent } from './components/alert-dialog/alert-dialog.component'; // <-- Import Dialogs
import { ConfirmDialogComponent } from './components/confirm-dialog/confirm-dialog.component';
import { InputDialogComponent } from './components/input-dialog/input-dialog.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    BufferComponent,
    AlertDialogComponent, // <-- Add Dialogs to imports
    ConfirmDialogComponent,
    InputDialogComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  authService = inject(AuthService);
  currentUserService = inject(CurrentUserService);
  dialogService = inject(DialogService); // <-- Inject DialogService
  isLoading = signal<boolean>(true);

  ngOnInit(): void {
    this.authService.user$.pipe(take(1)).subscribe((user: User | null) => {
      if (user && user.email) {
        this.currentUserService.loadCurrentUser(user.email, () => {
          this.isLoading.set(false);
        });
      } else {
        this.currentUserService.clearCurrentUser();
        this.isLoading.set(false);
      }
    });
  }
}