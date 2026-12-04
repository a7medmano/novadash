import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../core/ui';

@Component({
  imports: [RouterLink, Icon],
  template: `
  <main class="page" id="content" tabindex="-1">
    <div class="card empty" style="padding:56px 20px">
      <span class="kicker" style="justify-content:center">404</span>
      <h1 style="margin:14px 0 8px">This page does not exist</h1>
      <p style="color:var(--mut);max-width:44ch;margin:0 auto 22px">The link may be old, or the record behind it is gone. The dashboard is still where you left it.</p>
      <a class="btn" routerLink="/dashboard"><nd-icon name="dashboard"/>Back to dashboard</a>
    </div>
  </main>`,
})
export class NotFound {}
