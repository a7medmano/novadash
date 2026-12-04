import { Title } from '@angular/platform-browser';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideStore } from '@ngrx/store';
import { routes } from './app.routes';
import { settingsFeature } from './state/settings.state';

describe('routes', () => {
  const paths = routes.map(r => r.path);

  it('redirects the empty path to the dashboard', () => {
    const root = routes.find(r => r.path === '')!;
    expect(root.redirectTo).toBe('dashboard');
    expect(root.pathMatch).toBe('full');
  });

  it('defines the list and detail routes for every data page', () => {
    for (const p of ['users', 'posts', 'todos', 'products']) {
      expect(paths).toContain(p);
      expect(paths).toContain(`${p}/:id`);
    }
  });

  it('keeps the wildcard route last so it does not shadow real pages', () => {
    expect(paths.at(-1)).toBe('**');
    expect(paths.indexOf('**')).toBe(paths.length - 1);
  });

  it('gives every page a title ending with the app name', () => {
    for (const r of routes.filter(r => !r.redirectTo)) {
      expect(String(r.title)).toMatch(/ · NovaDash$/);
    }
  });

  it('lazy-loads a real component for every page route', async () => {
    for (const r of routes.filter(r => r.loadComponent)) {
      const cmp = await (r.loadComponent as () => Promise<unknown>)();
      expect(typeof cmp).toBe('function');
    }
  });
});

describe('router navigation', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes), provideStore({ [settingsFeature.name]: settingsFeature.reducer })] });
  });

  it('shows the not-found page for an unknown URL', async () => {
    const h = await RouterTestingHarness.create();
    await h.navigateByUrl('/definitely-not-a-page');
    expect(TestBed.inject(Title).getTitle()).toBe('Not found · NovaDash');
  });

  it('sets the page title for a known route', async () => {
    const h = await RouterTestingHarness.create();
    await h.navigateByUrl('/settings');
    expect(TestBed.inject(Title).getTitle()).toBe('Settings · NovaDash');
  });
});
