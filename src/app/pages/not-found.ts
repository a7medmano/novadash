import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../core/ui';

@Component({
  imports: [RouterLink, Icon],
  template: `
  <main class="mx-auto flex w-full max-w-[1560px] animate-[rise_.34s_var(--ease)_both] flex-col gap-[var(--gap)] px-4 pt-[18px] pb-14 sm:px-6 sm:pt-[26px] sm:pb-16 lg:px-8 lg:pt-[30px] lg:pb-[72px]" id="content" tabindex="-1">
    <div class="card empty relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 px-4 py-[36px] text-center text-[.875rem] text-mut [&>b]:mb-1.5 [&>b]:block [&>b]:text-[1rem] [&>b]:font-bold [&>b]:text-tx" style="padding:56px 20px">
      <span class="inline-flex items-center gap-2 text-[length:var(--fs-xs)] font-bold uppercase tracking-[.2em] text-acc-2 before:h-px before:w-4 before:bg-acc before:opacity-90 before:content-['']" style="justify-content:center">404</span>
      <h1 style="margin:14px 0 8px">This page does not exist</h1>
      <p style="color:var(--mut);max-width:44ch;margin:0 auto 22px">The link may be old, or the record behind it is gone. The dashboard is still where you left it.</p>
      <a class="btn inline-flex cursor-pointer items-center justify-center gap-2 rounded-pill border border-transparent bg-[linear-gradient(135deg,#7c3aed,var(--acc-deep))] px-[18px] py-2.5 text-[.875rem] font-bold text-white shadow-[0_0_22px_rgba(139,92,246,.28)] transition-[transform,box-shadow,border-color,background-color,color] duration-[180ms] ease-[var(--ease)] hover:-translate-y-0.5 hover:shadow-[0_0_34px_rgba(139,92,246,.5)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:transform-none" routerLink="/dashboard"><nd-icon name="dashboard"/>Back to dashboard</a>
    </div>
  </main>`,
})
export class NotFound {}
