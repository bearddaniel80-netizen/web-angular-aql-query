import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', loadComponent: () => import('./pages/getting-started').then((m) => m.GettingStarted) },
  { path: 'query-adv', loadComponent: () => import('./query-builder/query-builder').then((m) => m.QueryBuilder) },
  { path: 'system-source', loadComponent: () => import('./pages/system-source').then((m) => m.SystemSource) },
  { path: '**', redirectTo: '' },
];
