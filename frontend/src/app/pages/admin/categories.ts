import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminService } from '../../core/admin.service';
import { errorMessage } from '../../core/api';
import { Category } from '../../core/models';
import { ShopService } from '../../core/shop.service';
import { ToastService } from '../../core/toast.service';

@Component({
  selector: 'app-admin-categories',
  imports: [ReactiveFormsModule],
  styleUrl: './admin.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="page-head">
      <div><span class="eyebrow">Organisation</span><h1 class="h1">Catégories</h1></div>
    </header>

    <div class="layout">
      <div class="panel table-panel">
        <table class="table">
          <thead><tr><th>Nom</th><th>Slug</th><th class="right">Produits actifs</th><th></th></tr></thead>
          <tbody>
            @for (c of categories(); track c.id) {
              <tr>
                <td><strong style="font-weight: 500">{{ c.name }}</strong><div class="muted" style="font-size: 13px">{{ c.description }}</div></td>
                <td class="mono muted">{{ c.slug }}</td>
                <td class="right num">{{ c.productCount }}</td>
                <td class="right"><button type="button" class="link link--danger" (click)="remove(c)">Supprimer</button></td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <form class="panel add" [formGroup]="form" (ngSubmit)="add()" novalidate>
        <h2 class="h3">Nouvelle catégorie</h2>
        <div class="field">
          <label for="cname">Nom</label>
          <input id="cname" class="input" formControlName="name" />
        </div>
        <div class="field">
          <label for="cdesc">Description</label>
          <input id="cdesc" class="input" formControlName="description" />
        </div>
        <button class="btn btn--block" type="submit" [disabled]="form.invalid || saving()">Ajouter</button>
        <p class="hint">Une catégorie contenant des produits ne peut pas être supprimée.</p>
      </form>
    </div>
  `,
  styles: `
    .layout { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 20px; align-items: start; }
    .add { padding: 22px; display: grid; gap: 16px; } .add .hint { margin: 0; }
    @media (max-width: 900px) { .layout { grid-template-columns: 1fr; } }
  `,
})
export class AdminCategoriesPage implements OnInit {
  private admin = inject(AdminService);
  private shop = inject(ShopService);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder);

  readonly categories = signal<Category[]>([]);
  readonly saving = signal(false);
  readonly form = this.fb.nonNullable.group({ name: ['', [Validators.required, Validators.maxLength(80)]], description: [''] });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.shop.categories().subscribe((c) => this.categories.set(c));
  }

  add(): void {
    this.saving.set(true);
    const { name, description } = this.form.getRawValue();
    this.admin.createCategory(name, description).subscribe({
      next: (c) => {
        this.toast.success(`Catégorie « ${c.name} » créée`);
        this.form.reset();
        this.saving.set(false);
        this.load();
      },
      error: (e) => {
        this.toast.error(errorMessage(e));
        this.saving.set(false);
      },
    });
  }

  remove(c: Category): void {
    if (!confirm(`Supprimer la catégorie « ${c.name} » ?`)) return;
    this.admin.deleteCategory(c.id).subscribe({
      next: () => {
        this.toast.success('Catégorie supprimée');
        this.load();
      },
      error: (e) => this.toast.error(errorMessage(e)),
    });
  }
}
