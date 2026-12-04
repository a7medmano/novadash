import { Component, inject } from '@angular/core';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { Store } from '@ngrx/store';
import { Avatar, Icon } from '../core/ui';
import { SettingKey, SettingsActions, settingsFeature } from '../state/settings.state';

@Component({
  imports: [Avatar, Icon, MatSlideToggle],
  template: `
  <main class="page" id="content" tabindex="-1">
    <header class="head">
      <div>
        <span class="kicker">Settings</span>
        <h1>Preferences</h1>
        <p class="lede">These switches are stored in this browser only. There is no account behind them, and nothing is sent anywhere.</p>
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
