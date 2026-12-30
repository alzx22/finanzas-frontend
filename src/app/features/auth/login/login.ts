import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  isRegisterMode = signal(false);
  isLoading = signal(false);
  errorMessage = signal('');

  authForm = this.fb.group({
    nombre: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  toggleMode(): void {
    this.isRegisterMode.update(v => !v);
    this.errorMessage.set('');
    const nombreControl = this.authForm.get('nombre');
    if (this.isRegisterMode()) {
      nombreControl?.setValidators([Validators.required]);
    } else {
      nombreControl?.clearValidators();
    }
    nombreControl?.updateValueAndValidity();
  }

  onSubmit(): void {
    if (this.authForm.invalid) return;

    this.isLoading.set(true);
    this.errorMessage.set('');
    const { nombre, email, password } = this.authForm.value;

    const request$ = this.isRegisterMode()
      ? this.authService.register({ nombre: nombre!, email: email!, password: password! })
      : this.authService.login({ email: email!, password: password! });

    request$.subscribe({
      next: () => {
        this.isLoading.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.message || 'Error al autenticar. Verifica tus datos.');
      }
    });
  }
}
