import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AdminService } from '../../core/admin.service';
import { errorMessage } from '../../core/api';
import { Order, OrderStatus, Page, STATUS_LABELS } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { PricePipe } from '../../shared/price.pipe';
import { StatusBadge } from '../../shared/status-badge';

const ACTION_LABELS: Record<OrderStatus, string> = {
  PENDING: '', CONFIRMED: 'Confirmer', SHIPPED: 'Expédier', DELIVERED: 'Marquer livrée', CANCELLED: 'Annuler',
};

@Component({
  selector: 'app-admin-orders',
  imports: [PricePipe, StatusBadge, DatePipe],
  styleUrl: './admin.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="page-head">
      <div><span class="eyebrow">Ventes</span><h1 class="h1">Commandes</h1></div>
    </header>

    <div class="toolbar chips-bar">
      <button type="button" class="chip" [class.active]="!filter()" (click)="setFilter('')">Toutes</button>
      @for (s of statuses; track s) {
        <button type="button" class="chip" [class.active]="filter() === s" (click)="setFilter(s)">{{ labels[s] }}</button>
      }
    </div>

    @if (error()) { <div class="form-error">{{ error() }}</div> }

    <div class="panel table-panel">
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th></th><th>Référence</th><th>Client</th><th>Date</th><th class="right">Total</th><th>Statut</th><th class="right">Action</th></tr></thead>
          <tbody>
            @for (o of page()?.content ?? []; track o.id) {
              <tr>
                <td style="width: 32px; padding-right: 0">
                  <button type="button" class="toggle" (click)="toggle(o.id)" [attr.aria-expanded]="open() === o.id" aria-label="Détails">{{ open() === o.id ? '−' : '+' }}</button>
                </td>
                <td class="mono">{{ o.reference }}</td>
                <td><div>{{ o.customerName }}</div><div class="muted small">{{ o.city }}</div></td>
                <td class="muted">{{ o.createdAt | date: 'dd/MM/yy HH:mm' }}</td>
                <td class="right num">{{ o.total | dt }}</td>
                <td><app-status [status]="o.status" /></td>
                <td>
                  <div class="actions-cell">
                    @for (n of o.allowedNextStatuses; track n) {
                      <button type="button" class="btn btn--sm" [class.btn--ghost]="n === 'CANCELLED'" [disabled]="busy() === o.id" (click)="move(o, n)">{{ actions[n] }}</button>
                    } @empty {
                      <span class="muted small">—</span>
                    }
                  </div>
                </td>
              </tr>
              @if (open() === o.id) {
                <tr class="detail-row">
                  <td></td>
                  <td colspan="6">
                    <div class="detail">
                      <div>
                        <span class="eyebrow">Articles</span>
                        <ul>@for (i of o.items; track $index) { <li><span class="num">{{ i.quantity }} ×</span> {{ i.productName }} <span class="muted num">— {{ i.lineTotal | dt }}</span></li> }</ul>
                      </div>
                      <div>
                        <span class="eyebrow">Livraison</span>
                        <p>{{ o.recipientName }} · <span class="mono">{{ o.phone }}</span><br />{{ o.shippingAddress }}, {{ o.city }}<br /><span class="muted">{{ o.customerEmail }}</span></p>
                      </div>
                    </div>
                  </td>
                </tr>
              }
            } @empty {
              <tr><td colspan="7" class="muted" style="text-align: center; padding: 40px">Aucune commande.</td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    @if (page(); as pg) {
      @if (pg.totalPages > 1) {
        <div class="pager">
          <span class="muted">Page {{ pg.page + 1 }} / {{ pg.totalPages }}</span>
          <div>
            <button class="btn btn--ghost btn--sm" [disabled]="pg.page === 0" (click)="load(pg.page - 1)">←</button>
            <button class="btn btn--ghost btn--sm" [disabled]="pg.page >= pg.totalPages - 1" (click)="load(pg.page + 1)">→</button>
          </div>
        </div>
      }
    }
  `,
  styles: `
    .chips-bar { overflow-x: auto; flex-wrap: nowrap; scrollbar-width: none; }
    .small { font-size: 12.5px; }
    .toggle { width: 26px; height: 26px; border-radius: 50%; border: 1px solid var(--line); background: none; cursor: pointer; color: var(--ink-2); }
    .toggle:hover { border-color: var(--ink); }
    .detail-row td { background: var(--paper); }
    .detail { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; font-size: 14px; padding: 4px 0; }
    .detail ul { margin: 10px 0 0; padding: 0; list-style: none; display: grid; gap: 6px; }
    .detail p { margin: 10px 0 0; line-height: 1.6; }
    @media (max-width: 700px) { .detail { grid-template-columns: 1fr; } }
  `,
})
export class AdminOrdersPage implements OnInit {
  private admin = inject(AdminService);
  private toast = inject(ToastService);

  readonly statuses: OrderStatus[] = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
  readonly labels = STATUS_LABELS;
  readonly actions = ACTION_LABELS;
  readonly page = signal<Page<Order> | null>(null);
  readonly filter = signal<OrderStatus | ''>('');
  readonly error = signal<string | null>(null);
  readonly busy = signal<number | null>(null);
  readonly open = signal<number | null>(null);

  ngOnInit(): void {
    this.load();
  }

  setFilter(s: OrderStatus | ''): void {
    this.filter.set(s);
    this.load();
  }

  load(page = 0): void {
    this.admin.orders(this.filter(), page).subscribe({ next: (p) => this.page.set(p), error: (e) => this.error.set(errorMessage(e)) });
  }

  toggle(id: number): void {
    this.open.set(this.open() === id ? null : id);
  }

  move(o: Order, next: OrderStatus): void {
    if (next === 'CANCELLED' && !confirm(`Annuler la commande ${o.reference} ? Le stock sera restauré.`)) return;
    this.busy.set(o.id);
    this.admin.updateOrderStatus(o.id, next).subscribe({
      next: (u) => {
        this.page.update((pg) => (pg ? { ...pg, content: pg.content.map((x) => (x.id === u.id ? u : x)) } : pg));
        this.toast.success(`${u.reference} → ${STATUS_LABELS[u.status]}`);
        this.busy.set(null);
      },
      error: (e) => {
        this.toast.error(errorMessage(e));
        this.busy.set(null);
      },
    });
  }
}
