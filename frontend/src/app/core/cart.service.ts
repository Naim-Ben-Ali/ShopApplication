import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_URL } from './api';
import { AuthService } from './auth.service';
import { Cart } from './models';

const EMPTY: Cart = { items: [], itemCount: 0, subtotal: 0, shippingFee: 0, total: 0, freeShippingThreshold: 200 };

@Injectable({ providedIn: 'root' })
export class CartService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  private readonly _cart = signal<Cart>(EMPTY);
  readonly cart = this._cart.asReadonly();
  readonly count = computed(() => this._cart().itemCount);

  constructor() {
    // Recharge le panier a chaque connexion / deconnexion
    effect(() => {
      if (this.auth.isLoggedIn() && !this.auth.isAdmin()) {
        this.refresh().subscribe({ error: () => this._cart.set(EMPTY) });
      } else {
        this._cart.set(EMPTY);
      }
    });
  }

  refresh(): Observable<Cart> {
    return this.http.get<Cart>(`${API_URL}/cart`).pipe(tap((c) => this._cart.set(c)));
  }

  add(productId: number, quantity: number): Observable<Cart> {
    return this.http.post<Cart>(`${API_URL}/cart/items`, { productId, quantity }).pipe(tap((c) => this._cart.set(c)));
  }

  update(productId: number, quantity: number): Observable<Cart> {
    return this.http.put<Cart>(`${API_URL}/cart/items/${productId}`, { quantity }).pipe(tap((c) => this._cart.set(c)));
  }

  remove(productId: number): Observable<Cart> {
    return this.http.delete<Cart>(`${API_URL}/cart/items/${productId}`).pipe(tap((c) => this._cart.set(c)));
  }

  reset(): void {
    this._cart.set(EMPTY);
  }
}
