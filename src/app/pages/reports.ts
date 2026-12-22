import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Api, query } from '../core/api';
import { ErrorBox, Icon, Skel } from '../core/ui';
import { completion, money, revenue, usd } from '../core/stats';

@Component({
  imports: [RouterLink, Skel, ErrorBox, Icon],
  template: `
  <main class="mx-auto flex w-full max-w-[1560px] animate-[rise_.34s_var(--ease)_both] flex-col gap-[var(--gap)] px-4 pt-[18px] pb-14 sm:px-6 sm:pt-[26px] sm:pb-16 lg:px-8 lg:pt-[30px] lg:pb-[72px]" id="content" tabindex="-1">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <span class="inline-flex items-center gap-2 text-[length:var(--fs-xs)] font-bold uppercase tracking-[.2em] text-acc-2 before:h-px before:w-4 before:bg-acc before:opacity-90 before:content-['']">Reports</span>
        <h1>Cart by cart</h1>
        <p class="mt-2.5 max-w-[60ch] text-[length:var(--fs-body)] text-mut">Revenue here is the sum of every cart's total after discount. It is a derived figure over the cart records, not a number the API reports.</p>
      </div>
    </header>

    @if (q.state().error) { <nd-error [msg]="q.state().error!" (retry)="q.reload()"/> }
    @else if (q.state().loading || !d()) {
      <div class="grid g4 grid min-w-0 grid-cols-2 gap-[var(--gap)] sm:grid-cols-4">@for (i of [1,2,3,4]; track i) { <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0"><nd-skel h="3rem"/></div> }</div>
      <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0"><nd-skel h="18rem"/></div>
    } @else {
      @let v = d()!;
      <section class="grid g4 grid min-w-0 grid-cols-2 gap-[var(--gap)] sm:grid-cols-4">
        <div class="card stat sm relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 flex items-center gap-3.5 overflow-hidden after:pointer-events-none after:absolute after:right-[-35%] after:bottom-[-75%] after:left-[42%] after:h-[150%] after:bg-[radial-gradient(closest-side,var(--glow,rgba(139,92,246,.22)),transparent)] after:content-['']"><span class="sico grid h-11 w-11 flex-none place-items-center rounded-md bg-[var(--ib,rgba(139,92,246,.16))] text-[color:var(--ic,var(--acc-2))] text-[1.05rem] shadow-[inset_0_0_0_1px_rgba(255,255,255,.08)]"><nd-icon name="reports"/></span><div><span class="k block text-[length:var(--fs-xs)] font-bold uppercase tracking-[.14em] text-mut">After discount</span><b class="v mt-[3px] block text-[length:var(--fs-num)] font-extrabold leading-[1.1] tracking-[-.035em] tabular-nums">{{ v.rev }}</b><span class="chip b mt-[7px] inline-flex items-center gap-[5px] whitespace-nowrap rounded-pill border border-line-2 bg-white/5 px-2 py-[2px] text-[.6875rem] font-semibold text-mut">derived</span></div></div>
        <div class="card stat sm relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 flex items-center gap-3.5 overflow-hidden after:pointer-events-none after:absolute after:right-[-35%] after:bottom-[-75%] after:left-[42%] after:h-[150%] after:bg-[radial-gradient(closest-side,var(--glow,rgba(139,92,246,.22)),transparent)] after:content-['']" style="--ib:rgba(167,139,250,.14);--ic:#a78bfa"><span class="sico grid h-11 w-11 flex-none place-items-center rounded-md bg-[var(--ib,rgba(139,92,246,.16))] text-[color:var(--ic,var(--acc-2))] text-[1.05rem] shadow-[inset_0_0_0_1px_rgba(255,255,255,.08)]"><nd-icon name="chart"/></span><div><span class="k block text-[length:var(--fs-xs)] font-bold uppercase tracking-[.14em] text-mut">Before discount</span><b class="v mt-[3px] block text-[length:var(--fs-num)] font-extrabold leading-[1.1] tracking-[-.035em] tabular-nums">{{ v.gross }}</b></div></div>
        <div class="card stat sm relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 flex items-center gap-3.5 overflow-hidden after:pointer-events-none after:absolute after:right-[-35%] after:bottom-[-75%] after:left-[42%] after:h-[150%] after:bg-[radial-gradient(closest-side,var(--glow,rgba(139,92,246,.22)),transparent)] after:content-['']" style="--ib:rgba(196,181,253,.12);--ic:#c4b5fd"><span class="sico grid h-11 w-11 flex-none place-items-center rounded-md bg-[var(--ib,rgba(139,92,246,.16))] text-[color:var(--ic,var(--acc-2))] text-[1.05rem] shadow-[inset_0_0_0_1px_rgba(255,255,255,.08)]"><nd-icon name="box"/></span><div><span class="k block text-[length:var(--fs-xs)] font-bold uppercase tracking-[.14em] text-mut">Units sold</span><b class="v mt-[3px] block text-[length:var(--fs-num)] font-extrabold leading-[1.1] tracking-[-.035em] tabular-nums">{{ v.units }}</b></div></div>
        <div class="card stat sm relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 flex items-center gap-3.5 overflow-hidden after:pointer-events-none after:absolute after:right-[-35%] after:bottom-[-75%] after:left-[42%] after:h-[150%] after:bg-[radial-gradient(closest-side,var(--glow,rgba(139,92,246,.22)),transparent)] after:content-['']" style="--ib:rgba(129,140,248,.12);--ic:#a5b4fc"><span class="sico grid h-11 w-11 flex-none place-items-center rounded-md bg-[var(--ib,rgba(139,92,246,.16))] text-[color:var(--ic,var(--acc-2))] text-[1.05rem] shadow-[inset_0_0_0_1px_rgba(255,255,255,.08)]"><nd-icon name="todos"/></span><div><span class="k block text-[length:var(--fs-xs)] font-bold uppercase tracking-[.14em] text-mut">Todos done</span><b class="v mt-[3px] block text-[length:var(--fs-num)] font-extrabold leading-[1.1] tracking-[-.035em] tabular-nums">{{ v.done }}%</b></div></div>
      </section>

      <div class="card tw-card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 max-sm:rounded-none max-sm:border-0 max-sm:bg-transparent max-sm:p-0">
        <header><h2>Top carts by revenue</h2><span class="sub">{{ v.carts }} carts · {{ v.top.length }} shown</span></header>
        <div class="tw overflow-x-auto [-webkit-overflow-scrolling:touch] -mx-1 px-1">
          <table>
            <thead><tr><th>Customer</th><th>Cart</th><th class="num">Items</th><th class="num hide-s">Quantity</th><th class="num">Total</th><th class="num">After discount</th></tr></thead>
            <tbody>
              @for (c of v.top; track c.id) {
                <tr class="row cursor-pointer transition-[background-color] duration-[160ms] ease-[var(--ease)] hover:bg-acc/8 focus-visible:bg-acc/10 focus-visible:outline-2 focus-visible:outline-acc-2 focus-visible:-outline-offset-2" tabindex="0" [routerLink]="['/users', c.userId]" (keydown.enter)="go(c.userId)">
                  <td data-label="Customer" class="full"><div class="who flex min-w-0 items-center gap-[11px] [&_b]:block [&_b]:font-semibold [&_b]:leading-[1.25] [&_small]:block [&_small]:text-[.75rem] [&_small]:text-mut"><b>{{ c.name }}</b></div></td>
                  <td data-label="Cart"><span class="mono [font-family:var(--mono)] text-[.8125rem] text-mut">#{{ c.id }}</span></td>
                  <td data-label="Items" class="num">{{ c.totalProducts }}</td>
                  <td class="num hide-s">{{ c.totalQuantity }}</td>
                  <td data-label="Total" class="num">{{ usd(c.total) }}</td>
                  <td data-label="After discount" class="num"><b>{{ usd(c.discountedTotal) }}</b></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }
  </main>`,
})
export class Reports {
  usd = usd;
  private router = inject(Router);
  private api = inject(Api);
  q = query(() => forkJoin({ carts: this.api.carts(), users: this.api.users(), todos: this.api.todos() }));
  d = computed(() => {
    const r = this.q.state().data; if (!r) return null;
    const rev = revenue(r.carts);
    return {
      rev: money(rev.total),
      gross: money(r.carts.reduce((a, c) => a + c.total, 0)),
      units: r.carts.reduce((a, c) => a + c.totalQuantity, 0),
      done: Math.round(completion(r.todos)),
      carts: r.carts.length,
      top: [...r.carts].sort((a, b) => b.discountedTotal - a.discountedTotal).slice(0, 12).map(c => {
        const u = r.users.find(x => x.id === c.userId);
        return { ...c, name: u ? u.firstName + ' ' + u.lastName : 'User ' + c.userId };
      }),
    };
  });
  go(id: number) { this.router.navigate(['/users', id]); }
}