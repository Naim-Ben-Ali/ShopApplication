import { ChangeDetectionStrategy, Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AdminService } from '../../core/admin.service';
import { errorMessage, fieldErrors } from '../../core/api';
import { Category, ProductPayload } from '../../core/models';
import { ShopService } from '../../core/shop.service';
import { ToastService } from '../../core/toast.service';
import { ProductVisual } from '../../shared/product-visual';

@Component({
  selector: 'app-product-form',
  imports: [ReactiveFormsModule, RouterLink, ProductVisual],
  styleUrl: './admin.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a routerLink="/admin/produits" class="link back">← Produits</a>
    <header class="page-head">
      <div><span class="eyebrow">{{ isEdit() ? 'Modification' : 'Création' }}</span><h1 class="h1">{{ isEdit() ? form.controls.name.value || 'Produit' : 'Nouveau produit' }}</h1></div>
    </header>

    <form class="layout" [formGroup]="form" (ngSubmit)="submit()" novalidate>
      <div class="panel main">
        @if (error()) { <div class="form-error" role="alert">{{ error() }}</div> }
        <div class="grid2">
          <div class="field">
            <label for="name">Nom</label>
            <input id="name" class="input" formControlName="name" [class.invalid]="bad('name')" />
            @if (bad('name')) { <span class="error-text">{{ server()['name'] || 'Obligatoire.' }}</span> }
          </div>
          <div class="field">
            <label for="sku">Référence (SKU)</label>
            <input id="sku" class="input mono" formControlName="sku" placeholder="AUD-010" [class.invalid]="bad('sku')" />
            @if (bad('sku')) { <span class="error-text">{{ server()['sku'] || 'Obligatoire.' }}</span> }
          </div>
        </div>
        <div class="field">
          <label for="description">Description</label>
          <textarea id="description" class="textarea" formControlName="description" rows="4"></textarea>
        </div>
        <div class="grid3">
          <div class="field">
            <label for="price">Prix (DT)</label>
            <input id="price" class="input num" type="number" step="0.001" min="0.001" formControlName="price" [class.invalid]="bad('price')" />
            @if (bad('price')) { <span class="error-text">{{ server()['price'] || 'Prix strictement positif.' }}</span> }
          </div>
          <div class="field">
            <label for="stock">Stock</label>
            <input id="stock" class="input num" type="number" min="0" step="1" formControlName="stock" [class.invalid]="bad('stock')" />
            @if (bad('stock')) { <span class="error-text">{{ server()['stock'] || 'Entier entre 0 et 100 000.' }}</span> }
          </div>
          <div class="field">
            <label for="alertThreshold">Seuil d'alerte</label>
            <input id="alertThreshold" class="input num" type="number" min="0" step="1" formControlName="alertThreshold" [class.invalid]="bad('alertThreshold')" />
            <span class="hint">Alerte si stock ≤ seuil.</span>
          </div>
        </div>
        <div class="grid2">
          <div class="field">
            <label for="categoryId">Catégorie</label>
            <select id="categoryId" class="select" formControlName="categoryId" [class.invalid]="bad('categoryId')">
              <option [ngValue]="null" disabled>Choisir…</option>
              @for (c of categories(); track c.id) { <option [ngValue]="c.id">{{ c.name }}</option> }
            </select>
            @if (bad('categoryId')) { <span class="error-text">Obligatoire.</span> }
          </div>
          <div class="field">
            <label for="imageUrl">URL de l'image <span class="muted">(optionnel)</span></label>
            <input id="imageUrl" class="input" formControlName="imageUrl" placeholder="https://…" />
          </div>
        </div>
        <label class="check"><input type="checkbox" formControlName="active" /> Visible dans la boutique</label>
      </div>

      <aside class="side">
        <div class="panel preview">
          <span class="eyebrow">Aperçu</span>
          <app-product-visual [name]="form.controls.name.value || 'Produit'" [sku]="form.controls.sku.value" [categorySlug]="slugOf(form.controls.categoryId.value)" [imageUrl]="form.controls.imageUrl.value || null" [seed]="+(id() ?? 0)" />
        </div>
        <button class="btn btn--block" type="submit" [disabled]="saving()">{{ saving() ? 'Enregistrement…' : isEdit() ? 'Enregistrer les modifications' : 'Créer le produit' }}</button>
        <a routerLink="/admin/produits" class="btn btn--ghost btn--block">Annuler</a>
      </aside>
    </form>
  `,
  styles: `
    .back { font-size: 14px; display: inline-block; margin-bottom: 18px; }
    .layout { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 20px; align-items: start; }
    .main { padding: 26px; display: grid; gap: 18px; }
    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
    .side { display: grid; gap: 10px; position: sticky; top: 92px; }
    .preview { padding: 16px; display: grid; gap: 12px; margin-bottom: 6px; }
    @media (max-width: 960px) { .layout { grid-template-columns: 1fr; } .side { position: static; } }
    @media (max-width: 600px) { .grid2, .grid3 { grid-template-columns: 1fr; } }
  `,
})
export class ProductFormPage implements OnInit {
  readonly id = input<string>();
  private fb = inject(FormBuilder);
  private admin = inject(AdminService);
  private shop = inject(ShopService);
  private router = inject(Router);
  private toast = inject(ToastService);

  readonly categories = signal<Category[]>([]);
  readonly saving = signal(false);
  readonly submitted = signal(false);
  readonly error = signal<string | null>(null);
  readonly server = signal<Record<string, string>>({});
  readonly isEdit = () => !!this.id();

  readonly form = this.fb.group({
    name: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(150)]),
    sku: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(40)]),
    description: this.fb.nonNullable.control(''),
    price: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.001), Validators.max(99999.999)]),
    stock: this.fb.control<number | null>(0, [Validators.required, Validators.min(0), Validators.max(100000)]),
    alertThreshold: this.fb.control<number | null>(5, [Validators.required, Validators.min(0)]),
    categoryId: this.fb.control<number | null>(null, Validators.required),
    imageUrl: this.fb.nonNullable.control(''),
    active: this.fb.nonNullable.control(true),
  });

  ngOnInit(): void {
    this.shop.categories().subscribe((c) => this.categories.set(c));
    if (this.id()) {
      this.admin.product(Number(this.id())).subscribe({
        next: (p) =>
          this.form.setValue({
            name: p.name, sku: p.sku, description: p.description ?? '', price: p.price, stock: p.stock,
            alertThreshold: p.alertThreshold, categoryId: p.categoryId, imageUrl: p.imageUrl ?? '', active: p.active,
          }),
        error: (e) => this.error.set(errorMessage(e)),
      });
    }
  }

  slugOf(id: number | null): string {
    return this.categories().find((c) => c.id === id)?.slug ?? '';
  }

  bad(name: keyof typeof this.form.controls): boolean {
    return (this.submitted() && this.form.controls[name].invalid) || !!this.server()[name];
  }

  submit(): void {
    this.submitted.set(true);
    this.error.set(null);
    this.server.set({});
    if (this.form.invalid) {
      this.error.set('Corrigez les champs en rouge.');
      return;
    }
    const v = this.form.getRawValue();
    const payload: ProductPayload = {
      name: v.name, sku: v.sku, description: v.description || null, price: Number(v.price), stock: Number(v.stock),
      alertThreshold: Number(v.alertThreshold), categoryId: Number(v.categoryId), imageUrl: v.imageUrl || null, active: v.active,
    };
    this.saving.set(true);
    const req = this.id() ? this.admin.updateProduct(Number(this.id()), payload) : this.admin.createProduct(payload);
    req.subscribe({
      next: (p) => {
        this.toast.success(this.id() ? 'Produit mis à jour' : `« ${p.name} » créé`);
        this.router.navigateByUrl('/admin/produits');
      },
      error: (e) => {
        this.server.set(fieldErrors(e));
        this.error.set(errorMessage(e));
        this.saving.set(false);
      },
    });
  }
}
