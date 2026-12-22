import { Injector, runInInjectionContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Observable, Subject, firstValueFrom, of, throwError, toArray } from 'rxjs';
import { Api, State, query, withState } from './api';

describe('withState', () => {
  it('emits loading first, then the data', async () => {
    const out = await firstValueFrom(withState(of(42)).pipe(toArray()));
    expect(out).toEqual([{ loading: true }, { loading: false, data: 42 }]);
  });

  it('turns an error into an error state instead of throwing', async () => {
    const out = await firstValueFrom(withState(throwError(() => new Error('boom'))).pipe(toArray()));
    expect(out.length).toBe(2);
    expect(out[0].loading).toBeTrue();
    expect(out[1].loading).toBeFalse();
    expect(out[1].data).toBeUndefined();
    expect(out[1].error).toContain('did not come back');
  });
});

describe('query()', () => {
  let api: Api;
  let injector: Injector;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(Api);
    injector = TestBed.inject(Injector);
  });

  function run<T>(src: () => Observable<T>) {
    const q = runInInjectionContext(injector, () => query(src));
    TestBed.tick();
    return q;
  }

  it('starts in the loading state with no data', () => {
    const q = run(() => new Subject<number>());
    expect(q.state()).toEqual({ loading: true });
  });

  it('exposes the data once the source emits', () => {
    const s = new Subject<string>();
    const q = run(() => s);
    s.next('hello');
    expect(q.state()).toEqual({ loading: false, data: 'hello' });
  });

  it('exposes an error state when the source fails', () => {
    const s = new Subject<string>();
    const q = run(() => s);
    s.error(new Error('500'));
    expect(q.state().loading).toBeFalse();
    expect(q.state().error).toBeTruthy();
    expect(q.state().data).toBeUndefined();
  });

  it('retries on reload(): goes back to loading, calls the source again and recovers', () => {
    let calls = 0;
    const subjects: Subject<string>[] = [];
    const q = run(() => { calls++; const s = new Subject<string>(); subjects.push(s); return s; });
    subjects[0].error(new Error('offline'));
    expect(q.state().error).toBeTruthy();
    expect(calls).toBe(1);

    q.reload();
    TestBed.tick();
    expect(calls).toBe(2);
    expect(q.state()).toEqual({ loading: true });

    subjects[1].next('ok');
    expect(q.state()).toEqual({ loading: false, data: 'ok' });
  });

  it('drops the old error when a retry succeeds', () => {
    const subjects: Subject<number>[] = [];
    const q = run(() => { const s = new Subject<number>(); subjects.push(s); return s; });
    subjects[0].error(new Error('x'));
    q.reload();
    TestBed.tick();
    subjects[1].next(1);
    expect((q.state() as State<number>).error).toBeUndefined();
  });

  it('ignores a late response from a superseded request', () => {
    const subjects: Subject<string>[] = [];
    const q = run(() => { const s = new Subject<string>(); subjects.push(s); return s; });
    q.reload();
    TestBed.tick();
    subjects[1].next('new');
    subjects[0].next('stale');
    expect(q.state()).toEqual({ loading: false, data: 'new' });
  });

  it('re-runs when api.refresh() is called', () => {
    let calls = 0;
    run(() => { calls++; return of(1); });
    expect(calls).toBe(1);
    api.refresh();
    TestBed.tick();
    expect(calls).toBe(2);
  });
});

describe('Api', () => {
  let api: Api;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(Api);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('requests the first page of users and unwraps it', () => {
    let got: unknown;
    api.users().subscribe(u => (got = u));
    const req = http.expectOne('https://novadash-api.onrender.com/api/users?page=1&pageSize=100');
    expect(req.request.method).toBe('GET');
    req.flush({ items: [{ id: 1 }, { id: 2 }], page: 1, pageSize: 100, total: 2, totalPages: 1 });
    expect(got).toEqual([{ id: 1 }, { id: 2 }]);
  });

  it('reads every page when the API reports more than one', () => {
    let got: unknown;
    api.posts().subscribe(p => (got = p));
    http.expectOne('https://novadash-api.onrender.com/api/posts?page=1&pageSize=100')
      .flush({ items: [{ id: 1 }], page: 1, pageSize: 100, total: 2, totalPages: 2 });
    http.expectOne('https://novadash-api.onrender.com/api/posts?page=2&pageSize=100')
      .flush({ items: [{ id: 2 }], page: 2, pageSize: 100, total: 2, totalPages: 2 });
    expect(got).toEqual([{ id: 1 }, { id: 2 }]);
  });

  it('shares one HTTP request between callers of the same list', () => {
    const seen: unknown[] = [];
    api.products().subscribe(p => seen.push(p));
    api.products().subscribe(p => seen.push(p));
    http.expectOne('https://novadash-api.onrender.com/api/products?page=1&pageSize=100')
      .flush({ items: [{ id: 9 }], page: 1, pageSize: 100, total: 1, totalPages: 1 });
    expect(seen).toEqual([[{ id: 9 }], [{ id: 9 }]]);
  });

  it('serves a later subscriber from the cache without a new request', () => {
    api.posts().subscribe();
    http.expectOne('https://novadash-api.onrender.com/api/posts?page=1&pageSize=100')
      .flush({ items: [], page: 1, pageSize: 100, total: 0, totalPages: 0 });
    let got: unknown;
    api.posts().subscribe(p => (got = p));
    http.expectNone('https://novadash-api.onrender.com/api/posts?page=1&pageSize=100');
    expect(got).toEqual([]);
  });

  it('does not cache a failed request, so a retry hits the network again', () => {
    api.todos().subscribe({ error: () => undefined });
    http.expectOne('https://novadash-api.onrender.com/api/todos?page=1&pageSize=100')
      .flush('nope', { status: 500, statusText: 'Server Error' });
    let got: unknown;
    api.todos().subscribe(t => (got = t));
    http.expectOne('https://novadash-api.onrender.com/api/todos?page=1&pageSize=100')
      .flush({ items: [{ id: 1 }], page: 1, pageSize: 100, total: 1, totalPages: 1 });
    expect(got).toEqual([{ id: 1 }]);
  });

  it('refresh() clears the cache and bumps the version', () => {
    api.carts().subscribe();
    http.expectOne('https://novadash-api.onrender.com/api/carts?page=1&pageSize=100')
      .flush({ items: [], page: 1, pageSize: 100, total: 0, totalPages: 0 });
    const before = api.version();
    api.refresh();
    expect(api.version()).toBe(before + 1);
    api.carts().subscribe();
    http.expectOne('https://novadash-api.onrender.com/api/carts?page=1&pageSize=100')
      .flush({ items: [], page: 1, pageSize: 100, total: 0, totalPages: 0 });
  });

  it('sends detail lookups to the right path', () => {
    api.user('7').subscribe();
    expect(http.expectOne('https://novadash-api.onrender.com/api/users/7').request.method).toBe('GET');
    api.comments('3').subscribe();
    expect(http.expectOne('https://novadash-api.onrender.com/api/posts/3/comments').request.method).toBe('GET');
    let posts: unknown;
    api.userPosts('7').subscribe(p => (posts = p));
    http.expectOne('https://novadash-api.onrender.com/api/users/7/posts').flush([{ id: 1 }]);
    expect(posts).toEqual([{ id: 1 }]);
  });
});
