import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Bars, Columns, Donut, LineChart } from './charts';

function make<T>(cmp: new () => T, inputs: Record<string, unknown>): ComponentFixture<T> {
  const f = TestBed.createComponent(cmp);
  for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
  f.detectChanges();
  return f;
}
const el = (f: ComponentFixture<unknown>) => f.nativeElement as HTMLElement;

describe('Donut', () => {
  const items = [{ name: 'A', value: 30 }, { name: 'B', value: 10 }];

  it('computes total and rounded shares from the items input', () => {
    const f = make(Donut, { items });
    expect(f.componentInstance.total()).toBe(40);
    expect(f.componentInstance.arcs().map(a => a.share)).toEqual([75, 25]);
  });

  it('renders one legend row per item plus the total in the centre', () => {
    const f = make(Donut, { items, unit: 'users' });
    expect(el(f).querySelectorAll('.legend li').length).toBe(2);
    expect(el(f).querySelector('.donut-n')?.textContent).toBe('40');
    expect(el(f).querySelector('.donut-s')?.textContent).toBe('users');
  });

  it('offsets each arc by the length of the arcs before it', () => {
    const arcs = make(Donut, { items }).componentInstance.arcs();
    expect(arcs[0].off).toBeCloseTo(0, 5);
    expect(arcs[1].off).toBeCloseTo(-(2 * Math.PI * 44 * 0.75), 3);
  });

  it('updates when the input signal changes', () => {
    const f = make(Donut, { items });
    f.componentRef.setInput('items', [{ name: 'Only', value: 5 }]);
    f.detectChanges();
    expect(f.componentInstance.arcs().length).toBe(1);
    expect(el(f).querySelectorAll('.legend li').length).toBe(1);
    expect(f.componentInstance.arcs()[0].share).toBe(100);
  });

  it('does not produce NaN with no items or all-zero items', () => {
    const f = make(Donut, { items: [{ name: 'Z', value: 0 }] });
    expect(f.componentInstance.arcs()[0].share).toBe(0);
    expect(f.componentInstance.arcs()[0].dash).not.toContain('NaN');
    f.componentRef.setInput('items', []);
    f.detectChanges();
    expect(f.componentInstance.arcs()).toEqual([]);
  });

  it('wraps colours when there are more items than palette entries', () => {
    const many = Array.from({ length: 10 }, (_, i) => ({ name: 'n' + i, value: 1 }));
    const arcs = make(Donut, { items: many }).componentInstance.arcs();
    expect(arcs[8].color).toBe(arcs[0].color);
  });
});

describe('Bars', () => {
  it('scales widths relative to the largest value', () => {
    const f = make(Bars, { items: [{ name: 'a', value: 50 }, { name: 'b', value: 25 }] });
    expect(f.componentInstance.rows().map(r => r.pct)).toEqual([100, 50]);
  });

  it('renders a row per item with its name and value', () => {
    const f = make(Bars, { items: [{ name: 'Texas', value: 7 }] });
    expect(el(f).querySelector('.hb-n')?.textContent).toBe('Texas');
    expect(el(f).querySelector('b')?.textContent).toBe('7');
    expect((el(f).querySelector('.hb-t i') as HTMLElement).style.width).toBe('100%');
  });

  it('handles an all-zero list without dividing by zero', () => {
    const f = make(Bars, { items: [{ name: 'a', value: 0 }] });
    expect(f.componentInstance.rows()[0].pct).toBe(0);
  });
});

describe('Columns', () => {
  it('makes the tallest column fill the plot area and scales the rest', () => {
    const cols = make(Columns, { items: [{ name: 'a', value: 10 }, { name: 'b', value: 5 }] }).componentInstance.cols();
    expect(cols[0].h).toBe(158);
    expect(cols[1].h).toBe(79);
    expect(cols[0].y + cols[0].h).toBe(188);
  });

  it('shortens long axis labels but keeps the full name for the tooltip', () => {
    const f = make(Columns, { items: [{ name: 'home-decoration', value: 1 }] });
    const c = f.componentInstance.cols()[0];
    expect(c.short).toBe('home-dec...');
    expect(c.name).toBe('home-decoration');
    expect(el(f).querySelector('rect title')?.textContent).toContain('home-decoration');
  });

  it('keeps every column inside the viewBox width', () => {
    const f = make(Columns, { items: Array.from({ length: 8 }, (_, i) => ({ name: 'c' + i, value: i + 1 })) });
    const last = f.componentInstance.cols().at(-1)!;
    expect(last.x + last.w).toBeLessThanOrEqual(f.componentInstance.W());
  });

  it('uses the narrow viewBox when the 719px media query matches', () => {
    spyOn(window, 'matchMedia').and.returnValue({ matches: true, addEventListener: () => undefined } as unknown as MediaQueryList);
    const f = make(Columns, { items: [{ name: 'a', value: 1 }] });
    expect(f.componentInstance.W()).toBe(380);
  });
});

describe('LineChart', () => {
  const labels = ['Jan', 'Feb', 'Mar'];
  const series = [{ name: 'Users', color: '#8b5cf6', values: [10, 40, 25] }];

  it('picks a rounded axis maximum that covers the data', () => {
    const c = make(LineChart, { labels, series }).componentInstance;
    expect(c.max()).toBeGreaterThanOrEqual(40);
    expect(c.ticks().length).toBe(5);
    expect(c.ticks()[0].v).toBe(0);
    expect(c.ticks().at(-1)!.v).toBe(c.max());
  });

  it('renders a line, an area, and one dot per point per series', () => {
    const f = make(LineChart, {
      labels,
      series: [...series, { name: 'Posts', color: '#c4b5fd', values: [1, 2, 3] }],
    });
    expect(el(f).querySelectorAll('circle.dot').length).toBe(6);
    expect(el(f).querySelectorAll('path[fill="none"]').length).toBe(2);
    expect(f.componentInstance.paths()[0].area.startsWith('M')).toBeTrue();
  });

  it('puts higher values higher on the chart (smaller y)', () => {
    const pts = make(LineChart, { labels, series }).componentInstance.paths()[0].pts;
    expect(pts[1][1]).toBeLessThan(pts[0][1]);
    expect(pts[1][1]).toBeLessThan(pts[2][1]);
  });

  it('keeps the curve inside the plot area', () => {
    const c = make(LineChart, { labels, series: [{ name: 's', color: '#fff', values: [0, 100, 0, 100, 0] }] , }).componentInstance;
    for (const nums of c.paths()[0].line.match(/-?\d+\.?\d*/g)!.map(Number).filter((_, i) => i % 2 === 1)) {
      expect(nums).toBeGreaterThanOrEqual(0);
      expect(nums).toBeLessThanOrEqual(c.H());
    }
  });

  it('does not break with a single point or all-zero data', () => {
    const one = make(LineChart, { labels: ['x'], series: [{ name: 's', color: '#fff', values: [0] }] }).componentInstance;
    expect(one.paths()[0].line).toBe('');
    expect(one.paths()[0].area).toBe('');
    expect(one.max()).toBeGreaterThan(0);
  });

  it('thins x labels when there are many points', () => {
    const many = Array.from({ length: 24 }, (_, i) => 'm' + i);
    const c = make(LineChart, { labels: many, series: [{ name: 's', color: '#fff', values: many.map((_, i) => i) }] }).componentInstance;
    expect(c.xl().length).toBeLessThan(24);
    expect(c.xl()[0].t).toBe('m0');
  });

  it('recomputes when the series input changes', () => {
    const f = make(LineChart, { labels, series });
    const before = f.componentInstance.max();
    f.componentRef.setInput('series', [{ name: 'Users', color: '#8b5cf6', values: [1000, 2000, 3000] }]);
    f.detectChanges();
    expect(f.componentInstance.max()).toBeGreaterThan(before);
  });
});
