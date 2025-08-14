import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { BufferComponent } from '../../components/buffer/buffer.component';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, BufferComponent],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
  authService = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    username: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  isSubmitting = signal(false);
  errorMessage = signal<string | null>(null);

  onSubmit(): void {
    if (this.form.invalid) {
      this.errorMessage.set('Please fill out all fields correctly.');
      return;
    }
    this.isSubmitting.set(true);
    this.errorMessage.set(null);
    const { username, email, password } = this.form.getRawValue();

    this.authService.register(email, password, username).subscribe({
      next: () => {
        alert('Registration Successful! A verification email has been sent. Please check your inbox to verify your account before logging in.');
        this.router.navigateByUrl('/login');
      },
      error: (err) => {
        console.error('Registration error:', err);
        if (err.code === 'auth/email-already-in-use') {
          this.errorMessage.set('This email address is already in use.');
        } else {
          this.errorMessage.set('An unexpected error occurred. Please try again.');
        }
        this.isSubmitting.set(false);
      }
    });
  }

  /**
   * NEW METHOD
   * Handles the Google Sign-In button click.
   */
  onGoogleSignIn(): void {
    this.authService.googleSignIn();
  }
}