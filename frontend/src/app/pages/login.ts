import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { errorMessage } from '../core/api';
import { AuthService } from '../core/auth.service';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  styleUrl: './auth.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="auth">
      <aside class="auth__side">
        <span class="eyebrow">Comptoir — espace client</span>
        <span class="auth__orb" aria-hidden="true"></span><span class="auth__orb auth__orb--2" aria-hidden="true"></span>
        <p class="auth__quote">Content de vous <em>revoir</em>.</p>
        <p class="auth__note">Retrouvez votre panier, suivez vos commandes et gérez vos informations de livraison.</p>
      </aside>

      <div class="auth__main">
        <form class="auth__form fade-in" [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div>
            <span class="eyebrow">Connexion</span>
            <h1 class="h1">Se connecter</h1>
          </div>
          @if (expired) {
            <div class="form-error">Votre session a expiré. Merci de vous reconnecter.</div>
          }
          @if (error()) {
            <div class="form-error" role="alert">{{ error() }}</div>
          }
          <div class="field">
            <label for="email">Email</label>
            <input id="email" class="input" type="email" formControlName="email" autocomplete="email"
                   [class.invalid]="submitted() && form.controls.email.invalid" />
            @if (submitted() && form.controls.email.invalid) { <span class="error-text">Saisissez un email valide.</span> }
          </div>
          <div class="field">
            <label for="password">Mot de passe</label>
            <div class="pw">
              <input id="password" class="input" [type]="show() ? 'text' : 'password'" formControlName="password" autocomplete="current-password"
                     [class.invalid]="submitted() && form.controls.password.invalid" />
              <button type="button" (click)="show.set(!show())">{{ show() ? 'Masquer' : 'Afficher' }}</button>
            </div>
            @if (submitted() && form.controls.password.invalid) { <span class="error-text">Le mot de passe est obligatoire.</span> }
          </div>
          <button class="btn btn--block" type="submit" [disabled]="loading()">
            {{ loading() ? 'Connexion…' : 'Se connecter' }} <span class="arrow">→</span>
          </button>
          <p class="auth__alt">Pas encore de compte ? <a class="link" routerLink="/inscription">Créer un compte</a></p>

          <div class="demo">
            <span class="eyebrow">Comptes de démonstration</span>
            <div class="demo__row"><span class="mono">client&#64;comptoir.tn · Client1234</span><button type="button" class="link" (click)="fill('client@comptoir.tn', 'Client1234')">Utiliser</button></div>
            <div class="demo__row"><span class="mono">admin&#64;comptoir.tn · Admin1234</span><button type="button" class="link" (click)="fill('admin@comptoir.tn', 'Admin1234')">Utiliser</button></div>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class LoginPage {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);

  readonly expired = this.route.snapshot.queryParamMap.has('expired');
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly submitted = signal(false);
  readonly show = signal(false);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  fill(email: string, password: string): void {
    this.form.setValue({ email, password });
  }

  submit(): void {
    this.submitted.set(true);
    this.error.set(null);
    if (this.form.invalid) return;
    this.loading.set(true);
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: (r) => {
        this.toast.success(`Bienvenue, ${r.user.fullName.split(' ')[0]}`);
        const back = this.route.snapshot.queryParamMap.get('retour');
        this.router.navigateByUrl(back || (r.user.role === 'ADMIN' ? '/admin' : '/'));
      },
      error: (e) => {
        this.error.set(errorMessage(e));
        this.loading.set(false);
      },
    });
  }
}
