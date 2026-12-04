import type { Page, Route } from '@playwright/test';

/** Small, fixed datasets in the same shape as DummyJSON and JSONPlaceholder, so the e2e runs offline and never flakes on a public API. */
const states = ['Texas', 'Utah', 'Ohio', 'Maine'];
const cats = ['beauty', 'groceries', 'home-decoration', 'laptops'];
const names = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Linus Torvalds', 'Margaret Hamilton', 'Dennis Ritchie', 'Barbara Liskov', 'Ken Thompson', 'Radia Perlman', 'Tim Berners', 'Hedy Lamarr', 'Donald Knuth'];

export const users = names.map((n, i) => {
  const [firstName, lastName] = n.split(' ');
  return {
    id: i + 1, firstName, lastName, maidenName: '', age: 22 + i * 4, gender: i % 3 === 0 ? 'male' : 'female',
    email: `${firstName.toLowerCase()}@example.test`, phone: `+1 555 010${i}`, username: firstName.toLowerCase() + i, birthDate: '1990-1-1',
    image: '', bloodGroup: 'A+', height: 170, weight: 70, eyeColor: 'Brown', university: 'Test University', role: 'user',
    address: { address: `${i + 1} Main St`, city: `City${i}`, state: states[i % 4], stateCode: states[i % 4].slice(0, 2).toUpperCase(), postalCode: '10000', country: 'United States', coordinates: { lat: 1, lng: 2 } },
    company: { name: `Company ${i % 3}`, department: 'Engineering', title: 'Engineer' },
    hair: { color: 'Black', type: 'Straight' },
  };
});

export const posts = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1, title: `Post number ${i + 1} about ${['routing', 'signals', 'rxjs', 'testing'][i % 4]}`, body: `Body text for post ${i + 1}.`,
  tags: [['history', 'crime'][i % 2], 'magical'], reactions: { likes: 10 + i, dislikes: i }, views: 100 + i * 7, userId: (i % 12) + 1,
}));

export const todos = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, todo: `Task ${i + 1}: ${['write tests', 'fix bug', 'review PR', 'ship it'][i % 4]}`, completed: i % 2 === 0, userId: (i % 12) + 1 }));

export const products = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1, title: `Product ${i + 1}`, description: `Description ${i + 1}`, category: cats[i % 4], price: 9.99 + i * 40, discountPercentage: 5, rating: 3 + (i % 5) * 0.4, stock: 10 + i,
  tags: ['tag' + (i % 3)], brand: 'Brand', sku: `SKU${i}`, weight: 2, warrantyInformation: '1 year', shippingInformation: 'Ships in 1 week', availabilityStatus: 'In Stock',
  reviews: [{ rating: 4, comment: 'Good', date: '2025-01-01', reviewerName: 'Reviewer', reviewerEmail: 'r@example.test' }], returnPolicy: '30 days', minimumOrderQuantity: 1,
  thumbnail: '', images: [], dimensions: { width: 1, height: 1, depth: 1 },
}));

export const carts = Array.from({ length: 6 }, (_, i) => ({ id: i + 1, total: 100 + i * 10, discountedTotal: 90 + i * 10, userId: i + 1, totalProducts: 1, totalQuantity: 1, products: [] }));
export const jpTodos = Array.from({ length: 20 }, (_, i) => ({ id: i + 1, userId: (i % 10) + 1, title: `jp todo ${i + 1}`, completed: i % 3 === 0 }));
export const jpUsers = Array.from({ length: 10 }, (_, i) => ({ id: i + 1, name: `JP User ${i + 1}`, company: { name: `JP Co ${i % 3}` } }));

const json = (route: Route, body: unknown, status = 200) => route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });

export interface Mock { hits: Record<string, number>; failNext: (pathPart: string, times?: number) => void; }

/** Routes both public APIs to the fixtures. `failNext('/users', 1)` makes the next matching request fail once. */
export async function mockApis(page: Page): Promise<Mock> {
  const hits: Record<string, number> = {};
  const fails = new Map<string, number>();
  await page.route(/https:\/\/(dummyjson\.com|jsonplaceholder\.typicode\.com)\/.*/, route => {
    const url = new URL(route.request().url());
    const key = url.pathname;
    hits[key] = (hits[key] ?? 0) + 1;
    for (const [part, n] of fails) if (key.includes(part) && n > 0) { fails.set(part, n - 1); return route.abort('failed'); }
    const host = url.hostname;
    const seg = url.pathname.split('/').filter(Boolean);
    if (host === 'dummyjson.com') {
      const [res, id, sub] = seg;
      const list: Record<string, unknown[]> = { users, posts, todos, products, carts };
      if (!list[res]) return json(route, {}, 404);
      if (!id) return json(route, { [res]: list[res], total: list[res].length, skip: 0, limit: 0 });
      const one = (list[res] as { id: number }[]).find(x => x.id === Number(id));
      if (!one) return json(route, { message: 'not found' }, 404);
      if (!sub) return json(route, one);
      const key2 = sub as 'posts' | 'todos';
      return json(route, { [sub]: (key2 === 'posts' ? posts : todos).filter(x => x.userId === Number(id)) });
    }
    if (seg[0] === 'todos') return json(route, jpTodos);
    if (seg[0] === 'users') return json(route, jpUsers);
    if (seg[0] === 'posts' && seg[2] === 'comments') return json(route, [{ id: 1, postId: Number(seg[1]), name: 'A comment', email: 'c@example.test', body: 'Nice post.' }]);
    return json(route, {}, 404);
  });
  return { hits, failNext: (p, n = 1) => { fails.set(p, n); } };
}
