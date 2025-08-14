import { Component, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { map } from 'rxjs/operators';

// Angular Material Imports
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';

// App Services
import { AuthService } from '../../services/auth.service';
import { CurrentUserService } from '../../services/current-user.service';

// App Components
import { BufferComponent } from '../../components/buffer/buffer.component';
import { DocumentUploadComponent } from './components/document-upload/document-upload.component';
import { PatientDashboardComponent } from './components/patient-dashboard/patient-dashboard.component';
import { StaffDashboardComponent } from './components/staff-dashboard/staff-dashboard.component';
import { DoctorDashboardComponent } from './components/doctor-dashboard/doctor-dashboard.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
// We will add the other dashboards here as we create them

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatSidenavModule,
    MatToolbarModule,
    MatIconModule,
    MatListModule,
    MatButtonModule,
    BufferComponent,
    DocumentUploadComponent, // <-- Import the uploader
    PatientDashboardComponent, // <-- Import the patient dashboard
    StaffDashboardComponent, 
    DoctorDashboardComponent,
    AdminDashboardComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent {
  authService = inject(AuthService);
  currentUserService = inject(CurrentUserService);
  private router = inject(Router);
  private breakpointObserver = inject(BreakpointObserver);

  currentUser = this.currentUserService.currentUserSig;
  isHandset = signal(false);

  constructor() {
    effect(() => {
      const user = this.currentUser();
      if (!user) {
        this.router.navigate(['/login']);
      } else if (!user.role || user.roleVerified !== 'Verified') {
        this.router.navigate(['/roles']);
      }
    });

    this.breakpointObserver.observe(Breakpoints.Handset)
      .pipe(map(result => result.matches))
      .subscribe(matches => this.isHandset.set(matches));
  }

  onLogout(): void {
    this.authService.logout();
  }
}