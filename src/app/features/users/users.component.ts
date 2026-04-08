import { Component, computed, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { RoleService } from '../../services/role.service';
import { ToastService } from '../../services/toast.service';
import { AuthService } from '../../services/auth.service';
import { UserListItem } from '../../models/user.model';
import { RoleDto } from '../../models/role.model';
import { PermissionDto } from '../../models/permission.model';
import { TranslatePipe } from '@ngx-translate/core';

type ActiveTab = 'users' | 'roles' | 'permissions';

@Component({
  selector: 'app-users',
  imports: [TranslatePipe, ReactiveFormsModule],
  templateUrl: './users.component.html'
})
export class UsersComponent {
  private userService = inject(UserService);
  private roleService = inject(RoleService);
  private toast       = inject(ToastService);
  private auth        = inject(AuthService);
  private fb          = inject(FormBuilder);

  // ── Data ─────────────────────────────────────────────────────────────────

  readonly allUsers    = signal<UserListItem[]>(this.userService.loadUsersSync());
  readonly roles       = signal<RoleDto[]>([]);
  readonly permissions = signal<PermissionDto[]>(this.roleService.getPermissionsSync());

  constructor() {
    this.userService.getUsers().subscribe(u => this.allUsers.set(u));
    this.roleService.getRoles().subscribe(r => this.roles.set(r));
    this.roleService.getPermissions().subscribe(p => this.permissions.set(p));
  }

  // ── Tabs ─────────────────────────────────────────────────────────────────

  readonly activeTab = signal<ActiveTab>('users');

  // ── Users tab ─────────────────────────────────────────────────────────────

  readonly search = signal('');

  readonly users = computed(() => {
    const q = this.search().toLowerCase();
    return q
      ? this.allUsers().filter(u =>
          u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
        )
      : this.allUsers();
  });

  readonly isAdmin = computed(() => this.auth.currentUser()?.role === 'admin');

  readonly stats = computed(() => {
    const all = this.allUsers();
    return {
      total:  all.length,
      active: all.filter(u => u.isActive).length,
      admins: all.filter(u => u.role === 'admin').length
    };
  });

  // ── Invite modal ──────────────────────────────────────────────────────────

  readonly showInviteModal = signal(false);
  readonly isSubmittingInvite = signal(false);

  readonly inviteForm = this.fb.group({
    userName: ['', [Validators.required, Validators.minLength(2)]],
    email:    ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    roleId:   ['']
  });

  openInviteModal(): void {
    this.inviteForm.reset();
    this.showInviteModal.set(true);
  }

  closeInviteModal(): void {
    this.showInviteModal.set(false);
  }

  submitInvite(): void {
    if (this.inviteForm.invalid) {
      this.inviteForm.markAllAsTouched();
      return;
    }
    this.isSubmittingInvite.set(true);
    const { userName, email, password, roleId } = this.inviteForm.value;

    this.userService.registerUser({ userName: userName!, email: email!, password: password! }).subscribe({
      next: () => {
        this.isSubmittingInvite.set(false);
        this.closeInviteModal();
        this.toast.success(`Usuario ${userName} creado correctamente.`);
        // Reload from API; after refresh assign role if provided
        this.userService.getUsers().subscribe(users => {
          this.allUsers.set(users);
          if (roleId) {
            const newUser = users.find(u => u.email === email);
            if (newUser) {
              this.userService.assignRole(newUser.id, roleId).subscribe();
            }
          }
        });
      },
      error: () => {
        this.isSubmittingInvite.set(false);
        this.toast.error('No se pudo crear el usuario. Verifica los datos e inténtalo de nuevo.');
      }
    });
  }

  // ── Roles tab ─────────────────────────────────────────────────────────────

  readonly showRoleModal = signal(false);
  readonly isSubmittingRole = signal(false);
  readonly selectedRoleId = signal<string | null>(null);

  readonly roleForm = this.fb.group({
    name:        ['', [Validators.required, Validators.minLength(2)]],
    description: ['']
  });

  // Which permissions are toggled for the role being edited
  readonly pendingPermissions = signal<Record<string, boolean>>({});

  openRoleModal(): void {
    this.roleForm.reset();
    this.pendingPermissions.set({});
    this.showRoleModal.set(true);
  }

  closeRoleModal(): void {
    this.showRoleModal.set(false);
  }

  submitRole(): void {
    if (this.roleForm.invalid) {
      this.roleForm.markAllAsTouched();
      return;
    }
    this.isSubmittingRole.set(true);
    const permissionIds = Object.entries(this.pendingPermissions())
      .filter(([, v]) => v)
      .map(([k]) => k);

    this.roleService.createRole({
      name:          this.roleForm.value.name!,
      description:   this.roleForm.value.description ?? '',
      permissionIds
    }).subscribe(role => {
      this.isSubmittingRole.set(false);
      this.closeRoleModal();
      this.toast.success(`Rol "${role.name}" creado.`);
      this.roleService.getRoles().subscribe(r => this.roles.set(r));
    });
  }

  selectRole(roleId: string): void {
    this.selectedRoleId.set(roleId);
    const role = this.roles().find(r => r.id === roleId);
    if (!role) return;
    const map: Record<string, boolean> = {};
    this.permissions().forEach(p => { map[p.id] = role.permissionIds.includes(p.id); });
    this.pendingPermissions.set(map);
  }

  togglePermission(roleId: string, permId: string, granted: boolean): void {
    this.pendingPermissions.update(p => ({ ...p, [permId]: granted }));
    if (granted) {
      this.roleService.assignPermission(roleId, permId).subscribe({
        error: () => {
          this.pendingPermissions.update(p => ({ ...p, [permId]: false }));
          this.toast.error('No se pudo asignar el permiso.');
        }
      });
    } else {
      this.roleService.revokePermission(roleId, permId).subscribe();
    }
  }

  // ── Change role for a user ────────────────────────────────────────────────

  changeRole(user: UserListItem, roleId: string): void {
    this.userService.assignRole(user.id, roleId).subscribe({
      next: () => {
        const role = this.roles().find(r => r.id === roleId);
        this.toast.success(`${user.name} → ${role?.name ?? roleId}`);
      },
      error: () => this.toast.error('No se pudo actualizar el rol.')
    });
  }

  // ── Helpers ──────────────────────────────────────────────────────────────

  togglePendingPermission(permId: string, checked: boolean): void {
    this.pendingPermissions.update(p => ({ ...p, [permId]: checked }));
  }

  roleClass(roleName: string): string {
    const map: Record<string, string> = {
      admin:   'bg-primary-fixed text-on-primary-fixed',
      analyst: 'bg-secondary-fixed text-on-secondary-fixed',
      viewer:  'bg-tertiary-fixed text-on-tertiary-fixed'
    };
    return map[roleName] ?? 'bg-surface-container text-on-surface-variant';
  }

  initials(name: string): string {
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  }

  relativeTime(iso: string): string {
    const diff = Date.now() - new Date(iso).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'justo ahora';
    if (m < 60) return `hace ${m}m`;
    const h = Math.floor(m / 60);
    if (h < 24) return `hace ${h}h`;
    return `hace ${Math.floor(h / 24)}d`;
  }

  permissionsForRole(roleId: string): string[] {
    return this.roles().find(r => r.id === roleId)?.permissionIds ?? [];
  }

  rolesWithPermission(permId: string): string[] {
    return this.roles()
      .filter(r => r.permissionIds.includes(permId))
      .map(r => r.name);
  }

  categoryIcon(category: string): string {
    const map: Record<string, string> = {
      batches: 'layers', templates: 'description', users: 'group', results: 'analytics'
    };
    return map[category] ?? 'lock';
  }

  hasError(controlName: string): boolean {
    const ctrl = this.inviteForm.get(controlName);
    return !!(ctrl?.invalid && ctrl?.touched);
  }

  hasRoleFormError(controlName: string): boolean {
    const ctrl = this.roleForm.get(controlName);
    return !!(ctrl?.invalid && ctrl?.touched);
  }

  trackByRoleId(_: number, role: RoleDto): string { return role.id; }
  trackByUserId(_: number, user: UserListItem): string { return user.id; }
}

