import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../core/admin.service';
import { errorMessage } from '../../core/api';
import { Dashboard, OrderStatus, STATUS_LABELS } from '../../core/models';
import { PricePipe } from '../../shared/price.pipe';
import { StatusBadge } from '../../shared/status-badge';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, PricePipe, StatusBadge, DatePipe],
  styleUrl: './admin.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="page-head">
      <div><span class="eyebrow">Vue d'ensemble</span><h1 class="h1">Tableau de bord</h1></div>
      <a routerLink="/admin/produits/nouveau" class="btn btn--sm">+ Nouveau produit</a>
    </header>

    @if (error()) { <div class="form-error">{{ error() }}</div> }

    @if (data(); as d) {
      <div class="kpis fade-in">
        <div class="kpi kpi--dark">
          <span class="eyebrow">Chiffre d'affaires</span>
          <strong class="num">{{ d.revenue | dt }}</strong>
          <span class="kpi__sub">hors commandes annulées</span>
        </div>
        <div class="kpi"><span class="eyebrow">Commandes</span><strong class="num">{{ d.totalOrders }}</strong><span class="kpi__sub"><span class="num">{{ d.pendingOrders }}</span> en attente</span></div>
        <div class="kpi"><span class="eyebrow">Clients</span><strong class="num">{{ d.totalCustomers }}</strong><span class="kpi__sub">comptes clients</span></div>
        <a class="kpi kpi--link" [class.kpi--alert]="d.lowStockCount > 0" routerLink="/admin/produits" [queryParams]="{ tri: 'stock' }">
          <span class="eyebrow">Stock faible</span><strong class="num">{{ d.lowStockCount }}</strong><span class="kpi__sub">sur {{ d.totalProducts }} produits →</span>
        </a>
      </div>

      <div class="cols">
        <section class="panel block">
          <div class="block__head"><h2 class="h3">Alertes de stock</h2><span class="muted">stock ≤ seuil d'alerte</span></div>
          @if (d.lowStockProducts.length === 0) {
            <p class="muted">Aucun produit sous son seuil. 👌</p>
          } @else {
            <ul class="alerts">
              @for (p of d.lowStockProducts; track p.id) {
                <li>
                  <a [routerLink]="['/admin/produits', p.id]">{{ p.name }}</a>
                  <span class="bar" [attr.aria-label]="p.stock + ' sur un seuil de ' + p.alertThreshold"><i [style.width.%]="p.alertThreshold ? (p.stock / p.alertThreshold) * 100 : 0" [class.zero]="p.stock === 0"></i></span>
                  <span class="num" [class.out]="p.stock === 0">{{ p.stock }} / {{ p.alertThreshold }}</span>
                </li>
              }
            </ul>
          }
        </section>

        <section class="panel block">
          <div class="block__head"><h2 class="h3">Répartition des commandes</h2></div>
          <ul class="dist">
            @for (s of statuses; track s) {
              <li>
                <span>{{ labels[s] }}</span>
                <span class="dist__bar"><i [style.width.%]="share(s)" [attr.data-s]="s"></i></span>
                <span class="num">{{ d.ordersByStatus[s] }}</span>
              </li>
            }
          </ul>
        </section>
      </div>

      <section class="panel block recent">
        <div class="block__head"><h2 class="h3">Dernières commandes</h2><a routerLink="/admin/commandes" class="link">Tout voir</a></div>
        @if (d.recentOrders.length === 0) {
          <p class="muted">Aucune commande pour le moment.</p>
        } @else {
          <div class="table-wrap">
            <table class="table">
              <thead><tr><th>Référence</th><th>Client</th><th>Date</th><th>Statut</th><th class="right">Total</th></tr></thead>
              <tbody>
                @for (o of d.recentOrders; track o.id) {
                  <tr>
                    <td class="mono">{{ o.reference }}</td><td>{{ o.customerName }}</td>
                    <td class="muted">{{ o.createdAt | date: 'dd/MM/yy HH:mm' }}</td>
                    <td><app-status [status]="o.status" /></td><td class="right num">{{ o.total | dt }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </section>
    } @else if (!error()) {
      <div class="kpis">@for (i of [1, 2, 3, 4]; track i) { <div class="skeleton" style="height: 128px"></div> }</div>
    }
  `,
  styles: `
    .kpis { display: grid; grid-template-columns: 1.4fr repeat(3, 1fr); gap: 14px; margin-bottom: 14px; }
    .kpi { display: grid; gap: 10px; align-content: start; padding: 22px; border-radius: var(--radius-lg); background: var(--surface); border: 1px solid var(--line-soft); text-decoration: none; }
    .kpi strong { font: 400 40px/1 var(--serif); letter-spacing: -.02em; }
    .kpi__sub { font-size: 13px; color: var(--ink-3); }
    .kpi--dark { background: var(--ink); color: var(--paper); border-color: var(--ink); }
    .kpi--dark .eyebrow, .kpi--dark .kpi__sub { color: rgba(244,241,234,.6); }
    .kpi--link { transition: border-color 160ms; } .kpi--link:hover { border-color: var(--ink); }
    .kpi--alert { background: var(--warn-soft); border-color: transparent; } .kpi--alert strong { color: var(--warn); }
    .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 14px; }
    .block { padding: 22px; }
    .block__head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; margin-bottom: 16px; font-size: 13px; }
    .alerts, .dist { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; font-size: 14px; }
    .alerts li, .dist li { display: grid; grid-template-columns: minmax(0, 1fr) 110px 56px; gap: 14px; align-items: center; }
    .alerts a { text-decoration: none; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .alerts a:hover { color: var(--accent); }
    .alerts .num, .dist .num { text-align: right; } .out { color: var(--danger); font-weight: 500; }
    .bar, .dist__bar { height: 6px; border-radius: 6px; background: var(--paper-2); overflow: hidden; }
    .bar i, .dist__bar i { display: block; height: 100%; border-radius: 6px; background: var(--warn); max-width: 100%; }
    .bar i.zero { background: var(--danger); width: 4px !important; }
    .dist__bar i { background: var(--ink); }
    .dist__bar i[data-s='PENDING'] { background: var(--warn); } .dist__bar i[data-s='CONFIRMED'] { background: var(--info); }
    .dist__bar i[data-s='SHIPPED'] { background: var(--accent); } .dist__bar i[data-s='DELIVERED'] { background: var(--ok); }
    .dist__bar i[data-s='CANCELLED'] { background: var(--ink-3); }
    .recent .table th:first-child, .recent .table td:first-child { padding-left: 0; }
    @media (max-width: 1100px) { .kpis { grid-template-columns: 1fr 1fr; } }
    @media (max-width: 800px) { .cols { grid-template-columns: 1fr; } }
    @media (max-width: 480px) { .kpis { grid-template-columns: 1fr; } }
  `,
})
export class DashboardPage implements OnInit {
  private admin = inject(AdminService);
  readonly data = signal<Dashboard | null>(null);
  readonly error = signal<string | null>(null);
  readonly statuses: OrderStatus[] = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
  readonly labels = STATUS_LABELS;
  private readonly max = computed(() => Math.max(1, ...Object.values(this.data()?.ordersByStatus ?? { x: 1 })));

  ngOnInit(): void {
    this.admin.dashboard().subscribe({ next: (d) => this.data.set(d), error: (e) => this.error.set(errorMessage(e)) });
  }

  share(s: OrderStatus): number {
    return ((this.data()?.ordersByStatus[s] ?? 0) / this.max()) * 100;
  }
}
