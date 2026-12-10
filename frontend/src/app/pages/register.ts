import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { errorMessage, fieldErrors } from '../core/api';
import { AuthService } from '../core/auth.service';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  styleUrl: './auth.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="auth">
      <aside class="auth__side">
        <span class="eyebrow">Comptoir — nouveau compte</span>
        <span class="auth__orb" aria-hidden="true"></span><span class="auth__orb auth__orb--2" aria-hidden="true"></span>
        <p class="auth__quote">Un compte, et c'est <em>parti</em>.</p>
        <p class="auth__note">Panier sauvegardé, historique de commandes et annulation en un clic tant que la commande est en attente.</p>
      </aside>

      <div class="auth__main">
        <form class="auth__form fade-in" [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div>
            <span class="eyebrow">Inscription</span>
            <h1 class="h1">Créer un compte</h1>
          </div>
          @if (error()) {
            <div class="form-error" role="alert">{{ error() }}</div>
          }
          <div class="field">
            <label for="fullName">Nom complet</label>
            <input id="fullName" class="input" formControlName="fullName" autocomplete="name" [class.invalid]="show('fullName')" />
            @if (show('fullName')) { <span class="error-text">{{ server()['fullName'] || 'Entre 3 et 100 caractères.' }}</span> }
          </div>
          <div class="field">
            <label for="email">Email</label>
            <input id="email" class="input" type="email" formControlName="email" autocomplete="email" [class.invalid]="show('email')" />
            @if (show('email')) { <span class="error-text">{{ server()['email'] || "Format d'email invalide." }}</span> }
          </div>
          <div class="field">
            <label for="password">Mot de passe</label>
            <input id="password" class="input" type="password" formControlName="password" autocomplete="new-password" [class.invalid]="show('password')" />
            <div class="meter" [attr.data-s]="strength()" aria-hidden="true"><i></i><i></i><i></i></div>
            @if (show('password')) {
              <span class="error-text">{{ server()['password'] || '8 caractères minimum, avec au moins une lettre et un chiffre.' }}</span>
            } @else {
              <span class="hint">8 caractères minimum, avec au moins une lettre et un chiffre.</span>
            }
          </div>
          <button class="btn btn--block" type="submit" [disabled]="loading()">
            {{ loading() ? 'Création…' : 'Créer mon compte' }} <span class="arrow">→</span>
          </button>
          <p class="auth__alt">Déjà inscrit ? <a class="link" routerLink="/connexion">Se connecter</a></p>
        </form>
      </div>
    </div>
  `,
})
export class RegisterPage {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly submitted = signal(false);
  readonly server = signal<Record<string, string>>({});

  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.pattern(/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(64), Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)]],
  });

  private readonly pw = toSignal(this.form.controls.password.valueChanges, { initialValue: '' });
  readonly strength = computed(() => {
    const v = this.pw();
    if (!v) return 0;
    let s = 1;
    if (v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v)) s = 2;
    if (s === 2 && v.length >= 12 && /[^A-Za-z0-9]/.test(v)) s = 3;
    return s;
  });

  show(name: 'fullName' | 'email' | 'password'): boolean {
    return (this.submitted() && this.form.controls[name].invalid) || !!this.server()[name];
  }

  submit(): void {
    this.submitted.set(true);
    this.error.set(null);
    this.server.set({});
    if (this.form.invalid) return;
    this.loading.set(true);
    const { fullName, email, password } = this.form.getRawValue();
    this.auth.register(fullName, email, password).subscribe({
      next: () => {
        this.toast.success('Compte créé. Bienvenue sur Comptoir !');
        this.router.navigateByUrl('/');
      },
      error: (e) => {
        this.server.set(fieldErrors(e));
        this.error.set(errorMessage(e));
        this.loading.set(false);
      },
    });
  }
}
