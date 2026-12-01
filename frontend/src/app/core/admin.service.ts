import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from './api';
import { Category, Dashboard, Order, OrderStatus, Page, Product, ProductPayload } from './models';
import { toParams } from './shop.service';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);
  private base = `${API_URL}/admin`;

  dashboard(): Observable<Dashboard> {
    return this.http.get<Dashboard>(`${this.base}/dashboard`);
  }

  products(query: { q?: string; category?: string; sort?: string; page?: number; size?: number }): Observable<Page<Product>> {
    return this.http.get<Page<Product>>(`${this.base}/products`, { params: toParams(query) });
  }

  product(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.base}/products/${id}`);
  }

  lowStock(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.base}/products/low-stock`);
  }

  createProduct(p: ProductPayload): Observable<Product> {
    return this.http.post<Product>(`${this.base}/products`, p);
  }

  updateProduct(id: number, p: ProductPayload): Observable<Product> {
    return this.http.put<Product>(`${this.base}/products/${id}`, p);
  }

  updateStock(id: number, stock: number): Observable<Product> {
    return this.http.patch<Product>(`${this.base}/products/${id}/stock`, { stock });
  }

  archiveProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/products/${id}`);
  }

  createCategory(name: string, description: string): Observable<Category> {
    return this.http.post<Category>(`${this.base}/categories`, { name, description });
  }

  deleteCategory(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/categories/${id}`);
  }

  orders(status: OrderStatus | '', page = 0): Observable<Page<Order>> {
    return this.http.get<Page<Order>>(`${this.base}/orders`, { params: toParams({ status, page, size: 20 }) });
  }

  updateOrderStatus(id: number, status: OrderStatus): Observable<Order> {
    return this.http.patch<Order>(`${this.base}/orders/${id}/status`, { status });
  }
}
