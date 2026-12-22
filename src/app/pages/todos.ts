import { MatButtonToggle, MatButtonToggleGroup } from '@angular/material/button-toggle';
import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Api, query } from '../core/api';
import { ErrorBox, Icon, Pager, Skel } from '../core/ui';

@Component({
  imports: [MatButtonToggleGroup, MatButtonToggle, RouterLink, Icon, Skel, ErrorBox, Pager],
  template: `
  <main class="page" id="content" tabindex="-1">
    <header class="head">
      <div>
        <span class="kicker">Work</span>
        <h1>Todos</h1>
        <p class="lede">{{ total() }} tasks from the NovaDash API. {{ donePct() }}% of them are closed. Filter to open work, or search the list.</p>
      </div>
    </header>

    <div class="tools">
      <label class="sbox">
        <nd-icon name="search"/>
        <input type="search" placeholder="Search tasks..." [value]="term()" (input)="onTerm($any($event.target).value)" aria-label="Search todos"/>
      </label>
      <mat-button-toggle-group class="seg" [value]="status()" (change)="status.set($event.value); page.set(1)" aria-label="Filter by status" hideSingleSelectionIndicator>
        @for (s of statuses; track s.v) { <mat-button-toggle [value]="s.v">{{ s.l }}</mat-button-toggle> }
      </mat-button-toggle-group>
    </div>

    <div class="card">
      @if (q.state().error) { <nd-error [msg]="q.state().error!" (retry)="q.reload()"/> }
      @else if (q.state().loading) { <div class="list">@for (i of [1,2,3,4,5,6,7,8]; track i) { <nd-skel h="3.4rem"/> }</div> }
      @else if (!rows().length) { <div class="empty"><b>No matches</b>No todo matches this filter.</div> }
      @else {
        <div class="list">
          @for (t of paged(); track t.id) {
            <a class="li" [routerLink]="['/todos', t.id]">
              <span class="chk" [class.done]="t.completed" aria-hidden="true">@if (t.completed) { <nd-icon name="check"/> }</span>
              <span style="flex:1;min-width:0">
                <span [class.done-t]="t.completed" style="font-size:.9375rem">{{ t.todo }}</span>
                <span class="meta" style="margin-top:4px"><span>{{ names().get(t.userId) ?? 'User ' + t.userId }}</span></span>
              </span>
              <span class="tag hide-s" [class.g]="t.completed" [class.a]="!t.completed">{{ t.completed ? 'Done' : 'Open' }}</span>
            </a>
          }
        </div>
        <nd-pager [total]="rows().length" [size]="12" [(page)]="page"/>
      }
    </div>
  </main>`,
})
export class Todos {
  private api = inject(Api);
  q0 = input('', { alias: 'q' });
  term = linkedSignal(() => this.q0() ?? '');
  status = signal<'all' | 'open' | 'done'>('all'); page = signal(1);
  statuses = [{ v: 'all', l: 'All' }, { v: 'open', l: 'Open' }, { v: 'done', l: 'Done' }] as const;
  q = query(() => forkJoin({ todos: this.api.todos(), users: this.api.users() }));
  total = computed(() => this.q.state().data?.todos?.length ?? '...');
  donePct = computed(() => { const t = this.q.state().data?.todos ?? []; return t.length ? Math.round(t.filter(x => x.completed).length / t.length * 100) : 0; });
  names = computed(() => new Map((this.q.state().data?.users ?? []).map(u => [u.id, u.firstName + ' ' + u.lastName])));
  onTerm(v: string) { this.term.set(v); this.page.set(1); }
  rows = computed(() => {
    const t = this.term().toLowerCase().trim(), s = this.status();
    return (this.q.state().data?.todos ?? []).filter(x => (s === 'all' || (s === 'done') === x.completed) && (!t || x.todo.toLowerCase().includes(t)));
  });
  paged = computed(() => this.rows().slice((this.page() - 1) * 12, this.page() * 12));
}
