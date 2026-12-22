import type { Page, Route } from '@playwright/test';

/** Small, fixed datasets in the same shape the NovaDash API returns, so the e2e runs offline and never flakes on a live service. */
const states = ['Texas', 'Utah', 'Ohio', 'Maine'];
const cats = ['beauty', 'groceries', 'home-decoration', 'laptops'];
const names = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Linus Torvalds', 'Margaret Hamilton', 'Dennis Ritchie', 'Barbara Liskov', 'Ken Thompson', 'Radia Perlman', 'Tim Berners', 'Hedy Lamarr', 'Donald Knuth'];

export const API = 'https://novadash-api.onrender.com';

export const users = names.map((n, i) => {
  const [firstName, lastName] = n.split(' ');
  return {
    id: i + 1, firstName, lastName, maidenName: null, age: 22 + i * 4, gender: i % 3 === 0 ? 'male' : 'female',
    email: `${firstName.toLowerCase()}@example.test`, phone: `+1 555 010${i}`, username: firstName.toLowerCase() + i, birthDate: '1990-01-01',
    image: '', bloodGroup: 'A+', height: 170, weight: 70, eyeColor: 'Brown', university: 'Test University', role: 'user',
    address: { address: `${i + 1} Main St`, city: `City${i}`, state: states[i % 4], stateCode: states[i % 4].slice(0, 2).toUpperCase(), postalCode: '10000', country: 'United States', coordinates: { lat: 1, lng: 2 } },
    company: { name: `Company ${i % 3}`, department: 'Engineering', title: 'Engineer' },
    hair: { color: 'Black', type: 'Straight' },
    createdAt: '2026-06-01T10:00:00+00:00',
  };
});

export const posts = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1, title: `Post number ${i + 1} about ${['routing', 'signals', 'rxjs', 'testing'][i % 4]}`, body: `Body text for post ${i + 1}.`,
  tags: [['history', 'crime'][i % 2], 'magical'], reactions: { likes: 10 + i, dislikes: i }, views: 100 + i * 7, userId: (i % 12) + 1,
  createdAt: '2026-06-01T10:00:00+00:00',
}));

export const todos = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, todo: `Task ${i + 1}: ${['write tests', 'fix bug', 'review PR', 'ship it'][i % 4]}`, completed: i % 2 === 0, userId: (i % 12) + 1, createdAt: '2026-06-01T10:00:00+00:00' }));

export const products = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1, title: `Product ${i + 1}`, description: `Description ${i + 1}`, category: cats[i % 4], price: 9.99 + i * 40, discountPercentage: 5, rating: 3 + (i % 5) * 0.4, stock: 10 + i,
  tags: ['tag' + (i % 3)], brand: 'Brand', sku: `SKU${i}`, weight: 2, warrantyInformation: '1 year', shippingInformation: 'Ships in 1 week', availabilityStatus: 'In Stock',
  reviews: [{ rating: 4, comment: 'Good', date: '2026-01-01', reviewerName: 'Reviewer', reviewerEmail: 'r@example.test' }], returnPolicy: '30 days', minimumOrderQuantity: 1,
  thumbnail: '', images: [], dimensions: { width: 1, height: 1, depth: 1 }, createdAt: '2026-06-01T10:00:00+00:00',
}));

export const carts = Array.from({ length: 6 }, (_, i) => ({ id: i + 1, total: 100 + i * 10, discountedTotal: 90 + i * 10, userId: i + 1, totalProducts: 1, totalQuantity: 1, products: [], createdAt: '2026-06-01T10:00:00+00:00' }));

const categoryCounts = [...new Set(products.map(p => p.category))]
  .map(name => ({ name, value: products.filter(p => p.category === name).length }))
  .sort((a, b) => b.value - a.value);

export const stats = {
  users: users.length,
  states: new Set(users.map(u => u.address.state)).size,
  posts: posts.length,
  comments: posts.length,
  products: products.length,
  categories: categoryCounts.length,
  reviews: products.reduce((n, p) => n + p.reviews.length, 0),
  averageRating: products.reduce((n, p) => n + p.rating, 0) / products.length,
  todos: todos.length,
  todosCompleted: todos.filter(t => t.completed).length,
  todoCompletionPercent: (todos.filter(t => t.completed).length / todos.length) * 100,
  carts: carts.length,
  revenue: carts.reduce((n, c) => n + c.discountedTotal, 0),
  grossRevenue: carts.reduce((n, c) => n + c.total, 0),
  averageCartValue: carts.reduce((n, c) => n + c.discountedTotal, 0) / carts.length,
  unitsSold: carts.reduce((n, c) => n + c.totalQuantity, 0),
  topCategories: categoryCounts,
  usersByState: states.map(name => ({ name, value: users.filter(u => u.address.state === name).length })).sort((a, b) => b.value - a.value),
  topRatedProducts: [...products].sort((a, b) => b.rating - a.rating).slice(0, 4)
    .map(p => ({ id: p.id, title: p.title, category: p.category, rating: p.rating, price: p.price, thumbnail: p.thumbnail })),
  timeline: Array.from({ length: 30 }, (_, i) => ({ date: `2026-06-${String(i + 1).padStart(2, '0')}`, users: 0, posts: i % 5, carts: i % 3, revenue: (i % 3) * 100 })),
};

const json = (route: Route, body: unknown, status = 200) => route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });

export interface Mock { hits: Record<string, number>; failNext: (pathPart: string, times?: number) => void; }

/** Routes the NovaDash API to the fixtures. `failNext('/users', 1)` makes the next matching request fail once. */
export async function mockApis(page: Page): Promise<Mock> {
  const hits: Record<string, number> = {};
  const fails = new Map<string, number>();
  await page.route(/https:\/\/novadash-api\.onrender\.com\/.*/, route => {
    const url = new URL(route.request().url());
    const key = url.pathname.replace(/^\/api/, '');
    hits[key] = (hits[key] ?? 0) + 1;
    for (const [part, n] of fails) if (key.includes(part) && n > 0) { fails.set(part, n - 1); return route.abort('failed'); }

    const seg = url.pathname.split('/').filter(Boolean); // api, resource, id, sub
    if (seg[0] !== 'api') return json(route, {}, 404);
    if (seg[1] === 'stats') return json(route, stats);

    const lists: Record<string, unknown[]> = { users, posts, todos, products, carts };
    const list = lists[seg[1]];
    if (!list) return json(route, {}, 404);

    if (!seg[2]) {
      return json(route, { items: list, page: 1, pageSize: 100, total: list.length, totalPages: 1 });
    }

    const id = Number(seg[2]);
    if (seg[1] === 'posts' && seg[3] === 'comments') {
      return json(route, [{ id: 1, postId: id, name: 'A comment', email: 'c@example.test', body: 'Nice post.', createdAt: '2026-06-02T10:00:00+00:00' }]);
    }
    if (seg[1] === 'users' && seg[3] === 'posts') return json(route, posts.filter(p => p.userId === id));
    if (seg[1] === 'users' && seg[3] === 'todos') return json(route, todos.filter(t => t.userId === id));

    const one = (list as { id: number }[]).find(x => x.id === id);
    if (!one) return json(route, { message: 'not found' }, 404);
    return json(route, one);
  });
  return { hits, failNext: (p, n = 1) => { fails.set(p, n); } };
}
