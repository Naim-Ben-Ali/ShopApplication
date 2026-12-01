import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from './core/auth.service';
import { CartService } from './core/cart.service';
import { Toasts } from './shared/toasts';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Toasts],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected auth = inject(AuthService);
  protected cart = inject(CartService);
  protected menuOpen = signal(false);
  protected inAdmin = signal(false);
  protected readonly year = new Date().getFullYear();

  constructor() {
    inject(Router)
      .events.pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe((e) => {
        this.menuOpen.set(false);
        this.inAdmin.set((e as NavigationEnd).urlAfterRedirects.startsWith('/admin'));
      });
  }

  protected firstName(): string {
    return this.auth.user()?.fullName.split(' ')[0] ?? '';
  }
}
