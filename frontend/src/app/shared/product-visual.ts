import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

const SHAPES: Record<string, string> = {
  audio: 'circle',
  maison: 'arch',
  bureau: 'slab',
  sport: 'pill',
  beaute: 'drop',
};
const TINTS = ['#E6DFD2', '#E9D6C6', '#D9DFD3', '#D5DCE0', '#E8D8D4', '#E3DCCB'];
const SHAPE_LIST = ['circle', 'arch', 'slab', 'pill', 'drop'];

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/**
 * Visuel produit : affiche l'image si elle existe, sinon une composition
 * "nature morte" sobre et deterministe (forme selon la categorie).
 */
@Component({
  selector: 'app-product-visual',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="pv" [style.--tint]="tint()" [class.pv--small]="small()">
      @if (imageUrl() && !failed()) {
        <img [src]="imageUrl()" [alt]="name()" loading="lazy" (error)="failed.set(true)" />
      } @else {
        <div class="pv__stage" aria-hidden="true">
          <span class="pv__shape" [class]="'pv__shape pv__shape--' + shape()" [style.--rot]="rot()"></span>
          <span class="pv__shadow"></span>
        </div>
        @if (!small()) {
          <span class="pv__sku">{{ sku() }}</span>
        }
      }
    </div>
  `,
  styles: `
    :host { display: block; }
    .pv {
      position: relative; aspect-ratio: 1 / 1; background: var(--tint); overflow: hidden;
      border-radius: var(--radius-md);
    }
    .pv img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .pv__stage { position: absolute; inset: 0; display: grid; place-items: center; }
    .pv__shape {
      width: 42%; aspect-ratio: 1; background: color-mix(in oklab, var(--tint) 55%, #1b1a17 18%);
      transform: rotate(var(--rot)); transition: transform 600ms cubic-bezier(.2,.7,.2,1);
      box-shadow: inset -10px -14px 30px rgba(0,0,0,.10), inset 8px 10px 24px rgba(255,255,255,.28);
    }
    .pv__shape--circle { border-radius: 50%; }
    .pv__shape--arch { border-radius: 999px 999px 6px 6px; aspect-ratio: 3 / 4; width: 34%; }
    .pv__shape--slab { border-radius: 6px; aspect-ratio: 4 / 3; width: 48%; }
    .pv__shape--pill { border-radius: 999px; aspect-ratio: 5 / 2; width: 52%; }
    .pv__shape--drop { border-radius: 50% 50% 50% 4px; width: 36%; }
    .pv__shadow {
      position: absolute; bottom: 21%; width: 40%; height: 5%; border-radius: 50%;
      background: radial-gradient(closest-side, rgba(27,26,23,.18), transparent);
    }
    .pv__sku {
      position: absolute; left: 14px; bottom: 12px; font: 500 10.5px/1 var(--mono);
      letter-spacing: .06em; color: rgba(27,26,23,.55);
    }
    :host-context(.card:hover) .pv__shape { transform: rotate(calc(var(--rot) + 8deg)) translateY(-4px); }
    .pv--small { border-radius: var(--radius-sm); }
    @media (prefers-reduced-motion: reduce) { .pv__shape { transition: none; } }
  `,
})
export class ProductVisual {
  readonly name = input.required<string>();
  readonly sku = input<string>('');
  readonly categorySlug = input<string>('');
  readonly imageUrl = input<string | null>(null);
  readonly seed = input<number>(0);
  readonly small = input<boolean>(false);

  readonly failed = signal(false);
  readonly shape = computed(() => SHAPES[this.categorySlug()] ?? SHAPE_LIST[hash(this.categorySlug()) % SHAPE_LIST.length]);
  readonly tint = computed(() => TINTS[hash(this.categorySlug() + this.seed()) % TINTS.length]);
  readonly rot = computed(() => `${(hash(this.name()) % 24) - 12}deg`);
}
