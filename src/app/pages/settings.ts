import { Component, computed, signal } from '@angular/core';
import { Avatar, Icon } from '../core/ui';

@Component({
  imports: [Avatar, Icon],
  template: `
  <main class="page" id="content">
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
        <div><b>Ahmed Sobhi</b><small>Full stack developer</small></div>
      </div>
      @for (o of opts; track o.k) {
        <div class="sw">
          <div><b>{{ o.l }}</b><small>{{ o.d }}</small></div>
          <button class="tg" role="switch" [class.on]="on()[o.k]" [attr.aria-checked]="on()[o.k]" [attr.aria-label]="o.l" (click)="toggle(o.k)"></button>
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
  opts = [
    { k: 'email', l: 'Email notifications', d: 'A weekly summary of the dashboard' },
    { k: 'push', l: 'Push alerts', d: 'Activity spikes and new users' },
    { k: 'reports', l: 'Monthly reports', d: 'A report on the first of each month' },
  ];
  private defaults = { email: true, push: false, reports: true };
  on = signal<Record<string, boolean>>({ ...this.defaults, ...JSON.parse(localStorage.getItem('nd-settings') ?? '{}') });
  active = computed(() => Object.values(this.on()).filter(Boolean).length);
  toggle(k: string) { this.on.update(o => { const n = { ...o, [k]: !o[k] }; localStorage.setItem('nd-settings', JSON.stringify(n)); return n; }); }
  reset() { this.on.set({ ...this.defaults }); localStorage.setItem('nd-settings', JSON.stringify(this.defaults)); }
}
