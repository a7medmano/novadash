// Only the ECharts parts NovaDash uses, so the bundle stays small. Loaded on demand by <nd-echart>.
import * as echarts from 'echarts/core';
import { BarChart as EBar, LineChart as ELine, PieChart as EPie } from 'echarts/charts';
import { GridComponent, TitleComponent, TooltipComponent } from 'echarts/components';
import { SVGRenderer } from 'echarts/renderers';

echarts.use([ELine, EBar, EPie, GridComponent, TooltipComponent, TitleComponent, SVGRenderer]);

export const init = echarts.init;
export const getInstanceByDom = echarts.getInstanceByDom;
export type EChartsInstance = ReturnType<typeof echarts.init>;
export type ChartOption = Parameters<EChartsInstance['setOption']>[0];
