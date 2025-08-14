import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

// Services
import { UserProfileService } from '../../../../services/user-profile.service';
import { DialogService } from '../../../../services/dialog.service';

// Interfaces & Enums
import { AppUser, VerificationStatus } from '../../../../interfaces/user.interface';
import { UserRole } from '../../../../interfaces/roles.enum';

// Angular Material Components
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule, // Needed for ngModel on the search input
    MatIconModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule
  ],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent implements OnInit {
  private userProfileService = inject(UserProfileService);
  private dialogService = inject(DialogService);

  allUsers = signal<AppUser[]>([]);
  isLoading = signal<boolean>(true);
  error = signal<string | null>(null);
  searchTerm = signal('');

  // Make the UserRole enum available in the template
  availableRoles = Object.values(UserRole);
  // Make the VerificationStatus types available in the template
  availableStatuses: VerificationStatus[] = ['Pending', 'Verified', 'Rejected', 'Unknown'];

  ngOnInit(): void {
    this.fetchUsers();
  }

  pendingApprovalsCount = computed(() => {
    return this.allUsers().filter(u => u.roleVerified === 'Pending').length;
  });

  filteredUsers = computed(() => {
    const term = this.searchTerm().toLowerCase();
    if (!term) {
      return this.allUsers();
    }
    return this.allUsers().filter(user =>
      user.username.toLowerCase().includes(term) ||
      user.email.toLowerCase().includes(term) ||
      user.role?.toLowerCase().includes(term)
    );
  });

  fetchUsers(): void {
    this.isLoading.set(true);
    this.error.set(null);
    this.userProfileService.getProfiles().pipe(
      tap(users => {
        const sortedUsers = users.sort((a, b) => a.username.localeCompare(b.username));
        this.allUsers.set(sortedUsers);
        this.isLoading.set(false);
      }),
      catchError(err => {
        console.error("Failed to fetch users:", err);
        this.error.set("Could not load user data. Please try again.");
        this.isLoading.set(false);
        return of([]);
      })
    ).subscribe();
  }

  onRoleChange(user: AppUser, newRole: UserRole): void {
    if (user.role === newRole) return;
    this.userProfileService.updateProfileByEmail(user.email, { role: newRole }).subscribe({
      next: () => {
        this.dialogService.alert('Success', `Role for ${user.username} updated to ${newRole}.`);
        // Optimistically update the local state for instant UI feedback
        this.allUsers.update(users =>
          users.map(u => u.id === user.id ? { ...u, role: newRole } : u)
        );
      },
      error: async (err) => {
        await this.dialogService.alert('Update Failed', `Could not update role for ${user.username}.`);
        console.error(err);
      }
    });
  }

  onStatusChange(user: AppUser, newStatus: VerificationStatus): void {
    if (user.roleVerified === newStatus) return;
    this.userProfileService.updateProfileByEmail(user.email, { roleVerified: newStatus }).subscribe({
      next: () => {
        this.dialogService.alert('Success', `Status for ${user.username} updated to ${newStatus}.`);
        // Optimistically update the local state
        this.allUsers.update(users =>
          users.map(u => u.id === user.id ? { ...u, roleVerified: newStatus } : u)
        );
      },
      error: async (err) => {
        await this.dialogService.alert('Update Failed', `Could not update status for ${user.username}.`);
        console.error(err);
      }
    });
  }
}