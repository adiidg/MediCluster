import { Component, computed, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { lastValueFrom } from 'rxjs';

import { CurrentUserService } from '../../services/current-user.service';
import { UserProfileService } from '../../services/user-profile.service';
import { AuthService } from '../../services/auth.service';
import { AppUser } from '../../interfaces/user.interface';
import { UserRole } from '../../interfaces/roles.enum';

type RoleSelection = {
  name: UserRole;
  emoji: string;
};

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './roles.component.html',
  styleUrls: ['./roles.component.scss']
})
export class RolesComponent {
  currentUserService = inject(CurrentUserService);
  userProfileService = inject(UserProfileService);
  router = inject(Router);
  authService = inject(AuthService);

  availableRoles: RoleSelection[] = [
    { name: UserRole.Patient, emoji: '👤' },
    { name: UserRole.Staff, emoji: '📄' },
    { name: UserRole.Doctor, emoji: '🩺' },
    { name: UserRole.Admin, emoji: '🛠️' },
  ];

  selectedRole = signal<UserRole | null>(null);
  isSubmitting = signal<boolean>(false);
  currentUser = this.currentUserService.currentUserSig;

  userRoleEmoji = computed(() => {
    const roleName = this.currentUser()?.role;
    return this.availableRoles.find(r => r.name === roleName)?.emoji || '❓';
  });

  canChangeRole = computed(() => {
    const profile = this.currentUser();
    // A user can select/change their role as long as it's not yet 'Verified'.
    return profile ? profile.roleVerified !== 'Verified' : false;
  });

  constructor() {
    // This effect redirects the user away from this page if their role ever becomes verified.
    effect(() => {
      const user = this.currentUser();
      if (user?.roleVerified === 'Verified') {
        this.router.navigateByUrl('/dashboard');
      }
    });
  }

  selectRole(role: UserRole): void {
    if (this.canChangeRole()) {
      this.selectedRole.set(role);
    }
  }

  async onSubmit(): Promise<void> {
    const profile = this.currentUser();
    const roleToSubmit = this.selectedRole();

    if (!roleToSubmit || !profile?.email) {
      alert('Please select a role.');
      return;
    }

    this.isSubmitting.set(true);
    const roleData: Partial<AppUser> = {
      role: roleToSubmit,
      roleVerified: 'Pending' // Every new selection must be re-verified by an admin
    };

    try {
      await lastValueFrom(this.userProfileService.updateProfileByEmail(profile.email, roleData));
      // Reload the user's state to reflect the change immediately in the UI
      this.currentUserService.loadCurrentUser(profile.email);
      this.selectedRole.set(null); // Reset the button selection
    } catch (error) {
      console.error('Failed to update role:', error);
      alert('There was an error submitting your role. Please try again.');
    } finally {
      this.isSubmitting.set(false);
    }
  }

  onLogout(): void {
    if (confirm('Are you sure you want to log out?')) {
      this.authService.logout();
    }
  }
}