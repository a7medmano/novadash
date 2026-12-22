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
      <a class="btn ghost sm" routerLink="/reports"><nd-icon name="reports"/>Open report</a>
    </header>

    @if (q.state().error) { <nd-error [msg]="q.state().error!" (retry)="q.reload()"/> }
    @else if (q.state().loading || !d()) {
      <div class="grid g3">@for (i of [1,2,3]; track i) { <div class="card"><nd-skel h="3.4rem"/></div> }</div>
      <div class="split"><div class="card"><nd-skel h="15rem"/></div><div class="card"><nd-skel h="15rem"/></div></div>
      <div class="grid g4">@for (i of [1,2,3,4]; track i) { <div class="card"><nd-skel h="2.6rem"/></div> }</div>
      <div class="split2"><div class="card"><nd-skel h="12rem"/></div><div class="card"><nd-skel h="12rem"/></div></div>
    } @else {
      @let v = d()!;

      <section class="grid g3" aria-label="Key metrics">
        <a class="card stat" routerLink="/users" style="--glow:rgba(139,92,246,.28)">
          <span class="sico"><nd-icon name="users"/></span>
          <div><span class="k">Total users</span><b class="v">{{ v.users }}</b><span class="chip">across {{ v.states }} states</span></div>
        </a>
        <a class="card stat" routerLink="/reports" style="--ib:rgba(167,139,250,.16);--ic:#c4b5fd;--glow:rgba(196,181,253,.22)">
          <span class="sico"><nd-icon name="reports"/></span>
          <div><span class="k">Revenue</span><b class="v">{{ v.rev }}</b><span class="chip b">derived · {{ v.carts }} carts</span></div>
        </a>
        <a class="card stat" routerLink="/products" style="--ib:rgba(240,171,252,.14);--ic:#f0abfc;--glow:rgba(240,171,252,.2)">
          <span class="sico"><nd-icon name="star"/></span>
          <div><span class="k">Average rating</span><b class="v">{{ v.rating }}<span style="font-size:.5em;font-weight:700;color:var(--mut)"> / 5</span></b><span class="chip">{{ v.products }} products · {{ v.reviews }} reviews</span></div>
        </a>
      </section>

      <section class="split" aria-label="Charts">
        <div class="card fill">
          <header>
            <div><h2>Analytics overview</h2></div>
            <mat-button-toggle-group class="seg" [value]="mode()" (change)="mode.set($event.value)" aria-label="Chart basis" hideSingleSelectionIndicator>
              <mat-button-toggle value="aud">Audience</mat-button-toggle>
              <mat-button-toggle value="cat">Catalog</mat-button-toggle>
            </mat-button-toggle-group>
          </header>
          <div class="lg" style="margin-bottom:14px">
            <span><i [style.background]="series().s[0].color"></i>{{ series().s[0].name }}</span>
            <span><i [style.background]="series().s[1].color"></i>{{ series().s[1].name }}</span>
          </div>
          <nd-line-chart [labels]="series().labels" [series]="series().s" [label]="series().s[0].name + ' and ' + series().s[1].name + ' by ' + series().unit"/>
          <p class="cap">{{ series().cap }}</p>
        </div>
        <div class="card fill">
          <header><h2>Top regions</h2><span class="sub">Users by state</span></header>
          <nd-bars [items]="v.regions"/>
          <p class="cap">{{ v.states }} states and territories appear in the user records.</p>
        </div>
      </section>

      <section class="grid g4" aria-label="Content totals">
        <a class="card stat sm" routerLink="/posts" style="--glow:rgba(139,92,246,.22)">
          <span class="sico"><nd-icon name="posts"/></span><div><span class="k">Posts</span><b class="v">{{ v.posts }}</b></div>
        </a>
        <a class="card stat sm" routerLink="/products" style="--ib:rgba(167,139,250,.14);--ic:#a78bfa;--glow:rgba(167,139,250,.2)">
          <span class="sico"><nd-icon name="products"/></span><div><span class="k">Products</span><b class="v">{{ v.products }}</b></div>
        </a>
        <a class="card stat sm" routerLink="/todos" style="--ib:rgba(129,140,248,.14);--ic:#a5b4fc;--glow:rgba(129,140,248,.2)">
          <span class="sico"><nd-icon name="todos"/></span><div><span class="k">Todos</span><b class="v">{{ v.todos }}<span class="chip">{{ v.done }}% done</span></b></div>
        </a>
        <a class="card stat sm" routerLink="/products" style="--ib:rgba(240,171,252,.12);--ic:#f0abfc;--glow:rgba(240,171,252,.18)">
          <span class="sico"><nd-icon name="heart"/></span><div><span class="k">Reviews</span><b class="v">{{ v.reviews }}</b></div>
        </a>
      </section>

      <section class="split2" aria-label="Catalog">
        <div class="card fill">
          <header><h2>Products by category</h2><a class="btn ghost sm" routerLink="/products">View all<nd-icon name="arrow"/></a></header>
          <nd-donut [items]="v.cats" unit="products" label="Products by category"/>
          <div class="card-foot"><span><b>{{ v.catCount }}</b> categories</span><span><b>{{ v.products }}</b> products</span></div>
        </div>
        <div class="card fill">
          <header><h2>Top rated products</h2><a class="btn ghost sm" routerLink="/products">View all<nd-icon name="arrow"/></a></header>
          <div class="list">
            @for (p of v.best; track p.id) {
              <a class="li" [routerLink]="['/products', p.id]">
                <span class="pthumb"><img [src]="p.thumbnail" alt="" loading="lazy"/></span>
                <div style="flex:1;min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ p.title }}</b><p>{{ p.prettyCat }}</p></div>
                <span class="stars"><nd-icon name="star"/>{{ p.rating }}</span>
              </a>
            }
          </div>
          <div class="card-foot"><span>Highest rated of <b>{{ v.products }}</b></span><span>out of 5</span></div>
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
