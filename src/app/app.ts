import { Component, ElementRef, HostListener, inject, signal, viewChild } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Icon, Avatar } from './core/ui';
import { Api } from './core/api';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon, Avatar],
  template: `
  <a class="skip" href="#content">Skip to content</a>
  <div class="shell" [class.open]="open()">
    <aside class="side" id="sidebar" aria-label="Main navigation">
      <a class="brand" routerLink="/dashboard" (click)="open.set(false)">
        <span class="logo" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 19V6l12 12V5"/></svg>
        </span>
        NovaDash
      </a>

      <nav class="nav-group" aria-label="Overview">
        <span class="nav-label">Overview</span>
        <div class="nav">
          @for (n of overview; track n.path) {
            <a [routerLink]="'/' + n.path" routerLinkActive="on" (click)="open.set(false)"><nd-icon [name]="n.icon"/>{{ n.label }}</a>
          }
        </div>
      </nav>

      <nav class="nav-group" aria-label="Data">
        <span class="nav-label">Data</span>
        <div class="nav">
          @for (n of data; track n.path) {
            <a [routerLink]="'/' + n.path" routerLinkActive="on" (click)="open.set(false)"><nd-icon [name]="n.icon"/>{{ n.label }}</a>
          }
        </div>
      </nav>

      <div class="nav-group">
        <div class="nav">
          <a routerLink="/settings" routerLinkActive="on" (click)="open.set(false)"><nd-icon name="settings"/>Settings</a>
        </div>
      </div>

      <a class="me" routerLink="/settings" (click)="open.set(false)">
        <nd-avatar name="Ahmed Sobhi" size="2.35rem"/>
        <div><b>Ahmed Sobhi</b><small>Full stack developer</small></div>
      </a>
      <p class="src-note">Live figures from <a href="https://dummyjson.com" target="_blank" rel="noopener">DummyJSON</a> and <a href="https://jsonplaceholder.typicode.com" target="_blank" rel="noopener">JSONPlaceholder</a>.</p>
    </aside>

    <div class="scrim" (click)="open.set(false)" aria-hidden="true"></div>

    <div class="main">
      <header class="top">
        <button class="iconbtn burger" (click)="toggleMenu()" [attr.aria-expanded]="open()" aria-controls="sidebar" aria-label="Open menu"><nd-icon name="menu"/></button>
        <label class="sbox">
          <nd-icon name="search"/>
          <input #q type="search" placeholder="Search anything..." aria-label="Search users, posts, todos and products" (keydown.enter)="search(q.value)"/>
        </label>
        <div class="topr">
          <button class="iconbtn" [class.spin]="busy()" (click)="refresh()" [disabled]="busy()" aria-label="Refresh data" title="Refresh data"><nd-icon name="refresh"/></button>
          <a class="avatar" routerLink="/settings" aria-label="Settings" title="Settings" style="width:2.35rem;height:2.35rem"><span aria-hidden="true">AS</span></a>
        </div>
      </header>
      <span class="sr" role="status" aria-live="polite">{{ status() }}</span>
      <router-outlet/>
    </div>
  </div>`,
})
export class App {
  private router = inject(Router);
  private api = inject(Api);
  private searchInput = viewChild<ElementRef<HTMLInputElement>>('q');
  open = signal(false);
  busy = signal(false);
  status = signal('');

  overview = [
    { path: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { path: 'analytics', label: 'Analytics', icon: 'analytics' },
    { path: 'reports', label: 'Reports', icon: 'reports' },
  ];
  data = [
    { path: 'users', label: 'Users', icon: 'users' },
    { path: 'posts', label: 'Posts', icon: 'posts' },
    { path: 'todos', label: 'Todos', icon: 'todos' },
    { path: 'products', label: 'Products', icon: 'products' },
  ];

  constructor() {
    this.router.events.subscribe(e => { if (e instanceof NavigationEnd) { this.open.set(false); } });
  }

  @HostListener('document:keydown.escape') onEsc() { if (this.open()) this.open.set(false); }

  @HostListener('document:keydown', ['$event'])
  onKey(e: KeyboardEvent) {
    const t = e.target as HTMLElement | null;
    const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
    if (e.key === '/' && !typing) { e.preventDefault(); this.searchInput()?.nativeElement.focus(); }
  }

  toggleMenu() {
    this.open.update(v => !v);
    document.body.style.overflow = this.open() ? 'hidden' : '';
  }

  search(v: string) {
    const first = this.router.url.split(/[/?]/)[1];
    const target = ['users', 'posts', 'todos', 'products'].includes(first) ? first : 'users';
    this.router.navigate(['/', target], { queryParams: { q: v.trim() || null } });
  }

  /** Drops the cache and re-runs every live query in the app. */
  refresh() {
    this.busy.set(true);
    this.status.set('Refreshing data');
    this.api.refresh();
    setTimeout(() => {
      this.busy.set(false);
      this.status.set('Data refreshed from the API');
    }, 900);
  }
}
