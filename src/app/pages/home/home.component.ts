import { Component, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CurrentUserService } from '../../services/current-user.service';
import { BufferComponent } from '../../components/buffer/buffer.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, BufferComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {
  currentUserService = inject(CurrentUserService);
  private router = inject(Router);

  // Signal for the current user. `null` if logged out.
  currentUser = this.currentUserService.currentUserSig;

  constructor() {
    // This effect runs whenever the currentUser signal changes.
    effect(() => {
      const user = this.currentUser();
      if (user) {
        // If a user is logged in...
        if (user.role && user.roleVerified === 'Verified') {
          // ...and has a verified role, go to the main dashboard.
          this.router.navigate(['/dashboard']);
        } else {
          // ...otherwise (no role or not verified), go to the roles page.
          this.router.navigate(['/roles']);
        }
      }
      // If no user is logged in, this effect does nothing, and the public page is shown.
    });
  }
}