import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../core/api';
import { Order } from '../core/models';
import { ShopService } from '../core/shop.service';
import { PricePipe } from '../shared/price.pipe';
import { StatusBadge } from '../shared/status-badge';

@Component({
  selector: 'app-orders',
  imports: [RouterLink, PricePipe, StatusBadge, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap page">
      <header class="head">
        <span class="eyebrow">Historique</span>
        <h1 class="h1">Mes commandes</h1>
      </header>

      @if (error()) { <div class="form-error">{{ error() }}</div> }

      @if (orders(); as list) {
        @if (list.length === 0) {
          <div class="empty panel">
            <span class="eyebrow">Aucune commande</span>
            <p class="h2">Vous n'avez pas encore passé de commande.</p>
            <a routerLink="/" class="btn">Découvrir le catalogue <span class="arrow">→</span></a>
          </div>
        } @else {
          <ul class="list">
            @for (o of list; track o.id) {
              <li>
                <a class="row" [routerLink]="['/mes-commandes', o.id]">
                  <div class="row__ref">
                    <span class="mono">{{ o.reference }}</span>
                    <span class="muted">{{ o.createdAt | date: 'd MMMM y, HH:mm' }}</span>
                  </div>
                  <span class="row__items muted">{{ o.itemCount }} article{{ o.itemCount > 1 ? 's' : '' }} · {{ o.city }}</span>
                  <app-status [status]="o.status" />
                  <span class="row__total num">{{ o.total | dt }}</span>
                  <span class="row__go" aria-hidden="true">→</span>
                </a>
              </li>
            }
          </ul>
        }
      } @else if (!error()) {
        <div style="display: grid; gap: 10px">
          @for (i of [1, 2, 3]; track i) { <div class="skeleton" style="height: 76px"></div> }
        </div>
      }
    </div>
  `,
  styles: `
    .page { padding-top: 56px; }
    .head { margin-bottom: 36px; } .head .h1 { margin-top: 12px; }
    .list { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--line); }
    .row { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr) 130px 140px 24px; gap: 20px; align-items: center; padding: 22px 8px; border-bottom: 1px solid var(--line-soft); text-decoration: none; transition: background 160ms; }
    .row:hover { background: rgba(235,230,219,.5); }
    .row__ref { display: grid; gap: 5px; } .row__ref .mono { font-weight: 500; } .row__ref .muted { font-size: 13px; }
    .row__items { font-size: 14px; }
    .row__total { text-align: right; font-weight: 500; }
    .row__go { color: var(--ink-3); transition: transform 160ms; } .row:hover .row__go { transform: translateX(3px); color: var(--ink); }
    @media (max-width: 760px) {
      .row { grid-template-columns: 1fr auto; gap: 10px; }
      .row__items { grid-column: 1; } .row__go { display: none; }
    }
  `,
})
export class OrdersPage implements OnInit {
  private shop = inject(ShopService);
  readonly orders = signal<Order[] | null>(null);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.shop.myOrders().subscribe({ next: (o) => this.orders.set(o), error: (e) => this.error.set(errorMessage(e)) });
  }
}
