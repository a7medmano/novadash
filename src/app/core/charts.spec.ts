import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Bars, Columns, Donut, LineChart } from './charts';
import { getInstanceByDom } from './echarts-lib';

function make<T>(cmp: new () => T, inputs: Record<string, unknown>): ComponentFixture<T> {
  const f = TestBed.createComponent(cmp);
  for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
  f.detectChanges();
  return f;
}
const el = (f: ComponentFixture<unknown>) => f.nativeElement as HTMLElement;

/** Waits for the lazily loaded ECharts instance to draw. */
async function drawn(f: ComponentFixture<unknown>) {
  for (let i = 0; i < 100; i++) {
    if (el(f).querySelector('nd-echart[data-ready="true"] svg')) return;
    await new Promise(r => setTimeout(r, 20));
    f.detectChanges();
  }
  throw new Error('ECharts did not draw');
}
const chartOf = (f: ComponentFixture<unknown>) => getInstanceByDom(el(f).querySelector('nd-echart') as HTMLElement)!;
type Opt = { series: { type: string; data: unknown[]; name?: string }[]; yAxis?: { max?: number; interval?: number }; xAxis?: { data?: string[] } };
const optOf = (f: ComponentFixture<unknown>) => chartOf(f).getOption() as unknown as Opt;

describe('Donut', () => {
  const items = [{ name: 'A', value: 30 }, { name: 'B', value: 10 }];

  it('computes total and rounded shares from the items input', () => {
    const f = make(Donut, { items });
    expect(f.componentInstance.total()).toBe(40);
    expect(f.componentInstance.arcs().map(a => a.share)).toEqual([75, 25]);
  });

  it('renders one legend row per item', () => {
    const f = make(Donut, { items, unit: 'users' });
    expect(el(f).querySelectorAll('.legend li').length).toBe(2);
    expect(el(f).querySelector('.legend li b')?.textContent).toBe('30');
  });

  it('draws an ECharts pie with one slice per item and the total in the centre', async () => {
    const f = make(Donut, { items, unit: 'users' });
    await drawn(f);
    const o = chartOf(f).getOption() as unknown as { series: { type: string; data: { name: string; value: number }[] }[]; title: { text: string; subtext: string }[] };
    expect(o.series[0].type).toBe('pie');
    expect(o.series[0].data.map(d => d.value)).toEqual([30, 10]);
    expect(o.title[0].text).toBe('40');
    expect(o.title[0].subtext).toBe('users');
  });

  it('gives the chart an accessible name', async () => {
    const f = make(Donut, { items, label: 'Todo completion' });
    await drawn(f);
    const host = el(f).querySelector('nd-echart')!;
    expect(host.getAttribute('role')).toBe('img');
    expect(host.getAttribute('aria-label')).toBe('Todo completion');
  });

  it('redraws when the input signal changes', async () => {
    const f = make(Donut, { items });
    await drawn(f);
    f.componentRef.setInput('items', [{ name: 'Only', value: 5 }]);
    f.detectChanges();
    await f.whenStable();
    expect(el(f).querySelectorAll('.legend li').length).toBe(1);
    expect(f.componentInstance.arcs()[0].share).toBe(100);
    expect(optOf(f).series[0].data.length).toBe(1);
  });

  it('does not produce NaN with no items or all-zero items', () => {
    const f = make(Donut, { items: [{ name: 'Z', value: 0 }] });
    expect(f.componentInstance.arcs()[0].share).toBe(0);
    f.componentRef.setInput('items', []);
    f.detectChanges();
    expect(f.componentInstance.arcs()).toEqual([]);
    expect(f.componentInstance.total()).toBe(0);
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
  const items = [{ name: 'home-decoration', value: 10 }, { name: 'b', value: 5 }];

  it('draws one bar per item with the right values', async () => {
    const f = make(Columns, { items });
    await drawn(f);
    expect(optOf(f).series[0].type).toBe('bar');
    expect(optOf(f).series[0].data).toEqual([10, 5]);
    expect(optOf(f).xAxis).toBeDefined();
  });

  it('keeps full names as categories (the axis label shortens, the tooltip does not)', async () => {
    const f = make(Columns, { items });
    await drawn(f);
    const x = (optOf(f).xAxis as unknown as { data: string[] }[])[0];
    expect(x.data[0]).toBe('home-decoration');
  });

  it('also publishes the data as a table for screen readers', () => {
    const f = make(Columns, { items, label: 'Users by age' });
    expect(el(f).querySelector('table.sr caption')?.textContent).toBe('Users by age');
    expect(el(f).querySelectorAll('table.sr tbody tr').length).toBe(2);
    expect(el(f).querySelector('table.sr tbody td')?.textContent).toBe('10');
  });

  it('redraws when the items change', async () => {
    const f = make(Columns, { items });
    await drawn(f);
    f.componentRef.setInput('items', [{ name: 'x', value: 99 }]);
    f.detectChanges();
    await f.whenStable();
    expect(optOf(f).series[0].data).toEqual([99]);
  });
});

describe('LineChart', () => {
  const labels = ['Jan', 'Feb', 'Mar'];
  const series = [{ name: 'Users', color: '#8b5cf6', values: [10, 40, 25] }];

  it('draws one line series per input series with its values', async () => {
    const f = make(LineChart, { labels, series: [...series, { name: 'Posts', color: '#c4b5fd', values: [1, 2, 3] }] });
    await drawn(f);
    const s = optOf(f).series;
    expect(s.length).toBe(2);
    expect(s.map(x => x.type)).toEqual(['line', 'line']);
    expect(s[0].data).toEqual([10, 40, 25]);
    expect(s[1].name).toBe('Posts');
  });

  it('uses a rounded axis maximum that covers the data', async () => {
    const f = make(LineChart, { labels, series });
    await drawn(f);
    const y = (optOf(f).yAxis as unknown as { max: number; interval: number }[])[0];
    expect(y.max).toBeGreaterThanOrEqual(40);
    expect(y.interval).toBe(y.max / 4);
  });

  it('publishes every value in a table for screen readers', () => {
    const f = make(LineChart, { labels, series, label: 'Users by band' });
    const rows = el(f).querySelectorAll('table.sr tbody tr');
    expect(rows.length).toBe(3);
    expect(rows[1].querySelector('th')?.textContent).toBe('Feb');
    expect(rows[1].querySelector('td')?.textContent).toBe('40');
  });

  it('does not break with a single point or all-zero data', async () => {
    const f = make(LineChart, { labels: ['x'], series: [{ name: 's', color: '#fff', values: [0] }] });
    await drawn(f);
    const y = (optOf(f).yAxis as unknown as { max: number }[])[0];
    expect(y.max).toBeGreaterThan(0);
    expect(Number.isFinite(y.max)).toBeTrue();
  });

  it('redraws when the series input changes', async () => {
    const f = make(LineChart, { labels, series });
    await drawn(f);
    f.componentRef.setInput('series', [{ name: 'Users', color: '#8b5cf6', values: [1000, 2000, 3000] }]);
    f.detectChanges();
    await f.whenStable();
    expect(optOf(f).series[0].data).toEqual([1000, 2000, 3000]);
    expect((optOf(f).yAxis as unknown as { max: number }[])[0].max).toBeGreaterThanOrEqual(3000);
  });

  it('disposes the chart when destroyed', async () => {
    const f = make(LineChart, { labels, series });
    await drawn(f);
    const host = el(f).querySelector('nd-echart') as HTMLElement;
    expect(getInstanceByDom(host)).toBeDefined();
    f.destroy();
    expect(getInstanceByDom(host)).toBeUndefined();
  });
});
