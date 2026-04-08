import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LoadingService } from '../../services/loading.service';
import { ToastService, ToastType } from '../../services/toast.service';
import { LanguageSwitcherComponent } from '../../shared/components/language-switcher/language-switcher.component';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LanguageSwitcherComponent, TranslatePipe],
  templateUrl: './shell.component.html'
})
export class ShellComponent {
  private auth    = inject(AuthService);
  private loading = inject(LoadingService);
  private toastSvc = inject(ToastService);

  readonly user       = this.auth.currentUser;
  readonly isLoading  = this.loading.isLoading;
  readonly toasts     = this.toastSvc.toasts;

  readonly userInitial = computed(() => {
    const name = this.user()?.name ?? '';
    return name.charAt(0).toUpperCase();
  });

  logout(): void {
    this.auth.logout();
  }

  dismissToast(id: number): void {
    this.toastSvc.dismiss(id);
  }

  toastIcon(type: ToastType): string {
    const icons: Record<ToastType, string> = {
      success: 'check_circle',
      error:   'error',
      warning: 'warning',
      info:    'info'
    };
    return icons[type];
  }

  toastClass(type: ToastType): string {
    const classes: Record<ToastType, string> = {
      success: 'bg-primary text-on-primary',
      error:   'bg-error-container text-on-error-container',
      warning: 'bg-tertiary-container text-on-tertiary',
      info:    'bg-surface-container-highest text-on-surface'
    };
    return classes[type];
  }
}
