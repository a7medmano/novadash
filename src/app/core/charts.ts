import { Component, computed, input, signal } from '@angular/core';

export interface Series { name: string; color: string; values: number[]; }

/** The chart palette, kept inside the portfolio's violet family. */
export const C = {
  one: '#8b5cf6',
  two: '#c4b5fd',
  three: '#a78bfa',
  four: '#f0abfc',
  five: '#818cf8',
};

/** True below the 720px breakpoint, so charts re-scale their viewBox instead of shrinking their labels. */
function narrowSignal() {
  if (typeof matchMedia === 'undefined') return signal(false);
  const mq = matchMedia('(max-width:719px)');
  const s = signal(mq.matches);
  mq.addEventListener('change', e => s.set(e.matches));
  return s;
}

function smooth(pts: [number, number][], lo = -1e9, hi = 1e9): string {
  const cl = (y: number) => Math.min(hi, Math.max(lo, y));
  if (pts.length < 2) return '';
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = cl(p1[1] + (p2[1] - p0[1]) / 6);
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = cl(p2[1] - (p3[1] - p1[1]) / 6);
    d += `C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

@Component({
  selector: 'nd-line-chart',
  template: `
  <svg [attr.viewBox]="'0 0 ' + W() + ' ' + H()" class="chart" role="img" [attr.aria-label]="label()">
    <defs>
      @for (s of paths(); track s.name) {
        <linearGradient [attr.id]="'nd-g-' + uid + '-' + s.id" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" [attr.stop-color]="s.color" stop-opacity=".38"/>
          <stop offset="1" [attr.stop-color]="s.color" stop-opacity="0"/>
        </linearGradient>
      }
    </defs>
    @for (t of ticks(); track t.y) {
      <line [attr.x1]="L()" [attr.x2]="W() - 6" [attr.y1]="t.y" [attr.y2]="t.y" class="grid"/>
      <text [attr.x]="L() - 7" [attr.y]="t.y + 3.5" text-anchor="end" class="axis">{{ t.v }}</text>
    }
    @for (x of xl(); track x.i) { <text [attr.x]="x.x" [attr.y]="H() - 4" text-anchor="middle" class="axis">{{ x.t }}</text> }
    @for (s of paths(); track s.name) {
      <path [attr.d]="s.area" [attr.fill]="'url(#nd-g-' + uid + '-' + s.id + ')'"/>
      <path [attr.d]="s.line" fill="none" [attr.stroke]="s.color" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      @for (p of s.pts; track $index) {
        <circle [attr.cx]="p[0]" [attr.cy]="p[1]" r="3" [attr.fill]="s.color" class="dot"><title>{{ s.name }} · {{ labels()[$index] }}: {{ s.values[$index] }}</title></circle>
      }
    }
  </svg>`,
})
export class LineChart {
  labels = input.required<string[]>(); series = input.required<Series[]>(); label = input('Line chart');
  uid = Math.random().toString(36).slice(2, 7);
  private narrow = narrowSignal();
  W = computed(() => this.narrow() ? 380 : 640);
  H = computed(() => this.narrow() ? 208 : 250);
  L = computed(() => this.narrow() ? 30 : 38);
  private T = computed(() => 10);
  private B = computed(() => this.narrow() ? 20 : 24);
  private n = computed(() => this.narrow() ? 3 : 4);
  /** Rounds the axis to a readable step so ticks land on whole numbers. */
  private step = computed(() => {
    const raw = Math.max(1, ...this.series().flatMap(s => s.values)) / this.n();
    const pow = Math.pow(10, Math.floor(Math.log10(raw)));
    const f = raw / pow;
    const m = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
    return m * pow;
  });
  max = computed(() => this.step() * this.n());
  ticks = computed(() => {
    const n = this.n();
    return Array.from({ length: n + 1 }, (_, i) => ({ v: Math.round(this.step() * i), y: this.H() - this.B() - (this.H() - this.B() - this.T()) * i / n }));
  });
  private x(i: number) { const n = this.labels().length; return this.L() + 6 + (this.W() - this.L() - 18) * (n < 2 ? 0.5 : i / (n - 1)); }
  xl = computed(() => {
    const n = this.labels().length; const every = Math.ceil(n / (this.narrow() ? 5 : 8));
    return this.labels().map((t, i) => ({ t, x: this.x(i), i })).filter(o => o.i % every === 0);
  });
  paths = computed(() => this.series().map((s, k) => {
    const pts = s.values.map((v, i) => [this.x(i), this.H() - this.B() - (this.H() - this.B() - this.T()) * v / this.max()] as [number, number]);
    const line = smooth(pts, this.T(), this.H() - this.B());
    const base = this.H() - this.B();
    const area = pts.length > 1 ? `${line}L${pts[pts.length - 1][0]},${base}L${pts[0][0]},${base}Z` : '';
    return { ...s, id: k, pts, line, area };
  }));
}

@Component({
  selector: 'nd-donut',
  template: `
  <div class="donut-wrap">
    <svg viewBox="0 0 120 120" class="donut" role="img" [attr.aria-label]="label()">
      <circle cx="60" cy="60" r="44" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="15"/>
      @for (a of arcs(); track a.name) {
        <circle cx="60" cy="60" r="44" fill="none" [attr.stroke]="a.color" stroke-width="15" [attr.stroke-dasharray]="a.dash" [attr.stroke-dashoffset]="a.off" transform="rotate(-90 60 60)"><title>{{ a.name }}: {{ a.value }}</title></circle>
      }
      <text x="60" y="59" text-anchor="middle" class="donut-n">{{ total() }}</text>
      <text x="60" y="73" text-anchor="middle" class="donut-s">{{ unit() }}</text>
    </svg>
    <ul class="legend">
      @for (a of arcs(); track a.name) {
        <li><i [style.background]="a.color"></i><span class="nm" [attr.title]="a.name">{{ a.name }}</span><b>{{ a.value }}</b><span class="pc">{{ a.share }}%</span></li>
      }
    </ul>
  </div>`,
})
export class Donut {
  items = input.required<{ name: string; value: number }[]>(); unit = input(''); label = input('Donut chart');
  private colors = ['#8b5cf6', '#a78bfa', '#c4b5fd', '#7c3aed', '#f0abfc', '#818cf8', '#6d28d9', '#4c1d95'];
  total = computed(() => this.items().reduce((a, b) => a + b.value, 0));
  arcs = computed(() => {
    const C0 = 2 * Math.PI * 44; let acc = 0; const t = this.total() || 1;
    return this.items().map((it, i) => {
      const len = C0 * it.value / t;
      const o = { ...it, color: this.colors[i % this.colors.length], dash: `${Math.max(len - 1.5, 0)} ${C0}`, off: -acc, share: Math.round(it.value / t * 100) };
      acc += len; return o;
    });
  });
}

@Component({
  selector: 'nd-bars',
  template: `
  <ul class="hbars">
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
  template: `
  <svg [attr.viewBox]="'0 0 ' + W() + ' 220'" class="chart" role="img" [attr.aria-label]="label()">
    @for (b of cols(); track b.name) {
      <rect [attr.x]="b.x" [attr.y]="b.y" [attr.width]="b.w" [attr.height]="b.h" rx="6" fill="url(#nd-cg)"><title>{{ b.name }}: {{ b.value }}</title></rect>
      <text [attr.x]="b.x + b.w / 2" y="214" text-anchor="middle" class="axis">{{ b.short }}</text>
      <text [attr.x]="b.x + b.w / 2" [attr.y]="b.y - 6" text-anchor="middle" class="axis hi">{{ b.value }}</text>
    }
    <defs><linearGradient id="nd-cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#7c3aed" stop-opacity=".55"/></linearGradient></defs>
  </svg>`,
})
export class Columns {
  items = input.required<{ name: string; value: number }[]>(); label = input('Bar chart');
  private narrow = narrowSignal();
  W = computed(() => this.narrow() ? 380 : 640);
  cols = computed(() => {
    const it = this.items(); const m = Math.max(1, ...it.map(i => i.value)); const n = it.length || 1;
    const w0 = this.W();
    const slot = (w0 - 12) / n; const w = Math.min(slot * 0.6, 58);
    return it.map((i, k) => { const h = 158 * i.value / m; return { ...i, short: i.name.length > 9 ? i.name.slice(0, 8) + '...' : i.name, w, x: 6 + slot * k + (slot - w) / 2, h, y: 188 - h }; });
  });
}
