import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, TranslatePipe],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  private fb     = inject(FormBuilder);
  private auth   = inject(AuthService);
  private router = inject(Router);
  private translate = inject(TranslateService);

  readonly form = this.fb.group({
    userNameOrEmail: ['', [Validators.required]],
    password:        ['', [Validators.required, Validators.minLength(6)]]
  });

  readonly isLoading    = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly showPassword = signal(false);

  togglePassword(): void {
    this.showPassword.update(v => !v);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.isLoading.set(true);
    this.errorMessage.set(null);

    const { userNameOrEmail, password } = this.form.getRawValue();
    this.auth.login({ userNameOrEmail: userNameOrEmail!, password: password! }).subscribe(ok => {
      this.isLoading.set(false);
      if (ok) {
        this.router.navigate(['/dashboard']);
      } else {
        this.translate.get('login.invalidCredentials').subscribe(msg => this.errorMessage.set(msg));
      }
    });
  }
}
