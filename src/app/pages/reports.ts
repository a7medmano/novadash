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
      <div class="grid g4">@for (i of [1,2,3,4]; track i) { <div class="card"><nd-skel h="3rem"/></div> }</div>
      <div class="card"><nd-skel h="18rem"/></div>
    } @else {
      @let v = d()!;
      <section class="grid g4">
        <div class="card stat sm"><span class="sico"><nd-icon name="reports"/></span><div><span class="k">After discount</span><b class="v">{{ v.rev }}</b><span class="chip b">derived</span></div></div>
        <div class="card stat sm" style="--ib:rgba(167,139,250,.14);--ic:#a78bfa"><span class="sico"><nd-icon name="chart"/></span><div><span class="k">Before discount</span><b class="v">{{ v.gross }}</b></div></div>
        <div class="card stat sm" style="--ib:rgba(196,181,253,.12);--ic:#c4b5fd"><span class="sico"><nd-icon name="box"/></span><div><span class="k">Units sold</span><b class="v">{{ v.units }}</b></div></div>
        <div class="card stat sm" style="--ib:rgba(129,140,248,.12);--ic:#a5b4fc"><span class="sico"><nd-icon name="todos"/></span><div><span class="k">Todos done</span><b class="v">{{ v.done }}%</b></div></div>
      </section>

      <div class="card tw-card">
        <header><h2>Top carts by revenue</h2><span class="sub">{{ v.carts }} carts · {{ v.top.length }} shown</span></header>
        <div class="tw">
          <table>
            <thead><tr><th>Customer</th><th>Cart</th><th class="num">Items</th><th class="num hide-s">Quantity</th><th class="num">Total</th><th class="num">After discount</th></tr></thead>
            <tbody>
              @for (c of v.top; track c.id) {
                <tr class="row" tabindex="0" [routerLink]="['/users', c.userId]" (keydown.enter)="go(c.userId)">
                  <td data-label="Customer" class="full"><div class="who"><b>{{ c.name }}</b></div></td>
                  <td data-label="Cart"><span class="mono">#{{ c.id }}</span></td>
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