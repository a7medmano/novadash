import { Cart, Post, Product, Todo, User } from './api';
import {
  ageBands, audienceByAge, catalogByPrice, compact, completion, count, money, pretty, revenue, top, usd, usersByState,
} from './stats';

const user = (id: number, age: number, state = 'TX') => ({ id, age, address: { state } }) as unknown as User;
const post = (id: number, userId: number) => ({ id, userId }) as unknown as Post;
const product = (price: number, reviews = 0) => ({ price, reviews: Array(reviews).fill({}) }) as unknown as Product;
const cart = (discountedTotal: number) => ({ discountedTotal }) as unknown as Cart;
const todo = (completed: boolean) => ({ completed }) as unknown as Todo;

describe('stats helpers', () => {
  describe('count and top', () => {
    it('counts by key and skips empty keys', () => {
      const m = count(['a', 'b', 'a', '', 'a'], s => s);
      expect(m.get('a')).toBe(3);
      expect(m.get('b')).toBe(1);
      expect(m.has('')).toBeFalse();
    });

    it('sorts descending and truncates to n', () => {
      const m = new Map([['x', 1], ['y', 5], ['z', 3]]);
      expect(top(m, 2)).toEqual([{ name: 'y', value: 5 }, { name: 'z', value: 3 }]);
    });

    it('returns an empty list for an empty map', () => {
      expect(top(new Map(), 5)).toEqual([]);
    });
  });

  describe('audienceByAge', () => {
    it('buckets users by 5-year band and posts by their author age', () => {
      const r = audienceByAge([user(1, 18), user(2, 24), user(3, 30), user(4, 72)], [post(1, 1), post(2, 1), post(3, 3), post(4, 99)]);
      expect(r.labels[0]).toBe('18-24');
      expect(r.labels[r.labels.length - 1]).toBe('70+');
      expect(r.a[0]).toBe(2);
      expect(r.a[2]).toBe(1);
      expect(r.a[r.a.length - 1]).toBe(1);
      expect(r.b[0]).toBe(2);
      expect(r.b[2]).toBe(1);
    });

    it('ignores posts whose author is unknown', () => {
      const r = audienceByAge([user(1, 20)], [post(1, 42)]);
      expect(r.b.reduce((a, b) => a + b, 0)).toBe(0);
    });

    it('keeps labels and series the same length', () => {
      const r = audienceByAge([], []);
      expect(r.a.length).toBe(r.labels.length);
      expect(r.b.length).toBe(r.labels.length);
    });
  });

  describe('catalogByPrice', () => {
    it('puts each product in the right price band at the boundaries', () => {
      const r = catalogByPrice([product(9.99), product(10), product(49.99), product(50), product(500), product(9999)]);
      expect(r.labels.length).toBe(7);
      expect(r.a).toEqual([1, 1, 1, 1, 0, 0, 2]);
    });

    it('sums review counts per band', () => {
      const r = catalogByPrice([product(5, 2), product(6, 3), product(30, 1)]);
      expect(r.b[0]).toBe(5);
      expect(r.b[2]).toBe(1);
    });

    it('does not throw when a product has no reviews array', () => {
      const p = { price: 20 } as unknown as Product;
      expect(() => catalogByPrice([p])).not.toThrow();
    });
  });

  describe('revenue', () => {
    it('totals and averages discounted cart totals', () => {
      const r = revenue([cart(100), cart(200), cart(300), cart(400)]);
      expect(r.total).toBe(1000);
      expect(r.avg).toBe(250);
    });

    it('computes growth of the second half over the first half', () => {
      expect(revenue([cart(100), cart(100), cart(150), cart(150)]).growth).toBeCloseTo(50, 5);
    });

    it('is all zeros for no carts, with no NaN', () => {
      expect(revenue([])).toEqual({ total: 0, avg: 0, growth: 0 });
    });

    it('reports zero growth instead of Infinity when the first half is zero', () => {
      expect(revenue([cart(0), cart(0), cart(10), cart(10)]).growth).toBe(0);
    });
  });

  describe('users and todos', () => {
    it('ranks states by number of users', () => {
      const r = usersByState([user(1, 20, 'TX'), user(2, 20, 'CA'), user(3, 20, 'TX')], 1);
      expect(r).toEqual([{ name: 'TX', value: 2 }]);
    });

    it('splits users into age bands inclusive of both edges', () => {
      const r = ageBands([user(1, 29), user(2, 30), user(3, 39), user(4, 60)]);
      expect(r.map(b => b.value)).toEqual([1, 2, 0, 0, 1]);
    });

    it('computes completion percent and handles an empty list', () => {
      expect(completion([todo(true), todo(false), todo(false), todo(false)])).toBe(25);
      expect(completion([])).toBe(0);
    });
  });

  describe('formatters', () => {
    it('formats dollars with two decimals and separators', () => {
      expect(usd(1234.5)).toBe('$1,234.50');
    });

    it('abbreviates money at K and M', () => {
      expect(money(999)).toBe('$999');
      expect(money(12_340)).toBe('$12.3K');
      expect(money(2_500_000)).toBe('$2.50M');
    });

    it('abbreviates plain counts', () => {
      expect(compact(950)).toBe('950');
      expect(compact(1500)).toBe('1.5K');
    });

    it('turns kebab-case categories into title case words', () => {
      expect(pretty('mens-shirts')).toBe('Mens Shirts');
      expect(pretty('beauty')).toBe('Beauty');
    });
  });
});
