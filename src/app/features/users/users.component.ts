import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { UserService } from '../../services/user.service';
import { ToastService } from '../../services/toast.service';
import { AuthService } from '../../services/auth.service';
import { UserListItem } from '../../models/user.model';
import { UserRole } from '../../models/auth.model';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-users',
  imports: [TranslatePipe],
  templateUrl: './users.component.html'
})
export class UsersComponent {
  private userService = inject(UserService);
  private toast = inject(ToastService);
  private auth = inject(AuthService);

  allUsers = toSignal(this.userService.getUsers(), { initialValue: [] as UserListItem[] });

  search = signal('');

  users = computed(() => {
    const q = this.search().toLowerCase();
    return q
      ? this.allUsers().filter(u =>
          u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
        )
      : this.allUsers();
  });

  isAdmin = computed(() => this.auth.currentUser()?.role === 'admin');

  stats = computed(() => {
    const all = this.allUsers();
    return {
      total: all.length,
      active: all.filter(u => u.isActive).length,
      admins: all.filter(u => u.role === 'admin').length
    };
  });

  roleClass(role: UserRole): string {
    switch (role) {
      case 'admin':    return 'bg-primary-fixed text-on-primary-fixed';
      case 'analyst':  return 'bg-secondary-fixed text-on-secondary-fixed';
      default:         return 'bg-tertiary-fixed text-on-tertiary-fixed';
    }
  }

  initials(name: string): string {
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  }

  relativeTime(iso: string): string {
    const diff = Date.now() - new Date(iso).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  }

  changeRole(user: UserListItem, role: string) {
    this.userService.updateRole(user.id, role as UserRole).subscribe(() => {
      user.role = role as UserRole;
      this.toast.success(`${user.name} updated to ${role}`);
    });
  }

  deactivate(user: UserListItem) {
    this.userService.deactivate(user.id).subscribe(() => {
      user.isActive = false;
      this.toast.info(`${user.name} deactivated`);
    });
  }

  inviteUser() {
    this.toast.info('Invite user — coming soon');
  }
}
