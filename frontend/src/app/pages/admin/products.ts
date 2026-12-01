import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AdminService } from '../../core/admin.service';
import { errorMessage } from '../../core/api';
import { Category, Page, Product } from '../../core/models';
import { ShopService } from '../../core/shop.service';
import { ToastService } from '../../core/toast.service';
import { PricePipe } from '../../shared/price.pipe';
import { ProductVisual } from '../../shared/product-visual';

@Component({
  selector: 'app-admin-products',
  imports: [RouterLink, PricePipe, ProductVisual],
  styleUrl: './admin.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="page-head">
      <div><span class="eyebrow">Catalogue</span><h1 class="h1">Produits &amp; stock</h1></div>
      <a routerLink="/admin/produits/nouveau" class="btn btn--sm">+ Nouveau produit</a>
    </header>

    <div class="toolbar">
      <input #s class="input" type="search" placeholder="Nom, référence…" [value]="q()" (input)="onSearch(s.value)" aria-label="Rechercher" />
      <select class="select" (change)="nav({ categorie: $any($event.target).value || null })" aria-label="Catégorie">
        <option value="">Toutes les catégories</option>
        @for (c of categories(); track c.id) { <option [value]="c.slug" [selected]="c.slug === category()">{{ c.name }}</option> }
      </select>
      <select class="select" (change)="nav({ tri: $any($event.target).value || null })" aria-label="Tri">
        <option value="" [selected]="!sort()">Plus récents</option>
        <option value="stock" [selected]="sort() === 'stock'">Stock croissant</option>
        <option value="name" [selected]="sort() === 'name'">Nom</option>
        <option value="price_desc" [selected]="sort() === 'price_desc'">Prix décroissant</option>
      </select>
    </div>

    @if (error()) { <div class="form-error">{{ error() }}</div> }

    <div class="panel table-panel">
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr><th>Produit</th><th>Catégorie</th><th class="right">Prix</th><th>Stock</th><th>État</th><th class="right">Actions</th></tr>
          </thead>
          <tbody>
            @for (p of page()?.content ?? []; track p.id) {
              <tr [style.opacity]="p.active ? 1 : 0.5">
                <td>
                  <div class="cell-product">
                    <app-product-visual [name]="p.name" [categorySlug]="p.categorySlug" [imageUrl]="p.imageUrl" [seed]="p.id" [small]="true" />
                    <div><strong>{{ p.name }}</strong><span class="mono">{{ p.sku }}</span></div>
                  </div>
                </td>
                <td>{{ p.categoryName }}</td>
                <td class="right num">{{ p.price | dt }}</td>
                <td>
                  <form class="stock-edit" (submit)="$event.preventDefault(); saveStock(p, stockInput.value)">
                    <input #stockInput type="number" min="0" [value]="p.stock" [attr.aria-label]="'Stock de ' + p.name" />
                    <button type="submit" [disabled]="savingId() === p.id">OK</button>
                  </form>
                </td>
                <td>
                  @if (!p.active) { <span class="tag tag--muted">Archivé</span> }
                  @else if (p.stock === 0) { <span class="tag tag--out">Rupture</span> }
                  @else if (p.lowStock) { <span class="tag tag--warn">Faible · seuil {{ p.alertThreshold }}</span> }
                  @else { <span class="tag tag--ok">OK</span> }
                </td>
                <td>
                  <div class="actions-cell">
                    <a class="link" [routerLink]="['/admin/produits', p.id]">Modifier</a>
                    @if (p.active) { <button type="button" class="link link--danger" (click)="archive(p)">Archiver</button> }
                  </div>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="6" class="muted" style="text-align: center; padding: 40px">{{ loading() ? 'Chargement…' : 'Aucun produit.' }}</td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    @if (page(); as pg) {
      @if (pg.totalPages > 1) {
        <div class="pager">
          <span class="muted">Page {{ pg.page + 1 }} / {{ pg.totalPages }} · {{ pg.totalElements }} produits</span>
          <div>
            <button class="btn btn--ghost btn--sm" [disabled]="pg.page === 0" (click)="nav({ page: pg.page - 1 || null }, false)">←</button>
            <button class="btn btn--ghost btn--sm" [disabled]="pg.page >= pg.totalPages - 1" (click)="nav({ page: pg.page + 1 }, false)">→</button>
          </div>
        </div>
      }
    }
  `,
})
export class AdminProductsPage implements OnInit {
  private admin = inject(AdminService);
  private shop = inject(ShopService);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  readonly categories = signal<Category[]>([]);
  readonly page = signal<Page<Product> | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly savingId = signal<number | null>(null);
  readonly q = signal('');
  readonly category = signal('');
  readonly sort = signal('');
  private timer?: ReturnType<typeof setTimeout>;

  ngOnInit(): void {
    this.shop.categories().subscribe((c) => this.categories.set(c));
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((p) => {
      this.q.set(p.get('q') ?? '');
      this.category.set(p.get('categorie') ?? '');
      this.sort.set(p.get('tri') ?? '');
      this.load(Number(p.get('page') ?? 0));
    });
  }

  load(page = 0): void {
    this.loading.set(true);
    this.admin.products({ q: this.q(), category: this.category(), sort: this.sort() || 'newest', page, size: 15 }).subscribe({
      next: (r) => {
        this.page.set(r);
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(errorMessage(e));
        this.loading.set(false);
      },
    });
  }

  nav(changes: Record<string, unknown>, resetPage = true): void {
    const next: Record<string, unknown> = { ...this.route.snapshot.queryParams, ...changes };
    if (resetPage) delete next['page'];
    this.router.navigate([], { queryParams: next, replaceUrl: true });
  }

  onSearch(v: string): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.nav({ q: v.trim() || null }), 300);
  }

  saveStock(p: Product, raw: string): void {
    const stock = Number(raw);
    if (raw === '' || !Number.isInteger(stock) || stock < 0) {
      this.toast.error('Le stock doit être un entier positif ou nul.');
      return;
    }
    this.savingId.set(p.id);
    this.admin.updateStock(p.id, stock).subscribe({
      next: (u) => {
        this.page.update((pg) => (pg ? { ...pg, content: pg.content.map((x) => (x.id === u.id ? u : x)) } : pg));
        this.toast.success(`Stock de « ${u.name} » mis à jour : ${u.stock}`);
        this.savingId.set(null);
      },
      error: (e) => {
        this.toast.error(errorMessage(e));
        this.savingId.set(null);
      },
    });
  }

  archive(p: Product): void {
    if (!confirm(`Archiver « ${p.name} » ? Il ne sera plus visible dans la boutique.`)) return;
    this.admin.archiveProduct(p.id).subscribe({
      next: () => {
        this.toast.success('Produit archivé');
        this.load(this.page()?.page ?? 0);
      },
      error: (e) => this.toast.error(errorMessage(e)),
    });
  }
}
