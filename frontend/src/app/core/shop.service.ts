import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from './api';
import { Category, CheckoutPayload, Order, Page, Product } from './models';

export interface ProductQuery {
  q?: string;
  category?: string;
  minPrice?: number | null;
  maxPrice?: number | null;
  inStock?: boolean;
  sort?: string;
  page?: number;
  size?: number;
}

export function toParams(query: object): HttpParams {
  let params = new HttpParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== '' && v !== false) params = params.set(k, String(v));
  }
  return params;
}

@Injectable({ providedIn: 'root' })
export class ShopService {
  private http = inject(HttpClient);

  categories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${API_URL}/categories`);
  }

  products(query: ProductQuery): Observable<Page<Product>> {
    return this.http.get<Page<Product>>(`${API_URL}/products`, { params: toParams(query) });
  }

  product(id: number): Observable<Product> {
    return this.http.get<Product>(`${API_URL}/products/${id}`);
  }

  checkout(payload: CheckoutPayload): Observable<Order> {
    return this.http.post<Order>(`${API_URL}/orders`, payload);
  }

  myOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${API_URL}/orders`);
  }

  myOrder(id: number): Observable<Order> {
    return this.http.get<Order>(`${API_URL}/orders/${id}`);
  }

  cancelOrder(id: number): Observable<Order> {
    return this.http.post<Order>(`${API_URL}/orders/${id}/cancel`, {});
  }
}
