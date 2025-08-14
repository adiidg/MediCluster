import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { BufferComponent } from '../../components/buffer/buffer.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, BufferComponent],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  authService = inject(AuthService);
  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  isSubmitting = signal(false);
  errorMessage = signal<string | null>(null);

  onSubmit(): void {
    if (this.form.invalid) {
      this.errorMessage.set('Please enter a valid email and password.');
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);
    const rawForm = this.form.getRawValue();

    this.authService.login(rawForm.email, rawForm.password).subscribe({
      error: (err) => {
        console.error('Login component error:', err);
        this.errorMessage.set('Invalid email or password. Please try again.');
        this.isSubmitting.set(false);
      },
      // On success, the AuthService handles redirection automatically.
    });
  }

  onGoogleSignIn(): void {
    this.authService.googleSignIn();
  }
}