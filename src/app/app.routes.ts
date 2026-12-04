import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', title: 'Dashboard · NovaDash', loadComponent: () => import('./pages/dashboard').then(m => m.Dashboard) },
  { path: 'analytics', title: 'Analytics · NovaDash', loadComponent: () => import('./pages/analytics').then(m => m.Analytics) },
  { path: 'reports', title: 'Reports · NovaDash', loadComponent: () => import('./pages/reports').then(m => m.Reports) },
  { path: 'users', title: 'Users · NovaDash', loadComponent: () => import('./pages/users').then(m => m.Users) },
  { path: 'users/:id', title: 'User · NovaDash', loadComponent: () => import('./pages/user-detail').then(m => m.UserDetail) },
  { path: 'posts', title: 'Posts · NovaDash', loadComponent: () => import('./pages/posts').then(m => m.Posts) },
  { path: 'posts/:id', title: 'Post · NovaDash', loadComponent: () => import('./pages/post-detail').then(m => m.PostDetail) },
  { path: 'todos', title: 'Todos · NovaDash', loadComponent: () => import('./pages/todos').then(m => m.Todos) },
  { path: 'todos/:id', title: 'Todo · NovaDash', loadComponent: () => import('./pages/todo-detail').then(m => m.TodoDetail) },
  { path: 'products', title: 'Products · NovaDash', loadComponent: () => import('./pages/products').then(m => m.Products) },
  { path: 'products/:id', title: 'Product · NovaDash', loadComponent: () => import('./pages/product-detail').then(m => m.ProductDetail) },
  { path: 'settings', title: 'Settings · NovaDash', loadComponent: () => import('./pages/settings').then(m => m.Settings) },
  { path: '**', title: 'Not found · NovaDash', loadComponent: () => import('./pages/not-found').then(m => m.NotFound) },
];
