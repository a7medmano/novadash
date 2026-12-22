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
  <main class="mx-auto flex w-full max-w-[1560px] animate-[rise_.34s_var(--ease)_both] flex-col gap-[var(--gap)] px-4 pt-[18px] pb-14 sm:px-6 sm:pt-[26px] sm:pb-16 lg:px-8 lg:pt-[30px] lg:pb-[72px]" id="content" tabindex="-1">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <span class="inline-flex items-center gap-2 text-[length:var(--fs-xs)] font-bold uppercase tracking-[.2em] text-acc-2 before:h-px before:w-4 before:bg-acc before:opacity-90 before:content-['']">Content</span>
        <h1>Posts</h1>
        <p class="mt-2.5 max-w-[60ch] text-[length:var(--fs-body)] text-mut">{{ total() }} posts from the NovaDash API, with their tags, views and reactions. Filter by tag or sort by what got read.</p>
      </div>
    </header>

    <div class="tools flex flex-wrap items-center gap-2.5">
      <label class="flex min-w-0 flex-[1_1_100%] max-w-none max-sm:col-span-full sm:flex-[1_1_18rem] sm:max-w-96 items-center gap-[9px] rounded-[12px] border border-line bg-white/4 px-3 py-[9px] text-mut transition-[border-color,background-color,box-shadow] duration-200 ease-[var(--ease)] hover:border-white/24 focus-within:border-acc focus-within:bg-acc/8 focus-within:shadow-[0_0_0_3px_rgba(139,92,246,.16)]">
        <nd-icon name="search"/>
        <input class="min-w-0 flex-1 border-0 bg-transparent text-[.9375rem] text-fg outline-none placeholder:text-[#7c7c88] [&::-webkit-search-cancel-button]:appearance-none" type="search" placeholder="Search title or body..." [value]="term()" (input)="onTerm($any($event.target).value)" aria-label="Search posts"/>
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
    @else if (q.state().loading) { <div class="cards grid grid-cols-1 gap-[var(--gap)] xs:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">@for (i of [1,2,3,4,5,6]; track i) { <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0"><nd-skel h="9rem"/></div> }</div> }
    @else if (!rows().length) { <div class="card empty relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 px-4 py-[36px] text-center text-[.875rem] text-mut [&_b]:mb-1.5 [&_b]:block [&_b]:text-[1rem] [&_b]:font-bold [&_b]:text-tx"><b>No matches</b>No post matches these filters.</div> }
    @else {
      <div class="cards grid grid-cols-1 gap-[var(--gap)] xs:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        @for (p of paged(); track p.id) {
          <a class="card pcard flex cursor-pointer flex-col gap-2.5 relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 transition-[border-color,transform,background-color] duration-[220ms] ease-[var(--ease)] hover:border-acc/55 hover:bg-card-hi hover:-translate-y-[3px] active:-translate-y-px" [routerLink]="['/posts', p.id]">
            <div class="tags flex flex-wrap gap-1.5">@for (t of p.tags; track t) { <span class="tag inline-flex items-center rounded-pill border border-acc/22 bg-acc/14 px-[9px] py-[2px] text-[.6875rem] font-semibold capitalize text-acc-2">{{ t }}</span> }</div>
            <h3>{{ p.title }}</h3>
            <p>{{ p.body }}</p>
            <div class="meta flex flex-wrap items-center gap-3.5 text-[.8125rem] text-mut mt-auto pt-2.5">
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
