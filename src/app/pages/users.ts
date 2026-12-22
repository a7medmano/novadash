import { MatFormField } from '@angular/material/form-field';
import { MatOption, MatSelect } from '@angular/material/select';
import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Api, query } from '../core/api';
import { Avatar, ErrorBox, Icon, Pager, Skel } from '../core/ui';

@Component({
  imports: [MatFormField, MatSelect, MatOption, RouterLink, Icon, Skel, ErrorBox, Avatar, Pager],
  template: `
  <main class="mx-auto flex w-full max-w-[1560px] animate-[rise_.34s_var(--ease)_both] flex-col gap-[var(--gap)] px-4 pt-[18px] pb-14 sm:px-6 sm:pt-[26px] sm:pb-16 lg:px-8 lg:pt-[30px] lg:pb-[72px]" id="content" tabindex="-1">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <span class="inline-flex items-center gap-2 text-[length:var(--fs-xs)] font-bold uppercase tracking-[.2em] text-acc-2 before:h-px before:w-4 before:bg-acc before:opacity-90 before:content-['']">People</span>
        <h1>Users</h1>
        <p class="mt-2.5 max-w-[60ch] text-[length:var(--fs-body)] text-mut">{{ total() }} people from the NovaDash API. Search by name, email, city or company, then open a record for the full profile.</p>
      </div>
    </header>

    <div class="tools flex flex-wrap items-center gap-2.5">
      <label class="flex min-w-0 flex-[1_1_100%] max-w-none max-sm:col-span-full sm:flex-[1_1_18rem] sm:max-w-96 items-center gap-[9px] rounded-[12px] border border-line bg-white/4 px-3 py-[9px] text-mut transition-[border-color,background-color,box-shadow] duration-200 ease-[var(--ease)] hover:border-white/24 focus-within:border-acc focus-within:bg-acc/8 focus-within:shadow-[0_0_0_3px_rgba(139,92,246,.16)]">
        <nd-icon name="search"/>
        <input class="min-w-0 flex-1 border-0 bg-transparent text-[.9375rem] text-fg outline-none placeholder:text-[#7c7c88] [&::-webkit-search-cancel-button]:appearance-none" type="search" placeholder="Search name, email, city..." [value]="term()" (input)="onTerm($any($event.target).value)" aria-label="Search users"/>
      </label>
      <mat-form-field class="nd-select" appearance="outline" subscriptSizing="dynamic">
        <mat-select [value]="gender()" (selectionChange)="gender.set($event.value); page.set(1)" aria-label="Filter by gender" panelClass="nd-panel">
        <mat-option value="">All genders</mat-option><mat-option value="male">Male</mat-option><mat-option value="female">Female</mat-option>
      </mat-select>
      </mat-form-field>
      <mat-form-field class="nd-select" appearance="outline" subscriptSizing="dynamic">
        <mat-select [value]="sort()" (selectionChange)="sort.set($event.value); page.set(1)" aria-label="Sort users" panelClass="nd-panel">
        <mat-option value="id">Default order</mat-option><mat-option value="name">Name A-Z</mat-option><mat-option value="age">Oldest first</mat-option><mat-option value="young">Youngest first</mat-option>
      </mat-select>
      </mat-form-field>
    </div>

    <div class="card tw-card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 max-sm:rounded-none max-sm:border-0 max-sm:bg-transparent max-sm:p-0">
      @if (q.state().error) { <nd-error [msg]="q.state().error!" (retry)="q.reload()"/> }
      @else if (q.state().loading) { <div class="list flex flex-col gap-2">@for (i of [1,2,3,4,5,6]; track i) { <nd-skel h="3.2rem"/> }</div> }
      @else if (!rows().length) { <div class="empty px-4 py-[36px] text-center text-[.875rem] text-mut [&_b]:mb-1.5 [&_b]:block [&_b]:text-[1rem] [&_b]:font-bold [&_b]:text-tx"><b>No matches</b>Nothing here matches "{{ term() }}". Try a shorter search or clear the filters.</div> }
      @else {
        <div class="tw overflow-x-auto [-webkit-overflow-scrolling:touch] -mx-1 px-1">
          <table>
            <thead><tr><th>User</th><th class="hide-s">Email</th><th>Location</th><th>Age</th><th class="hide-s">Company</th></tr></thead>
            <tbody>
              @for (u of paged(); track u.id) {
                <tr class="row cursor-pointer transition-[background-color] duration-[160ms] ease-[var(--ease)] hover:bg-acc/8 focus-visible:bg-acc/10 focus-visible:outline-2 focus-visible:outline-acc-2 focus-visible:-outline-offset-2" tabindex="0" [routerLink]="['/users', u.id]" (keydown.enter)="go(u.id)" (keydown.space)="go(u.id)">
                  <td class="full"><div class="who flex min-w-0 items-center gap-[11px] [&_b]:block [&_b]:font-semibold [&_b]:leading-[1.25] [&_small]:block [&_small]:text-[.75rem] [&_small]:text-mut"><nd-avatar [src]="u.image" [name]="u.firstName + ' ' + u.lastName"/><div><b>{{ u.firstName }} {{ u.lastName }}</b><small>&#64;{{ u.username }}</small></div></div></td>
                  <td class="hide-s">{{ u.email }}</td>
                  <td data-label="Location">{{ u.address.city }}, {{ u.address.stateCode }}</td>
                  <td data-label="Age">{{ u.age }}</td>
                  <td class="hide-s">{{ u.company?.name }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <nd-pager [total]="rows().length" [size]="10" [(page)]="page"/>
      }
    </div>
  </main>`,
})
export class Users {
  private api = inject(Api);
  private router = inject(Router);
  q0 = input('', { alias: 'q' });
  term = linkedSignal(() => this.q0() ?? '');
  gender = signal(''); sort = signal('id'); page = signal(1);
  q = query(() => this.api.users());
  total = computed(() => this.q.state().data?.length ?? '...');
  onTerm(v: string) { this.term.set(v); this.page.set(1); }
  rows = computed(() => {
    const t = this.term().toLowerCase().trim();
    let r = (this.q.state().data ?? []).filter(u => (!this.gender() || u.gender === this.gender()) && (!t || `${u.firstName} ${u.lastName} ${u.email} ${u.username} ${u.address.city} ${u.company?.name ?? ''}`.toLowerCase().includes(t)));
    if (this.sort() === 'name') r = [...r].sort((a, b) => (a.firstName + a.lastName).localeCompare(b.firstName + b.lastName));
    if (this.sort() === 'age') r = [...r].sort((a, b) => b.age - a.age);
    if (this.sort() === 'young') r = [...r].sort((a, b) => a.age - b.age);
    return r;
  });
  paged = computed(() => this.rows().slice((this.page() - 1) * 10, this.page() * 10));
  go(id: number) { this.router.navigate(['/users', id]); }
}
