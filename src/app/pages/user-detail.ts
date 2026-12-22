import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Api, query } from '../core/api';
import { Avatar, ErrorBox, Icon, Skel } from '../core/ui';

@Component({
  imports: [RouterLink, Icon, Skel, ErrorBox, Avatar],
  template: `
  <main class="mx-auto flex w-full max-w-[1560px] animate-[rise_.34s_var(--ease)_both] flex-col gap-[var(--gap)] px-4 pt-[18px] pb-14 sm:px-6 sm:pt-[26px] sm:pb-16 lg:px-8 lg:pt-[30px] lg:pb-[72px]" id="content" tabindex="-1">
    <a class="back inline-flex items-center gap-[7px] self-start px-0.5 py-1.5 text-[.875rem] font-semibold text-mut transition-[color,gap] duration-[180ms] ease-[var(--ease)] hover:gap-2.5 hover:text-white" routerLink="/users"><nd-icon name="back"/>All users</a>
    @if (q.state().error) { <nd-error msg="This user could not be loaded." (retry)="q.reload()"/> }
    @else if (q.state().loading || !q.state().data) { <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0"><nd-skel h="11rem"/></div><div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0"><nd-skel h="9rem"/></div> }
    @else {
      @let v = q.state().data!; @let u = v.user;
      <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0">
        <div class="who flex min-w-0 items-center gap-[11px] [&_b]:block [&_b]:font-semibold [&_b]:leading-[1.25] [&_small]:block [&_small]:text-[.75rem] [&_small]:text-mut flex-wrap items-start gap-4">
          <nd-avatar [src]="u.image" [name]="u.firstName + ' ' + u.lastName" size="4.5rem"/>
          <div class="min-w-[14rem] flex-1">
            <h1 class="m-0!">{{ u.firstName }} {{ u.lastName }}</h1>
            <p class="sub">{{ u.company?.title }} · {{ u.company?.name }}</p>
            <div class="meta flex flex-wrap items-center gap-3.5 text-[.8125rem] text-mut mt-2.5">
              <span><nd-icon name="mail"/>{{ u.email }}</span>
              <span><nd-icon name="phone"/>{{ u.phone }}</span>
              <span><nd-icon name="pin"/>{{ u.address.city }}, {{ u.address.state }}</span>
            </div>
          </div>
          <div class="chip mt-[7px] inline-flex items-center gap-[5px] whitespace-nowrap rounded-pill border border-line-2 bg-white/5 px-2 py-[2px] text-[.6875rem] font-semibold text-mut m-0!">{{ v.posts.length }} posts · {{ v.todos.length }} todos</div>
        </div>
      </div>

      <div class="split2 grid grid-cols-1 gap-[var(--gap)] lg:grid-cols-2">
        <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0">
          <header><h2>Profile</h2><span class="tag b inline-flex items-center rounded-pill border border-acc/22 bg-acc/14 px-[9px] py-[2px] text-[.6875rem] font-semibold capitalize text-acc-2">NovaDash API</span></header>
          <dl class="dl grid grid-cols-1 gap-x-6 gap-y-3.5 xs:grid-cols-2 xl:grid-cols-3">
            <div><dt>Username</dt><dd>{{ u.username }}</dd></div>
            <div><dt>Age</dt><dd>{{ u.age }}</dd></div>
            <div><dt>Gender</dt><dd class="capitalize">{{ u.gender }}</dd></div>
            <div><dt>Birth date</dt><dd>{{ u.birthDate }}</dd></div>
            <div><dt>University</dt><dd>{{ u.university }}</dd></div>
            <div><dt>Department</dt><dd>{{ u.company?.department }}</dd></div>
            <div><dt>Address</dt><dd>{{ u.address.address }}, {{ u.address.postalCode }}</dd></div>
            <div><dt>Role</dt><dd>{{ u.role }}</dd></div>
          </dl>
        </div>
        <div class="card fill relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 flex flex-col">
          <header><h2>Todos</h2><span class="chip g mt-[7px] inline-flex items-center gap-[5px] whitespace-nowrap rounded-pill border border-line-2 bg-white/5 px-2 py-[2px] text-[.6875rem] font-semibold text-mut m-0!">{{ doneCount() }}/{{ v.todos.length }} done</span></header>
          @if (!v.todos.length) { <div class="empty px-4 py-[36px] text-center text-[.875rem] text-mut [&_b]:mb-1.5 [&_b]:block [&_b]:text-[1rem] [&_b]:font-bold [&_b]:text-tx"><b>No todos</b>This person has no tasks on record.</div> }
          <div class="list flex flex-col gap-2">
            @for (t of v.todos; track t.id) {
              <a class="li flex items-start gap-3 rounded-md border border-line-2 bg-white/[.025] p-3 transition-[border-color,background-color,transform] duration-[180ms] ease-[var(--ease)] hover:border-acc/50 hover:bg-acc/8 hover:translate-x-0.5" [routerLink]="['/todos', t.id]"><span class="chk" [class.done]="t.completed" aria-hidden="true">@if (t.completed) { <nd-icon name="check"/> }</span><span [class.done-t]="t.completed">{{ t.todo }}</span></a>
            }
          </div>
        </div>
      </div>

      <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0">
        <header><h2>Posts</h2><span class="sub">{{ v.posts.length }} written</span></header>
        @if (!v.posts.length) { <div class="empty px-4 py-[36px] text-center text-[.875rem] text-mut [&_b]:mb-1.5 [&_b]:block [&_b]:text-[1rem] [&_b]:font-bold [&_b]:text-tx"><b>No posts</b>This person has not published anything.</div> }
        <div class="list flex flex-col gap-2">
          @for (p of v.posts; track p.id) {
            <a class="li flex items-start gap-3 rounded-md border border-line-2 bg-white/[.025] p-3 transition-[border-color,background-color,transform] duration-[180ms] ease-[var(--ease)] hover:border-acc/50 hover:bg-acc/8 hover:translate-x-0.5" [routerLink]="['/posts', p.id]"><div><b>{{ p.title }}</b><p>{{ p.body }}</p></div></a>
          }
        </div>
      </div>
    }
  </main>`,
})
export class UserDetail {
  private api = inject(Api);
  id = input.required<string>();
  q = query(() => forkJoin({ user: this.api.user(this.id()), todos: this.api.userTodos(this.id()), posts: this.api.userPosts(this.id()) }));
  doneCount = computed(() => this.q.state().data?.todos.filter(t => t.completed).length ?? 0);
}
