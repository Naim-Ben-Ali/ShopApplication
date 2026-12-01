import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../core/api';
import { AuthService } from '../core/auth.service';
import { Product } from '../core/models';
import { ShopService } from '../core/shop.service';
import { PricePipe } from '../shared/price.pipe';
import { ProductVisual } from '../shared/product-visual';
import { useAddToCart } from './add-to-cart';

@Component({
  selector: 'app-product-detail',
  imports: [RouterLink, PricePipe, ProductVisual],
  template: `
    <div class="wrap page">
      <nav class="crumbs" aria-label="Fil d'Ariane">
        <a routerLink="/">Catalogue</a><span>/</span>
        @if (product(); as p) {
          <a routerLink="/" [queryParams]="{ categorie: p.categorySlug }">{{ p.categoryName }}</a><span>/</span>
          <span class="ink">{{ p.name }}</span>
        }
      </nav>

      @if (error()) {
        <div class="empty">
          <span class="eyebrow">Introuvable</span>
          <p class="h2">{{ error() }}</p>
          <a routerLink="/" class="btn btn--ghost">Retour au catalogue</a>
        </div>
      } @else if (product(); as p) {
        <article class="detail fade-in">
          <div class="detail__media">
            <app-product-visual [name]="p.name" [sku]="p.sku" [categorySlug]="p.categorySlug" [imageUrl]="p.imageUrl" [seed]="p.id" />
          </div>

          <div class="detail__info">
            <span class="eyebrow">{{ p.categoryName }} · Réf. {{ p.sku }}</span>
            <h1 class="h1">{{ p.name }}</h1>
            <p class="price num">{{ p.price | dt }}</p>

            <div class="stock" [attr.data-level]="stockLevel()">
              <span class="stock__dot"></span>
              @switch (stockLevel()) {
                @case ('out') { <span><strong>Rupture de stock</strong> — réassort en cours</span> }
                @case ('low') { <span><strong>Stock faible :</strong> plus que <span class="num">{{ p.stock }}</span> disponible{{ p.stock > 1 ? 's' : '' }}</span> }
                @default { <span><strong>En stock</strong> — <span class="num">{{ p.stock }}</span> disponibles</span> }
              }
            </div>

            @if (p.description) {
              <p class="desc">{{ p.description }}</p>
            }

            @if (!auth.isAdmin()) {
              <div class="buy">
                <div class="qty" role="group" aria-label="Quantité">
                  <button type="button" (click)="qty.set(qty() - 1)" [disabled]="qty() <= 1" aria-label="Diminuer">−</button>
                  <span class="num" aria-live="polite">{{ qty() }}</span>
                  <button type="button" (click)="qty.set(qty() + 1)" [disabled]="qty() >= maxQty()" aria-label="Augmenter">+</button>
                </div>
                <button type="button" class="btn btn--accent buy__btn" [disabled]="p.stock === 0 || adding()" (click)="add(p)">
                  {{ p.stock === 0 ? 'Indisponible' : adding() ? 'Ajout…' : 'Ajouter au panier' }}
                  @if (p.stock > 0 && !adding()) { <span class="arrow">→</span> }
                </button>
              </div>
              <p class="hint">Maximum {{ maxQty() }} par commande pour cet article.</p>
            } @else {
              <a class="btn btn--ghost" [routerLink]="['/admin/produits', p.id]">Modifier dans le back-office</a>
            }

            <dl class="specs">
              <div><dt>Livraison</dt><dd>48 h Grand Tunis · 3 à 5 jours ailleurs</dd></div>
              <div><dt>Frais</dt><dd>7,000 DT — offerts dès 200 DT d'achat</dd></div>
              <div><dt>Paiement</dt><dd>À la livraison</dd></div>
            </dl>
          </div>
        </article>
      } @else {
        <div class="detail">
          <div class="skeleton" style="aspect-ratio: 1"></div>
          <div style="display: grid; gap: 16px; align-content: start">
            <div class="skeleton" style="height: 14px; width: 40%"></div>
            <div class="skeleton" style="height: 56px; width: 80%"></div>
            <div class="skeleton" style="height: 24px; width: 30%"></div>
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .page { padding-top: 28px; }
    .crumbs { display: flex; gap: 10px; flex-wrap: wrap; font-size: 13px; color: var(--ink-3); margin-bottom: 28px; }
    .crumbs a { text-decoration: none; } .crumbs a:hover { color: var(--ink); }
    .ink { color: var(--ink); }
    .detail { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: clamp(28px, 6vw, 88px); align-items: start; }
    .detail__media { position: sticky; top: 92px; }
    .detail__info { padding-top: 8px; }
    .detail__info .h1 { margin: 18px 0 14px; }
    .price { font: 400 26px/1 var(--sans); letter-spacing: -.02em; margin: 0 0 26px; }
    .stock { display: flex; align-items: center; gap: 10px; font-size: 14px; color: var(--ink-2); padding: 14px 16px; border-radius: var(--radius-md); background: var(--ok-soft); }
    .stock__dot { width: 8px; height: 8px; border-radius: 50%; background: var(--ok); flex: none; box-shadow: 0 0 0 4px rgba(61,107,71,.15); }
    .stock[data-level='low'] { background: var(--warn-soft); } .stock[data-level='low'] .stock__dot { background: var(--warn); box-shadow: 0 0 0 4px rgba(154,100,16,.15); }
    .stock[data-level='out'] { background: #f0dcd6; } .stock[data-level='out'] .stock__dot { background: var(--danger); box-shadow: 0 0 0 4px rgba(163,50,31,.15); }
    .stock strong { font-weight: 500; color: var(--ink); }
    .desc { font-size: 16px; line-height: 1.65; color: var(--ink-2); margin: 26px 0 30px; max-width: 48ch; }
    .buy { display: flex; gap: 12px; margin-bottom: 10px; }
    .qty { display: inline-flex; align-items: center; height: 46px; border: 1px solid var(--line); border-radius: 999px; background: var(--surface); }
    .qty button { width: 44px; height: 100%; border: 0; background: none; cursor: pointer; font-size: 18px; color: var(--ink-2); }
    .qty button:disabled { opacity: .3; cursor: not-allowed; }
    .qty span { min-width: 26px; text-align: center; font-weight: 500; }
    .buy__btn { flex: 1; }
    .specs { margin: 40px 0 0; border-top: 1px solid var(--line); }
    .specs div { display: grid; grid-template-columns: 110px 1fr; gap: 16px; padding: 14px 0; border-bottom: 1px solid var(--line-soft); font-size: 14px; }
    .specs dt { color: var(--ink-3); } .specs dd { margin: 0; }
    @media (max-width: 860px) {
      .detail { grid-template-columns: 1fr; }
      .detail__media { position: static; }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetailPage implements OnInit {
  readonly id = input.required<string>();
  protected auth = inject(AuthService);
  private shop = inject(ShopService);
  private title = inject(Title);
  private addToCart = useAddToCart();

  readonly product = signal<Product | null>(null);
  readonly error = signal<string | null>(null);
  readonly qty = signal(1);
  readonly adding = signal(false);
  readonly maxQty = computed(() => Math.max(1, Math.min(10, this.product()?.stock ?? 1)));
  readonly stockLevel = computed(() => {
    const p = this.product();
    if (!p || p.stock === 0) return 'out';
    return p.lowStock ? 'low' : 'ok';
  });

  ngOnInit(): void {
    this.shop.product(Number(this.id())).subscribe({
      next: (p) => {
        this.product.set(p);
        this.title.setTitle(`${p.name} — Comptoir`);
      },
      error: (e) => this.error.set(errorMessage(e)),
    });
  }

  add(p: Product): void {
    this.adding.set(true);
    this.addToCart(p.id, p.name, this.qty(), () => this.adding.set(false));
  }
}
