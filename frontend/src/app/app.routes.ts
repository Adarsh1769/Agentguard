import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';
import { ShellComponent } from './layout/shell/shell.component';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'agents',
        loadComponent: () =>
          import('./features/agents/agents.component').then((m) => m.AgentsComponent),
      },
      {
        path: 'pipeline',
        loadComponent: () =>
          import('./features/pipeline/pipeline.component').then((m) => m.PipelineComponent),
      },
      {
        path: 'simulator',
        loadComponent: () =>
          import('./features/simulator/simulator.component').then((m) => m.SimulatorComponent),
      },
      {
        path: 'approvals',
        loadComponent: () =>
          import('./features/approvals/approvals.component').then((m) => m.ApprovalsComponent),
      },
      {
        path: 'audit-policies',
        loadComponent: () =>
          import('./features/audit-policies/audit-policies.component').then(
            (m) => m.AuditPoliciesComponent
          ),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
