import { Component, inject } from '@angular/core';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { Store } from '@ngrx/store';
import { Avatar, Icon } from '../core/ui';
import { SettingKey, SettingsActions, settingsFeature } from '../state/settings.state';

@Component({
  imports: [Avatar, Icon, MatSlideToggle],
  template: `
  <main class="mx-auto flex w-full max-w-[1560px] animate-[rise_.34s_var(--ease)_both] flex-col gap-[var(--gap)] px-4 pt-[18px] pb-14 sm:px-6 sm:pt-[26px] sm:pb-16 lg:px-8 lg:pt-[30px] lg:pb-[72px]" id="content" tabindex="-1">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <span class="inline-flex items-center gap-2 text-[length:var(--fs-xs)] font-bold uppercase tracking-[.2em] text-acc-2 before:h-px before:w-4 before:bg-acc before:opacity-90 before:content-['']">Settings</span>
        <h1>Preferences</h1>
        <p class="mt-2.5 max-w-[60ch] text-[length:var(--fs-body)] text-mut">These switches are stored in this browser only. There is no account behind them, and nothing is sent anywhere.</p>
      </div>
    </header>

    <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 max-w-[44rem]">
      <div class="who flex min-w-0 items-center gap-[11px] [&_b]:block [&_b]:font-semibold [&_b]:leading-[1.25] [&_small]:block [&_small]:text-[.75rem] [&_small]:text-mut mb-[18px]">
        <nd-avatar name="Ahmed Sobhi" size="3.2rem"/>
        <div><b>Ahmed Sobhi</b><small>Software Engineer — Angular & .NET</small></div>
      </div>
      @for (o of opts; track o.k) {
        <div class="sw flex items-center justify-between gap-[18px] border-b border-line-2 py-4 [&:last-child]:border-b-0 [&:last-child]:pb-0 [&:first-of-type]:pt-0 [&_b]:text-[.9375rem] [&_b]:font-semibold [&_small]:mt-0.5 [&_small]:block [&_small]:text-[.8125rem] [&_small]:text-mut">
          <div><b [id]="'sw-' + o.k">{{ o.l }}</b><small [id]="'sd-' + o.k">{{ o.d }}</small></div>
          <mat-slide-toggle [checked]="prefs()[o.k]" (change)="toggle(o.k)" [aria-label]="o.l" hideIcon/>
        </div>
      }
      <div class="card-foot mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-line-2 pt-[13px] text-[.75rem] text-mut [&_b]:font-bold [&_b]:text-tx mt-[18px]!">
        <span>{{ active() }} of {{ opts.length }} on</span>
        <button class="btn ghost sm inline-flex cursor-pointer items-center justify-center gap-2 rounded-pill border border-transparent bg-[linear-gradient(135deg,#7c3aed,var(--acc-deep))] px-[18px] py-2.5 text-[.875rem] font-bold text-white shadow-[0_0_22px_rgba(139,92,246,.28)] transition-[transform,box-shadow,border-color,background-color,color] duration-[180ms] ease-[var(--ease)] hover:-translate-y-0.5 hover:shadow-[0_0_34px_rgba(139,92,246,.5)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:transform-none border-line bg-none bg-[#0a0714] font-semibold text-tx shadow-none hover:border-acc hover:bg-acc/12 hover:text-white hover:shadow-none px-[14px] py-[7px] text-[.8125rem]" (click)="reset()"><nd-icon name="refresh"/>Reset to defaults</button>
      </div>
    </div>
  </main>`,
})
export class Settings {
  private store = inject(Store);
  opts: { k: SettingKey; l: string; d: string }[] = [
    { k: 'email', l: 'Email notifications', d: 'A weekly summary of the dashboard' },
    { k: 'push', l: 'Push alerts', d: 'Activity spikes and new users' },
    { k: 'reports', l: 'Monthly reports', d: 'A report on the first of each month' },
  ];
  prefs = this.store.selectSignal(settingsFeature.selectPrefs);
  active = this.store.selectSignal(settingsFeature.selectActiveCount);
  toggle(key: SettingKey) { this.store.dispatch(SettingsActions.toggle({ key })); }
  reset() { this.store.dispatch(SettingsActions.reset()); }
}
