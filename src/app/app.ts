import { Component, DestroyRef, ElementRef, HostListener, effect, inject, viewChild } from '@angular/core';
import { A11yModule, LiveAnnouncer } from '@angular/cdk/a11y';
import { MatTooltip } from '@angular/material/tooltip';
import { Title } from '@angular/platform-browser';
import { Store } from '@ngrx/store';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Icon, Avatar } from './core/ui';
import { uiFeature, UiActions } from './state/ui.state';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon, Avatar, A11yModule, MatTooltip],
  template: `
  <a class="skip" href="#content">Skip to content</a>
  <div class="shell" [class.open]="open()">
    <aside class="side" id="sidebar" aria-label="Main navigation" [cdkTrapFocus]="open()" [cdkTrapFocusAutoCapture]="open()">
      <a class="brand" routerLink="/dashboard" (click)="closeMenu()">
        <span class="logo" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 19V6l12 12V5"/></svg>
        </span>
        NovaDash
      </a>

      <nav class="nav-group" aria-label="Overview">
        <span class="nav-label">Overview</span>
        <div class="nav">
          @for (n of overview; track n.path) {
            <a [routerLink]="'/' + n.path" routerLinkActive="on" (click)="closeMenu()"><nd-icon [name]="n.icon"/>{{ n.label }}</a>
          }
        </div>
      </nav>

      <nav class="nav-group" aria-label="Data">
        <span class="nav-label">Data</span>
        <div class="nav">
          @for (n of data; track n.path) {
            <a [routerLink]="'/' + n.path" routerLinkActive="on" (click)="closeMenu()"><nd-icon [name]="n.icon"/>{{ n.label }}</a>
          }
        </div>
      </nav>

      <div class="nav-group">
        <div class="nav">
          <a routerLink="/settings" routerLinkActive="on" (click)="closeMenu()"><nd-icon name="settings"/>Settings</a>
        </div>
      </div>

      <a class="me" routerLink="/settings" (click)="closeMenu()">
        <nd-avatar name="Ahmed Sobhi" size="2.35rem"/>
        <div><b>Ahmed Sobhi</b><small>Angular frontend developer</small></div>
      </a>
      <p class="src-note">Live figures from <a href="https://dummyjson.com" target="_blank" rel="noopener">DummyJSON</a> and <a href="https://jsonplaceholder.typicode.com" target="_blank" rel="noopener">JSONPlaceholder</a>.</p>
    </aside>

    <div class="scrim" (click)="closeMenu()" aria-hidden="true"></div>

    <div class="main">
      <header class="top">
        <button class="iconbtn burger" (click)="toggleMenu()" [attr.aria-expanded]="open()" aria-controls="sidebar" aria-label="Open menu"><nd-icon name="menu"/></button>
        <label class="sbox">
          <nd-icon name="search"/>
          <input #q type="search" placeholder="Search anything..." aria-label="Search users, posts, todos and products" (keydown.enter)="search(q.value)"/>
        </label>
        <div class="topr">
          <button class="iconbtn" [class.spin]="busy()" (click)="refresh()" [disabled]="busy()" aria-label="Refresh data" matTooltip="Refresh data"><nd-icon name="refresh"/></button>
          <a class="avatar" routerLink="/settings" matTooltip="Settings" style="width:2.35rem;height:2.35rem"><span aria-hidden="true">AS</span><span class="sr">Settings</span></a>
        </div>
      </header>
      <span class="sr" role="status" aria-live="polite">{{ status() }}</span>
      <router-outlet/>
    </div>
  </div>`,
})
export class App {
  private router = inject(Router);
  private store = inject(Store);
  private announcer = inject(LiveAnnouncer);
  private titleSvc = inject(Title);
  private searchInput = viewChild<ElementRef<HTMLInputElement>>('q');
  open = this.store.selectSignal(uiFeature.selectMenuOpen);
  busy = this.store.selectSignal(uiFeature.selectRefreshing);
  status = this.store.selectSignal(uiFeature.selectStatus);
  private lastPath = '';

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
    const sub = this.router.events.subscribe(e => {
      if (!(e instanceof NavigationEnd)) return;
      this.closeMenu();
      // A new page: tell screen readers and move keyboard focus to the content.
      // Changing only the query string (search, filters) keeps focus where it is.
      const path = e.urlAfterRedirects.split(/[?#]/)[0];
      if (this.lastPath && path !== this.lastPath) {
        queueMicrotask(() => {
          this.announcer.announce(`${this.titleSvc.getTitle().replace(' · NovaDash', '')} page`, 'polite');
          document.getElementById('content')?.focus({ preventScroll: true });
        });
      }
      this.lastPath = path;
    });
    inject(DestroyRef).onDestroy(() => sub.unsubscribe());
    // Lock page scroll while the mobile drawer is open.
    effect(() => { document.body.style.overflow = this.open() ? 'hidden' : ''; });
  }

  @HostListener('document:keydown.escape') onEsc() { this.closeMenu(); }

  @HostListener('document:keydown', ['$event'])
  onKey(e: KeyboardEvent) {
    const t = e.target as HTMLElement | null;
    const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
    if (e.key === '/' && !typing) { e.preventDefault(); this.searchInput()?.nativeElement.focus(); }
  }

  closeMenu() { this.store.dispatch(UiActions.closeMenu()); }
  toggleMenu() { this.store.dispatch(UiActions.toggleMenu()); }

  search(v: string) {
    const first = this.router.url.split(/[/?]/)[1];
    const target = ['users', 'posts', 'todos', 'products'].includes(first) ? first : 'users';
    this.router.navigate(['/', target], { queryParams: { q: v.trim() || null } });
  }

  /** Drops the cache and re-runs every live query in the app. */
  refresh() { this.store.dispatch(UiActions.refreshRequested()); }
}
