import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { errorMessage } from '../core/api';
import { Order, OrderStatus } from '../core/models';
import { ShopService } from '../core/shop.service';
import { ToastService } from '../core/toast.service';
import { PricePipe } from '../shared/price.pipe';
import { StatusBadge } from '../shared/status-badge';

const STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'PENDING', label: 'Reçue' },
  { status: 'CONFIRMED', label: 'Confirmée' },
  { status: 'SHIPPED', label: 'Expédiée' },
  { status: 'DELIVERED', label: 'Livrée' },
];

@Component({
  selector: 'app-order-detail',
  imports: [RouterLink, PricePipe, StatusBadge, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap page">
      <a routerLink="/mes-commandes" class="link back">← Toutes mes commandes</a>
      @if (error()) {
        <div class="form-error">{{ error() }}</div>
      } @else if (order(); as o) {
        @if (isNew) {
          <div class="thanks fade-in">
            <span class="thanks__check" aria-hidden="true">✓</span>
            <div><p class="h2">Merci, c'est commandé.</p><p class="muted">Vous recevrez un appel de confirmation avant l'expédition.</p></div>
          </div>
        }
        <header class="head">
          <div>
            <span class="eyebrow">Commande du {{ o.createdAt | date: 'd MMMM y' }}</span>
            <h1 class="h1 mono-title">{{ o.reference }}</h1>
          </div>
          <app-status [status]="o.status" />
        </header>

        @if (o.status !== 'CANCELLED') {
          <ol class="steps" aria-label="Suivi de la commande">
            @for (s of steps; track s.status; let i = $index) {
              <li [class.done]="i <= stepIndex()" [class.current]="i === stepIndex()"><span class="steps__dot"></span>{{ s.label }}</li>
            }
          </ol>
        } @else {
          <p class="cancelled">Cette commande a été annulée. Les articles ont été remis en stock.</p>
        }

        <div class="layout">
          <section class="panel items">
            <h2 class="h3">Articles</h2>
            <table class="table">
              <thead><tr><th>Produit</th><th class="right">Prix</th><th class="right">Qté</th><th class="right">Total</th></tr></thead>
              <tbody>
                @for (i of o.items; track $index) {
                  <tr>
                    <td>@if (i.productId) { <a class="link" [routerLink]="['/produit', i.productId]">{{ i.productName }}</a> } @else { {{ i.productName }} }</td>
                    <td class="right num">{{ i.unitPrice | dt }}</td>
                    <td class="right num">{{ i.quantity }}</td>
                    <td class="right num">{{ i.lineTotal | dt }}</td>
                  </tr>
                }
              </tbody>
            </table>
            <dl class="sums">
              <div><dt>Sous-total</dt><dd class="num">{{ o.subtotal | dt }}</dd></div>
              <div><dt>Livraison</dt><dd class="num">{{ o.shippingFee === 0 ? 'Offerte' : (o.shippingFee | dt) }}</dd></div>
              <div class="tot"><dt>Total</dt><dd class="num">{{ o.total | dt }}</dd></div>
            </dl>
          </section>

          <aside class="side">
            <div class="panel block">
              <span class="eyebrow">Livraison</span>
              <p><strong>{{ o.recipientName }}</strong><br />{{ o.shippingAddress }}<br />{{ o.city }}<br /><span class="mono">{{ o.phone }}</span></p>
            </div>
            <div class="panel block">
              <span class="eyebrow">Paiement</span>
              <p>À la livraison</p>
            </div>
            @if (o.status === 'PENDING') {
              @if (confirming()) {
                <div class="panel block confirm">
                  <p>Annuler définitivement cette commande ?</p>
                  <div class="confirm__actions">
                    <button type="button" class="btn btn--sm" (click)="cancel()" [disabled]="cancelling()">{{ cancelling() ? 'Annulation…' : 'Oui, annuler' }}</button>
                    <button type="button" class="btn btn--ghost btn--sm" (click)="confirming.set(false)">Non</button>
                  </div>
                </div>
              } @else {
                <button type="button" class="btn btn--ghost btn--block" (click)="confirming.set(true)">Annuler la commande</button>
              }
            }
          </aside>
        </div>
      }
    </div>
  `,
  styles: `
    .page { padding-top: 40px; }
    .back { font-size: 14px; display: inline-block; margin-bottom: 28px; }
    .thanks { display: flex; gap: 20px; align-items: center; padding: 24px; border-radius: var(--radius-lg); background: var(--ink); color: var(--paper); margin-bottom: 36px; }
    .thanks .muted { color: rgba(244,241,234,.65); margin: 6px 0 0; } .thanks .h2 { margin: 0; }
    .thanks__check { flex: none; display: grid; place-items: center; width: 52px; height: 52px; border-radius: 50%; background: var(--accent); font-size: 22px; }
    .head { display: flex; justify-content: space-between; align-items: end; gap: 20px; flex-wrap: wrap; margin-bottom: 32px; }
    .mono-title { font-family: var(--mono); font-size: clamp(26px, 4vw, 40px); letter-spacing: -.03em; margin-top: 12px; }
    .steps { list-style: none; padding: 0; margin: 0 0 36px; display: grid; grid-template-columns: repeat(4, 1fr); }
    .steps li { position: relative; padding-top: 22px; font-size: 13.5px; color: var(--ink-3); }
    .steps li::before { content: ''; position: absolute; top: 5px; left: 0; right: 0; height: 2px; background: var(--line); }
    .steps li.done::before { background: var(--ink); }
    .steps__dot { position: absolute; top: 0; left: 0; width: 12px; height: 12px; border-radius: 50%; background: var(--paper); border: 2px solid var(--line); z-index: 1; }
    .steps li.done { color: var(--ink); } .steps li.done .steps__dot { background: var(--ink); border-color: var(--ink); }
    .steps li.current .steps__dot { background: var(--accent); border-color: var(--accent); box-shadow: 0 0 0 5px var(--accent-soft); }
    .cancelled { padding: 16px; border-radius: var(--radius-md); background: var(--paper-2); color: var(--ink-2); margin: 0 0 32px; }
    .layout { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 28px; align-items: start; }
    .items { padding: 24px; } .items .h3 { margin-bottom: 8px; }
    .items .table th:first-child, .items .table td:first-child { padding-left: 0; }
    .items .table th:last-child, .items .table td:last-child { padding-right: 0; }
    .sums { margin: 8px 0 0; padding-top: 16px; border-top: 1px solid var(--line); display: grid; gap: 10px; font-size: 14px; max-width: 320px; margin-left: auto; }
    .sums div { display: flex; justify-content: space-between; } .sums dd { margin: 0; } .sums dt { color: var(--ink-2); }
    .sums .tot dd { font: 400 26px/1 var(--serif); } .sums .tot dt { color: var(--ink); align-self: end; }
    .side { display: grid; gap: 14px; }
    .block { padding: 20px; } .block p { margin: 10px 0 0; font-size: 14px; line-height: 1.6; } .block strong { font-weight: 500; }
    .confirm p { margin: 0 0 14px; } .confirm__actions { display: flex; gap: 8px; }
    @media (max-width: 900px) { .layout { grid-template-columns: 1fr; } }
    @media (max-width: 560px) { .steps li { font-size: 12px; } }
  `,
})
export class OrderDetailPage implements OnInit {
  readonly id = input.required<string>();
  private shop = inject(ShopService);
  private toast = inject(ToastService);
  readonly isNew = inject(ActivatedRoute).snapshot.queryParamMap.has('nouvelle');

  readonly steps = STEPS;
  readonly order = signal<Order | null>(null);
  readonly error = signal<string | null>(null);
  readonly confirming = signal(false);
  readonly cancelling = signal(false);
  readonly stepIndex = computed(() => STEPS.findIndex((s) => s.status === this.order()?.status));

  ngOnInit(): void {
    this.shop.myOrder(Number(this.id())).subscribe({ next: (o) => this.order.set(o), error: (e) => this.error.set(errorMessage(e)) });
  }

  cancel(): void {
    this.cancelling.set(true);
    this.shop.cancelOrder(Number(this.id())).subscribe({
      next: (o) => {
        this.order.set(o);
        this.toast.success('Commande annulée');
        this.cancelling.set(false);
        this.confirming.set(false);
      },
      error: (e) => {
        this.toast.error(errorMessage(e));
        this.cancelling.set(false);
      },
    });
  }
}
