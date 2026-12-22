import { Injectable, Signal, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, forkJoin, map, of, shareReplay, startWith, switchMap, tap } from 'rxjs';

export interface State<T> { loading: boolean; error?: string; data?: T; }

export function withState<T>(o: Observable<T>): Observable<State<T>> {
  return o.pipe(
    map(data => ({ loading: false, data }) as State<T>),
    startWith({ loading: true } as State<T>),
    catchError(() => of({ loading: false, error: 'The request did not come back. Check your connection and try again.' } as State<T>)),
  );
}

/**
 * Runs a fetch with loading/error state. Re-runs when a signal read inside `src`
 * changes, when reload() is called, or when the API cache is refreshed globally.
 */
export function query<T>(src: () => Observable<T>): { state: Signal<State<T>>; reload: () => void } {
  const api = inject(Api);
  const tick = signal(0);
  const obs = computed(() => { api.version(); tick(); return src(); });
  const state = toSignal(toObservable(obs).pipe(switchMap(o => withState(o))), { initialValue: { loading: true } as State<T> });
  return { state, reload: () => tick.update(n => n + 1) };
}

export interface Address { address: string; city: string; state: string; stateCode: string; postalCode: string; country: string; coordinates?: { lat: number; lng: number }; }
export interface User {
  id: number; firstName: string; lastName: string; maidenName?: string; age: number; gender: string; email: string; phone: string;
  username: string; birthDate: string; image: string; bloodGroup?: string; height?: number; weight?: number; eyeColor?: string;
  address: Address; university?: string; role?: string;
  company?: { name: string; department: string; title: string; address?: Address };
  hair?: { color: string; type: string };
}
export interface Post { id: number; title: string; body: string; tags: string[]; reactions: { likes: number; dislikes: number }; views: number; userId: number; }
export interface Todo { id: number; todo: string; completed: boolean; userId: number; }
export interface Review { rating: number; comment: string; date: string; reviewerName: string; reviewerEmail: string; }
export interface Product {
  id: number; title: string; description: string; category: string; price: number; discountPercentage: number; rating: number; stock: number;
  tags: string[]; brand?: string; sku: string; weight: number; warrantyInformation: string; shippingInformation: string; availabilityStatus: string;
  reviews: Review[]; returnPolicy: string; minimumOrderQuantity: number; thumbnail: string; images: string[];
  dimensions: { width: number; height: number; depth: number };
}
export interface Cart { id: number; total: number; discountedTotal: number; userId: number; totalProducts: number; totalQuantity: number; products: { id: number; title: string; price: number; quantity: number; total: number; discountedTotal: number; thumbnail: string }[]; }
export interface Comment { id: number; postId: number; name: string; email: string; body: string; }
export interface Paged<T> { items: T[]; page: number; pageSize: number; total: number; totalPages: number; }

export interface NameCount { name: string; value: number; }
export interface ProductCard { id: number; title: string; category: string; rating: number; price: number; thumbnail: string; }
export interface TimelinePoint { date: string; users: number; posts: number; carts: number; revenue: number; }

/** Everything the dashboard shows, aggregated by the API. */
export interface DashboardStats {
  users: number; states: number; posts: number; comments: number; products: number; categories: number;
  reviews: number; averageRating: number; todos: number; todosCompleted: number; todoCompletionPercent: number;
  carts: number; revenue: number; grossRevenue: number; averageCartValue: number; unitsSold: number;
  topCategories: NameCount[]; usersByState: NameCount[]; topRatedProducts: ProductCard[]; timeline: TimelinePoint[];
}

/** The NovaDash API: ASP.NET Core 11, EF Core and PostgreSQL. Source and Swagger live in `api/` in this repo. */
export const API = 'https://novadash-api.onrender.com';
const PAGE = 100;

@Injectable({ providedIn: 'root' })
export class Api {
  private http = inject(HttpClient);
  private cache = new Map<string, Observable<unknown>>();
  private rev = signal(0);
  /** Bumped by refresh(); every query() in the app depends on it. */
  readonly version = this.rev.asReadonly();

  /** Drops the cache and re-runs every live query. */
  refresh() {
    this.cache.clear();
    this.rev.update(n => n + 1);
  }

  private cached<T>(key: string, f: () => Observable<T>): Observable<T> {
    const k = `${key}@${this.rev()}`;
    let o = this.cache.get(k) as Observable<T> | undefined;
    if (!o) {
      o = f().pipe(tap({ error: () => this.cache.delete(k) }), shareReplay({ bufferSize: 1, refCount: false }));
      this.cache.set(k, o);
    }
    return o;
  }

  /** The API pages its lists, so read every page and hand back one array. */
  private all<T>(key: string, path: string) {
    return this.cached(key, () => this.fetchAll<T>(path));
  }

  private fetchAll<T>(path: string): Observable<T[]> {
    const page = (n: number) => this.http.get<Paged<T>>(`${API}${path}?page=${n}&pageSize=${PAGE}`);
    return page(1).pipe(switchMap(first => first.totalPages > 1
      ? forkJoin(Array.from({ length: first.totalPages - 1 }, (_, i) => page(i + 2))).pipe(map(rest => [...first.items, ...rest.flatMap(r => r.items)]))
      : of(first.items)));
  }

  users() { return this.all<User>('users', '/api/users'); }
  posts() { return this.all<Post>('posts', '/api/posts'); }
  todos() { return this.all<Todo>('todos', '/api/todos'); }
  products() { return this.all<Product>('products', '/api/products'); }
  carts() { return this.all<Cart>('carts', '/api/carts'); }

  stats() { return this.cached('stats', () => this.http.get<DashboardStats>(`${API}/api/stats/dashboard`)); }

  user(id: string) { return this.http.get<User>(`${API}/api/users/${id}`); }
  userPosts(id: string) { return this.http.get<Post[]>(`${API}/api/users/${id}/posts`); }
  userTodos(id: string) { return this.http.get<Todo[]>(`${API}/api/users/${id}/todos`); }
  post(id: string) { return this.http.get<Post>(`${API}/api/posts/${id}`); }
  comments(id: string) { return this.http.get<Comment[]>(`${API}/api/posts/${id}/comments`); }
  todo(id: string) { return this.http.get<Todo>(`${API}/api/todos/${id}`); }
  product(id: string) { return this.http.get<Product>(`${API}/api/products/${id}`); }
}
