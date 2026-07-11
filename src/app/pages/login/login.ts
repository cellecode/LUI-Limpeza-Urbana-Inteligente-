import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideEye, LucideEyeOff, LucideShield } from '@lucide/angular';
import { NgOptimizedImage } from '@angular/common';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { TermsModal } from '../../components/terms-modal/terms-modal';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, LucideEye, LucideEyeOff, LucideShield, NgOptimizedImage, TermsModal],
  templateUrl: './login.html',
  styleUrl: './login.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  // Estado de UI que não pertence ao form
  readonly showPassword = signal(false);
  readonly loading = signal(false);
  readonly showTerms = signal(false);
  readonly errorMessage = signal<string | null>(null);

  // Reactive Form substitui os useState individuais (matricula, senha, lembrar, privacidade)
  readonly form = this.fb.nonNullable.group({
    matricula: ['', Validators.required],
    senha: ['', Validators.required],
    lembrar: [false],
    privacidade: [false, Validators.requiredTrue],
  });

  togglePasswordVisibility(): void {
    this.showPassword.update(v => !v);
  }

  openTerms(): void {
    this.showTerms.set(true);
  }

  closeTerms(): void {
    this.showTerms.set(false);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const { matricula, senha, lembrar } = this.form.getRawValue();

    this.authService
      .login({ matricula, senha, lembrar })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => this.router.navigateByUrl('/home'),
        error: () => this.errorMessage.set('Não foi possível autenticar. Tente novamente.'),
      });
  }
}
