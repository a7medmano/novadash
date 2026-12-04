import { Injectable, Signal, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of, shareReplay, startWith, switchMap, tap } from 'rxjs';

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
export interface JpTodo { id: number; userId: number; title: string; completed: boolean; }

const DJ = 'https://dummyjson.com';
const JP = 'https://jsonplaceholder.typicode.com';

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

  users() { return this.cached('users', () => this.http.get<{ users: User[] }>(`${DJ}/users?limit=0`).pipe(map(r => r.users))); }
  posts() { return this.cached('posts', () => this.http.get<{ posts: Post[] }>(`${DJ}/posts?limit=0`).pipe(map(r => r.posts))); }
  todos() { return this.cached('todos', () => this.http.get<{ todos: Todo[] }>(`${DJ}/todos?limit=0`).pipe(map(r => r.todos))); }
  products() { return this.cached('products', () => this.http.get<{ products: Product[] }>(`${DJ}/products?limit=0`).pipe(map(r => r.products))); }
  carts() { return this.cached('carts', () => this.http.get<{ carts: Cart[] }>(`${DJ}/carts?limit=0`).pipe(map(r => r.carts))); }

  user(id: string) { return this.http.get<User>(`${DJ}/users/${id}`); }
  userPosts(id: string) { return this.http.get<{ posts: Post[] }>(`${DJ}/users/${id}/posts`).pipe(map(r => r.posts)); }
  userTodos(id: string) { return this.http.get<{ todos: Todo[] }>(`${DJ}/users/${id}/todos`).pipe(map(r => r.todos)); }
  post(id: string) { return this.http.get<Post>(`${DJ}/posts/${id}`); }
  /** JSONPlaceholder carries 100 posts, so comments exist for post ids 1-100 only. */
  comments(id: string) { return this.http.get<Comment[]>(`${JP}/posts/${id}/comments`); }
  todo(id: string) { return this.http.get<Todo>(`${DJ}/todos/${id}`); }
  product(id: string) { return this.http.get<Product>(`${DJ}/products/${id}`); }
  jpTodos() { return this.cached('jptodos', () => this.http.get<JpTodo[]>(`${JP}/todos`)); }
  jpUsers() { return this.cached('jpusers', () => this.http.get<{ id: number; name: string; company: { name: string } }[]>(`${JP}/users`)); }
}
