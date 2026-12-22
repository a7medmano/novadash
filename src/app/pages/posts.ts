import { MatFormField } from '@angular/material/form-field';
import { MatOption, MatSelect } from '@angular/material/select';
import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Api, query } from '../core/api';
import { ErrorBox, Icon, Pager, Skel } from '../core/ui';
import { count, top } from '../core/stats';

@Component({
  imports: [MatFormField, MatSelect, MatOption, RouterLink, Icon, Skel, ErrorBox, Pager],
  template: `
  <main class="page" id="content" tabindex="-1">
    <header class="head">
      <div>
        <span class="kicker">Content</span>
        <h1>Posts</h1>
        <p class="lede">{{ total() }} posts from the NovaDash API, with their tags, views and reactions. Filter by tag or sort by what got read.</p>
      </div>
    </header>

    <div class="tools">
      <label class="sbox">
        <nd-icon name="search"/>
        <input type="search" placeholder="Search title or body..." [value]="term()" (input)="onTerm($any($event.target).value)" aria-label="Search posts"/>
      </label>
      <mat-form-field class="nd-select" appearance="outline" subscriptSizing="dynamic">
        <mat-select [value]="tag()" (selectionChange)="tag.set($event.value); page.set(1)" aria-label="Filter by tag" panelClass="nd-panel">
        <mat-option value="">All tags</mat-option>
        @for (t of tags(); track t) { <mat-option [value]="t">{{ t }}</mat-option> }
      </mat-select>
      </mat-form-field>
      <mat-form-field class="nd-select" appearance="outline" subscriptSizing="dynamic">
        <mat-select [value]="sort()" (selectionChange)="sort.set($event.value); page.set(1)" aria-label="Sort posts" panelClass="nd-panel">
        <mat-option value="id">Default order</mat-option><mat-option value="views">Most viewed</mat-option><mat-option value="likes">Most liked</mat-option>
      </mat-select>
      </mat-form-field>
    </div>

    @if (q.state().error) { <nd-error [msg]="q.state().error!" (retry)="q.reload()"/> }
    @else if (q.state().loading) { <div class="cards">@for (i of [1,2,3,4,5,6]; track i) { <div class="card"><nd-skel h="9rem"/></div> }</div> }
    @else if (!rows().length) { <div class="card empty"><b>No matches</b>No post matches these filters.</div> }
    @else {
      <div class="cards">
        @for (p of paged(); track p.id) {
          <a class="card pcard" [routerLink]="['/posts', p.id]">
            <div class="tags">@for (t of p.tags; track t) { <span class="tag">{{ t }}</span> }</div>
            <h3>{{ p.title }}</h3>
            <p>{{ p.body }}</p>
            <div class="meta" style="margin-top:auto;padding-top:10px">
              <span><nd-icon name="eye"/>{{ p.views }}</span>
              <span><nd-icon name="heart"/>{{ p.reactions.likes }}</span>
              <span><nd-icon name="users"/>{{ names().get(p.userId) ?? 'User ' + p.userId }}</span>
            </div>
          </a>
        }
      </div>
      <nd-pager [total]="rows().length" [size]="12" [(page)]="page"/>
    }
  </main>`,
})
export class Posts {
  private api = inject(Api);
  q0 = input('', { alias: 'q' });
  term = linkedSignal(() => this.q0() ?? '');
  tag = signal(''); sort = signal('id'); page = signal(1);
  q = query(() => forkJoin({ posts: this.api.posts(), users: this.api.users() }));
  total = computed(() => this.q.state().data?.posts?.length ?? '...');
  names = computed(() => new Map((this.q.state().data?.users ?? []).map(u => [u.id, u.firstName + ' ' + u.lastName])));
  tags = computed(() => top(count((this.q.state().data?.posts ?? []).flatMap(p => p.tags), t => t), 100).map(x => x.name).sort());
  onTerm(v: string) { this.term.set(v); this.page.set(1); }
  rows = computed(() => {
    const t = this.term().toLowerCase().trim();
    let r = (this.q.state().data?.posts ?? []).filter(p => (!this.tag() || p.tags.includes(this.tag())) && (!t || (p.title + ' ' + p.body).toLowerCase().includes(t)));
    if (this.sort() === 'views') r = [...r].sort((a, b) => b.views - a.views);
    if (this.sort() === 'likes') r = [...r].sort((a, b) => b.reactions.likes - a.reactions.likes);
    return r;
  });
  paged = computed(() => this.rows().slice((this.page() - 1) * 12, this.page() * 12));
}
