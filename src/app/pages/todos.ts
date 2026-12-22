import { MatButtonToggle, MatButtonToggleGroup } from '@angular/material/button-toggle';
import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Api, query } from '../core/api';
import { ErrorBox, Icon, Pager, Skel } from '../core/ui';

@Component({
  imports: [MatButtonToggleGroup, MatButtonToggle, RouterLink, Icon, Skel, ErrorBox, Pager],
  template: `
  <main class="mx-auto flex w-full max-w-[1560px] animate-[rise_.34s_var(--ease)_both] flex-col gap-[var(--gap)] px-4 pt-[18px] pb-14 sm:px-6 sm:pt-[26px] sm:pb-16 lg:px-8 lg:pt-[30px] lg:pb-[72px]" id="content" tabindex="-1">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <span class="inline-flex items-center gap-2 text-[length:var(--fs-xs)] font-bold uppercase tracking-[.2em] text-acc-2 before:h-px before:w-4 before:bg-acc before:opacity-90 before:content-['']">Work</span>
        <h1>Todos</h1>
        <p class="mt-2.5 max-w-[60ch] text-[length:var(--fs-body)] text-mut">{{ total() }} tasks from the NovaDash API. {{ donePct() }}% of them are closed. Filter to open work, or search the list.</p>
      </div>
    </header>

    <div class="tools flex flex-wrap items-center gap-2.5">
      <label class="flex min-w-0 flex-[1_1_100%] max-w-none max-sm:col-span-full sm:flex-[1_1_18rem] sm:max-w-96 items-center gap-[9px] rounded-[12px] border border-line bg-white/4 px-3 py-[9px] text-mut transition-[border-color,background-color,box-shadow] duration-200 ease-[var(--ease)] hover:border-white/24 focus-within:border-acc focus-within:bg-acc/8 focus-within:shadow-[0_0_0_3px_rgba(139,92,246,.16)]">
        <nd-icon name="search"/>
        <input class="min-w-0 flex-1 border-0 bg-transparent text-[.9375rem] text-fg outline-none placeholder:text-[#7c7c88] [&::-webkit-search-cancel-button]:appearance-none" type="search" placeholder="Search tasks..." [value]="term()" (input)="onTerm($any($event.target).value)" aria-label="Search todos"/>
      </label>
      <mat-button-toggle-group class="seg inline-flex gap-[2px] rounded-pill border border-line bg-white/5 p-[3px]" [value]="status()" (change)="status.set($event.value); page.set(1)" aria-label="Filter by status" hideSingleSelectionIndicator>
        @for (s of statuses; track s.v) { <mat-button-toggle [value]="s.v">{{ s.l }}</mat-button-toggle> }
      </mat-button-toggle-group>
    </div>

    <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0">
      @if (q.state().error) { <nd-error [msg]="q.state().error!" (retry)="q.reload()"/> }
      @else if (q.state().loading) { <div class="list flex flex-col gap-2">@for (i of [1,2,3,4,5,6,7,8]; track i) { <nd-skel h="3.4rem"/> }</div> }
      @else if (!rows().length) { <div class="empty px-4 py-[36px] text-center text-[.875rem] text-mut [&_b]:mb-1.5 [&_b]:block [&_b]:text-[1rem] [&_b]:font-bold [&_b]:text-tx"><b>No matches</b>No todo matches this filter.</div> }
      @else {
        <div class="list flex flex-col gap-2">
          @for (t of paged(); track t.id) {
            <a class="li flex items-start gap-3 rounded-md border border-line-2 bg-white/[.025] p-3 transition-[border-color,background-color,transform] duration-[180ms] ease-[var(--ease)] hover:border-acc/50 hover:bg-acc/8 hover:translate-x-0.5" [routerLink]="['/todos', t.id]">
              <span class="chk" [class.done]="t.completed" aria-hidden="true">@if (t.completed) { <nd-icon name="check"/> }</span>
              <span class="min-w-0 flex-1">
                <span class="text-[.9375rem]" [class.done-t]="t.completed">{{ t.todo }}</span>
                <span class="meta flex flex-wrap items-center gap-3.5 text-[.8125rem] text-mut mt-1"><span>{{ names().get(t.userId) ?? 'User ' + t.userId }}</span></span>
              </span>
              <span class="tag hide-s inline-flex items-center rounded-pill border border-acc/22 bg-acc/14 px-[9px] py-[2px] text-[.6875rem] font-semibold capitalize text-acc-2" [class.g]="t.completed" [class.a]="!t.completed">{{ t.completed ? 'Done' : 'Open' }}</span>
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
