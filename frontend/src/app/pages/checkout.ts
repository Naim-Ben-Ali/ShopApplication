import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { errorMessage, fieldErrors } from '../core/api';
import { AuthService } from '../core/auth.service';
import { CartService } from '../core/cart.service';
import { ShopService } from '../core/shop.service';
import { ToastService } from '../core/toast.service';
import { PricePipe } from '../shared/price.pipe';

const CITIES = ['Tunis', 'Ariana', 'Ben Arous', 'La Manouba', 'Nabeul', 'Bizerte', 'Sousse', 'Monastir', 'Mahdia', 'Sfax', 'Kairouan', 'Gabès', 'Médenine', 'Gafsa', 'Tozeur', 'Béja', 'Jendouba', 'Le Kef', 'Siliana', 'Zaghouan', 'Kasserine', 'Sidi Bouzid', 'Kébili', 'Tataouine'];

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, RouterLink, PricePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap page">
      <header class="head">
        <a routerLink="/panier" class="link back">← Retour au panier</a>
        <span class="eyebrow">Étape 2 sur 2</span>
        <h1 class="h1">Livraison &amp; <em>validation</em></h1>
      </header>

      @if (cart().items.length === 0 && !placing()) {
        <div class="empty panel">
          <p class="h2">Votre panier est vide.</p>
          <a routerLink="/" class="btn">Retour au catalogue</a>
        </div>
      } @else {
        <div class="layout">
          <form class="panel form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <h2 class="h3">Adresse de livraison</h2>
            @if (error()) { <div class="form-error" role="alert">{{ error() }}</div> }
            <div class="grid2">
              <div class="field">
                <label for="recipientName">Nom du destinataire</label>
                <input id="recipientName" class="input" formControlName="recipientName" autocomplete="name" [class.invalid]="bad('recipientName')" />
                @if (bad('recipientName')) { <span class="error-text">{{ server()['recipientName'] || 'Obligatoire.' }}</span> }
              </div>
              <div class="field">
                <label for="phone">Téléphone</label>
                <input id="phone" class="input" formControlName="phone" inputmode="tel" placeholder="20 123 456" [class.invalid]="bad('phone')" />
                @if (bad('phone')) { <span class="error-text">{{ server()['phone'] || 'Numéro de téléphone invalide (8 à 15 chiffres).' }}</span> }
              </div>
            </div>
            <div class="field">
              <label for="shippingAddress">Adresse</label>
              <input id="shippingAddress" class="input" formControlName="shippingAddress" autocomplete="street-address" placeholder="Rue, numéro, code postal" [class.invalid]="bad('shippingAddress')" />
              @if (bad('shippingAddress')) { <span class="error-text">{{ server()['shippingAddress'] || 'Entre 5 et 255 caractères.' }}</span> }
            </div>
            <div class="field">
              <label for="city">Gouvernorat</label>
              <select id="city" class="select" formControlName="city" [class.invalid]="bad('city')">
                <option value="" disabled>Choisir…</option>
                @for (c of cities; track c) { <option [value]="c">{{ c }}</option> }
              </select>
              @if (bad('city')) { <span class="error-text">Obligatoire.</span> }
            </div>
            <div class="pay">
              <span class="pay__radio" aria-hidden="true"></span>
              <div><strong>Paiement à la livraison</strong><p class="muted">Réglez en espèces à la réception de votre colis.</p></div>
            </div>
            <button class="btn btn--accent btn--block" type="submit" [disabled]="placing()">
              {{ placing() ? 'Validation…' : 'Confirmer la commande · ' }}{{ placing() ? '' : (cart().total | dt) }}
            </button>
          </form>

          <aside class="panel recap">
            <h2 class="h3">Votre commande</h2>
            <ul>
              @for (i of cart().items; track i.productId) {
                <li><span><span class="num muted">{{ i.quantity }} ×</span> {{ i.name }}</span><span class="num">{{ i.lineTotal | dt }}</span></li>
              }
            </ul>
            <dl>
              <div><dt>Sous-total</dt><dd class="num">{{ cart().subtotal | dt }}</dd></div>
              <div><dt>Livraison</dt><dd class="num">{{ cart().shippingFee === 0 ? 'Offerte' : (cart().shippingFee | dt) }}</dd></div>
              <div class="tot"><dt>Total</dt><dd class="num">{{ cart().total | dt }}</dd></div>
            </dl>
          </aside>
        </div>
      }
    </div>
  `,
  styles: `
    .page { padding-top: 40px; }
    .head { margin-bottom: 36px; display: grid; gap: 12px; justify-items: start; }
    .back { font-size: 14px; margin-bottom: 14px; }
    .layout { display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 32px; align-items: start; }
    .form { padding: 28px; display: grid; gap: 20px; }
    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .pay { display: flex; gap: 14px; padding: 16px; border: 1px solid var(--ink); border-radius: var(--radius-md); }
    .pay__radio { flex: none; width: 18px; height: 18px; border-radius: 50%; border: 5px solid var(--ink); margin-top: 2px; }
    .pay strong { font-weight: 500; } .pay p { margin: 4px 0 0; font-size: 13.5px; }
    .recap { padding: 26px; position: sticky; top: 92px; }
    .recap ul { list-style: none; padding: 0; margin: 18px 0; display: grid; gap: 12px; font-size: 14px; }
    .recap li { display: flex; justify-content: space-between; gap: 16px; }
    .recap dl { margin: 0; padding-top: 16px; border-top: 1px solid var(--line); display: grid; gap: 10px; font-size: 14px; }
    .recap dl div { display: flex; justify-content: space-between; } .recap dd { margin: 0; } .recap dt { color: var(--ink-2); }
    .recap .tot { padding-top: 12px; border-top: 1px solid var(--line-soft); }
    .recap .tot dd { font: 400 26px/1 var(--serif); } .recap .tot dt { color: var(--ink); align-self: end; }
    @media (max-width: 960px) { .layout { grid-template-columns: 1fr; } .recap { position: static; order: -1; } }
    @media (max-width: 560px) { .grid2 { grid-template-columns: 1fr; } }
  `,
})
export class CheckoutPage implements OnInit {
  private fb = inject(FormBuilder);
  private cartService = inject(CartService);
  private shop = inject(ShopService);
  private router = inject(Router);
  private toast = inject(ToastService);
  private auth = inject(AuthService);

  readonly cities = CITIES;
  readonly cart = this.cartService.cart;
  readonly placing = signal(false);
  readonly submitted = signal(false);
  readonly error = signal<string | null>(null);
  readonly server = signal<Record<string, string>>({});

  readonly form = this.fb.nonNullable.group({
    recipientName: [this.auth.user()?.fullName ?? '', [Validators.required, Validators.maxLength(100)]],
    phone: [this.auth.user()?.phone ?? '', [Validators.required, Validators.pattern(/^\+?[0-9](?: ?[0-9]){7,14}$/)]],
    shippingAddress: [this.auth.user()?.address ?? '', [Validators.required, Validators.minLength(5), Validators.maxLength(255)]],
    city: ['', Validators.required],
  });

  ngOnInit(): void {
    this.cartService.refresh().subscribe({ error: () => {} });
  }

  bad(name: keyof typeof this.form.controls): boolean {
    return (this.submitted() && this.form.controls[name].invalid) || !!this.server()[name];
  }

  submit(): void {
    this.submitted.set(true);
    this.error.set(null);
    this.server.set({});
    if (this.form.invalid) return;
    this.placing.set(true);
    this.shop.checkout(this.form.getRawValue()).subscribe({
      next: (order) => {
        this.cartService.reset();
        this.toast.success(`Commande ${order.reference} enregistrée`);
        this.router.navigate(['/mes-commandes', order.id], { queryParams: { nouvelle: 1 } });
      },
      error: (e) => {
        this.server.set(fieldErrors(e));
        this.error.set(errorMessage(e));
        this.placing.set(false);
        this.cartService.refresh().subscribe({ error: () => {} });
      },
    });
  }
}
