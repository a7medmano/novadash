import { columnsOption, donutOption, lineOption, niceMax, shortLabel } from './chart-options';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Obj = any;

describe('niceMax', () => {
  it('rounds the top of the axis up to 1, 2, 2.5, 5 or 10 times a power of ten', () => {
    expect(niceMax([90])).toBe(100);
    expect(niceMax([40])).toBe(40);
    expect(niceMax([37])).toBe(40);
    expect(niceMax([1200])).toBe(2000);
    expect(niceMax([7])).toBe(8);
  });

  it('never returns less than the largest value', () => {
    for (const v of [1, 3, 9, 11, 24, 99, 101, 777, 4321]) expect(niceMax([v])).toBeGreaterThanOrEqual(v);
  });

  it('copes with empty or all-zero data', () => {
    expect(niceMax([])).toBeGreaterThan(0);
    expect(niceMax([0, 0])).toBeGreaterThan(0);
  });
});

describe('shortLabel', () => {
  it('leaves labels of nine characters or fewer alone', () => {
    expect(shortLabel('beauty')).toBe('beauty');
    expect(shortLabel('123456789')).toBe('123456789');
  });
  it('cuts longer labels to eight characters and adds three dots', () => {
    expect(shortLabel('home-decoration')).toBe('home-dec...');
  });
});

describe('chart option builders', () => {
  it('lineOption makes one smooth area line per series with the series colour', () => {
    const o = lineOption(['a', 'b'], [{ name: 'S', color: '#8b5cf6', values: [1, 2] }]) as Obj;
    expect(o.series.length).toBe(1);
    expect(o.series[0].smooth).toBeGreaterThan(0);
    expect(o.series[0].lineStyle.color).toBe('#8b5cf6');
    expect(o.series[0].areaStyle).toBeDefined();
    expect(o.xAxis.data).toEqual(['a', 'b']);
  });

  it('leaves ECharts aria off so it cannot overwrite the host aria-label', () => {
    for (const o of [lineOption([], []), columnsOption([]), donutOption([], [], 0, '')] as Obj[]) expect(o.aria).toBeUndefined();
  });

  it('columnsOption scales the y axis to the largest bar', () => {
    const o = columnsOption([{ name: 'a', value: 5 }, { name: 'b', value: 9 }]) as Obj;
    expect(o.yAxis.max).toBe(9);
    expect(o.series[0].data).toEqual([5, 9]);
    expect(o.xAxis.axisLabel.formatter('home-decoration')).toBe('home-dec...');
  });

  it('columnsOption keeps a positive axis for empty data', () => {
    expect((columnsOption([]) as Obj).yAxis.max).toBeGreaterThan(0);
  });

  it('donutOption maps items to coloured slices and shows the total and unit', () => {
    const o = donutOption([{ name: 'A', value: 3 }, { name: 'B', value: 1 }], ['#111', '#222'], 4, 'todos') as Obj;
    expect(o.series[0].data.map((d: Obj) => d.itemStyle.color)).toEqual(['#111', '#222']);
    expect(o.title.text).toBe('4');
    expect(o.title.subtext).toBe('todos');
  });

  it('donutOption does not pad a single slice', () => {
    expect((donutOption([{ name: 'A', value: 1 }], ['#111'], 1, '') as Obj).series[0].padAngle).toBe(0);
  });
});
