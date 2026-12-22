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
  <main class="page" id="content" tabindex="-1">
    <header class="head">
      <div>
        <span class="kicker">Catalog</span>
        <h1>Products</h1>
        <p class="lede">{{ total() }} products from the NovaDash API, across {{ cats().length }} categories. Every card opens the full record with its reviews.</p>
      </div>
    </header>

    <div class="tools">
      <label class="sbox">
        <nd-icon name="search"/>
        <input type="search" placeholder="Search products, brands, tags..." [value]="term()" (input)="onTerm($any($event.target).value)" aria-label="Search products"/>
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
    @else if (q.state().loading) { <div class="cards grid2">@for (i of [1,2,3,4,5,6,7,8]; track i) { <div class="card"><nd-skel h="15rem"/></div> }</div> }
    @else if (!rows().length) { <div class="card empty"><b>No matches</b>No product matches these filters.</div> }
    @else {
      <div class="cards grid2">
        @for (p of paged(); track p.id) {
          <a class="card pcard" [routerLink]="['/products', p.id]">
            <div class="im"><img [src]="p.thumbnail" [alt]="p.title" loading="lazy"/></div>
            <div class="row2" style="align-items:center">
              <span class="tag">{{ pretty(p.category) }}</span>
              @if (p.discountPercentage >= 1) { <span class="tag g">-{{ p.discountPercentage | number: '1.0-0' }}%</span> }
            </div>
            <h3>{{ p.title }}</h3>
            <div class="row2" style="margin-top:auto;padding-top:2px">
              <span class="price">&#36;{{ p.price }}</span>
              <span class="stars"><nd-icon name="star"/>{{ p.rating }}</span>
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
