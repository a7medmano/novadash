import { Component, DestroyRef, ElementRef, afterNextRender, computed, effect, inject, input, signal } from '@angular/core';
import type { ChartOption, EChartsInstance } from './echarts-lib';
import {
  Item,
  Series,
  columnsOption,
  donutOption,
  lineOption
} from './chart-options';

export type { Series } from './chart-options';

/** The chart palette, kept inside the portfolio's violet family. */
export const C = {
  one: '#8b5cf6',
  two: '#c4b5fd',
  three: '#a78bfa',
  four: '#f0abfc',
  five: '#818cf8',
};

/**
 * Hosts one Apache ECharts instance. The host element carries the accessible name (ECharts' own aria option is off,
 * because it overwrites aria-label with generated text); the wrapping charts add a data table for screen readers. ECharts is loaded on demand (its own chunk), drawn as SVG,
 * resized with its container and disposed with the component.
 */
@Component({
  selector: 'nd-echart',
  template: ``,
  host: { role: 'img', '[attr.aria-label]': 'label()', '[attr.data-ready]': 'ready() ? "true" : null' },
  styles: `:host{display:block;width:100%;min-width:0}`,
})
export class EChart {
  option = input.required<ChartOption>();
  label = input('Chart');
  /** Set once ECharts has loaded and the first option is drawn. */
  ready = signal(false);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private inst: EChartsInstance | null = null;
  private observer: ResizeObserver | null = null;
  private dead = false;

  constructor() {
    afterNextRender(async () => {
      const lib = await import('./echarts-lib');
      if (this.dead) return;
      this.inst = lib.init(this.host.nativeElement, null, { renderer: 'svg' });
      if (typeof ResizeObserver !== 'undefined') {
        this.observer = new ResizeObserver(() => this.inst?.resize());
        this.observer.observe(this.host.nativeElement);
      }
      this.draw(this.option());
    });
    effect(() => { const o = this.option(); if (this.inst) this.draw(o); });
    inject(DestroyRef).onDestroy(() => { this.dead = true; this.observer?.disconnect(); this.inst?.dispose(); this.inst = null; });
  }

  private draw(o: ChartOption) { this.inst?.setOption(o, { notMerge: true }); this.ready.set(true); }
}

@Component({
  selector: 'nd-line-chart',
  imports: [EChart],
  template: `
  <nd-echart class="chart line" [option]="option()" [label]="label()"/>
  <table class="sr"><caption>{{ label() }}</caption>
    <thead><tr><th scope="col">Band</th>@for (s of series(); track s.name) { <th scope="col">{{ s.name }}</th> }</tr></thead>
    <tbody>@for (l of labels(); track $index) { @let i = $index; <tr><th scope="row">{{ l }}</th>@for (s of series(); track s.name) { <td>{{ s.values[i] }}</td> }</tr> }</tbody>
  </table>`,
})
export class LineChart {
  labels = input.required<string[]>(); series = input.required<Series[]>(); label = input('Line chart');
  option = computed(() => lineOption(this.labels(), this.series()));
}

@Component({
  selector: 'nd-donut',
  imports: [EChart],
  template: `
  <div class="donut-wrap">
    <nd-echart class="donut" [option]="option()" [label]="label()"/>
    <ul class="legend flex w-full min-w-0 flex-1 list-none flex-col gap-[9px]">
      @for (a of arcs(); track a.name) {
        <li><i [style.background]="a.color"></i><span class="nm" [attr.title]="a.name">{{ a.name }}</span><b>{{ a.value }}</b><span class="pc">{{ a.share }}%</span></li>
      }
    </ul>
  </div>`,
})
export class Donut {
  items = input.required<Item[]>(); unit = input(''); label = input('Donut chart');
  private colors = ['#8b5cf6', '#a78bfa', '#c4b5fd', '#7c3aed', '#f0abfc', '#818cf8', '#6d28d9', '#4c1d95'];
  total = computed(() => this.items().reduce((a, b) => a + b.value, 0));
  arcs = computed(() => {
    const t = this.total() || 1;
    return this.items().map((it, i) => ({ ...it, color: this.colors[i % this.colors.length], share: Math.round(it.value / t * 100) }));
  });
  option = computed(() => donutOption(this.items(), this.colors, this.total(), this.unit()));
}

@Component({
  selector: 'nd-bars',
  template: `
  <ul class="hbars flex list-none flex-col gap-[11px]">
    @for (r of rows(); track r.name) {
      <li><span class="hb-n" [attr.title]="r.name">{{ r.name }}</span><span class="hb-t"><i [style.width.%]="r.pct"></i></span><b>{{ r.value }}</b></li>
    }
  </ul>`,
})
export class Bars {
  items = input.required<{ name: string; value: number }[]>();
  rows = computed(() => { const m = Math.max(1, ...this.items().map(i => i.value)); return this.items().map(i => ({ ...i, pct: i.value / m * 100 })); });
}

@Component({
  selector: 'nd-columns',
  imports: [EChart],
  template: `
  <nd-echart class="chart columns" [option]="option()" [label]="label()"/>
  <table class="sr"><caption>{{ label() }}</caption>
    <thead><tr><th scope="col">Group</th><th scope="col">Value</th></tr></thead>
    <tbody>@for (i of items(); track i.name) { <tr><th scope="row">{{ i.name }}</th><td>{{ i.value }}</td></tr> }</tbody>
  </table>`,
})
export class Columns {
  items = input.required<Item[]>(); label = input('Bar chart');
  option = computed(() => columnsOption(this.items()));
}
