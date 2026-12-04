import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin, of, catchError, switchMap, map } from 'rxjs';
import { Api, query } from '../core/api';
import { Avatar, ErrorBox, Icon, Skel } from '../core/ui';

@Component({
  imports: [RouterLink, Icon, Skel, ErrorBox, Avatar],
  template: `
  <main class="page" id="content" tabindex="-1">
    <a class="back" routerLink="/todos"><nd-icon name="back"/>All todos</a>
    @if (q.state().error) { <nd-error msg="This todo could not be loaded." (retry)="q.reload()"/> }
    @else if (q.state().loading || !q.state().data) { <div class="card"><nd-skel h="7rem"/></div> }
    @else {
      @let v = q.state().data!;
      <div class="card">
        <span class="tag" [class.g]="v.todo.completed" [class.a]="!v.todo.completed">{{ v.todo.completed ? 'Done' : 'Open' }}</span>
        <h1 style="margin:12px 0 20px;max-width:30ch" [class.done-t]="v.todo.completed">{{ v.todo.todo }}</h1>
        <dl class="dl">
          <div><dt>Todo ID</dt><dd class="mono">#{{ v.todo.id }}</dd></div>
          <div><dt>Status</dt><dd>{{ v.todo.completed ? 'Completed' : 'Still open' }}</dd></div>
          <div><dt>Owner</dt>
            <dd>
              @if (v.user) {
                <a class="who" [routerLink]="['/users', v.user.id]" style="color:var(--acc-2);display:inline-flex">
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
