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

    <div class="card" style="max-width:44rem">
      <div class="who" style="margin-bottom:18px">
        <nd-avatar name="Ahmed Sobhi" size="3.2rem"/>
        <div><b>Ahmed Sobhi</b><small>Angular frontend developer</small></div>
      </div>
      @for (o of opts; track o.k) {
        <div class="sw">
          <div><b [id]="'sw-' + o.k">{{ o.l }}</b><small [id]="'sd-' + o.k">{{ o.d }}</small></div>
          <mat-slide-toggle [checked]="prefs()[o.k]" (change)="toggle(o.k)" [aria-label]="o.l" hideIcon/>
        </div>
      }
      <div class="card-foot" style="margin-top:18px">
        <span>{{ active() }} of {{ opts.length }} on</span>
        <button class="btn ghost sm" (click)="reset()"><nd-icon name="refresh"/>Reset to defaults</button>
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
