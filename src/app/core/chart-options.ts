import type { ChartOption } from './echarts-lib';

export interface Series { name: string; color: string; values: number[]; }
export interface Item { name: string; value: number; }

const AXIS = '#7c7c88';
const FONT = 'Bricolage Grotesque, Archivo, system-ui, sans-serif';
const TIP = {
  backgroundColor: '#16161c', borderColor: 'rgba(255,255,255,.12)', borderWidth: 1,
  textStyle: { color: '#fff', fontFamily: FONT, fontSize: 12 }, extraCssText: 'border-radius:12px;box-shadow:0 12px 40px rgba(0,0,0,.6)',
};

/** Axis maximum rounded up to a readable step (1, 2, 2.5, 5, 10 x a power of ten) so ticks land on whole numbers. */
export function niceMax(values: number[], ticks = 4): number {
  const raw = Math.max(1, ...values) / ticks;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const f = raw / pow;
  const m = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return m * pow * ticks;
}

/** Long axis labels are cut to 8 characters plus "..."; the tooltip keeps the full name. */
export const shortLabel = (s: string) => (s.length > 9 ? s.slice(0, 8) + '...' : s);

export function lineOption(labels: string[], series: Series[]): ChartOption {
  const max = niceMax(series.flatMap(s => s.values));
  return {
    animationDuration: 500,
    grid: { left: 8, right: 14, top: 14, bottom: 4, containLabel: true },
    tooltip: { trigger: 'axis', ...TIP, axisPointer: { type: 'line', lineStyle: { color: 'rgba(255,255,255,.25)' } } },
    xAxis: {
      type: 'category', data: labels, boundaryGap: false,
      axisLine: { show: false }, axisTick: { show: false },
      axisLabel: { color: AXIS, fontSize: 11, fontFamily: FONT, hideOverlap: true },
    },
    yAxis: {
      type: 'value', min: 0, max, interval: max / 4,
      axisLabel: { color: AXIS, fontSize: 11, fontFamily: FONT },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,.07)', type: [3, 5] } },
    },
    series: series.map(s => ({
      name: s.name, type: 'line', data: s.values, smooth: 0.35, symbol: 'circle', symbolSize: 6, showSymbol: s.values.length < 30,
      lineStyle: { width: 2.4, color: s.color }, itemStyle: { color: s.color, borderColor: '#000', borderWidth: 1.6 },
      areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: s.color + '61' }, { offset: 1, color: s.color + '00' }] } },
    })),
  };
}

export function columnsOption(items: Item[]): ChartOption {
  return {
    animationDuration: 500,
    grid: { left: 6, right: 6, top: 26, bottom: 4, containLabel: true },
    tooltip: { trigger: 'item', ...TIP, formatter: (p: unknown) => { const q = p as { name: string; value: number }; return `${q.name}: ${q.value}`; } },
    xAxis: {
      type: 'category', data: items.map(i => i.name), axisLine: { show: false }, axisTick: { show: false },
      axisLabel: { color: AXIS, fontSize: 11, fontFamily: FONT, interval: 0, formatter: (v: string) => shortLabel(v) },
    },
    yAxis: { type: 'value', show: false, min: 0, max: Math.max(1, ...items.map(i => i.value)) },
    series: [{
      type: 'bar', data: items.map(i => i.value), barMaxWidth: 58, barCategoryGap: '40%',
      itemStyle: { borderRadius: [6, 6, 0, 0], color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#a78bfa' }, { offset: 1, color: 'rgba(124,58,237,.55)' }] } },
      label: { show: true, position: 'top', color: '#ededf2', fontWeight: 700, fontSize: 11, fontFamily: FONT },
    }],
  };
}

export function donutOption(items: Item[], colors: string[], total: number, unit: string): ChartOption {
  return {
    animationDuration: 500,
    tooltip: { trigger: 'item', ...TIP, formatter: (p: unknown) => { const q = p as { name: string; value: number }; return `${q.name}: ${q.value}`; } },
    title: {
      text: String(total), subtext: unit, left: 'center', top: '34%', itemGap: 2,
      textStyle: { color: '#fff', fontSize: 22, fontWeight: 800, fontFamily: FONT },
      subtextStyle: { color: '#9a9aa6', fontSize: 9, fontFamily: FONT },
    },
    series: [{
      type: 'pie', radius: ['66%', '92%'], center: ['50%', '50%'], startAngle: 90, avoidLabelOverlap: false, label: { show: false }, labelLine: { show: false },
      padAngle: items.length > 1 ? 1.5 : 0, emphasis: { scale: false },
      itemStyle: { borderRadius: 3 },
      data: items.map((it, i) => ({ name: it.name, value: it.value, itemStyle: { color: colors[i % colors.length] } })),
    }],
  };
}
