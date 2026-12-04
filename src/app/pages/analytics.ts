import { Component, computed, inject } from '@angular/core';
import { forkJoin } from 'rxjs';
import { Api, query } from '../core/api';
import { ErrorBox, Skel } from '../core/ui';
import { Bars, C, Columns, Donut, LineChart } from '../core/charts';
import { ageBands, catalogByPrice, audienceByAge, pretty, top, usersByState } from '../core/stats';

@Component({
  imports: [Skel, ErrorBox, LineChart, Bars, Donut, Columns],
  template: `
  <main class="page" id="content" tabindex="-1">
    <header class="head">
      <div>
        <span class="kicker">Analytics</span>
        <h1>What the data actually says</h1>
        <p class="lede">Both APIs ship flat records with no time series, so every chart here buckets real attributes such as age, price, tags and stock, instead of inventing a trend line.</p>
      </div>
    </header>

    @if (q.state().error) { <nd-error [msg]="q.state().error!" (retry)="q.reload()"/> }
    @else if (q.state().loading || !d()) {
      <div class="split2">@for (i of [1,2,3,4,5,6]; track i) { <div class="card"><nd-skel h="13rem"/></div> }</div>
    } @else {
      @let v = d()!;
      <div class="split2">
        <div class="card">
          <header><h2>Users and posts by age</h2></header>
          <nd-line-chart [labels]="v.age.labels" [series]="v.ageSeries" label="Users and posts by age band"/>
          <p class="cap">Age bands taken from each user record; posts counted against their author's band.</p>
        </div>
        <div class="card">
          <header><h2>Products and reviews by price</h2></header>
          <nd-line-chart [labels]="v.price.labels" [series]="v.priceSeries" label="Products and reviews by price band"/>
          <p class="cap">Price bands from the product list, with the reviews each band accumulated.</p>
        </div>
        <div class="card">
          <header><h2>Users by broad age band</h2></header>
          <nd-columns [items]="v.ages" label="Users by broad age band"/>
          <p class="cap">Five bands, same user set as above.</p>
        </div>
        <div class="card">
          <header><h2>Posts by tag</h2><span class="sub">{{ v.postCount }} posts</span></header>
          <nd-bars [items]="v.tags"/>
          <p class="cap">A post carries several tags, so the bars sum above the post count.</p>
        </div>
        <div class="card">
          <header><h2>Todo completion</h2><span class="sub">{{ v.todoCount }} todos</span></header>
          <nd-donut [items]="v.todoSplit" unit="todos" label="Todo completion"/>
        </div>
        <div class="card">
          <header><h2>Stock by category</h2></header>
          <nd-bars [items]="v.stock"/>
          <p class="cap">Units in stock summed per product category.</p>
        </div>
        <div class="card">
          <header><h2>Todos done per person</h2><span class="sub">JSONPlaceholder</span></header>
          <nd-bars [items]="v.jp"/>
          <p class="cap">Completed todos on the second API, grouped by the person who owns them.</p>
        </div>
        <div class="card">
          <header><h2>Users by state</h2><span class="sub">{{ v.states }} states</span></header>
          <nd-bars [items]="v.regions"/>
          <p class="cap">Top states by user count.</p>
        </div>
      </div>
    }
  </main>`,
})
export class Analytics {
  private api = inject(Api);
  q = query(() => forkJoin({ users: this.api.users(), products: this.api.products(), posts: this.api.posts(), todos: this.api.todos(), jpt: this.api.jpTodos(), jpu: this.api.jpUsers() }));
  d = computed(() => {
    const r = this.q.state().data; if (!r) return null;
    const age = audienceByAge(r.users, r.posts);
    const price = catalogByPrice(r.products);
    const tags = new Map<string, number>();
    r.posts.forEach(p => p.tags.forEach(t => tags.set(t, (tags.get(t) ?? 0) + 1)));
    const stock = new Map<string, number>();
    r.products.forEach(p => stock.set(p.category, (stock.get(p.category) ?? 0) + p.stock));
    const done = r.todos.filter(t => t.completed).length;
    const jp = new Map<string, number>();
    r.jpt.forEach(t => {
      const u = r.jpu.find(x => x.id === t.userId);
      if (u && t.completed) { const n = u.name.split(' ')[0]; jp.set(n, (jp.get(n) ?? 0) + 1); }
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
