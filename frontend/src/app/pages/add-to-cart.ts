import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { errorMessage } from '../core/api';
import { AuthService } from '../core/auth.service';
import { CartService } from '../core/cart.service';
import { ToastService } from '../core/toast.service';

/** Logique partagee "ajouter au panier" (redirige vers la connexion si besoin). */
export function useAddToCart() {
  const auth = inject(AuthService);
  const cart = inject(CartService);
  const toast = inject(ToastService);
  const router = inject(Router);

  return (productId: number, name: string, quantity = 1, done?: () => void) => {
    if (!auth.isLoggedIn()) {
      toast.show('Connectez-vous pour ajouter des articles au panier.');
      router.navigate(['/connexion'], { queryParams: { retour: router.url } });
      return;
    }
    if (auth.isAdmin()) {
      toast.show('Le panier est réservé aux comptes clients.');
      return;
    }
    cart.add(productId, quantity).subscribe({
      next: () => {
        toast.success(`« ${name} » ajouté au panier`);
        done?.();
      },
      error: (e) => {
        toast.error(errorMessage(e));
        done?.();
      },
    });
  };
}
