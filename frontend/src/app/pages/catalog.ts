import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router, RouterLink } from '@angular/router';
import { errorMessage } from '../core/api';
import { Category, Page, Product } from '../core/models';
import { ShopService } from '../core/shop.service';
import { PricePipe } from '../shared/price.pipe';
import { ProductVisual } from '../shared/product-visual';
import { useAddToCart } from './add-to-cart';

const SORTS = [
  { value: 'newest', label: 'Nouveautés' },
  { value: 'price_asc', label: 'Prix croissant' },
  { value: 'price_desc', label: 'Prix décroissant' },
  { value: 'name', label: 'Nom (A → Z)' },
];

@Component({
  selector: 'app-catalog',
  imports: [RouterLink, PricePipe, ProductVisual],
  templateUrl: './catalog.html',
  styleUrl: './catalog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogPage implements OnInit {
  private shop = inject(ShopService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private addToCart = useAddToCart();

  readonly sorts = SORTS;
  readonly categories = signal<Category[]>([]);
  readonly result = signal<Page<Product> | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly adding = signal<number | null>(null);

  // Filtres (refletes dans l'URL)
  readonly q = signal('');
  readonly category = signal('');
  readonly sort = signal('newest');
  readonly minPrice = signal<number | null>(null);
  readonly maxPrice = signal<number | null>(null);
  readonly inStock = signal(false);
  readonly page = signal(0);

  readonly totalProducts = computed(() => this.categories().reduce((s, c) => s + c.productCount, 0));
  readonly activeCategory = computed(() => this.categories().find((c) => c.slug === this.category()));
  readonly hasFilters = computed(
    () => !!this.q() || !!this.category() || this.minPrice() != null || this.maxPrice() != null || this.inStock(),
  );
  readonly pages = computed(() => Array.from({ length: this.result()?.totalPages ?? 0 }, (_, i) => i));

  private searchTimer?: ReturnType<typeof setTimeout>;

  ngOnInit(): void {
    this.shop.categories().subscribe({ next: (c) => this.categories.set(c), error: () => {} });
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((p) => {
      this.q.set(p.get('q') ?? '');
      this.category.set(p.get('categorie') ?? '');
      this.sort.set(p.get('tri') ?? 'newest');
      this.minPrice.set(p.has('min') ? Number(p.get('min')) : null);
      this.maxPrice.set(p.has('max') ? Number(p.get('max')) : null);
      this.inStock.set(p.get('dispo') === '1');
      this.page.set(Number(p.get('page') ?? 0));
      this.load();
    });
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.shop
      .products({
        q: this.q(),
        category: this.category(),
        sort: this.sort(),
        minPrice: this.minPrice(),
        maxPrice: this.maxPrice(),
        inStock: this.inStock(),
        page: this.page(),
        size: 12,
      })
      .subscribe({
        next: (r) => {
          this.result.set(r);
          this.loading.set(false);
        },
        error: (e) => {
          this.error.set(errorMessage(e));
          this.loading.set(false);
        },
      });
  }

  update(changes: Params, resetPage = true): void {
    const current = this.route.snapshot.queryParams;
    const next: Params = { ...current, ...changes };
    if (resetPage) delete next['page'];
    for (const k of Object.keys(next)) if (next[k] === '' || next[k] == null) delete next[k];
    this.router.navigate([], { queryParams: next, replaceUrl: true });
  }

  onSearch(value: string): void {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.update({ q: value.trim() }), 300);
  }

  onPrice(kind: 'min' | 'max', raw: string): void {
    const value = raw === '' ? null : Math.max(0, Number(raw));
    this.update({ [kind]: value });
  }

  goTo(page: number): void {
    this.update({ page: page || null }, false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  reset(): void {
    this.router.navigate([], { queryParams: {}, replaceUrl: true });
  }

  add(event: Event, p: Product): void {
    event.preventDefault();
    event.stopPropagation();
    this.adding.set(p.id);
    this.addToCart(p.id, p.name, 1, () => this.adding.set(null));
  }
}
