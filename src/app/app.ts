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
  <a class="absolute left-3 -top-[60px] z-[100] rounded-pill bg-acc px-4 py-2.5 font-bold text-white transition-[top] duration-200 ease-[var(--ease)] focus:top-3" href="#content">Skip to content</a>
  <div class="relative z-[1] min-h-screen">
    <aside class="fixed top-0 bottom-0 left-0 z-[60] flex w-[min(85vw,304px)] -translate-x-[102%] flex-col gap-6 overflow-y-auto border-r border-line bg-[#050507] px-3.5 pt-[18px] pb-5 transition-transform duration-300 ease-[var(--ease)] lg:w-[272px] lg:translate-x-0 lg:bg-[linear-gradient(180deg,#070709,#000_55%)] lg:px-4 lg:py-[22px]"
           [class.side-open]="open()" id="sidebar" aria-label="Main navigation" [cdkTrapFocus]="open()" [cdkTrapFocusAutoCapture]="open()">
      <a class="flex items-center gap-3 rounded-md px-2 py-1.5 text-[1.125rem] font-extrabold tracking-[-.015em] transition-colors duration-200 ease-[var(--ease)] hover:bg-white/4" routerLink="/dashboard" (click)="closeMenu()">
        <span class="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-[linear-gradient(135deg,#8b5cf6,#4c1d95)] shadow-[0_0_22px_rgba(139,92,246,.45),inset_0_1px_0_rgba(255,255,255,.28)]" aria-hidden="true">
          <svg class="h-[19px] w-[19px]" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 19V6l12 12V5"/></svg>
        </span>
        NovaDash
      </a>

      <nav class="flex flex-col gap-1" aria-label="Overview">
        <span class="px-3 pb-1.5 text-[.625rem] font-bold uppercase tracking-[.22em] text-mut">Overview</span>
        <div class="nav flex flex-col gap-0.5">
          @for (n of overview; track n.path) {
            <a class="flex items-center gap-3 rounded-[12px] px-3 py-2.5 text-[.9375rem] font-semibold text-mut transition-[color,background-color,transform] duration-[180ms] ease-[var(--ease)] hover:bg-white/[.055] hover:text-white active:scale-[.985] data-[active=true]:bg-[linear-gradient(100deg,rgba(139,92,246,.95),rgba(76,29,149,.9))] data-[active=true]:text-white data-[active=true]:shadow-[0_10px_26px_rgba(139,92,246,.28)]"
               routerLinkActive #rla="routerLinkActive" [attr.data-active]="rla.isActive" [routerLink]="'/' + n.path" (click)="closeMenu()"><nd-icon [name]="n.icon"/>{{ n.label }}</a>
          }
        </div>
      </nav>

      <nav class="flex flex-col gap-1" aria-label="Data">
        <span class="px-3 pb-1.5 text-[.625rem] font-bold uppercase tracking-[.22em] text-mut">Data</span>
        <div class="nav flex flex-col gap-0.5">
          @for (n of data; track n.path) {
            <a class="flex items-center gap-3 rounded-[12px] px-3 py-2.5 text-[.9375rem] font-semibold text-mut transition-[color,background-color,transform] duration-[180ms] ease-[var(--ease)] hover:bg-white/[.055] hover:text-white active:scale-[.985] data-[active=true]:bg-[linear-gradient(100deg,rgba(139,92,246,.95),rgba(76,29,149,.9))] data-[active=true]:text-white data-[active=true]:shadow-[0_10px_26px_rgba(139,92,246,.28)]"
               routerLinkActive #rla="routerLinkActive" [attr.data-active]="rla.isActive" [routerLink]="'/' + n.path" (click)="closeMenu()"><nd-icon [name]="n.icon"/>{{ n.label }}</a>
          }
        </div>
      </nav>

      <div class="flex flex-col gap-1">
        <div class="nav flex flex-col gap-0.5">
          <a class="flex items-center gap-3 rounded-[12px] px-3 py-2.5 text-[.9375rem] font-semibold text-mut transition-[color,background-color,transform] duration-[180ms] ease-[var(--ease)] hover:bg-white/[.055] hover:text-white active:scale-[.985] data-[active=true]:bg-[linear-gradient(100deg,rgba(139,92,246,.95),rgba(76,29,149,.9))] data-[active=true]:text-white data-[active=true]:shadow-[0_10px_26px_rgba(139,92,246,.28)]"
             routerLinkActive #rla="routerLinkActive" [attr.data-active]="rla.isActive" routerLink="/settings" (click)="closeMenu()"><nd-icon name="settings"/>Settings</a>
        </div>
      </div>

      <a class="mt-auto flex items-center gap-[11px] rounded-md border border-line bg-white/3 p-2.5 transition-[border-color,background-color] duration-200 ease-[var(--ease)] hover:border-acc/50 hover:bg-acc/8" routerLink="/settings" (click)="closeMenu()">
        <nd-avatar name="Ahmed Sobhi" size="2.35rem"/>
        <div><b class="block text-[.875rem] leading-[1.3]">Ahmed Sobhi</b><small class="block text-[.75rem] text-mut">Software Engineer — Angular & .NET</small></div>
      </a>
      <p class="px-1 text-[.6875rem] leading-normal text-[#8a8a96]">Live figures from the NovaDash API, a .NET service in this repository.</p>
    </aside>

    <div class="fixed inset-0 z-[55] cursor-pointer border-0 bg-black/70 backdrop-blur-[3px] lg:hidden" [class.hidden]="!open()" (click)="closeMenu()" aria-hidden="true"></div>

    <div class="flex min-h-screen min-w-0 flex-col lg:pl-[272px]">
      <header class="sticky top-0 z-40 flex items-center gap-2.5 border-b border-line bg-black/74 px-3.5 py-2.5 backdrop-blur-[16px] backdrop-saturate-[140%] sm:gap-3.5 sm:px-6 sm:py-3 lg:px-8 lg:py-3.5">
        <button class="burger h-10 w-10 flex-none cursor-pointer place-items-center rounded-[12px] border border-line bg-white/3 text-tx transition-[border-color,background-color,color,transform] duration-200 ease-[var(--ease)] hover:border-acc/60 hover:bg-acc/12 hover:text-white active:scale-[.94]" (click)="toggleMenu()" [attr.aria-expanded]="open()" aria-controls="sidebar" aria-label="Open menu"><nd-icon name="menu"/></button>
        <label class="flex min-w-0 flex-1 sm:max-w-[34rem] items-center gap-[9px] rounded-[12px] border border-line bg-white/4 px-3 py-[9px] text-mut transition-[border-color,background-color,box-shadow] duration-200 ease-[var(--ease)] hover:border-white/24 focus-within:border-acc focus-within:bg-acc/8 focus-within:shadow-[0_0_0_3px_rgba(139,92,246,.16)]">
          <nd-icon name="search"/>
          <input #q class="min-w-0 flex-1 border-0 bg-transparent text-[.9375rem] text-fg outline-none placeholder:text-[#7c7c88] [&::-webkit-search-cancel-button]:appearance-none" type="search" placeholder="Search anything..." aria-label="Search users, posts, todos and products" (keydown.enter)="search(q.value)"/>
        </label>
        <div class="ml-auto flex items-center gap-2">
          <button class="grid h-10 w-10 flex-none cursor-pointer place-items-center rounded-[12px] border border-line bg-white/3 text-tx transition-[border-color,background-color,color,transform] duration-200 ease-[var(--ease)] hover:border-acc/60 hover:bg-acc/12 hover:text-white active:scale-[.94] disabled:cursor-progress disabled:opacity-55" [class.spin]="busy()" (click)="refresh()" [disabled]="busy()" aria-label="Refresh data" matTooltip="Refresh data"><nd-icon name="refresh"/></button>
          <a class="avatar inline-grid flex-none place-items-center overflow-hidden rounded-full bg-[linear-gradient(135deg,var(--acc),var(--acc-deep))] text-[.72em] font-extrabold uppercase tracking-[.02em] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,.14)] h-[2.35rem] w-[2.35rem] transition-[box-shadow,transform] duration-200 ease-[var(--ease)] hover:-translate-y-px hover:shadow-[0_0_0_2px_rgba(139,92,246,.7)]" routerLink="/settings" matTooltip="Settings"><span aria-hidden="true">AS</span><span class="sr">Settings</span></a>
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
