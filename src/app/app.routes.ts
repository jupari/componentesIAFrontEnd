import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: '',
    loadComponent: () =>
      import('./layout/shell/shell.component').then(m => m.ShellComponent),
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'upload',
        loadComponent: () =>
          import('./features/upload/upload.component').then(m => m.UploadComponent)
      },
      {
        path: 'templates',
        loadComponent: () =>
          import('./features/templates/templates-library/templates-library.component').then(m => m.TemplatesLibraryComponent)
      },
      {
        path: 'templates/:id',
        loadComponent: () =>
          import('./features/templates/template-config/template-config.component').then(m => m.TemplateConfigComponent)
      },
      {
        path: 'templates/new',
        loadComponent: () =>
          import('./features/templates/template-config/template-config.component').then(m => m.TemplateConfigComponent)
      },
      {
        path: 'batches/:batchId',
        loadComponent: () =>
          import('./features/batches/batch-detail/batch-detail.component').then(m => m.BatchDetailComponent)
      },
      {
        path: 'batches/:batchId/results',
        loadComponent: () =>
          import('./features/batches/batch-results/batch-results.component').then(m => m.BatchResultsComponent)
      },
      {
        path: 'batches/:batchId/jobs/:jobId/result',
        loadComponent: () =>
          import('./features/results/result-detail/result-detail.component').then(m => m.ResultDetailComponent)
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./features/users/users.component').then(m => m.UsersComponent)
      }
    ]
  },
  { path: '**', redirectTo: '' }
];

