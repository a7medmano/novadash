import { Component, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api, query } from '../core/api';
import { Avatar, ErrorBox, Icon, Skel } from '../core/ui';
import { pretty } from '../core/stats';

@Component({
  imports: [RouterLink, Icon, Skel, ErrorBox, Avatar],
  template: `
  <main class="mx-auto flex w-full max-w-[1560px] animate-[rise_.34s_var(--ease)_both] flex-col gap-[var(--gap)] px-4 pt-[18px] pb-14 sm:px-6 sm:pt-[26px] sm:pb-16 lg:px-8 lg:pt-[30px] lg:pb-[72px]" id="content" tabindex="-1">
    <a class="back inline-flex items-center gap-[7px] self-start px-0.5 py-1.5 text-[.875rem] font-semibold text-mut transition-[color,gap] duration-[180ms] ease-[var(--ease)] hover:gap-2.5 hover:text-white" routerLink="/products"><nd-icon name="back"/>All products</a>
    @if (q.state().error) { <nd-error msg="This product could not be loaded." (retry)="q.reload()"/> }
    @else if (q.state().loading || !q.state().data) { <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0"><nd-skel h="20rem"/></div> }
    @else {
      @let p = q.state().data!;
      <div class="card hero relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0 grid grid-cols-1 gap-[22px] md:grid-cols-[minmax(0,.95fr)_minmax(0,1.05fr)] md:gap-7">
        <div class="gal flex flex-col gap-2.5">
          <div class="big"><img [src]="p.images[sel()] ?? p.thumbnail" [alt]="p.title"/></div>
          <div class="thumbs" [style.display]="p.images.length > 1 ? null : 'none'">
            @for (im of p.images; track $index) {
              <button [class.on]="sel() === $index" (click)="sel.set($index)" [attr.aria-label]="'Show image ' + ($index + 1)" [attr.aria-pressed]="sel() === $index"><img [src]="im" alt=""/></button>
            }
          </div>
        </div>
        <div class="flex min-w-0 flex-col gap-3.5">
          <div class="tags flex flex-wrap gap-1.5">
            <span class="tag inline-flex items-center rounded-pill border border-acc/22 bg-acc/14 px-[9px] py-[2px] text-[.6875rem] font-semibold capitalize text-acc-2">{{ pretty(p.category) }}</span>
            @for (t of p.tags; track t) { <span class="tag b inline-flex items-center rounded-pill border border-acc/22 bg-acc/14 px-[9px] py-[2px] text-[.6875rem] font-semibold capitalize text-acc-2">{{ t }}</span> }
          </div>
          <h1 class="m-0!">{{ p.title }}</h1>
          <div class="flex flex-wrap items-center gap-3.5">
            <span class="price font-extrabold text-[1.0625rem] tracking-[-.02em] tabular-nums text-[1.75rem]">&#36;{{ p.price }}</span>
            <span class="tag g inline-flex items-center rounded-pill border border-acc/22 bg-acc/14 px-[9px] py-[2px] text-[.6875rem] font-semibold capitalize text-acc-2">{{ p.discountPercentage }}% off</span>
            <span class="stars inline-flex items-center gap-1 text-[.8125rem] font-bold tabular-nums text-warn"><nd-icon name="star"/>{{ p.rating }}</span>
          </div>
          <p class="prose">{{ p.description }}</p>
          <dl class="dl grid grid-cols-1 gap-x-6 gap-y-3.5 xs:grid-cols-2 xl:grid-cols-3">
            <div><dt>Brand</dt><dd>{{ p.brand ?? 'Not listed' }}</dd></div>
            <div><dt>SKU</dt><dd class="mono [font-family:var(--mono)] text-[.8125rem] text-mut">{{ p.sku }}</dd></div>
            <div><dt>Stock</dt><dd>{{ p.stock }} · {{ p.availabilityStatus }}</dd></div>
            <div><dt>Warranty</dt><dd>{{ p.warrantyInformation }}</dd></div>
            <div><dt>Shipping</dt><dd>{{ p.shippingInformation }}</dd></div>
            <div><dt>Returns</dt><dd>{{ p.returnPolicy }}</dd></div>
          </dl>
        </div>
      </div>

      <div class="card relative min-w-0 rounded-xl border border-line bg-card p-4 sm:p-5 xl:p-[22px] [&>header]:mb-4 [&>header]:flex [&>header]:flex-wrap [&>header]:items-center [&>header]:justify-between [&>header]:gap-2.5 [&>header>h2]:min-w-0">
        <header><h2>Reviews</h2><span class="sub">{{ p.reviews.length }} on record</span></header>
        @if (!p.reviews.length) { <div class="empty px-4 py-[36px] text-center text-[.875rem] text-mut [&_b]:mb-1.5 [&_b]:block [&_b]:text-[1rem] [&_b]:font-bold [&_b]:text-tx"><b>No reviews</b>Nobody has reviewed this product yet.</div> }
        <div class="list flex flex-col gap-2">
          @for (r of p.reviews; track $index) {
            <div class="li flex items-start gap-3 rounded-md border border-line-2 bg-white/[.025] p-3 transition-[border-color,background-color,transform] duration-[180ms] ease-[var(--ease)]">
              <nd-avatar [name]="r.reviewerName" size="2.1rem"/>
              <div class="min-w-0 flex-1">
                <div class="row2 flex items-center justify-between gap-2"><b>{{ r.reviewerName }}</b><span class="stars inline-flex items-center gap-1 text-[.8125rem] font-bold tabular-nums text-warn"><nd-icon name="star"/>{{ r.rating }}</span></div>
                <p>{{ r.comment }}</p>
                <p class="mono [font-family:var(--mono)] text-[.8125rem] text-mut mt-1 text-[.72rem]">{{ r.date.slice(0, 10) }}</p>
              </div>
            </div>
          }
        </div>
      </div>
    }
  </main>`,
})
export class ProductDetail {
  pretty = pretty;
  private api = inject(Api);
  id = input.required<string>(); sel = signal(0);
  q = query(() => this.api.product(this.id()));
}
