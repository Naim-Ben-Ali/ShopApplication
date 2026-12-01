import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { errorMessage } from '../core/api';
import { AuthService } from '../core/auth.service';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap narrow">
      <header class="head">
        <span class="eyebrow">Compte · {{ auth.isAdmin() ? 'Administrateur' : 'Client' }}</span>
        <h1 class="h1">Mon profil</h1>
        <p class="muted mono">{{ auth.user()?.email }}</p>
      </header>

      <form class="panel form" [formGroup]="form" (ngSubmit)="save()" novalidate>
        @if (error()) { <div class="form-error">{{ error() }}</div> }
        <div class="field">
          <label for="fullName">Nom complet</label>
          <input id="fullName" class="input" formControlName="fullName" [class.invalid]="form.controls.fullName.invalid && form.controls.fullName.touched" />
        </div>
        <div class="field">
          <label for="phone">Téléphone</label>
          <input id="phone" class="input" formControlName="phone" placeholder="20 123 456" inputmode="tel" />
          <span class="hint">Utilisé pour pré-remplir vos commandes.</span>
        </div>
        <div class="field">
          <label for="address">Adresse de livraison</label>
          <input id="address" class="input" formControlName="address" placeholder="Rue, numéro, code postal" />
        </div>
        <div class="actions">
          <button class="btn" type="submit" [disabled]="saving() || form.invalid || form.pristine">{{ saving() ? 'Enregistrement…' : 'Enregistrer' }}</button>
        </div>
      </form>
    </div>
  `,
  styles: `
    .narrow { max-width: 680px; padding-top: 56px; }
    .head { margin-bottom: 32px; } .head .h1 { margin: 12px 0 8px; } .head p { margin: 0; }
    .form { padding: 28px; display: grid; gap: 20px; }
    .actions { display: flex; justify-content: flex-end; }
  `,
})
export class ProfilePage {
  protected auth = inject(AuthService);
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);

  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly form = this.fb.nonNullable.group({
    fullName: [this.auth.user()?.fullName ?? '', [Validators.required, Validators.minLength(3)]],
    phone: [this.auth.user()?.phone ?? ''],
    address: [this.auth.user()?.address ?? ''],
  });

  save(): void {
    this.saving.set(true);
    this.error.set(null);
    this.auth.updateProfile(this.form.getRawValue()).subscribe({
      next: () => {
        this.toast.success('Profil mis à jour');
        this.form.markAsPristine();
        this.saving.set(false);
      },
      error: (e) => {
        this.error.set(errorMessage(e));
        this.saving.set(false);
      },
    });
  }
}
