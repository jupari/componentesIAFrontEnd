import { Injectable } from '@angular/core';
import { of } from 'rxjs';
import { UserListItem } from '../models/user.model';
import { UserRole } from '../models/auth.model';

const MOCK_USERS: UserListItem[] = [
  {
    id: 'USR-001',
    name: 'Elena Langford',
    email: 'e.langford@ledger.ai',
    role: 'admin' as UserRole,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 90).toISOString(),
    lastLogin: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    isActive: true
  },
  {
    id: 'USR-002',
    name: 'Marcus Chen',
    email: 'm.chen@ledger.ai',
    role: 'analyst' as UserRole,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60).toISOString(),
    lastLogin: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    isActive: true
  },
  {
    id: 'USR-003',
    name: 'Saffron Mills',
    email: 's.mills@ledger.ai',
    role: 'analyst' as UserRole,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(),
    lastLogin: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    isActive: false
  },
  {
    id: 'USR-004',
    name: 'Tobias Reeves',
    email: 't.reeves@ledger.ai',
    role: 'viewer' as UserRole,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString(),
    lastLogin: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    isActive: true
  }
];

@Injectable({ providedIn: 'root' })
export class UserService {
  private _users = [...MOCK_USERS];

  getUsers() {
    return of([...this._users]);
  }

  updateRole(userId: string, role: UserRole) {
    const user = this._users.find(u => u.id === userId);
    if (user) user.role = role;
    return of(void 0);
  }

  deactivate(userId: string) {
    const user = this._users.find(u => u.id === userId);
    if (user) user.isActive = false;
    return of(void 0);
  }
}
