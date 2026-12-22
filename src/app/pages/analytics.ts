import { Component, computed, inject } from '@angular/core';
import { forkJoin } from 'rxjs';
import { Api, query } from '../core/api';
import { ErrorBox, Skel } from '../core/ui';
import { Bars, C, Columns, Donut, LineChart } from '../core/charts';
import { ageBands, catalogByPrice, audienceByAge, pretty, top, usersByState } from '../core/stats';

@Component({
  imports: [Skel, ErrorBox, LineChart, Bars, Donut, Columns],
  template: `
  <main class="mx-auto flex w-full max-w-[1560px] animate-[rise_.34s_var(--ease)_both] flex-col gap-[var(--gap)] px-4 pt-[18px] pb-14 sm:px-6 sm:pt-[26px] sm:pb-16 lg:px-8 lg:pt-[30px] lg:pb-[72px]" id="content" tabindex="-1">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <span class="inline-flex items-center gap-2 text-[length:var(--fs-xs)] font-bold uppercase tracking-[.2em] text-acc-2 before:h-px before:w-4 before:bg-acc before:opacity-90 before:content-['']">Analytics</span>
        <h1>What the data actually says</h1>
        <p class="mt-2.5 max-w-[60ch] text-[length:var(--fs-body)] text-mut">Every chart here buckets real attributes such as age, price, tags and stock from the API records, instead of inventing a trend line.</p>
      </div>
    </header>

    @if (q.state().error) { <nd-error [msg]="q.state().error!" (retry)="q.reload()"/> }
    @else if (q.state().loading || !d()) {
      <div class="split2 grid grid-cols-1 gap-[var(--gap)] lg:grid-cols-2">@for (i of [1,2,3,4,5,6]; track i) { <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0"><nd-skel h="13rem"/></div> }</div>
    } @else {
      @let v = d()!;
      <div class="split2 grid grid-cols-1 gap-[var(--gap)] lg:grid-cols-2">
        <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0">
          <header><h2>Users and posts by age</h2></header>
          <nd-line-chart [labels]="v.age.labels" [series]="v.ageSeries" label="Users and posts by age band"/>
          <p class="cap mt-3 text-[.75rem] leading-[1.5] text-mut">Age bands taken from each user record; posts counted against their author's band.</p>
        </div>
        <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0">
          <header><h2>Products and reviews by price</h2></header>
          <nd-line-chart [labels]="v.price.labels" [series]="v.priceSeries" label="Products and reviews by price band"/>
          <p class="cap mt-3 text-[.75rem] leading-[1.5] text-mut">Price bands from the product list, with the reviews each band accumulated.</p>
        </div>
        <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0">
          <header><h2>Users by broad age band</h2></header>
          <nd-columns [items]="v.ages" label="Users by broad age band"/>
          <p class="cap mt-3 text-[.75rem] leading-[1.5] text-mut">Five bands, same user set as above.</p>
        </div>
        <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0">
          <header><h2>Posts by tag</h2><span class="sub">{{ v.postCount }} posts</span></header>
          <nd-bars [items]="v.tags"/>
          <p class="cap mt-3 text-[.75rem] leading-[1.5] text-mut">A post carries several tags, so the bars sum above the post count.</p>
        </div>
        <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0">
          <header><h2>Todo completion</h2><span class="sub">{{ v.todoCount }} todos</span></header>
          <nd-donut [items]="v.todoSplit" unit="todos" label="Todo completion"/>
        </div>
        <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0">
          <header><h2>Stock by category</h2></header>
          <nd-bars [items]="v.stock"/>
          <p class="cap mt-3 text-[.75rem] leading-[1.5] text-mut">Units in stock summed per product category.</p>
        </div>
        <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0">
          <header><h2>Todos done per person</h2><span class="sub">NovaDash API</span></header>
          <nd-bars [items]="v.jp"/>
          <p class="cap mt-3 text-[.75rem] leading-[1.5] text-mut">Completed todos grouped by the person who owns them.</p>
        </div>
        <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0">
          <header><h2>Users by state</h2><span class="sub">{{ v.states }} states</span></header>
          <nd-bars [items]="v.regions"/>
          <p class="cap mt-3 text-[.75rem] leading-[1.5] text-mut">Top states by user count.</p>
        </div>
      </div>
    }
  </main>`,
})
export class Analytics {
  private api = inject(Api);
  q = query(() => forkJoin({ users: this.api.users(), products: this.api.products(), posts: this.api.posts(), todos: this.api.todos() }));
  d = computed(() => {
    const r = this.q.state().data; if (!r) return null;
    const age = audienceByAge(r.users, r.posts);
    const price = catalogByPrice(r.products);
    const tags = new Map<string, number>();
    r.posts.forEach(p => p.tags.forEach(t => tags.set(t, (tags.get(t) ?? 0) + 1)));
    const stock = new Map<string, number>();
    r.products.forEach(p => stock.set(p.category, (stock.get(p.category) ?? 0) + p.stock));
    const done = r.todos.filter(t => t.completed).length;
    const owner = new Map(r.users.map(u => [u.id, u.firstName]));
    const jp = new Map<string, number>();
    r.todos.forEach(t => {
      const n = owner.get(t.userId);
      if (n && t.completed) jp.set(n, (jp.get(n) ?? 0) + 1);
    });
    return {
      age,
      ageSeries: [{ name: 'Users', color: C.one, values: age.a }, { name: 'Posts', color: C.two, values: age.b }],
      price,
      priceSeries: [{ name: 'Products', color: C.three, values: price.a }, { name: 'Reviews', color: C.four, values: price.b }],
      ages: ageBands(r.users),
      tags: top(tags, 7),
      stock: top(stock, 7).map(x => ({ ...x, name: pretty(x.name) })),
      jp: top(jp, 7),
      regions: usersByState(r.users, 7),
      states: new Set(r.users.map(u => u.address.state)).size,
      postCount: r.posts.length,
      todoCount: r.todos.length,
      todoSplit: [{ name: 'completed', value: done }, { name: 'open', value: r.todos.length - done }],
    };
  });
}
