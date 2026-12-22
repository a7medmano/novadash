import { Component, computed, input, model, output, signal } from '@angular/core';

const PATHS: Record<string, string> = {
  dashboard: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',
  analytics: 'M3 20h18M6 16V10M11 16V4M16 16v-6M21 16V7',
  reports: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7',
  users: 'M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M21 20v-1a4 4 0 0 0-3-3.9M16 4.1a3.5 3.5 0 0 1 0 6.8',
  posts: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',
  todos: 'M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9',
  products: 'M21 8l-9-5-9 5 9 5zM3 8v8l9 5 9-5V8M12 13v8',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16M21 21l-4.3-4.3',
  refresh: 'M21 12a9 9 0 1 1-3.2-6.9M21 3v5h-5',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M6 6l12 12M18 6L6 18',
  back: 'M19 12H5M12 19l-7-7 7-7',
  arrow: 'M5 12h14M12 5l7 7-7 7',
  up: 'M7 17L17 7M8 7h9v9',
  star: 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z',
  mail: 'M3 5h18v14H3zM3 7l9 6 9-6',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  pin: 'M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11M12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4',
  check: 'M5 12l5 5L20 7',
  heart: 'M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 22l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8',
  eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
  chart: 'M3 3v18h18M7 15l4-4 3 3 5-6',
  box: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2',
};

@Component({
  selector: 'nd-icon',
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path [attr.d]="d()"/></svg>`,
  host: { class: 'ico' },
})
export class Icon { name = input.required<string>(); d = computed(() => PATHS[this.name()] ?? ''); }

@Component({
  selector: 'nd-skel',
  template: ``,
  host: { class: 'skel block rounded-sm bg-[linear-gradient(90deg,rgba(255,255,255,.045),rgba(255,255,255,.1),rgba(255,255,255,.045))] bg-[length:200%_100%] animate-[sh_1.4s_infinite_linear]', '[style.height]': 'h()', '[style.width]': 'w()', role: 'status', 'aria-label': 'Loading' },
})
export class Skel { h = input('1rem'); w = input('100%'); }

@Component({
  selector: 'nd-error',
  template: `
  <div class="errbox flex flex-col items-start gap-2.5 rounded-lg border border-[rgba(251,113,133,.32)] bg-[rgba(251,113,133,.07)] p-[18px]" role="alert">
    <b>That data did not load</b>
    <span>{{ msg() }}</span>
    <button class="btn ghost sm inline-flex cursor-pointer items-center justify-center gap-2 rounded-pill border border-transparent bg-[linear-gradient(135deg,#7c3aed,var(--acc-deep))] px-[18px] py-2.5 text-[.875rem] font-bold text-white shadow-[0_0_22px_rgba(139,92,246,.28)] transition-[transform,box-shadow,border-color,background-color,color] duration-[180ms] ease-[var(--ease)] hover:-translate-y-0.5 hover:shadow-[0_0_34px_rgba(139,92,246,.5)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:transform-none border-line bg-none bg-[#0a0714] font-semibold text-tx shadow-none hover:border-acc hover:bg-acc/12 hover:text-white hover:shadow-none px-[14px] py-[7px] text-[.8125rem]" (click)="retry.emit()"><nd-icon name="refresh"/>Try again</button>
  </div>`,
  imports: [Icon],
})
export class ErrorBox { msg = input('Could not reach the API.'); retry = output<void>(); }

@Component({
  selector: 'nd-avatar',
  template: `@if (show()) { <img [src]="src()" [alt]="name()" loading="lazy" (error)="failed.set(true)"> } @else { <span aria-hidden="true">{{ initials() }}</span> }`,
  host: { class: 'avatar inline-grid flex-none place-items-center overflow-hidden rounded-full bg-[linear-gradient(135deg,var(--acc),var(--acc-deep))] text-[.72em] font-extrabold uppercase tracking-[.02em] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,.14)]', '[style.width]': 'size()', '[style.height]': 'size()', '[attr.role]': "'img'", '[attr.aria-label]': 'name()' },
})
export class Avatar {
  src = input<string>(''); name = input(''); size = input('2.4rem');
  failed = signal(false);
  show = computed(() => !!this.src() && !this.failed());
  initials = computed(() => this.name().split(/\s+/).filter(Boolean).map(s => s[0]).join('').slice(0, 2).toUpperCase() || '?');
}

@Component({
  selector: 'nd-pager',
  imports: [Icon],
  template: `
  <div class="pager mt-4 flex flex-wrap items-center justify-between gap-3 text-[.8125rem] text-mut">
    <span class="pg-info tabular-nums">{{ from() }}-{{ to() }} of {{ total() }}</span>
    <div class="pg-btns flex items-center gap-2">
      <button class="btn ghost sm inline-flex cursor-pointer items-center justify-center gap-2 rounded-pill border border-transparent bg-[linear-gradient(135deg,#7c3aed,var(--acc-deep))] px-[18px] py-2.5 text-[.875rem] font-bold text-white shadow-[0_0_22px_rgba(139,92,246,.28)] transition-[transform,box-shadow,border-color,background-color,color] duration-[180ms] ease-[var(--ease)] hover:-translate-y-0.5 hover:shadow-[0_0_34px_rgba(139,92,246,.5)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:transform-none border-line bg-none bg-[#0a0714] font-semibold text-tx shadow-none hover:border-acc hover:bg-acc/12 hover:text-white hover:shadow-none px-[14px] py-[7px] text-[.8125rem]" [disabled]="page() <= 1" (click)="page.set(page() - 1)" aria-label="Previous page"><nd-icon name="back"/></button>
      <span class="pg-num">Page {{ page() }} / {{ pages() }}</span>
      <button class="btn ghost sm inline-flex cursor-pointer items-center justify-center gap-2 rounded-pill border border-transparent bg-[linear-gradient(135deg,#7c3aed,var(--acc-deep))] px-[18px] py-2.5 text-[.875rem] font-bold text-white shadow-[0_0_22px_rgba(139,92,246,.28)] transition-[transform,box-shadow,border-color,background-color,color] duration-[180ms] ease-[var(--ease)] hover:-translate-y-0.5 hover:shadow-[0_0_34px_rgba(139,92,246,.5)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:transform-none border-line bg-none bg-[#0a0714] font-semibold text-tx shadow-none hover:border-acc hover:bg-acc/12 hover:text-white hover:shadow-none px-[14px] py-[7px] text-[.8125rem]" [disabled]="page() >= pages()" (click)="page.set(page() + 1)" aria-label="Next page"><nd-icon name="arrow"/></button>
    </div>
  </div>`,
})
export class Pager {
  total = input.required<number>(); size = input(10); page = model(1);
  pages = computed(() => Math.max(1, Math.ceil(this.total() / this.size())));
  from = computed(() => this.total() ? (this.page() - 1) * this.size() + 1 : 0);
  to = computed(() => Math.min(this.total(), this.page() * this.size()));
}
