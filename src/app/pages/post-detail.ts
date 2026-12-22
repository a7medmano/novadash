import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin, of, catchError, switchMap, map } from 'rxjs';
import { Api, query, Post } from '../core/api';
import { Avatar, ErrorBox, Icon, Skel } from '../core/ui';

@Component({
  imports: [RouterLink, Icon, Skel, ErrorBox, Avatar],
  template: `
  <main class="mx-auto flex w-full max-w-[1560px] animate-[rise_.34s_var(--ease)_both] flex-col gap-[var(--gap)] px-4 pt-[18px] pb-14 sm:px-6 sm:pt-[26px] sm:pb-16 lg:px-8 lg:pt-[30px] lg:pb-[72px]" id="content" tabindex="-1">
    <a class="back inline-flex items-center gap-[7px] self-start px-0.5 py-1.5 text-[.875rem] font-semibold text-mut transition-[color,gap] duration-[180ms] ease-[var(--ease)] hover:gap-2.5 hover:text-white" routerLink="/posts"><nd-icon name="back"/>All posts</a>
    @if (q.state().error) { <nd-error msg="This post could not be loaded." (retry)="q.reload()"/> }
    @else if (q.state().loading || !q.state().data) { <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0"><nd-skel h="9rem"/></div><div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0"><nd-skel h="7rem"/></div> }
    @else {
      @let v = q.state().data!;
      <article class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0">
        <div class="tags flex flex-wrap gap-1.5 mb-3">@for (t of v.post.tags; track t) { <span class="tag inline-flex items-center rounded-pill border border-acc/22 bg-acc/14 px-[9px] py-[2px] text-[.6875rem] font-semibold capitalize text-acc-2">{{ t }}</span> }</div>
        <h1 class="mx-0 mt-0! mb-3 max-w-[26ch]">{{ v.post.title }}</h1>
        <p class="prose max-w-[70ch]">{{ v.post.body }}</p>
        <div class="meta flex flex-wrap items-center gap-3.5 text-[.8125rem] text-mut mt-[18px]! border-t border-line-2 pt-[14px]">
          <span><nd-icon name="eye"/>{{ v.post.views }} views</span>
          <span><nd-icon name="heart"/>{{ v.post.reactions.likes }} likes</span>
          @if (v.author) {
            <a class="inline-flex items-center gap-[7px] text-acc-2" [routerLink]="['/users', v.author.id]">
              <nd-avatar [src]="v.author.image" [name]="v.author.firstName" size="1.6rem"/>{{ v.author.firstName }} {{ v.author.lastName }}
            </a>
          }
        </div>
      </article>

      <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0">
        <header><h2>Comments</h2><span class="tag b inline-flex items-center rounded-pill border border-acc/22 bg-acc/14 px-[9px] py-[2px] text-[.6875rem] font-semibold capitalize text-acc-2">NovaDash API</span></header>
        @if (!v.comments.length) {
          <div class="empty px-4 py-[36px] text-center text-[.875rem] text-mut [&_b]:mb-1.5 [&_b]:block [&_b]:text-[1rem] [&_b]:font-bold [&_b]:text-tx"><b>No comments</b>Nobody has commented on this post yet.</div>
        }
        <div class="list flex flex-col gap-2">
          @for (c of v.comments; track c.id) {
            <div class="li flex items-start gap-3 rounded-md border border-line-2 bg-white/[.025] p-3 transition-[border-color,background-color,transform] duration-[180ms] ease-[var(--ease)]">
              <nd-avatar [name]="c.name" size="2.1rem"/>
              <div class="min-w-0 flex-1"><b>{{ c.name }}</b><p class="mono [font-family:var(--mono)] text-[.8125rem] text-mut text-[.75rem]">{{ c.email }}</p><p>{{ c.body }}</p></div>
            </div>
          }
        </div>
      </div>
    }
  </main>`,
})
export class PostDetail {
  private api = inject(Api);
  id = input.required<string>();
  q = query(() => this.api.post(this.id()).pipe(
    switchMap((post: Post) => forkJoin({
      author: this.api.user(String(post.userId)).pipe(catchError(() => of(null))),
      comments: this.api.comments(this.id()).pipe(catchError(() => of([]))),
    }).pipe(map(x => ({ post, ...x })))),
  ));
}
