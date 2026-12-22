import { MatButtonToggle, MatButtonToggleGroup } from '@angular/material/button-toggle';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Api, query } from '../core/api';
import { ErrorBox, Icon, Skel } from '../core/ui';
import { Bars, C, Donut, LineChart } from '../core/charts';
import { money, pretty, audienceByAge, catalogByPrice } from '../core/stats';

@Component({
  imports: [MatButtonToggleGroup, MatButtonToggle, RouterLink, Icon, Skel, ErrorBox, LineChart, Bars, Donut],
  template: `
  <main class="mx-auto flex w-full max-w-[1560px] animate-[rise_.34s_var(--ease)_both] flex-col gap-[var(--gap)] px-4 pt-[18px] pb-14 sm:px-6 sm:pt-[26px] sm:pb-16 lg:px-8 lg:pt-[30px] lg:pb-[72px]" id="content" tabindex="-1">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <span class="inline-flex items-center gap-2 text-[length:var(--fs-xs)] font-bold uppercase tracking-[.2em] text-acc-2 before:h-px before:w-4 before:bg-acc before:opacity-90 before:content-['']">Overview</span>
        <h1>Welcome back, Ahmed</h1>
        <p class="mt-2.5 max-w-[60ch] text-[length:var(--fs-body)] text-mut">Every figure on this page comes from the NovaDash API, aggregated in PostgreSQL. Nothing here is typed in by hand.</p>
      </div>
      <a class="btn ghost sm inline-flex cursor-pointer items-center justify-center gap-2 rounded-pill border border-transparent bg-[linear-gradient(135deg,#7c3aed,var(--acc-deep))] px-[18px] py-2.5 text-[.875rem] font-bold text-white shadow-[0_0_22px_rgba(139,92,246,.28)] transition-[transform,box-shadow,border-color,background-color,color] duration-[180ms] ease-[var(--ease)] hover:-translate-y-0.5 hover:shadow-[0_0_34px_rgba(139,92,246,.5)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:transform-none border-line bg-[#0a0714] font-semibold text-tx shadow-none hover:border-acc hover:bg-acc/12 hover:text-white hover:shadow-none px-[14px] py-[7px] text-[.8125rem]" routerLink="/reports"><nd-icon name="reports"/>Open report</a>
    </header>

    @if (q.state().error) { <nd-error [msg]="q.state().error!" (retry)="q.reload()"/> }
    @else if (q.state().loading || !d()) {
      <div class="grid g3 grid min-w-0 grid-cols-1 gap-[var(--gap)] sm:grid-cols-3">@for (i of [1,2,3]; track i) { <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0"><nd-skel h="3.4rem"/></div> }</div>
      <div class="split grid grid-cols-1 gap-[var(--gap)] lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]"><div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0"><nd-skel h="15rem"/></div><div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0"><nd-skel h="15rem"/></div></div>
      <div class="grid g4 grid min-w-0 grid-cols-2 gap-[var(--gap)] sm:grid-cols-4">@for (i of [1,2,3,4]; track i) { <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0"><nd-skel h="2.6rem"/></div> }</div>
      <div class="split2 grid grid-cols-1 gap-[var(--gap)] lg:grid-cols-2"><div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0"><nd-skel h="12rem"/></div><div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0"><nd-skel h="12rem"/></div></div>
    } @else {
      @let v = d()!;

      <section class="grid g3 grid min-w-0 grid-cols-1 gap-[var(--gap)] sm:grid-cols-3" aria-label="Key metrics">
        <a class="card stat relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 transition-[border-color,transform,background-color] duration-[220ms] ease-[var(--ease)] hover:border-acc/55 hover:bg-card-hi hover:-translate-y-[3px] active:-translate-y-px flex items-center gap-3.5 overflow-hidden after:pointer-events-none after:absolute after:right-[-35%] after:bottom-[-75%] after:left-[42%] after:h-[150%] after:bg-[radial-gradient(closest-side,var(--glow,rgba(139,92,246,.22)),transparent)] after:content-['']" routerLink="/users" style="--glow:rgba(139,92,246,.28)">
          <span class="sico grid h-11 w-11 flex-none place-items-center rounded-md bg-[var(--ib,rgba(139,92,246,.16))] text-[color:var(--ic,var(--acc-2))] text-[1.05rem] shadow-[inset_0_0_0_1px_rgba(255,255,255,.08)]"><nd-icon name="users"/></span>
          <div><span class="k block text-[length:var(--fs-xs)] font-bold uppercase tracking-[.14em] text-mut">Total users</span><b class="v mt-[3px] block text-[length:var(--fs-num)] font-extrabold leading-[1.1] tracking-[-.035em] tabular-nums">{{ v.users }}</b><span class="chip mt-[7px] inline-flex items-center gap-[5px] whitespace-nowrap rounded-pill border border-line-2 bg-white/5 px-2 py-[2px] text-[.6875rem] font-semibold text-mut">across {{ v.states }} states</span></div>
        </a>
        <a class="card stat relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 transition-[border-color,transform,background-color] duration-[220ms] ease-[var(--ease)] hover:border-acc/55 hover:bg-card-hi hover:-translate-y-[3px] active:-translate-y-px flex items-center gap-3.5 overflow-hidden after:pointer-events-none after:absolute after:right-[-35%] after:bottom-[-75%] after:left-[42%] after:h-[150%] after:bg-[radial-gradient(closest-side,var(--glow,rgba(139,92,246,.22)),transparent)] after:content-['']" routerLink="/reports" style="--ib:rgba(167,139,250,.16);--ic:#c4b5fd;--glow:rgba(196,181,253,.22)">
          <span class="sico grid h-11 w-11 flex-none place-items-center rounded-md bg-[var(--ib,rgba(139,92,246,.16))] text-[color:var(--ic,var(--acc-2))] text-[1.05rem] shadow-[inset_0_0_0_1px_rgba(255,255,255,.08)]"><nd-icon name="reports"/></span>
          <div><span class="k block text-[length:var(--fs-xs)] font-bold uppercase tracking-[.14em] text-mut">Revenue</span><b class="v mt-[3px] block text-[length:var(--fs-num)] font-extrabold leading-[1.1] tracking-[-.035em] tabular-nums">{{ v.rev }}</b><span class="chip b mt-[7px] inline-flex items-center gap-[5px] whitespace-nowrap rounded-pill border border-line-2 bg-white/5 px-2 py-[2px] text-[.6875rem] font-semibold text-mut">derived · {{ v.carts }} carts</span></div>
        </a>
        <a class="card stat relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 transition-[border-color,transform,background-color] duration-[220ms] ease-[var(--ease)] hover:border-acc/55 hover:bg-card-hi hover:-translate-y-[3px] active:-translate-y-px flex items-center gap-3.5 overflow-hidden after:pointer-events-none after:absolute after:right-[-35%] after:bottom-[-75%] after:left-[42%] after:h-[150%] after:bg-[radial-gradient(closest-side,var(--glow,rgba(139,92,246,.22)),transparent)] after:content-['']" routerLink="/products" style="--ib:rgba(240,171,252,.14);--ic:#f0abfc;--glow:rgba(240,171,252,.2)">
          <span class="sico grid h-11 w-11 flex-none place-items-center rounded-md bg-[var(--ib,rgba(139,92,246,.16))] text-[color:var(--ic,var(--acc-2))] text-[1.05rem] shadow-[inset_0_0_0_1px_rgba(255,255,255,.08)]"><nd-icon name="star"/></span>
          <div><span class="k block text-[length:var(--fs-xs)] font-bold uppercase tracking-[.14em] text-mut">Average rating</span><b class="v mt-[3px] block text-[length:var(--fs-num)] font-extrabold leading-[1.1] tracking-[-.035em] tabular-nums">{{ v.rating }}<span style="font-size:.5em;font-weight:700;color:var(--mut)"> / 5</span></b><span class="chip mt-[7px] inline-flex items-center gap-[5px] whitespace-nowrap rounded-pill border border-line-2 bg-white/5 px-2 py-[2px] text-[.6875rem] font-semibold text-mut">{{ v.products }} products · {{ v.reviews }} reviews</span></div>
        </a>
      </section>

      <section class="split grid grid-cols-1 gap-[var(--gap)] lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]" aria-label="Charts">
        <div class="card fill relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 flex flex-col">
          <header>
            <div><h2>Analytics overview</h2></div>
            <mat-button-toggle-group class="seg inline-flex gap-[2px] rounded-pill border border-line bg-white/5 p-[3px]" [value]="mode()" (change)="mode.set($event.value)" aria-label="Chart basis" hideSingleSelectionIndicator>
              <mat-button-toggle value="aud">Audience</mat-button-toggle>
              <mat-button-toggle value="cat">Catalog</mat-button-toggle>
            </mat-button-toggle-group>
          </header>
          <div class="lg flex flex-wrap gap-3.5 text-[.8125rem] font-semibold text-mut" style="margin-bottom:14px">
            <span><i [style.background]="series().s[0].color"></i>{{ series().s[0].name }}</span>
            <span><i [style.background]="series().s[1].color"></i>{{ series().s[1].name }}</span>
          </div>
          <nd-line-chart [labels]="series().labels" [series]="series().s" [label]="series().s[0].name + ' and ' + series().s[1].name + ' by ' + series().unit"/>
          <p class="cap mt-3 text-[.75rem] leading-[1.5] text-mut">{{ series().cap }}</p>
        </div>
        <div class="card fill relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 flex flex-col">
          <header><h2>Top regions</h2><span class="sub">Users by state</span></header>
          <nd-bars [items]="v.regions"/>
          <p class="cap mt-3 text-[.75rem] leading-[1.5] text-mut">{{ v.states }} states and territories appear in the user records.</p>
        </div>
      </section>

      <section class="grid g4 grid min-w-0 grid-cols-2 gap-[var(--gap)] sm:grid-cols-4" aria-label="Content totals">
        <a class="card stat sm relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 transition-[border-color,transform,background-color] duration-[220ms] ease-[var(--ease)] hover:border-acc/55 hover:bg-card-hi hover:-translate-y-[3px] active:-translate-y-px flex items-center gap-3.5 overflow-hidden after:pointer-events-none after:absolute after:right-[-35%] after:bottom-[-75%] after:left-[42%] after:h-[150%] after:bg-[radial-gradient(closest-side,var(--glow,rgba(139,92,246,.22)),transparent)] after:content-['']" routerLink="/posts" style="--glow:rgba(139,92,246,.22)">
          <span class="sico grid h-11 w-11 flex-none place-items-center rounded-md bg-[var(--ib,rgba(139,92,246,.16))] text-[color:var(--ic,var(--acc-2))] text-[1.05rem] shadow-[inset_0_0_0_1px_rgba(255,255,255,.08)]"><nd-icon name="posts"/></span><div><span class="k block text-[length:var(--fs-xs)] font-bold uppercase tracking-[.14em] text-mut">Posts</span><b class="v mt-[3px] block text-[length:var(--fs-num)] font-extrabold leading-[1.1] tracking-[-.035em] tabular-nums">{{ v.posts }}</b></div>
        </a>
        <a class="card stat sm relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 transition-[border-color,transform,background-color] duration-[220ms] ease-[var(--ease)] hover:border-acc/55 hover:bg-card-hi hover:-translate-y-[3px] active:-translate-y-px flex items-center gap-3.5 overflow-hidden after:pointer-events-none after:absolute after:right-[-35%] after:bottom-[-75%] after:left-[42%] after:h-[150%] after:bg-[radial-gradient(closest-side,var(--glow,rgba(139,92,246,.22)),transparent)] after:content-['']" routerLink="/products" style="--ib:rgba(167,139,250,.14);--ic:#a78bfa;--glow:rgba(167,139,250,.2)">
          <span class="sico grid h-11 w-11 flex-none place-items-center rounded-md bg-[var(--ib,rgba(139,92,246,.16))] text-[color:var(--ic,var(--acc-2))] text-[1.05rem] shadow-[inset_0_0_0_1px_rgba(255,255,255,.08)]"><nd-icon name="products"/></span><div><span class="k block text-[length:var(--fs-xs)] font-bold uppercase tracking-[.14em] text-mut">Products</span><b class="v mt-[3px] block text-[length:var(--fs-num)] font-extrabold leading-[1.1] tracking-[-.035em] tabular-nums">{{ v.products }}</b></div>
        </a>
        <a class="card stat sm relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 transition-[border-color,transform,background-color] duration-[220ms] ease-[var(--ease)] hover:border-acc/55 hover:bg-card-hi hover:-translate-y-[3px] active:-translate-y-px flex items-center gap-3.5 overflow-hidden after:pointer-events-none after:absolute after:right-[-35%] after:bottom-[-75%] after:left-[42%] after:h-[150%] after:bg-[radial-gradient(closest-side,var(--glow,rgba(139,92,246,.22)),transparent)] after:content-['']" routerLink="/todos" style="--ib:rgba(129,140,248,.14);--ic:#a5b4fc;--glow:rgba(129,140,248,.2)">
          <span class="sico grid h-11 w-11 flex-none place-items-center rounded-md bg-[var(--ib,rgba(139,92,246,.16))] text-[color:var(--ic,var(--acc-2))] text-[1.05rem] shadow-[inset_0_0_0_1px_rgba(255,255,255,.08)]"><nd-icon name="todos"/></span><div><span class="k block text-[length:var(--fs-xs)] font-bold uppercase tracking-[.14em] text-mut">Todos</span><b class="v mt-[3px] block text-[length:var(--fs-num)] font-extrabold leading-[1.1] tracking-[-.035em] tabular-nums">{{ v.todos }}<span class="chip mt-[7px] inline-flex items-center gap-[5px] whitespace-nowrap rounded-pill border border-line-2 bg-white/5 px-2 py-[2px] text-[.6875rem] font-semibold text-mut">{{ v.done }}% done</span></b></div>
        </a>
        <a class="card stat sm relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 transition-[border-color,transform,background-color] duration-[220ms] ease-[var(--ease)] hover:border-acc/55 hover:bg-card-hi hover:-translate-y-[3px] active:-translate-y-px flex items-center gap-3.5 overflow-hidden after:pointer-events-none after:absolute after:right-[-35%] after:bottom-[-75%] after:left-[42%] after:h-[150%] after:bg-[radial-gradient(closest-side,var(--glow,rgba(139,92,246,.22)),transparent)] after:content-['']" routerLink="/products" style="--ib:rgba(240,171,252,.12);--ic:#f0abfc;--glow:rgba(240,171,252,.18)">
          <span class="sico grid h-11 w-11 flex-none place-items-center rounded-md bg-[var(--ib,rgba(139,92,246,.16))] text-[color:var(--ic,var(--acc-2))] text-[1.05rem] shadow-[inset_0_0_0_1px_rgba(255,255,255,.08)]"><nd-icon name="heart"/></span><div><span class="k block text-[length:var(--fs-xs)] font-bold uppercase tracking-[.14em] text-mut">Reviews</span><b class="v mt-[3px] block text-[length:var(--fs-num)] font-extrabold leading-[1.1] tracking-[-.035em] tabular-nums">{{ v.reviews }}</b></div>
        </a>
      </section>

      <section class="split2 grid grid-cols-1 gap-[var(--gap)] lg:grid-cols-2" aria-label="Catalog">
        <div class="card fill relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 flex flex-col">
          <header><h2>Products by category</h2><a class="btn ghost sm inline-flex cursor-pointer items-center justify-center gap-2 rounded-pill border border-transparent bg-[linear-gradient(135deg,#7c3aed,var(--acc-deep))] px-[18px] py-2.5 text-[.875rem] font-bold text-white shadow-[0_0_22px_rgba(139,92,246,.28)] transition-[transform,box-shadow,border-color,background-color,color] duration-[180ms] ease-[var(--ease)] hover:-translate-y-0.5 hover:shadow-[0_0_34px_rgba(139,92,246,.5)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:transform-none border-line bg-[#0a0714] font-semibold text-tx shadow-none hover:border-acc hover:bg-acc/12 hover:text-white hover:shadow-none px-[14px] py-[7px] text-[.8125rem]" routerLink="/products">View all<nd-icon name="arrow"/></a></header>
          <nd-donut [items]="v.cats" unit="products" label="Products by category"/>
          <div class="card-foot mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-line-2 pt-[13px] text-[.75rem] text-mut [&>b]:font-bold [&>b]:text-tx"><span><b>{{ v.catCount }}</b> categories</span><span><b>{{ v.products }}</b> products</span></div>
        </div>
        <div class="card fill relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 flex flex-col">
          <header><h2>Top rated products</h2><a class="btn ghost sm inline-flex cursor-pointer items-center justify-center gap-2 rounded-pill border border-transparent bg-[linear-gradient(135deg,#7c3aed,var(--acc-deep))] px-[18px] py-2.5 text-[.875rem] font-bold text-white shadow-[0_0_22px_rgba(139,92,246,.28)] transition-[transform,box-shadow,border-color,background-color,color] duration-[180ms] ease-[var(--ease)] hover:-translate-y-0.5 hover:shadow-[0_0_34px_rgba(139,92,246,.5)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:transform-none border-line bg-[#0a0714] font-semibold text-tx shadow-none hover:border-acc hover:bg-acc/12 hover:text-white hover:shadow-none px-[14px] py-[7px] text-[.8125rem]" routerLink="/products">View all<nd-icon name="arrow"/></a></header>
          <div class="list flex flex-col gap-2">
            @for (p of v.best; track p.id) {
              <a class="li flex items-start gap-3 rounded-md border border-line-2 bg-white/[.025] p-3 transition-[border-color,background-color,transform] duration-[180ms] ease-[var(--ease)] hover:border-acc/50 hover:bg-acc/8 hover:translate-x-0.5" [routerLink]="['/products', p.id]">
                <span class="pthumb"><img [src]="p.thumbnail" alt="" loading="lazy"/></span>
                <div style="flex:1;min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ p.title }}</b><p>{{ p.prettyCat }}</p></div>
                <span class="stars inline-flex items-center gap-1 text-[.8125rem] font-bold tabular-nums text-warn"><nd-icon name="star"/>{{ p.rating }}</span>
              </a>
            }
          </div>
          <div class="card-foot mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-line-2 pt-[13px] text-[.75rem] text-mut [&>b]:font-bold [&>b]:text-tx"><span>Highest rated of <b>{{ v.products }}</b></span><span>out of 5</span></div>
        </div>
      </section>
    }
  </main>`,
})
export class Dashboard {
  private api = inject(Api);
  mode = signal<'aud' | 'cat'>('aud');

  q = query(() => forkJoin({ stats: this.api.stats(), users: this.api.users(), posts: this.api.posts(), products: this.api.products() }));

  /** Counts, categories, regions and the top rated products all come from /api/stats/dashboard. */
  d = computed(() => {
    const r = this.q.state().data; if (!r) return null;
    const s = r.stats;
    const all = s.topCategories;
    const head = all.slice(0, 6);
    const rest = all.slice(6).reduce((a, x) => a + x.value, 0);
    return {
      users: s.users,
      states: s.states,
      rev: money(s.revenue), avg: money(s.averageCartValue), carts: s.carts,
      posts: s.posts, products: s.products, todos: s.todos,
      done: Math.round(s.todoCompletionPercent),
      reviews: s.reviews,
      rating: s.averageRating.toFixed(2),
      regions: s.usersByState,
      catCount: s.categories,
      cats: rest
        ? [...head.map(h => ({ ...h, name: pretty(h.name) })), { name: 'Other (' + (all.length - 6) + ' categories)', value: rest }]
        : head.map(h => ({ ...h, name: pretty(h.name) })),
      best: s.topRatedProducts.map(p => ({ ...p, prettyCat: pretty(p.category) })),
      users_raw: r.users, posts_raw: r.posts, products_raw: r.products,
    };
  });

  series = computed(() => {
    const v = this.d();
    const aud = this.mode() === 'aud';
    const x = aud ? audienceByAge(v?.users_raw ?? [], v?.posts_raw ?? []) : catalogByPrice(v?.products_raw ?? []);
    const n = aud ? ['Users', 'Posts'] : ['Products', 'Reviews'];
    return {
      labels: x.labels,
      unit: aud ? 'age band' : 'price band',
      cap: aud
        ? `Age bands of ${v?.users_raw.length ?? 0} users, with how many posts each band authored.`
        : `Price bands of ${v?.products_raw.length ?? 0} products, with how many reviews each band collected.`,
      s: [
        { name: n[0], color: C.one, values: x.a },
        { name: n[1], color: C.two, values: x.b },
      ],
    };
  });
}
