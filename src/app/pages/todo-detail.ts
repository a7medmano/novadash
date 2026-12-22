import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin, of, catchError, switchMap, map } from 'rxjs';
import { Api, query } from '../core/api';
import { Avatar, ErrorBox, Icon, Skel } from '../core/ui';

@Component({
  imports: [RouterLink, Icon, Skel, ErrorBox, Avatar],
  template: `
  <main class="mx-auto flex w-full max-w-[1560px] animate-[rise_.34s_var(--ease)_both] flex-col gap-[var(--gap)] px-4 pt-[18px] pb-14 sm:px-6 sm:pt-[26px] sm:pb-16 lg:px-8 lg:pt-[30px] lg:pb-[72px]" id="content" tabindex="-1">
    <a class="back inline-flex items-center gap-[7px] self-start px-0.5 py-1.5 text-[.875rem] font-semibold text-mut transition-[color,gap] duration-[180ms] ease-[var(--ease)] hover:gap-2.5 hover:text-white" routerLink="/todos"><nd-icon name="back"/>All todos</a>
    @if (q.state().error) { <nd-error msg="This todo could not be loaded." (retry)="q.reload()"/> }
    @else if (q.state().loading || !q.state().data) { <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0"><nd-skel h="7rem"/></div> }
    @else {
      @let v = q.state().data!;
      <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0">
        <span class="tag inline-flex items-center rounded-pill border border-acc/22 bg-acc/14 px-[9px] py-[2px] text-[.6875rem] font-semibold capitalize text-acc-2" [class.g]="v.todo.completed" [class.a]="!v.todo.completed">{{ v.todo.completed ? 'Done' : 'Open' }}</span>
        <h1 style="margin:12px 0 20px;max-width:30ch" [class.done-t]="v.todo.completed">{{ v.todo.todo }}</h1>
        <dl class="dl grid grid-cols-1 gap-x-6 gap-y-3.5 xs:grid-cols-2 xl:grid-cols-3">
          <div><dt>Todo ID</dt><dd class="mono [font-family:var(--mono)] text-[.8125rem] text-mut">#{{ v.todo.id }}</dd></div>
          <div><dt>Status</dt><dd>{{ v.todo.completed ? 'Completed' : 'Still open' }}</dd></div>
          <div><dt>Owner</dt>
            <dd>
              @if (v.user) {
                <a class="who flex min-w-0 items-center gap-[11px] [&>b]:block [&>b]:font-semibold [&>b]:leading-[1.25] [&>small]:block [&>small]:text-[.75rem] [&>small]:text-mut" [routerLink]="['/users', v.user.id]" style="color:var(--acc-2);display:inline-flex">
                  <nd-avatar [src]="v.user.image" [name]="v.user.firstName" size="1.7rem"/>{{ v.user.firstName }} {{ v.user.lastName }}
                </a>
              } @else { User {{ v.todo.userId }} }
            </dd>
          </div>
        </dl>
      </div>
    }
  </main>`,
})
export class TodoDetail {
  private api = inject(Api);
  id = input.required<string>();
  q = query(() => this.api.todo(this.id()).pipe(
    switchMap(todo => forkJoin({ user: this.api.user(String(todo.userId)).pipe(catchError(() => of(null))) }).pipe(map(x => ({ todo, ...x })))),
  ));
}
