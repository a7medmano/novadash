import { MatFormField } from '@angular/material/form-field';
import { MatOption, MatSelect } from '@angular/material/select';
import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api, query } from '../core/api';
import { DecimalPipe } from '@angular/common';
import { ErrorBox, Icon, Pager, Skel } from '../core/ui';
import { pretty } from '../core/stats';

@Component({
  imports: [MatFormField, MatSelect, MatOption, RouterLink, Icon, Skel, ErrorBox, Pager, DecimalPipe],
  template: `
  <main class="mx-auto flex w-full max-w-[1560px] animate-[rise_.34s_var(--ease)_both] flex-col gap-[var(--gap)] px-4 pt-[18px] pb-14 sm:px-6 sm:pt-[26px] sm:pb-16 lg:px-8 lg:pt-[30px] lg:pb-[72px]" id="content" tabindex="-1">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <span class="inline-flex items-center gap-2 text-[length:var(--fs-xs)] font-bold uppercase tracking-[.2em] text-acc-2 before:h-px before:w-4 before:bg-acc before:opacity-90 before:content-['']">Catalog</span>
        <h1>Products</h1>
        <p class="mt-2.5 max-w-[60ch] text-[length:var(--fs-body)] text-mut">{{ total() }} products from the NovaDash API, across {{ cats().length }} categories. Every card opens the full record with its reviews.</p>
      </div>
    </header>

    <div class="tools flex flex-wrap items-center gap-2.5">
      <label class="flex min-w-0 flex-[1_1_100%] max-w-none max-sm:col-span-full sm:flex-[1_1_18rem] sm:max-w-96 items-center gap-[9px] rounded-[12px] border border-line bg-white/4 px-3 py-[9px] text-mut transition-[border-color,background-color,box-shadow] duration-200 ease-[var(--ease)] hover:border-white/24 focus-within:border-acc focus-within:bg-acc/8 focus-within:shadow-[0_0_0_3px_rgba(139,92,246,.16)]">
        <nd-icon name="search"/>
        <input class="min-w-0 flex-1 border-0 bg-transparent text-[.9375rem] text-fg outline-none placeholder:text-[#7c7c88] [&::-webkit-search-cancel-button]:appearance-none" type="search" placeholder="Search products, brands, tags..." [value]="term()" (input)="onTerm($any($event.target).value)" aria-label="Search products"/>
      </label>
      <mat-form-field class="nd-select" appearance="outline" subscriptSizing="dynamic">
        <mat-select [value]="cat()" (selectionChange)="cat.set($event.value); page.set(1)" aria-label="Filter by category" panelClass="nd-panel">
        <mat-option value="">All categories</mat-option>
        @for (c of cats(); track c) { <mat-option [value]="c">{{ c }}</mat-option> }
      </mat-select>
      </mat-form-field>
      <mat-form-field class="nd-select" appearance="outline" subscriptSizing="dynamic">
        <mat-select [value]="sort()" (selectionChange)="sort.set($event.value); page.set(1)" aria-label="Sort products" panelClass="nd-panel">
        <mat-option value="id">Default order</mat-option><mat-option value="rating">Top rated</mat-option><mat-option value="low">Price: low to high</mat-option><mat-option value="high">Price: high to low</mat-option>
      </mat-select>
      </mat-form-field>
    </div>

    @if (q.state().error) { <nd-error [msg]="q.state().error!" (retry)="q.reload()"/> }
    @else if (q.state().loading) { <div class="cards grid2 grid grid-cols-2 gap-3 sm:gap-[var(--gap)] lg:grid-cols-3 2xl:grid-cols-4">@for (i of [1,2,3,4,5,6,7,8]; track i) { <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0"><nd-skel h="15rem"/></div> }</div> }
    @else if (!rows().length) { <div class="card empty relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 px-4 py-[36px] text-center text-[.875rem] text-mut [&>b]:mb-1.5 [&>b]:block [&>b]:text-[1rem] [&>b]:font-bold [&>b]:text-tx"><b>No matches</b>No product matches these filters.</div> }
    @else {
      <div class="cards grid2 grid grid-cols-2 gap-3 sm:gap-[var(--gap)] lg:grid-cols-3 2xl:grid-cols-4">
        @for (p of paged(); track p.id) {
          <a class="card pcard relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 transition-[border-color,transform,background-color] duration-[220ms] ease-[var(--ease)] hover:border-acc/55 hover:bg-card-hi hover:-translate-y-[3px] active:-translate-y-px" [routerLink]="['/products', p.id]">
            <div class="im grid aspect-[4/3] place-items-center overflow-hidden rounded-md border border-line-2 bg-[radial-gradient(circle_at_50%_45%,rgba(139,92,246,.20),rgba(255,255,255,.03)_62%)]"><img [src]="p.thumbnail" [alt]="p.title" loading="lazy"/></div>
            <div class="row2 flex items-center justify-between gap-2" style="align-items:center">
              <span class="tag inline-flex items-center rounded-pill border border-acc/22 bg-acc/14 px-[9px] py-[2px] text-[.6875rem] font-semibold capitalize text-acc-2">{{ pretty(p.category) }}</span>
              @if (p.discountPercentage >= 1) { <span class="tag g inline-flex items-center rounded-pill border border-acc/22 bg-acc/14 px-[9px] py-[2px] text-[.6875rem] font-semibold capitalize text-acc-2">-{{ p.discountPercentage | number: '1.0-0' }}%</span> }
            </div>
            <h3>{{ p.title }}</h3>
            <div class="row2 flex items-center justify-between gap-2" style="margin-top:auto;padding-top:2px">
              <span class="price font-extrabold text-[1.0625rem] tracking-[-.02em] tabular-nums">&#36;{{ p.price }}</span>
              <span class="stars inline-flex items-center gap-1 text-[.8125rem] font-bold tabular-nums text-warn"><nd-icon name="star"/>{{ p.rating }}</span>
            </div>
          </a>
        }
      </div>
      <nd-pager [total]="rows().length" [size]="12" [(page)]="page"/>
    }
  </main>`,
})
export class Products {
  pretty = pretty;
  private api = inject(Api);
  q0 = input('', { alias: 'q' });
  term = linkedSignal(() => this.q0() ?? '');
  cat = signal(''); sort = signal('id'); page = signal(1);
  q = query(() => this.api.products());
  total = computed(() => this.q.state().data?.length ?? '...');
  cats = computed(() => [...new Set((this.q.state().data ?? []).map(p => p.category))].sort());
  onTerm(v: string) { this.term.set(v); this.page.set(1); }
  rows = computed(() => {
    const t = this.term().toLowerCase().trim();
    let r = (this.q.state().data ?? []).filter(p => (!this.cat() || p.category === this.cat()) && (!t || `${p.title} ${p.brand ?? ''} ${p.category} ${p.tags.join(' ')}`.toLowerCase().includes(t)));
    const s = this.sort();
    if (s === 'rating') r = [...r].sort((a, b) => b.rating - a.rating);
    if (s === 'low') r = [...r].sort((a, b) => a.price - b.price);
    if (s === 'high') r = [...r].sort((a, b) => b.price - a.price);
    return r;
  });
  paged = computed(() => this.rows().slice((this.page() - 1) * 12, this.page() * 12));
}
