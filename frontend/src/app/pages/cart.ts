import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../core/api';
import { CartService } from '../core/cart.service';
import { CartItem } from '../core/models';
import { ToastService } from '../core/toast.service';
import { PricePipe } from '../shared/price.pipe';
import { ProductVisual } from '../shared/product-visual';

@Component({
  selector: 'app-cart',
  imports: [RouterLink, PricePipe, ProductVisual],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap page">
      <header class="head">
        <span class="eyebrow">Étape 1 sur 2</span>
        <h1 class="h1">Votre panier</h1>
      </header>

      @if (cart().items.length === 0) {
        <div class="empty panel">
          <span class="eyebrow">Panier vide</span>
          <p class="h2">Rien ici pour l'instant.</p>
          <a routerLink="/" class="btn">Parcourir le catalogue <span class="arrow">→</span></a>
        </div>
      } @else {
        <div class="layout">
          <ul class="lines" aria-label="Articles du panier">
            @for (item of cart().items; track item.productId) {
              <li class="line" [class.line--busy]="busy() === item.productId">
                <a [routerLink]="['/produit', item.productId]" class="line__media">
                  <app-product-visual [name]="item.name" [categorySlug]="slug(item)" [imageUrl]="item.imageUrl" [seed]="item.productId" [small]="true" />
                </a>
                <div class="line__info">
                  <span class="eyebrow">{{ item.categoryName }}</span>
                  <a [routerLink]="['/produit', item.productId]" class="line__name">{{ item.name }}</a>
                  <span class="muted num">{{ item.unitPrice | dt }} l'unité</span>
                  @if (item.quantity > item.availableStock) {
                    <span class="error-text">Stock insuffisant : {{ item.availableStock }} disponible(s). Réduisez la quantité.</span>
                  }
                </div>
                <div class="qty" role="group" [attr.aria-label]="'Quantité pour ' + item.name">
                  <button type="button" (click)="setQty(item, item.quantity - 1)" [disabled]="item.quantity <= 1 || busy() !== null" aria-label="Diminuer">−</button>
                  <span class="num">{{ item.quantity }}</span>
                  <button type="button" (click)="setQty(item, item.quantity + 1)" [disabled]="item.quantity >= max(item) || busy() !== null" aria-label="Augmenter">+</button>
                </div>
                <span class="line__total num">{{ item.lineTotal | dt }}</span>
                <button type="button" class="line__remove" (click)="remove(item)" [disabled]="busy() !== null" [attr.aria-label]="'Retirer ' + item.name">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6 6 18" /></svg>
                </button>
              </li>
            }
          </ul>

          <aside class="summary panel">
            <h2 class="h3">Récapitulatif</h2>
            <dl>
              <div><dt>Sous-total · {{ cart().itemCount }} article{{ cart().itemCount > 1 ? 's' : '' }}</dt><dd class="num">{{ cart().subtotal | dt }}</dd></div>
              <div><dt>Livraison</dt><dd class="num">{{ cart().shippingFee === 0 ? 'Offerte' : (cart().shippingFee | dt) }}</dd></div>
            </dl>
            @if (remaining() > 0) {
              <div class="ship">
                <p>Plus que <strong class="num">{{ remaining() | dt }}</strong> pour la livraison offerte.</p>
                <div class="ship__bar"><i [style.width.%]="progress()"></i></div>
              </div>
            } @else {
              <p class="ship ship--ok">✓ Livraison offerte</p>
            }
            <div class="total"><span>Total</span><strong class="num">{{ cart().total | dt }}</strong></div>
            <a routerLink="/commande" class="btn btn--accent btn--block" [class.disabled]="hasStockIssue()" [attr.aria-disabled]="hasStockIssue()">
              Passer la commande <span class="arrow">→</span>
            </a>
            <a routerLink="/" class="link continue">Continuer mes achats</a>
          </aside>
        </div>
      }
    </div>
  `,
  styles: `
    .page { padding-top: 56px; }
    .head { margin-bottom: 36px; } .head .h1 { margin-top: 12px; }
    .layout { display: grid; grid-template-columns: minmax(0, 1fr) 360px; gap: 40px; align-items: start; }
    .lines { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--line); }
    .line { display: grid; grid-template-columns: 88px minmax(0, 1fr) auto 120px 32px; gap: 20px; align-items: center; padding: 20px 0; border-bottom: 1px solid var(--line-soft); transition: opacity 160ms; }
    .line--busy { opacity: .5; }
    .line__media { display: block; }
    .line__info { display: grid; gap: 4px; font-size: 13.5px; }
    .line__info .eyebrow { font-size: 10px; }
    .line__name { font: 500 15.5px/1.3 var(--sans); text-decoration: none; }
    .line__name:hover { color: var(--accent); }
    .line__total { text-align: right; font-weight: 500; }
    .line__remove { width: 32px; height: 32px; border-radius: 50%; border: 0; background: none; cursor: pointer; color: var(--ink-3); display: grid; place-items: center; }
    .line__remove:hover { background: var(--paper-2); color: var(--danger); }
    .qty { display: inline-flex; align-items: center; height: 38px; border: 1px solid var(--line); border-radius: 999px; background: var(--surface); }
    .qty button { width: 36px; height: 100%; border: 0; background: none; cursor: pointer; font-size: 16px; color: var(--ink-2); }
    .qty button:disabled { opacity: .3; cursor: not-allowed; }
    .qty span { min-width: 22px; text-align: center; font-weight: 500; font-size: 14px; }
    .summary { position: sticky; top: 92px; padding: 26px; display: grid; gap: 18px; }
    .summary dl { margin: 0; display: grid; gap: 10px; font-size: 14px; }
    .summary dl div { display: flex; justify-content: space-between; gap: 12px; }
    .summary dt { color: var(--ink-2); } .summary dd { margin: 0; }
    .ship { font-size: 13px; color: var(--ink-2); padding: 14px; border-radius: var(--radius-md); background: var(--paper); margin: 0; }
    .ship p { margin: 0 0 10px; } .ship strong { color: var(--ink); font-weight: 500; }
    .ship__bar { height: 4px; border-radius: 4px; background: var(--line); overflow: hidden; }
    .ship__bar i { display: block; height: 100%; background: var(--accent); border-radius: 4px; transition: width 400ms var(--ease); }
    .ship--ok { color: var(--ok); background: var(--ok-soft); }
    .total { display: flex; justify-content: space-between; align-items: baseline; padding-top: 18px; border-top: 1px solid var(--line); }
    .total strong { font: 400 28px/1 var(--serif); }
    .disabled { pointer-events: none; opacity: .45; }
    .continue { justify-self: center; font-size: 14px; }
    @media (max-width: 960px) { .layout { grid-template-columns: 1fr; } .summary { position: static; } }
    @media (max-width: 640px) {
      .line { grid-template-columns: 72px minmax(0, 1fr) 32px; gap: 8px 14px; }
      .line__media { grid-row: span 2; }
      .line__remove { grid-column: 3; grid-row: 1; }
      .qty { grid-column: 2; }
      .line__total { grid-column: 3; grid-row: 2; text-align: right; white-space: nowrap; }
    }
  `,
})
export class CartPage implements OnInit {
  private cartService = inject(CartService);
  private toast = inject(ToastService);

  readonly cart = this.cartService.cart;
  readonly busy = signal<number | null>(null);
  readonly remaining = computed(() => Math.max(0, this.cart().freeShippingThreshold - this.cart().subtotal));
  readonly progress = computed(() => Math.min(100, (this.cart().subtotal / this.cart().freeShippingThreshold) * 100));
  readonly hasStockIssue = computed(() => this.cart().items.some((i) => i.quantity > i.availableStock));

  ngOnInit(): void {
    this.cartService.refresh().subscribe({ error: (e) => this.toast.error(errorMessage(e)) });
  }

  max(item: CartItem): number {
    return Math.min(10, item.availableStock);
  }

  slug(item: CartItem): string {
    return item.categoryName.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  }

  setQty(item: CartItem, qty: number): void {
    this.busy.set(item.productId);
    this.cartService.update(item.productId, qty).subscribe({
      next: () => this.busy.set(null),
      error: (e) => {
        this.toast.error(errorMessage(e));
        this.busy.set(null);
      },
    });
  }

  remove(item: CartItem): void {
    this.busy.set(item.productId);
    this.cartService.remove(item.productId).subscribe({
      next: () => {
        this.toast.show(`« ${item.name} » retiré du panier`);
        this.busy.set(null);
      },
      error: (e) => {
        this.toast.error(errorMessage(e));
        this.busy.set(null);
      },
    });
  }
}
