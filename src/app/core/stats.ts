import { Cart, Post, Product, Todo, User } from './api';


export function top(map: Map<string, number>, n: number) {
  return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([name, value]) => ({ name, value }));
}
export function count<T>(arr: T[], key: (t: T) => string | undefined) {
  const m = new Map<string, number>();
  for (const a of arr) { const k = key(a); if (k) m.set(k, (m.get(k) ?? 0) + 1); }
  return m;
}
/** Users and authored posts per 5-year age band. The APIs carry no usable time series, so charts are bucketed by real attributes. */
export function audienceByAge(users: User[], posts: Post[]) {
  const edges = [18, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 200];
  const label = (i: number) => i === edges.length - 2 ? edges[i] + '+' : edges[i] + '-' + (edges[i + 1] - 1);
  const band = (age: number) => Math.max(0, edges.findIndex((e, i) => age >= e && age < edges[i + 1]));
  const n = edges.length - 1, u = Array(n).fill(0), p = Array(n).fill(0);
  const age = new Map(users.map(x => [x.id, x.age]));
  users.forEach(x => u[band(x.age)]++);
  posts.forEach(x => { const a = age.get(x.userId); if (a !== undefined) p[band(a)]++; });
  return { labels: Array.from({ length: n }, (_, i) => label(i)), a: u as number[], b: p as number[] };
}
/** Products and reviews per price band. */
export function catalogByPrice(products: Product[]) {
  const edges = [0, 10, 25, 50, 100, 250, 500, 1e9];
  const labels = ['<$10', '$10-25', '$25-50', '$50-100', '$100-250', '$250-500', '$500+'];
  const a = Array(7).fill(0), b = Array(7).fill(0);
  for (const p of products) { const i = edges.findIndex((e, k) => p.price >= e && p.price < edges[k + 1]); a[i]++; b[i] += (p.reviews ?? []).length; }
  return { labels, a: a as number[], b: b as number[] };
}
export function revenue(carts: Cart[]) {
  const total = carts.reduce((a, c) => a + c.discountedTotal, 0);
  const half = Math.floor(carts.length / 2);
  const a = carts.slice(0, half).reduce((s, c) => s + c.discountedTotal, 0);
  const b = carts.slice(half).reduce((s, c) => s + c.discountedTotal, 0);
  return { total, avg: carts.length ? total / carts.length : 0, growth: a ? (b - a) / a * 100 : 0 };
}
export function usersByState(users: User[], n = 6) { return top(count(users, u => u.address?.state), n); }
export function ageBands(users: User[]) {
  const bands: [string, number, number][] = [['18-29', 0, 29], ['30-39', 30, 39], ['40-49', 40, 49], ['50-59', 50, 59], ['60+', 60, 200]];
  return bands.map(([name, lo, hi]) => ({ name, value: users.filter(u => u.age >= lo && u.age <= hi).length }));
}
export function completion(todos: Todo[]) { return todos.length ? todos.filter(t => t.completed).length / todos.length * 100 : 0; }
/** DummyJSON categories arrive as kebab-case; show them as words. */
export const usd = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const pretty = (s: string) => s.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
export const money = (n: number) => n >= 1e6 ? '$' + (n / 1e6).toFixed(2) + 'M' : n >= 1000 ? '$' + (n / 1000).toFixed(1) + 'K' : '$' + n.toFixed(0);
export const compact = (n: number) => n >= 1000 ? (n / 1000).toFixed(1) + 'K' : String(n);
