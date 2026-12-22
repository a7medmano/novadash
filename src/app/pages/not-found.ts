import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../core/ui';

@Component({
  imports: [RouterLink, Icon],
  template: `
  <main class="mx-auto flex w-full max-w-[1560px] animate-[rise_.34s_var(--ease)_both] flex-col gap-[var(--gap)] px-4 pt-[18px] pb-14 sm:px-6 sm:pt-[26px] sm:pb-16 lg:px-8 lg:pt-[30px] lg:pb-[72px]" id="content" tabindex="-1">
    <div class="card empty" style="padding:56px 20px">
      <span class="inline-flex items-center gap-2 text-[length:var(--fs-xs)] font-bold uppercase tracking-[.2em] text-acc-2 before:h-px before:w-4 before:bg-acc before:opacity-90 before:content-['']" style="justify-content:center">404</span>
      <h1 style="margin:14px 0 8px">This page does not exist</h1>
      <p style="color:var(--mut);max-width:44ch;margin:0 auto 22px">The link may be old, or the record behind it is gone. The dashboard is still where you left it.</p>
      <a class="btn" routerLink="/dashboard"><nd-icon name="dashboard"/>Back to dashboard</a>
    </div>
  </main>`,
})
export class NotFound {}
