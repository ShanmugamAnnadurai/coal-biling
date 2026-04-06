import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent) },
  { path: 'billing', loadComponent: () => import('./components/billing/billing.component').then(m => m.BillingComponent) },
  { path: 'stock', loadComponent: () => import('./components/stock/stock.component').then(m => m.StockComponent) },
  { path: 'customers', loadComponent: () => import('./components/customers/customers.component').then(m => m.CustomersComponent) },
  { path: 'reports', loadComponent: () => import('./components/reports/reports.component').then(m => m.ReportsComponent) },
  { path: '**', redirectTo: '' }
];
